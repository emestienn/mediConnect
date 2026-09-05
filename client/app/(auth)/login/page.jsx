'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Heart, Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../../lib/api';
import { setAuth } from '../../../lib/auth';
import { useLang } from '../../../components/shared/LanguageProvider';
import LanguageSwitcher from '../../../components/shared/LanguageSwitcher';

export default function LoginPage() {
  const router = useRouter();
  const { t } = useLang();
  const a = t.auth;

  const [form, setForm] = useState({ email: '', password: '' });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/auth/login', form);
      const { user, accessToken, refreshToken } = data.data;
      setAuth(accessToken, refreshToken, user);
      toast.success(t.notifications.loginSuccess);
      if (user.role === 'doctor') router.push('/doctor/dashboard');
      else if (user.role === 'admin') router.push('/admin/dashboard');
      else router.push('/patient/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || t.notifications.loginError);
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
              <h2 className="text-2xl font-bold text-gray-900">{a.welcomeBack}</h2>
              <p className="text-gray-500 text-sm">{a.signInToAccount}</p>
            </div>
            <LanguageSwitcher />
          </div>
          <form onSubmit={handleSubmit} className="space-y-4 mt-4">
            <div>
              <label className="label">{a.email}</label>
              <input className="input" type="email" placeholder="you@example.com"
                value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
            </div>
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="label mb-0">{a.password}</label>
                <Link href="/forgot-password" className="text-xs text-primary-600 hover:underline">{a.forgotPassword}</Link>
              </div>
              <div className="relative">
                <input className="input pr-10" type={showPw ? 'text' : 'password'} placeholder="••••••••"
                  value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
                <button type="button" onClick={() => setShowPw(!showPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? a.signingIn : a.signIn}
            </button>
          </form>
          <p className="text-center text-sm text-gray-500 mt-6">
            {a.noAccount}{' '}
            <Link href="/register" className="text-primary-600 font-medium hover:underline">{a.createOne}</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
