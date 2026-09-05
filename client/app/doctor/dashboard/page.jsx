'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Calendar, Users, DollarSign, Star, Zap, Clock, Heart,
  CheckCircle, XCircle, Home, FileText, BarChart2, LogOut,
  User, Activity, TrendingUp, Bell, ChevronRight, Video, MapPin, Shield
} from 'lucide-react';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import api from '../../../lib/api';
import { getUser, clearAuth, getToken } from '../../../lib/auth';
import { initSocket, getSocket } from '../../../lib/socket';
import { useLang } from '../../../components/shared/LanguageProvider';
import LanguageSwitcher from '../../../components/shared/LanguageSwitcher';

export default function DoctorDashboard() {
  const router = useRouter();
  const user = getUser();
  const { t } = useLang();

  const [analytics, setAnalytics] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [sosRequests, setSosRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAvailableSOS, setIsAvailableSOS] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [confirmingId, setConfirmingId] = useState(null);

  const now = new Date();
  const hour = now.getHours();
  const greeting = hour < 12 ? "Xayrli tong" : hour < 17 ? "Xayrli kun" : "Xayrli kech";

  useEffect(() => {
    if (!user || user.role !== 'doctor') { router.push('/login'); return; }
    fetchData();
    const token = getToken();
    if (token) {
      const socket = initSocket(token);
      socket.on('sos_notify_doctor', (req) => {
        setSosRequests((prev) => [req, ...prev]);
        toast("🚨 Yangi SOS so'rov keldi!", { duration: 6000, style: { background: '#ef4444', color: '#fff' } });
      });
    }
  }, []);

  const fetchData = async () => {
    try {
      const [analyticsRes, apptRes, sosRes] = await Promise.all([
        api.get('/doctors/analytics').catch(() => ({ data: { data: null } })),
        api.get('/appointments?status=pending').catch(() => ({ data: { data: [] } })),
        api.get('/sos/active').catch(() => ({ data: { data: [] } })),
      ]);
      setAnalytics(analyticsRes.data.data);
      setAppointments(apptRes.data.data?.slice(0, 6) || []);
      setSosRequests(sosRes.data.data || []);
    } catch {
      toast.error("Ma'lumotlarni yuklashda xato");
    } finally {
      setLoading(false);
    }
  };

  const handleConfirm = async (id) => {
    try {
      setConfirmingId(id);
      await api.put(`/appointments/${id}/confirm`);
      toast.success('Qabul tasdiqlandi');
      setAppointments((prev) => prev.filter((a) => a._id !== id));
    } catch {
      toast.error('Xato yuz berdi');
    } finally {
      setConfirmingId(null);
    }
  };

  const handleDecline = async (id) => {
    try {
      await api.put(`/appointments/${id}/cancel`);
      toast.success('Qabul bekor qilindi');
      setAppointments((prev) => prev.filter((a) => a._id !== id));
    } catch {
      toast.error('Xato yuz berdi');
    }
  };

  const handleSosToggle = async () => {
    try {
      await api.put('/doctors/sos-status', { isAvailableForSOS: !isAvailableSOS });
      setIsAvailableSOS((v) => !v);
      toast.success(isAvailableSOS ? 'SOS o\'chirildi' : 'SOS yoqildi');
    } catch {
      toast.error('Xato yuz berdi');
    }
  };

  const handleAcceptSOS = async (sosId) => {
    try {
      await api.put(`/sos/${sosId}/accept`);
      const socket = getSocket();
      socket?.emit('sos_accept', { sosId });
      toast.success('SOS qabul qilindi');
      router.push('/doctor/sos-requests');
    } catch {
      toast.error('Xato yuz berdi');
    }
  };

  const handleLogout = () => { clearAuth(); router.push('/login'); };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <div className="w-12 h-12 border-4 border-primary-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-gray-400 text-sm">Yuklanmoqda...</p>
      </div>
    </div>
  );

  const stats = [
    { label: "Jami qabullar", value: analytics?.appointments?.total ?? 0, icon: Calendar, bg: 'bg-blue-50', fg: 'text-blue-600', border: 'border-blue-100', sub: `Bu oy: ${analytics?.appointments?.thisMonth ?? 0}` },
    { label: "Bemorlar", value: analytics?.appointments?.total ?? 0, icon: Users, bg: 'bg-purple-50', fg: 'text-purple-600', border: 'border-purple-100', sub: `Bajarilgan: ${analytics?.appointments?.completed ?? 0}` },
    { label: "Oylik daromad", value: `${(analytics?.earnings?.thisMonth ?? 0).toLocaleString()} so'm`, icon: DollarSign, bg: 'bg-green-50', fg: 'text-green-600', border: 'border-green-100', sub: `Jami: ${(analytics?.earnings?.total ?? 0).toLocaleString()} so'm` },
    { label: "O'rtacha reyting", value: analytics?.reviews?.avgRating ? analytics.reviews.avgRating.toFixed(1) : '—', icon: Star, bg: 'bg-yellow-50', fg: 'text-yellow-500', border: 'border-yellow-100', sub: `${analytics?.reviews?.total ?? 0} ta sharh` },
  ];

  const navItems = [
    { href: '/doctor/dashboard', label: 'Bosh sahifa', icon: Home, active: true },
    { href: '/doctor/schedule', label: 'Jadval', icon: Calendar },
    { href: '/doctor/patients', label: 'Bemorlar', icon: Users },
    { href: '/doctor/analytics', label: 'Statistika', icon: BarChart2 },
    { href: '/doctor/sos-requests', label: "SOS so'rovlar", icon: Zap, alert: sosRequests.length > 0 },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 bg-black/30 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-gray-100 flex flex-col shadow-lg transform transition-transform duration-200 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:relative lg:translate-x-0 lg:shadow-none`}>
        {/* Logo */}
        <div className="flex items-center gap-2.5 px-6 py-5 border-b border-gray-100">
          <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
            <Heart className="w-4 h-4 text-white" />
          </div>
          <div>
            <span className="font-bold text-primary-700 text-lg">MediConnect</span>
            <span className="block text-xs text-primary-400">Shifokori paneli</span>
          </div>
        </div>

        {/* User + SOS toggle */}
        <div className="px-4 py-4 border-b border-gray-50 space-y-3">
          <div className="flex items-center gap-3 bg-primary-50 rounded-xl p-3">
            <div className="w-10 h-10 bg-primary-200 rounded-full flex items-center justify-center flex-shrink-0">
              <User className="w-5 h-5 text-primary-700" />
            </div>
            <div className="min-w-0">
              <p className="font-semibold text-gray-900 text-sm truncate">Dr. {user?.fullName}</p>
              <span className="text-xs bg-primary-100 text-primary-700 px-2 py-0.5 rounded-full">Shifokori</span>
            </div>
          </div>

          {/* SOS Toggle */}
          <button onClick={handleSosToggle}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl border-2 font-medium text-sm transition-all ${
              isAvailableSOS
                ? 'border-green-400 bg-green-50 text-green-700'
                : 'border-gray-200 bg-gray-50 text-gray-500 hover:border-gray-300'
            }`}>
            <span className="flex items-center gap-2">
              <Zap className={`w-4 h-4 ${isAvailableSOS ? 'text-green-600' : 'text-gray-400'}`} />
              {isAvailableSOS ? 'SOS: Mavjud' : 'SOS: Yoqish'}
            </span>
            <div className={`w-8 h-4 rounded-full transition-colors relative ${isAvailableSOS ? 'bg-green-500' : 'bg-gray-300'}`}>
              <div className={`absolute top-0.5 w-3 h-3 bg-white rounded-full shadow transition-all ${isAvailableSOS ? 'left-4' : 'left-0.5'}`} />
            </div>
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
          {navItems.map(({ href, label, icon: Icon, active, alert }) => (
            <Link key={href} href={href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                active
                  ? 'bg-primary-600 text-white shadow-sm'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}>
              <Icon className="w-4 h-4 flex-shrink-0" />
              <span className="flex-1">{label}</span>
              {alert && (
                <span className="bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                  {sosRequests.length}
                </span>
              )}
            </Link>
          ))}
        </nav>

        <div className="px-3 py-4 border-t border-gray-100">
          <button onClick={handleLogout}
            className="flex items-center gap-3 px-3 py-2.5 w-full text-sm text-gray-500 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all font-medium">
            <LogOut className="w-4 h-4" />
            Chiqish
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="bg-white border-b border-gray-100 sticky top-0 z-30 px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 rounded-lg hover:bg-gray-100 transition">
              <div className="space-y-1">
                <span className="block w-5 h-0.5 bg-gray-600" />
                <span className="block w-5 h-0.5 bg-gray-600" />
                <span className="block w-5 h-0.5 bg-gray-600" />
              </div>
            </button>
            <div className="hidden sm:block">
              <p className="text-sm font-semibold text-gray-800">{format(now, 'dd MMMM yyyy')}</p>
              <p className="text-xs text-gray-400">Bosh sahifa — Shifokori paneli</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <LanguageSwitcher />
            {sosRequests.length > 0 && (
              <Link href="/doctor/sos-requests"
                className="relative flex items-center gap-1.5 bg-red-500 hover:bg-red-600 text-white text-xs font-bold px-3 py-1.5 rounded-lg transition">
                <Zap className="w-3.5 h-3.5" />
                {sosRequests.length} SOS
                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-yellow-400 rounded-full animate-ping" />
              </Link>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">

          {/* Welcome */}
          <div className="relative overflow-hidden bg-gradient-to-br from-primary-600 via-primary-700 to-primary-900 rounded-2xl p-6 mb-6 text-white">
            <div className="absolute inset-0 opacity-10">
              <div className="absolute -right-8 -top-8 w-48 h-48 bg-white rounded-full" />
              <div className="absolute -right-4 -bottom-12 w-32 h-32 bg-white rounded-full" />
            </div>
            <div className="relative flex items-start justify-between">
              <div>
                <p className="text-primary-200 text-sm font-medium mb-1">{greeting}, Dr. 👨‍⚕️</p>
                <h1 className="text-2xl font-bold">{user?.fullName?.split(' ')[0]}</h1>
                <p className="text-primary-200 text-sm mt-1.5">Bugun {appointments.length} ta kutilayotgan qabul bor</p>
              </div>
              <div className="hidden sm:flex flex-col items-center bg-white/15 backdrop-blur rounded-2xl px-5 py-4 text-center">
                <Activity className="w-7 h-7 mb-1.5" />
                <p className="text-sm font-bold">{analytics?.appointments?.completed ?? 0}</p>
                <p className="text-xs text-primary-200">Bajarilgan</p>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {stats.map(({ label, value, icon: Icon, bg, fg, border, sub }) => (
              <div key={label} className={`bg-white rounded-xl p-4 border ${border} shadow-sm hover:shadow-md transition-shadow`}>
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${bg}`}>
                  <Icon className={`w-5 h-5 ${fg}`} />
                </div>
                <p className="text-xl font-bold text-gray-900 leading-tight">{value}</p>
                <p className="text-xs font-medium text-gray-600 mt-0.5">{label}</p>
                <p className="text-xs text-gray-400 mt-0.5">{sub}</p>
              </div>
            ))}
          </div>

          {/* Two columns */}
          <div className="grid lg:grid-cols-2 gap-6 mb-6">

            {/* Pending appointments */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="flex items-center justify-between px-5 py-4 border-b border-gray-50">
                <h3 className="font-semibold text-gray-900 flex items-center gap-2 text-sm">
                  <Clock className="w-4 h-4 text-blue-500" />
                  Kutilayotgan qabullar
                  {appointments.length > 0 && (
                    <span className="bg-blue-100 text-blue-700 text-xs font-bold px-2 py-0.5 rounded-full">{appointments.length}</span>
                  )}
                </h3>
                <Link href="/doctor/schedule" className="text-xs text-primary-600 hover:text-primary-700 flex items-center gap-0.5 font-medium">
                  Barchasi <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>
              <div className="p-4">
                {appointments.length === 0 ? (
                  <div className="text-center py-10">
                    <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center mx-auto mb-3">
                      <Calendar className="w-7 h-7 text-blue-300" />
                    </div>
                    <p className="text-sm font-medium text-gray-500">Kutilayotgan qabul yo'q</p>
                    <p className="text-xs text-gray-400 mt-1">Yangi qabullar bu yerda ko'rinadi</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {appointments.map((apt) => (
                      <div key={apt._id} className="flex items-center gap-3 p-3 bg-gray-50 hover:bg-blue-50 rounded-xl transition group">
                        <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center flex-shrink-0">
                          <User className="w-5 h-5 text-gray-600" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-sm text-gray-900 truncate">{apt.patientId?.fullName || '—'}</p>
                          <p className="text-xs text-gray-400 flex items-center gap-1 mt-0.5">
                            <Clock className="w-3 h-3" />
                            {apt.date ? format(new Date(apt.date), 'dd MMM') : '—'} • {apt.timeSlot?.startTime || '—'}
                            <span className="ml-1">
                              {apt.type === 'video'
                                ? <Video className="w-3 h-3 inline text-blue-500" />
                                : <MapPin className="w-3 h-3 inline text-green-500" />}
                            </span>
                          </p>
                        </div>
                        <div className="flex gap-1.5">
                          <button
                            onClick={() => handleConfirm(apt._id)}
                            disabled={confirmingId === apt._id}
                            className="p-1.5 bg-green-100 hover:bg-green-200 text-green-700 rounded-lg transition disabled:opacity-50"
                            title="Tasdiqlash">
                            <CheckCircle className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDecline(apt._id)}
                            className="p-1.5 bg-red-100 hover:bg-red-200 text-red-500 rounded-lg transition"
                            title="Bekor qilish">
                            <XCircle className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* SOS requests */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="flex items-center justify-between px-5 py-4 border-b border-gray-50">
                <h3 className="font-semibold text-gray-900 flex items-center gap-2 text-sm">
                  <Zap className="w-4 h-4 text-red-500" />
                  Faol SOS so'rovlar
                  {sosRequests.length > 0 && (
                    <span className="bg-red-100 text-red-700 text-xs font-bold px-2 py-0.5 rounded-full animate-pulse">{sosRequests.length}</span>
                  )}
                </h3>
                <Link href="/doctor/sos-requests" className="text-xs text-primary-600 hover:text-primary-700 flex items-center gap-0.5 font-medium">
                  Barchasi <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>
              <div className="p-4">
                {!isAvailableSOS && sosRequests.length === 0 ? (
                  <div className="text-center py-10">
                    <div className="w-14 h-14 bg-red-50 rounded-2xl flex items-center justify-center mx-auto mb-3">
                      <Zap className="w-7 h-7 text-red-300" />
                    </div>
                    <p className="text-sm font-medium text-gray-500">SOS mavjudligi o'chirilgan</p>
                    <p className="text-xs text-gray-400 mt-1 mb-4">Shoshilinch so'rovlarni qabul qilish uchun yoqing</p>
                    <button onClick={handleSosToggle}
                      className="inline-flex items-center gap-1.5 bg-green-500 hover:bg-green-600 text-white text-xs font-medium px-4 py-2 rounded-lg transition">
                      <Zap className="w-3.5 h-3.5" /> SOS yoqish
                    </button>
                  </div>
                ) : sosRequests.length === 0 ? (
                  <div className="text-center py-10">
                    <div className="w-14 h-14 bg-green-50 rounded-2xl flex items-center justify-center mx-auto mb-3">
                      <Shield className="w-7 h-7 text-green-400" />
                    </div>
                    <p className="text-sm font-medium text-gray-500">Faol SOS so'rov yo'q</p>
                    <p className="text-xs text-gray-400 mt-1">Siz mavjudsiz — yangi so'rovlar bu yerda ko'rinadi</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {sosRequests.map((sos) => (
                      <div key={sos._id || sos.sosId} className="p-3 bg-red-50 border border-red-200 rounded-xl">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1 min-w-0">
                            <span className={`inline-block text-xs font-bold px-2 py-0.5 rounded-full mb-1.5 ${
                              sos.urgencyLevel === 'emergency'
                                ? 'bg-red-200 text-red-800'
                                : 'bg-orange-200 text-orange-800'
                            }`}>
                              {sos.urgencyLevel?.toUpperCase()}
                            </span>
                            <p className="text-sm text-gray-700 leading-tight">{sos.symptoms?.slice(0, 90)}...</p>
                            <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                              <User className="w-3 h-3" />
                              {sos.patient?.name || sos.patientId?.fullName || "Noma'lum"}
                            </p>
                          </div>
                          <button
                            onClick={() => handleAcceptSOS(sos._id || sos.sosId)}
                            className="flex-shrink-0 bg-red-500 hover:bg-red-600 text-white text-xs font-bold px-3 py-2 rounded-lg transition">
                            Qabul
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Quick actions */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <h3 className="font-semibold text-gray-900 mb-4 text-sm">Tezkor harakatlar</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { label: 'Jadval sozlash', href: '/doctor/schedule', icon: Calendar, bg: 'bg-blue-50', fg: 'text-blue-600' },
                { label: "Bemorlar ro'yxati", href: '/doctor/patients', icon: Users, bg: 'bg-purple-50', fg: 'text-purple-600' },
                { label: 'Statistika', href: '/doctor/analytics', icon: TrendingUp, bg: 'bg-green-50', fg: 'text-green-600' },
                { label: "SOS so'rovlar", href: '/doctor/sos-requests', icon: Zap, bg: 'bg-red-50', fg: 'text-red-500' },
              ].map(({ label, href, icon: Icon, bg, fg }) => (
                <Link key={label} href={href}
                  className="flex flex-col items-center gap-2.5 p-4 rounded-xl bg-gray-50 hover:bg-gray-100 transition-all text-center group">
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${bg} group-hover:scale-110 transition-transform`}>
                    <Icon className={`w-5 h-5 ${fg}`} />
                  </div>
                  <span className="text-xs font-medium text-gray-700 leading-tight">{label}</span>
                </Link>
              ))}
            </div>
          </div>

        </main>
      </div>
    </div>
  );
}
