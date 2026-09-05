'use client';
import { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Heart, Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../../lib/api';
import { setAuth } from '../../../lib/auth';
import { useLang } from '../../../components/shared/LanguageProvider';
import LanguageSwitcher from '../../../components/shared/LanguageSwitcher';

const SPECIALTIES_UZ = ['Kardiolog', 'Dermatolog', 'Nevropatolog', 'Ortoped', 'Pediatr',
  'Psixiatr', 'Ginekolog', 'Oftalmalog', 'LOR mutaxassisi', 'Gastroenterolog',
  'Pulmonolog', 'Urolog', 'Endokrinolog', 'Onkolog', 'Umumiy amaliyot shifokori'];

const SPECIALTIES_RU = ['Кардиолог', 'Дерматолог', 'Невролог', 'Ортопед', 'Педиатр',
  'Психиатр', 'Гинеколог', 'Офтальмолог', 'ЛОР', 'Гастроэнтеролог',
  'Пульмонолог', 'Уролог', 'Эндокринолог', 'Онколог', 'Врач общей практики'];

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { t, lang } = useLang();
  const a = t.auth;

  const defaultRole = searchParams.get('role') || 'patient';
  const defaultEmail = searchParams.get('email') || '';

  const [form, setForm] = useState({ email: defaultEmail, password: '', fullName: '', role: defaultRole, phone: '', specialty: '' });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);

  const specialties = lang === 'ru' ? SPECIALTIES_RU : SPECIALTIES_UZ;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/auth/register', form);
      const { user, accessToken, refreshToken } = data.data;
      setAuth(accessToken, refreshToken, user);
      toast.success(t.notifications.registerSuccess);
      if (user.role === 'doctor') router.push('/doctor/dashboard');
      else router.push('/patient/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || t.notifications.registerError);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-blue-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2">
            <div className="w-10 h-10 bg-primary-600 rounded-xl flex items-center justify-center">
              <Heart className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-bold text-primary-700">{t.appName}</span>
          </Link>
        </div>
        <div className="card">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">{a.createAccount}</h2>
              <p className="text-gray-500 text-sm">{a.joinMediConnect}</p>
            </div>
            <LanguageSwitcher />
          </div>

          <div className="flex rounded-lg bg-gray-100 p-1 mb-6">
            {['patient', 'doctor'].map((role) => (
              <button key={role} type="button"
                onClick={() => setForm({ ...form, role })}
                className={`flex-1 py-2 rounded-md text-sm font-medium transition ${form.role === role ? 'bg-white shadow text-primary-700' : 'text-gray-500'}`}>
                {role === 'patient' ? a.patientTab : a.doctorTab}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">{a.fullName}</label>
              <input className="input" type="text"
                value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} required />
            </div>
            <div>
              <label className="label">{a.email}</label>
              <input className="input" type="email"
                value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
            </div>
            <div>
              <label className="label">{a.phone}</label>
              <input className="input" type="tel"
                value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
            {form.role === 'doctor' && (
              <div>
                <label className="label">{a.specialty}</label>
                <select className="input" value={form.specialty} onChange={(e) => setForm({ ...form, specialty: e.target.value })} required>
                  <option value="">{a.selectSpecialty}</option>
                  {specialties.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            )}
            <div>
              <label className="label">{a.password}</label>
              <div className="relative">
                <input className="input pr-10" type={showPw ? 'text' : 'password'} placeholder={a.minPassword}
                  value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required minLength={6} />
                <button type="button" onClick={() => setShowPw(!showPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? a.creatingAccount : a.createAccount}
            </button>
          </form>
          <p className="text-center text-sm text-gray-500 mt-6">
            {a.alreadyHaveAccount}{' '}
            <Link href="/login" className="text-primary-600 font-medium hover:underline">{a.signInLink}</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full" /></div>}>
      <RegisterForm />
    </Suspense>
  );
}
