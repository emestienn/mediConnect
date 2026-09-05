'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Zap, ChevronLeft, AlertTriangle, Brain, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../../lib/api';
import { initSocket, getSocket } from '../../../lib/socket';
import { getUser, getToken } from '../../../lib/auth';
import { useLang } from '../../../components/shared/LanguageProvider';

export default function SOSPage() {
  const router = useRouter();
  const user = getUser();
  const { t } = useLang();
  const s = t.sos;

  const URGENCY_LEVELS = [
    { value: 'moderate', label: s.urgency.moderate, color: 'bg-yellow-100 text-yellow-700 border-yellow-300' },
    { value: 'severe', label: s.urgency.severe, color: 'bg-orange-100 text-orange-700 border-orange-300' },
    { value: 'critical', label: s.urgency.critical, color: 'bg-red-100 text-red-700 border-red-300' },
  ];

  const [tab, setTab] = useState('sos');
  const [symptoms, setSymptoms] = useState('');
  const [urgency, setUrgency] = useState('severe');
  const [sosStatus, setSosStatus] = useState('idle');
  const [aiResult, setAiResult] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiSymptoms, setAiSymptoms] = useState('');

  useEffect(() => {
    const token = getToken();
    if (!token) { router.push('/login'); return; }
    const socket = initSocket(token);

    socket.on('sos_accepted', ({ doctorName, videoRoomId }) => {
      setSosStatus('accepted');
      toast.success(`Dr. ${doctorName} accepted your SOS!`);
      setTimeout(() => router.push(`/patient/chat/sos?room=${videoRoomId}`), 2000);
    });

    socket.on('sos_expired', () => {
      setSosStatus('expired');
      toast.error(s.noDoctor);
    });

    return () => { socket.off('sos_accepted'); socket.off('sos_expired'); };
  }, []);

  const handleSOS = async () => {
    if (!symptoms.trim()) { toast.error(t.notifications.loadError); return; }
    setSosStatus('searching');
    try {
      const { data } = await api.post('/sos', { symptoms, urgencyLevel: urgency });
      const id = data.data.sosRequest._id;
      const socket = getSocket();
      socket?.emit('sos_request', { sosId: id });
      toast(t.notifications.sosSuccess, { icon: '🚨' });
    } catch (err) {
      setSosStatus('idle');
      toast.error(err.response?.data?.message || t.notifications.sosFailed);
    }
  };

  const handleAICheck = async () => {
    if (!aiSymptoms.trim()) return;
    setAiLoading(true);
    setAiResult(null);
    try {
      const { data } = await api.post('/ai/symptom-check', {
        symptoms: aiSymptoms,
        age: user?.dateOfBirth ? Math.floor((Date.now() - new Date(user.dateOfBirth)) / 31536000000) : null,
        gender: user?.gender,
      });
      setAiResult(data.data);
    } catch { toast.error(t.notifications.aiError); }
    finally { setAiLoading(false); }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-100 py-4">
        <div className="max-w-2xl mx-auto px-4 flex items-center gap-4">
          <Link href="/patient/dashboard" className="text-gray-500 hover:text-primary-600"><ChevronLeft className="w-5 h-5" /></Link>
          <h1 className="text-xl font-bold text-gray-900">{s.title}</h1>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-6">
        <div className="flex rounded-xl bg-white border border-gray-200 p-1 mb-6">
          <button onClick={() => setTab('sos')} className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition flex items-center justify-center gap-2 ${tab === 'sos' ? 'bg-red-500 text-white shadow' : 'text-gray-600'}`}>
            <Zap className="w-4 h-4" /> {s.sosTab}
          </button>
          <button onClick={() => setTab('ai')} className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition flex items-center justify-center gap-2 ${tab === 'ai' ? 'bg-primary-600 text-white shadow' : 'text-gray-600'}`}>
            <Brain className="w-4 h-4" /> {s.aiTab}
          </button>
        </div>

        {tab === 'sos' && (
          <div className="space-y-6">
            {sosStatus === 'idle' && (
              <>
                <div className="card bg-red-50 border-red-200">
                  <div className="flex items-center gap-3 mb-3">
                    <AlertTriangle className="w-6 h-6 text-red-600" />
                    <h3 className="font-semibold text-red-900">{s.sosWarningTitle}</h3>
                  </div>
                  <p className="text-red-700 text-sm">{s.sosWarningDesc}</p>
                </div>

                <div className="card">
                  <label className="label">{s.describeEmergency}</label>
                  <textarea className="input resize-none mb-4" rows={4}
                    placeholder={s.emergencyPlaceholder}
                    value={symptoms} onChange={(e) => setSymptoms(e.target.value)} />

                  <label className="label mb-3">{s.urgencyLevel}</label>
                  <div className="grid grid-cols-3 gap-3 mb-6">
                    {URGENCY_LEVELS.map(({ value, label, color }) => (
                      <button key={value} onClick={() => setUrgency(value)}
                        className={`py-2.5 rounded-lg text-sm font-medium border-2 transition ${urgency === value ? color : 'border-transparent bg-gray-100 text-gray-600'}`}>
                        {label}
                      </button>
                    ))}
                  </div>

                  <button onClick={handleSOS}
                    className="w-full py-4 bg-red-500 hover:bg-red-600 text-white font-bold rounded-xl text-lg transition flex items-center justify-center gap-3">
                    <Zap className="w-6 h-6" /> {s.sendSOS}
                  </button>
                </div>
              </>
            )}

            {sosStatus === 'searching' && (
              <div className="card text-center py-12">
                <div className="w-24 h-24 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6 animate-pulse">
                  <Zap className="w-12 h-12 text-red-500" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">{s.searching}</h3>
                <p className="text-gray-500">{s.searchingDesc}</p>
                <div className="flex justify-center gap-1 mt-6">
                  {[0, 1, 2].map((i) => (
                    <div key={i} className="w-3 h-3 bg-red-400 rounded-full animate-bounce" style={{ animationDelay: `${i * 0.2}s` }} />
                  ))}
                </div>
              </div>
            )}

            {sosStatus === 'accepted' && (
              <div className="card text-center py-12">
                <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <CheckCircle className="w-12 h-12 text-green-500" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">{s.doctorFound}</h3>
                <p className="text-gray-500">{s.connecting}</p>
              </div>
            )}

            {sosStatus === 'expired' && (
              <div className="card text-center py-12">
                <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <AlertTriangle className="w-12 h-12 text-gray-400" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">{s.noDoctor}</h3>
                <p className="text-gray-500 mb-6">{s.noDoctorDesc}</p>
                <button onClick={() => setSosStatus('idle')} className="btn-primary">{s.tryAgain}</button>
              </div>
            )}
          </div>
        )}

        {tab === 'ai' && (
          <div className="space-y-6">
            <div className="card">
              <div className="flex items-center gap-2 mb-4">
                <Brain className="w-5 h-5 text-primary-600" />
                <h3 className="font-semibold text-gray-900">{s.aiTitle}</h3>
              </div>
              <p className="text-sm text-gray-500 mb-4">{s.aiPowered} {s.aiDisclaimer}</p>
              <textarea className="input resize-none mb-4" rows={4}
                placeholder={s.aiPlaceholder}
                value={aiSymptoms} onChange={(e) => setAiSymptoms(e.target.value)} />
              <button onClick={handleAICheck} disabled={aiLoading}
                className="btn-primary w-full flex items-center justify-center gap-2">
                <Brain className="w-4 h-4" />
                {aiLoading ? s.analyzing : s.analyze}
              </button>
            </div>

            {aiLoading && (
              <div className="card text-center py-8">
                <div className="animate-spin w-10 h-10 border-4 border-primary-600 border-t-transparent rounded-full mx-auto mb-4" />
                <p className="text-gray-500">{s.analyzing}</p>
              </div>
            )}

            {aiResult && (
              <div className="space-y-4">
                <div className={`card border-2 ${aiResult.urgencyLevel === 'emergency' ? 'border-red-300 bg-red-50' : aiResult.urgencyLevel === 'urgent' ? 'border-orange-300 bg-orange-50' : 'border-green-300 bg-green-50'}`}>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold text-gray-900">{s.urgencyLevelLabel}</h3>
                    <span className={`badge text-sm font-bold ${aiResult.urgencyLevel === 'emergency' ? 'bg-red-200 text-red-800' : aiResult.urgencyLevel === 'urgent' ? 'bg-orange-200 text-orange-800' : 'bg-green-200 text-green-800'}`}>
                      {aiResult.urgencyLevel?.toUpperCase()}
                    </span>
                  </div>
                  {aiResult.urgencyLevel === 'emergency' && (
                    <p className="text-red-700 text-sm font-medium">⚠️ {s.emergencyUrgent}</p>
                  )}
                </div>

                <div className="card">
                  <h3 className="font-semibold mb-3">{s.possibleConditions}</h3>
                  <ul className="space-y-1">
                    {aiResult.possibleConditions?.map((c, i) => (
                      <li key={i} className="flex items-center gap-2 text-sm text-gray-700">
                        <div className="w-1.5 h-1.5 rounded-full bg-primary-600 flex-shrink-0" />{c}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="card">
                  <h3 className="font-semibold mb-2">{s.recommendedSpecialist}</h3>
                  <span className="badge bg-primary-100 text-primary-700 text-sm">{aiResult.recommendedSpecialist}</span>
                  <div className="mt-3">
                    <Link href={`/patient/doctors?specialty=${aiResult.recommendedSpecialist}`} className="btn-primary text-sm py-2 px-4">
                      {s.findSpecialist(aiResult.recommendedSpecialist)}
                    </Link>
                  </div>
                </div>

                <div className="card">
                  <h3 className="font-semibold mb-3">{s.selfCareAdvice}</h3>
                  <ul className="space-y-2">
                    {aiResult.selfCareAdvice?.map((a, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                        <CheckCircle className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />{a}
                      </li>
                    ))}
                  </ul>
                </div>

                {aiResult.redFlags?.length > 0 && (
                  <div className="card border border-red-200 bg-red-50">
                    <h3 className="font-semibold text-red-800 mb-3">{s.redFlags}</h3>
                    <ul className="space-y-1">
                      {aiResult.redFlags.map((f, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-red-700">
                          <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" />{f}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <p className="text-xs text-gray-400 text-center">{s.aiDisclaimer2}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
