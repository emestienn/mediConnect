'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Calendar, FileText, Zap, Heart, Clock, ChevronRight, User, Star,
  Home, Stethoscope, Activity, Shield, Plus, LogOut, Bell, Pill,
  TrendingUp, Video, MapPin
} from 'lucide-react';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import api from '../../../lib/api';
import { getUser, clearAuth } from '../../../lib/auth';
import { useLang } from '../../../components/shared/LanguageProvider';
import LanguageSwitcher from '../../../components/shared/LanguageSwitcher';

export default function PatientDashboard() {
  const router = useRouter();
  const user = getUser();
  const { t } = useLang();

  const [appointments, setAppointments] = useState([]);
  const [healthRecord, setHealthRecord] = useState(null);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const now = new Date();
  const hour = now.getHours();
  const greeting = hour < 12 ? "Xayrli tong" : hour < 17 ? "Xayrli kun" : "Xayrli kech";

  useEffect(() => {
    if (!user || user.role !== 'patient') { router.push('/login'); return; }
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [apptRes, hrRes, docRes] = await Promise.all([
        api.get('/appointments?status=confirmed'),
        api.get('/patients/health-record').catch(() => ({ data: { data: null } })),
        api.get('/doctors?limit=4').catch(() => ({ data: { data: [] } })),
      ]);
      setAppointments(apptRes.data.data?.slice(0, 5) || []);
      setHealthRecord(hrRes.data.data);
      setDoctors(docRes.data.data || []);
    } catch {
      toast.error("Ma'lumotlarni yuklashda xato");
    } finally {
      setLoading(false);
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
    { label: "Navbatdagi qabullar", value: appointments.length, icon: Calendar, bg: 'bg-blue-50', fg: 'text-blue-600', border: 'border-blue-100' },
    { label: "Surunkali kasalliklar", value: healthRecord?.patient?.chronicConditions?.length || 0, icon: Heart, bg: 'bg-red-50', fg: 'text-red-500', border: 'border-red-100' },
    { label: "Faol retseptlar", value: healthRecord?.prescriptions?.length || 0, icon: Pill, bg: 'bg-green-50', fg: 'text-green-600', border: 'border-green-100' },
    { label: "Joriy dorilar", value: healthRecord?.patient?.currentMedications?.length || 0, icon: Activity, bg: 'bg-purple-50', fg: 'text-purple-600', border: 'border-purple-100' },
  ];

  const navItems = [
    { href: '/patient/dashboard', label: 'Bosh sahifa', icon: Home, active: true },
    { href: '/patient/doctors', label: 'Shifokorlar', icon: Stethoscope },
    { href: '/patient/appointments', label: 'Qabullar', icon: Calendar },
    { href: '/patient/health-record', label: 'Salomatlik kartasi', icon: FileText },
    { href: '/patient/sos', label: 'SOS Yordam', icon: Zap, alert: true },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar overlay on mobile */}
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
          <span className="font-bold text-primary-700 text-lg">MediConnect</span>
        </div>

        {/* User card */}
        <div className="px-4 py-4 border-b border-gray-50">
          <div className="flex items-center gap-3 bg-primary-50 rounded-xl p-3">
            <div className="w-10 h-10 bg-primary-200 rounded-full flex items-center justify-center flex-shrink-0">
              <User className="w-5 h-5 text-primary-700" />
            </div>
            <div className="min-w-0">
              <p className="font-semibold text-gray-900 text-sm truncate">{user?.fullName}</p>
              <span className="text-xs bg-primary-100 text-primary-700 px-2 py-0.5 rounded-full">Bemor</span>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
          {navItems.map(({ href, label, icon: Icon, active, alert }) => (
            <Link key={href} href={href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                active
                  ? 'bg-primary-600 text-white shadow-sm'
                  : alert
                  ? 'text-red-600 hover:bg-red-50'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}>
              <Icon className="w-4 h-4 flex-shrink-0" />
              <span className="flex-1">{label}</span>
              {alert && <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />}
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
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg hover:bg-gray-100 transition"
              aria-label="Menu">
              <div className="space-y-1">
                <span className="block w-5 h-0.5 bg-gray-600" />
                <span className="block w-5 h-0.5 bg-gray-600" />
                <span className="block w-5 h-0.5 bg-gray-600" />
              </div>
            </button>
            <div className="hidden sm:block">
              <p className="text-sm font-semibold text-gray-800">{format(now, 'dd MMMM yyyy')}</p>
              <p className="text-xs text-gray-400">Bosh sahifa</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <LanguageSwitcher />
            <Link href="/patient/sos"
              className="flex items-center gap-1.5 bg-red-500 hover:bg-red-600 text-white text-xs font-bold px-3 py-1.5 rounded-lg transition shadow-sm">
              <Zap className="w-3.5 h-3.5" /> SOS
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">

          {/* Welcome banner */}
          <div className="relative overflow-hidden bg-gradient-to-br from-primary-600 via-primary-700 to-primary-900 rounded-2xl p-6 mb-6 text-white">
            <div className="absolute inset-0 opacity-10">
              <div className="absolute -right-8 -top-8 w-48 h-48 bg-white rounded-full" />
              <div className="absolute -right-4 -bottom-12 w-32 h-32 bg-white rounded-full" />
            </div>
            <div className="relative flex items-center justify-between">
              <div>
                <p className="text-primary-200 text-sm font-medium mb-1">{greeting} 👋</p>
                <h1 className="text-2xl font-bold">{user?.fullName?.split(' ')[0]}</h1>
                <p className="text-primary-200 text-sm mt-1.5">Sizning salomatingiz — bizning maqsadimiz</p>
              </div>
              <div className="hidden sm:flex flex-col items-center bg-white/15 backdrop-blur rounded-2xl px-5 py-4 text-center">
                <Shield className="w-7 h-7 mb-1.5" />
                <p className="text-sm font-bold">Sog'lom</p>
                <p className="text-xs text-primary-200">holat</p>
              </div>
            </div>
          </div>

          {/* Stats grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {stats.map(({ label, value, icon: Icon, bg, fg, border }) => (
              <div key={label} className={`bg-white rounded-xl p-4 border ${border} shadow-sm hover:shadow-md transition-shadow`}>
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${bg}`}>
                  <Icon className={`w-5 h-5 ${fg}`} />
                </div>
                <p className="text-2xl font-bold text-gray-900">{value}</p>
                <p className="text-xs text-gray-500 mt-0.5 leading-tight">{label}</p>
              </div>
            ))}
          </div>

          {/* Two-column section */}
          <div className="grid lg:grid-cols-2 gap-6 mb-6">

            {/* Upcoming appointments */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="flex items-center justify-between px-5 py-4 border-b border-gray-50">
                <h3 className="font-semibold text-gray-900 flex items-center gap-2 text-sm">
                  <Calendar className="w-4 h-4 text-blue-500" />
                  Navbatdagi qabullar
                </h3>
                <Link href="/patient/appointments" className="text-xs text-primary-600 hover:text-primary-700 flex items-center gap-0.5 font-medium">
                  Barchasi <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>
              <div className="p-4">
                {appointments.length === 0 ? (
                  <div className="text-center py-10">
                    <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center mx-auto mb-3">
                      <Calendar className="w-7 h-7 text-blue-300" />
                    </div>
                    <p className="text-sm font-medium text-gray-500">Navbatdagi qabul yo'q</p>
                    <p className="text-xs text-gray-400 mt-1 mb-4">Shifokor topib, qabul band qiling</p>
                    <Link href="/patient/doctors"
                      className="inline-flex items-center gap-1.5 bg-primary-600 hover:bg-primary-700 text-white text-xs font-medium px-4 py-2 rounded-lg transition">
                      <Plus className="w-3.5 h-3.5" /> Qabul band qilish
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {appointments.map((apt) => (
                      <div key={apt._id} className="flex items-center gap-3 p-3 bg-gray-50 hover:bg-blue-50 rounded-xl transition group">
                        <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
                          <User className="w-5 h-5 text-primary-600" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-sm text-gray-900 truncate group-hover:text-primary-700 transition">
                            Dr. {apt.doctorId?.fullName || '—'}
                          </p>
                          <p className="text-xs text-gray-400 flex items-center gap-1 mt-0.5">
                            <Clock className="w-3 h-3" />
                            {apt.date ? format(new Date(apt.date), 'dd MMM') : '—'} • {apt.timeSlot?.startTime || '—'}
                          </p>
                        </div>
                        <div className={`flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-lg ${
                          apt.type === 'video' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'
                        }`}>
                          {apt.type === 'video' ? <Video className="w-3 h-3" /> : <MapPin className="w-3 h-3" />}
                          {apt.type === 'video' ? 'Video' : 'Offline'}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Featured doctors */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="flex items-center justify-between px-5 py-4 border-b border-gray-50">
                <h3 className="font-semibold text-gray-900 flex items-center gap-2 text-sm">
                  <Stethoscope className="w-4 h-4 text-green-500" />
                  Mavjud shifokorlar
                </h3>
                <Link href="/patient/doctors" className="text-xs text-primary-600 hover:text-primary-700 flex items-center gap-0.5 font-medium">
                  Barchasi <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>
              <div className="p-4">
                {doctors.length === 0 ? (
                  <div className="text-center py-10">
                    <div className="w-14 h-14 bg-green-50 rounded-2xl flex items-center justify-center mx-auto mb-3">
                      <Stethoscope className="w-7 h-7 text-green-300" />
                    </div>
                    <p className="text-sm font-medium text-gray-500">Hozircha shifokorlar yo'q</p>
                    <p className="text-xs text-gray-400 mt-1">Ro'yxatdan o'tgan shifokorlar bu yerda ko'rinadi</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {doctors.map((doc) => (
                      <Link key={doc._id} href={`/patient/doctors/${doc._id}`}
                        className="flex items-center gap-3 p-3 hover:bg-green-50 rounded-xl transition group">
                        <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                          <User className="w-5 h-5 text-green-700" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-sm text-gray-900 truncate group-hover:text-green-700 transition">
                            Dr. {doc.userId?.fullName || '—'}
                          </p>
                          <p className="text-xs text-gray-400">{doc.specialty}</p>
                        </div>
                        <div className="flex flex-col items-end gap-1">
                          <div className="flex items-center gap-0.5 text-xs text-yellow-600">
                            <Star className="w-3 h-3 fill-yellow-400 stroke-yellow-400" />
                            {doc.rating ? doc.rating.toFixed(1) : '5.0'}
                          </div>
                          {doc.consultationFee?.video > 0 && (
                            <span className="text-xs text-gray-400">{doc.consultationFee.video.toLocaleString()} so'm</span>
                          )}
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* SOS Banner */}
          <div className="relative overflow-hidden bg-gradient-to-r from-red-500 to-red-600 rounded-2xl p-5 mb-6 text-white">
            <div className="absolute right-0 top-0 w-24 h-24 bg-white/10 rounded-full -translate-y-6 translate-x-6" />
            <div className="relative flex items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center flex-shrink-0">
                  <Zap className="w-6 h-6" />
                </div>
                <div>
                  <p className="font-bold text-lg leading-tight">Shoshilinch yordam kerakmi?</p>
                  <p className="text-red-100 text-sm mt-0.5">AI belgi tekshiruvi yoki darhol shifokor bilan bog'laning</p>
                </div>
              </div>
              <Link href="/patient/sos"
                className="flex-shrink-0 bg-white text-red-600 hover:bg-red-50 font-bold text-sm py-3 px-6 rounded-xl transition shadow-sm">
                SOS
              </Link>
            </div>
          </div>

          {/* Quick actions */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <h3 className="font-semibold text-gray-900 mb-4 text-sm">Tezkor harakatlar</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { label: 'Shifokor topish', href: '/patient/doctors', icon: Stethoscope, bg: 'bg-blue-50', fg: 'text-blue-600' },
                { label: 'Qabul band qilish', href: '/patient/doctors', icon: Plus, bg: 'bg-green-50', fg: 'text-green-600' },
                { label: 'Salomatlik kartasi', href: '/patient/health-record', icon: FileText, bg: 'bg-purple-50', fg: 'text-purple-600' },
                { label: 'Belgilarni tekshirish', href: '/patient/sos', icon: TrendingUp, bg: 'bg-orange-50', fg: 'text-orange-600' },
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
