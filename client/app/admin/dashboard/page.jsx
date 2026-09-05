'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Users, UserCheck, Calendar, DollarSign, Heart, Shield } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../../lib/api';
import { getUser, clearAuth } from '../../../lib/auth';
import { useLang } from '../../../components/shared/LanguageProvider';
import LanguageSwitcher from '../../../components/shared/LanguageSwitcher';

export default function AdminDashboard() {
  const router = useRouter();
  const user = getUser();
  const { t } = useLang();
  const ad = t.adminPage;

  const [analytics, setAnalytics] = useState(null);
  const [pendingDoctors, setPendingDoctors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || user.role !== 'admin') { router.push('/login'); return; }
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [analyticsRes, pendingRes] = await Promise.all([
        api.get('/admin/analytics'),
        api.get('/admin/doctors/pending'),
      ]);
      setAnalytics(analyticsRes.data.data);
      setPendingDoctors(pendingRes.data.data || []);
    } catch { toast.error(t.notifications.loadError); }
    finally { setLoading(false); }
  };

  const handleVerify = async (doctorId, approved) => {
    try {
      await api.put(`/admin/doctors/${doctorId}/verify`, { approved });
      toast.success(approved ? t.notifications.doctorVerified : t.notifications.doctorRejected);
      fetchData();
    } catch { toast.error(t.notifications.actionFailed); }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full" /></div>;

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-100 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
          <div className="flex items-center gap-2">
            <Heart className="w-6 h-6 text-primary-600" />
            <span className="font-bold text-primary-700 text-lg">{t.appName}</span>
            <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full ml-2">{t.admin}</span>
          </div>
          <nav className="hidden md:flex items-center gap-6 text-sm">
            <Link href="/admin/dashboard" className="text-primary-600 font-medium">{ad.dashboardTitle}</Link>
            <Link href="/admin/doctors" className="text-gray-600 hover:text-primary-600">{t.doctor}</Link>
            <Link href="/admin/users" className="text-gray-600 hover:text-primary-600">{t.patient}</Link>
          </nav>
          <div className="flex items-center gap-3">
            <LanguageSwitcher />
            <button onClick={() => { clearAuth(); router.push('/login'); }} className="text-sm text-gray-500 hover:text-red-500">{t.logout}</button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">{ad.dashboardTitle}</h1>
          <p className="text-gray-500">{ad.dashboardSubtitle}</p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            { label: ad.totalUsers, value: analytics?.users?.total || 0, icon: Users, color: 'text-blue-600 bg-blue-50' },
            { label: ad.verifiedDoctors, value: analytics?.users?.verifiedDoctors || 0, icon: UserCheck, color: 'text-green-600 bg-green-50' },
            { label: ad.totalAppointments, value: analytics?.appointments?.total || 0, icon: Calendar, color: 'text-purple-600 bg-purple-50' },
            { label: ad.totalRevenue, value: `${analytics?.revenue?.total || 0} so'm`, icon: DollarSign, color: 'text-yellow-600 bg-yellow-50' },
          ].map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="card">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center mb-3 ${color}`}>
                <Icon className="w-5 h-5" />
              </div>
              <div className="text-2xl font-bold text-gray-900">{value}</div>
              <div className="text-sm text-gray-500">{label}</div>
            </div>
          ))}
        </div>

        <div className="card">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-semibold text-gray-900 flex items-center gap-2">
              <Shield className="w-4 h-4 text-primary-600" /> {ad.pendingVerifications}
              {pendingDoctors.length > 0 && <span className="badge bg-red-100 text-red-700">{pendingDoctors.length}</span>}
            </h3>
            <Link href="/admin/doctors" className="text-sm text-primary-600">{ad.viewAllDoctors}</Link>
          </div>

          {pendingDoctors.length === 0 ? (
            <div className="text-center py-8 text-gray-400">
              <Shield className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>{ad.noPending}</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="text-left py-3 px-2 text-gray-500 font-medium">{t.doctor}</th>
                    <th className="text-left py-3 px-2 text-gray-500 font-medium">{t.auth.specialty}</th>
                    <th className="text-left py-3 px-2 text-gray-500 font-medium">{ad.licenseDoc}</th>
                    <th className="text-left py-3 px-2 text-gray-500 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {pendingDoctors.map((doc) => (
                    <tr key={doc._id} className="border-b border-gray-50 hover:bg-gray-50">
                      <td className="py-3 px-2">
                        <div className="flex items-center gap-2">
                          <img src={doc.userId?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(doc.userId?.fullName || 'D')}&background=dbeafe&color=2563eb&size=32`}
                            className="w-8 h-8 rounded-full" alt="" />
                          <div>
                            <p className="font-medium">{doc.userId?.fullName}</p>
                            <p className="text-gray-400 text-xs">{doc.userId?.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-2 text-gray-700">{doc.specialty}</td>
                      <td className="py-3 px-2">
                        {doc.licenseDocument ? (
                          <a href={doc.licenseDocument} target="_blank" rel="noreferrer" className="text-primary-600 hover:underline text-xs">{ad.viewDoc}</a>
                        ) : <span className="text-gray-400 text-xs">{ad.notUploaded}</span>}
                      </td>
                      <td className="py-3 px-2">
                        <div className="flex gap-2">
                          <button onClick={() => handleVerify(doc._id, true)}
                            className="bg-green-500 hover:bg-green-600 text-white text-xs px-3 py-1.5 rounded-lg transition">{ad.approve}</button>
                          <button onClick={() => handleVerify(doc._id, false)}
                            className="bg-red-500 hover:bg-red-600 text-white text-xs px-3 py-1.5 rounded-lg transition">{ad.reject}</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
