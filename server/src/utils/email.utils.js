const nodemailer = require('nodemailer');
const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = require('../config/env');

const transporter = nodemailer.createTransport({
  host: SMTP_HOST,
  port: SMTP_PORT,
  secure: false,
  auth: { user: SMTP_USER, pass: SMTP_PASS },
});

const sendEmail = async ({ to, subject, html }) => {
  const info = await transporter.sendMail({
    from: `"MediConnect" <${SMTP_USER}>`,
    to,
    subject,
    html,
  });
  return info;
};

const appointmentConfirmationEmail = (patientName, doctorName, date, time, type) => ({
  subject: 'Appointment Confirmed — MediConnect',
  html: `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto">
      <h2 style="color:#2563eb">Appointment Confirmed</h2>
      <p>Hi ${patientName},</p>
      <p>Your appointment with <strong>Dr. ${doctorName}</strong> has been confirmed.</p>
      <ul>
        <li><strong>Date:</strong> ${new Date(date).toLocaleDateString()}</li>
        <li><strong>Time:</strong> ${time}</li>
        <li><strong>Type:</strong> ${type}</li>
      </ul>
      <p>Log in to MediConnect to view details.</p>
    </div>
  `,
});

const passwordResetEmail = (name, resetUrl) => ({
  subject: 'Password Reset — MediConnect',
  html: `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto">
      <h2 style="color:#2563eb">Reset Your Password</h2>
      <p>Hi ${name},</p>
      <p>Click the button below to reset your password. This link expires in 1 hour.</p>
      <a href="${resetUrl}" style="background:#2563eb;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;display:inline-block;margin:16px 0">
        Reset Password
      </a>
      <p>If you did not request this, ignore this email.</p>
    </div>
  `,
});

module.exports = { sendEmail, appointmentConfirmationEmail, passwordResetEmail };
