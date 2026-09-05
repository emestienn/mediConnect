'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, Shield, CheckCircle, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../../lib/api';
import { useLang } from '../../../components/shared/LanguageProvider';

export default function AdminDoctorsPage() {
  const { t } = useLang();
  const ad = t.adminPage;

  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/doctors/pending')
      .then(({ data }) => setDoctors(data.data || []))
      .catch(() => toast.error(t.notifications.loadError))
      .finally(() => setLoading(false));
  }, []);

  const handleVerify = async (id, approved) => {
    try {
      await api.put(`/admin/doctors/${id}/verify`, { approved });
      setDoctors((prev) => prev.filter((d) => d._id !== id));
      toast.success(approved ? t.notifications.doctorVerified : t.notifications.doctorRejected);
    } catch { toast.error(t.notifications.actionFailed); }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-100 py-4">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-4">
          <Link href="/admin/dashboard" className="text-gray-500 hover:text-primary-600"><ChevronLeft className="w-5 h-5" /></Link>
          <h1 className="text-xl font-bold text-gray-900">{ad.doctorsPage.title}</h1>
          <span className="text-sm text-gray-500">{ad.doctorsPage.pending(doctors.length)}</span>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {loading ? (
          <div className="flex justify-center py-20"><div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full" /></div>
        ) : doctors.length === 0 ? (
          <div className="text-center py-20 text-gray-400">
            <Shield className="w-16 h-16 mx-auto mb-4 opacity-20" />
            <p className="text-lg">{ad.doctorsPage.noPending}</p>
          </div>
        ) : (
          <div className="space-y-4">
            {doctors.map((doc) => (
              <div key={doc._id} className="card">
                <div className="flex items-start gap-4">
                  <img src={doc.userId?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(doc.userId?.fullName || 'D')}&background=dbeafe&color=2563eb`}
                    className="w-14 h-14 rounded-xl" alt="" />
                  <div className="flex-1">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-semibold text-gray-900">Dr. {doc.userId?.fullName}</h3>
                        <p className="text-primary-600 text-sm">{doc.specialty}</p>
                        <p className="text-gray-500 text-xs">{doc.userId?.email}</p>
                      </div>
                      <div className="flex gap-2">
                        <button onClick={() => handleVerify(doc._id, true)}
                          className="flex items-center gap-1 bg-green-500 hover:bg-green-600 text-white text-sm px-3 py-1.5 rounded-lg transition">
                          <CheckCircle className="w-4 h-4" /> {ad.approve}
                        </button>
                        <button onClick={() => handleVerify(doc._id, false)}
                          className="flex items-center gap-1 bg-red-500 hover:bg-red-600 text-white text-sm px-3 py-1.5 rounded-lg transition">
                          <XCircle className="w-4 h-4" /> {ad.reject}
                        </button>
                      </div>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-3 text-sm">
                      <span className="text-gray-500">{doc.experience || 0} {t.doctors.exp(doc.experience || 0)}</span>
                      {doc.languages?.length > 0 && <span className="text-gray-500">{doc.languages.join(', ')}</span>}
                    </div>
                    {doc.licenseDocument ? (
                      <a href={doc.licenseDocument} target="_blank" rel="noreferrer"
                        className="inline-block mt-2 text-xs text-primary-600 hover:underline">{ad.viewDoc}</a>
                    ) : <span className="text-xs text-gray-400 mt-2 block">{ad.notUploaded}</span>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
