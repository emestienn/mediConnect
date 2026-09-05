'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, Zap, CheckCircle, Clock } from 'lucide-react';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import api from '../../../lib/api';
import { useLang } from '../../../components/shared/LanguageProvider';

const URGENCY_COLORS = { moderate: 'bg-yellow-100 text-yellow-700', severe: 'bg-orange-100 text-orange-700', critical: 'bg-red-100 text-red-700' };

export default function SOSRequestsPage() {
  const { t } = useLang();
  const sr = t.sosRequests;

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('active');

  useEffect(() => { fetchRequests(); }, [tab]);

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const url = tab === 'active' ? '/sos/active' : '/sos/history';
      const { data } = await api.get(url);
      setRequests(data.data || []);
    } catch { toast.error(t.notifications.loadError); }
    finally { setLoading(false); }
  };

  const handleAccept = async (id) => {
    try {
      await api.put(`/sos/${id}/accept`);
      toast.success(t.notifications.saveSuccess);
      fetchRequests();
    } catch (err) { toast.error(err.response?.data?.message || t.notifications.actionFailed); }
  };

  const TABS = [['active', sr.active], ['history', sr.history]];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-100 py-4">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-4">
          <Link href="/doctor/dashboard" className="text-gray-500 hover:text-primary-600"><ChevronLeft className="w-5 h-5" /></Link>
          <h1 className="text-xl font-bold text-gray-900">{sr.title}</h1>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex gap-2 mb-6">
          {TABS.map(([key, label]) => (
            <button key={key} onClick={() => setTab(key)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition ${tab === key ? 'bg-primary-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'}`}>
              {label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex justify-center py-20"><div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full" /></div>
        ) : requests.length === 0 ? (
          <div className="text-center py-20 text-gray-400">
            <Zap className="w-16 h-16 mx-auto mb-4 opacity-20" />
            <p className="text-lg">{tab === 'active' ? sr.noActive : sr.noHistory}</p>
          </div>
        ) : (
          <div className="space-y-4">
            {requests.map((req) => (
              <div key={req._id} className="card">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className={`badge ${URGENCY_COLORS[req.urgencyLevel]}`}>{sr.urgency[req.urgencyLevel] || req.urgencyLevel}</span>
                      <span className="badge bg-gray-100 text-gray-600 text-xs">{req.status}</span>
                    </div>
                    <p className="text-gray-700 text-sm mb-2">{req.symptoms}</p>
                    <p className="text-xs text-gray-400 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {sr.patient}: {req.patientId?.fullName} · {format(new Date(req.createdAt), 'dd.MM HH:mm')}
                    </p>
                  </div>
                  {req.status === 'pending' && (
                    <button onClick={() => handleAccept(req._id)}
                      className="bg-red-500 hover:bg-red-600 text-white text-sm font-medium px-4 py-2 rounded-lg transition flex items-center gap-1 flex-shrink-0">
                      <CheckCircle className="w-4 h-4" /> {sr.accept}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
