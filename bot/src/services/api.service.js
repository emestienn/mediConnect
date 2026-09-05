const axios = require('axios');

const API_BASE = process.env.API_URL || 'http://localhost:5000/api';

const api = axios.create({ baseURL: API_BASE, timeout: 10000 });

const linkAccount = async (telegramChatId, email, password) => {
  try {
    const { data } = await api.post('/auth/login', { email, password });
    const { user, accessToken } = data.data;

    await api.put('/patients/profile', { telegramChatId },
      { headers: { Authorization: `Bearer ${accessToken}` } }
    );

    return { success: true, user, accessToken };
  } catch (err) {
    return { success: false, message: err.response?.data?.message || 'Authentication failed' };
  }
};

const getAppointments = async (token) => {
  try {
    const { data } = await api.get('/appointments', {
      headers: { Authorization: `Bearer ${token}` },
    });
    return data.data || [];
  } catch { return []; }
};

const createSOS = async (token, symptoms, urgencyLevel) => {
  try {
    const { data } = await api.post('/sos', { symptoms, urgencyLevel: urgencyLevel || 'severe' },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    return { success: true, data: data.data };
  } catch (err) {
    return { success: false, message: err.response?.data?.message || 'SOS failed' };
  }
};

const getSOSRequests = async (token) => {
  try {
    const { data } = await api.get('/sos/active',
      { headers: { Authorization: `Bearer ${token}` } }
    );
    return data.data || [];
  } catch { return []; }
};

module.exports = { linkAccount, getAppointments, createSOS, getSOSRequests };
