const crypto = require('crypto');
const Payment = require('../models/Payment.model');
const Appointment = require('../models/Appointment.model');
const Doctor = require('../models/Doctor.model');
const { CLICK_MERCHANT_ID, CLICK_SECRET_KEY, PAYME_MERCHANT_ID, PAYME_SECRET_KEY } = require('../config/env');

const createClickPayment = async (appointmentId, patientId) => {
  const appointment = await Appointment.findById(appointmentId);
  if (!appointment) throw { statusCode: 404, message: 'Appointment not found' };

  const payment = await Payment.create({
    appointmentId,
    patientId,
    doctorId: appointment.doctorId,
    amount: appointment.fee,
    provider: 'click',
    status: 'pending',
  });

  const returnUrl = `${process.env.CLIENT_URL}/payment/success?paymentId=${payment._id}`;
  const clickUrl = `https://my.click.uz/services/pay?service_id=${CLICK_MERCHANT_ID}&merchant_id=${CLICK_MERCHANT_ID}&amount=${appointment.fee}&transaction_param=${payment._id}&return_url=${encodeURIComponent(returnUrl)}`;

  return { paymentId: payment._id, redirectUrl: clickUrl };
};

const confirmClickPayment = async (body) => {
  const { click_trans_id, merchant_trans_id, amount, sign_time, sign_string } = body;

  const expectedSign = crypto
    .createHash('md5')
    .update(`${click_trans_id}${CLICK_MERCHANT_ID}${CLICK_SECRET_KEY}${merchant_trans_id}${amount}${sign_time}`)
    .digest('hex');

  if (sign_string !== expectedSign) {
    return { error: -1, error_note: 'SIGN CHECK FAILED!' };
  }

  const payment = await Payment.findByIdAndUpdate(
    merchant_trans_id,
    { status: 'completed', providerTransactionId: click_trans_id, paidAt: new Date() },
    { new: true }
  );

  if (payment) {
    await Appointment.findByIdAndUpdate(payment.appointmentId, { isPaid: true });
    await Doctor.findOneAndUpdate(
      { userId: payment.doctorId },
      { $inc: { 'earnings.total': payment.amount, 'earnings.thisMonth': payment.amount } }
    );
  }

  return { error: 0, error_note: 'Success' };
};

const createPaymePayment = async (appointmentId, patientId) => {
  const appointment = await Appointment.findById(appointmentId);
  if (!appointment) throw { statusCode: 404, message: 'Appointment not found' };

  const payment = await Payment.create({
    appointmentId,
    patientId,
    doctorId: appointment.doctorId,
    amount: appointment.fee,
    provider: 'payme',
    status: 'pending',
  });

  const amountTiyin = appointment.fee * 100;
  const params = Buffer.from(JSON.stringify({ m: PAYME_MERCHANT_ID, ac: { payment_id: payment._id.toString() }, a: amountTiyin })).toString('base64');
  const paymeUrl = `https://checkout.paycom.uz/${params}`;

  return { paymentId: payment._id, redirectUrl: paymeUrl };
};

const confirmPaymePayment = async (body) => {
  const { method, params } = body;
  const authHeader = Buffer.from(`${PAYME_MERCHANT_ID}:${PAYME_SECRET_KEY}`).toString('base64');

  if (method === 'PerformTransaction') {
    const paymentId = params.account?.payment_id;
    if (!paymentId) return { error: { code: -32504 } };

    const payment = await Payment.findByIdAndUpdate(
      paymentId,
      { status: 'completed', paidAt: new Date(), providerTransactionId: params.id },
      { new: true }
    );

    if (payment) {
      await Appointment.findByIdAndUpdate(payment.appointmentId, { isPaid: true });
      await Doctor.findOneAndUpdate(
        { userId: payment.doctorId },
        { $inc: { 'earnings.total': payment.amount, 'earnings.thisMonth': payment.amount } }
      );
    }

    return { result: { transaction: params.id, perform_time: Date.now(), state: 2 } };
  }

  return { error: { code: -32601, message: 'Method not found' } };
};

const getPaymentHistory = async (userId, role) => {
  const query = role === 'patient' ? { patientId: userId } : { doctorId: userId };
  return Payment.find(query)
    .populate('appointmentId', 'date timeSlot type')
    .sort({ createdAt: -1 });
};

module.exports = { createClickPayment, confirmClickPayment, createPaymePayment, confirmPaymePayment, getPaymentHistory };
