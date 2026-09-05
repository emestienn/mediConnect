'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, TrendingUp, DollarSign, Star, Calendar, Users } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../../lib/api';
import { useLang } from '../../../components/shared/LanguageProvider';

export default function AnalyticsPage() {
  const { t } = useLang();
  const an = t.analytics;

  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/doctors/analytics')
      .then(({ data }) => setAnalytics(data.data))
      .catch(() => toast.error(t.notifications.loadError))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full" /></div>;

  const stats = [
    { label: an.totalAppointments, value: analytics?.appointments?.total || 0, icon: Calendar, color: 'text-blue-600 bg-blue-50' },
    { label: an.thisMonth, value: analytics?.appointments?.thisMonth || 0, icon: TrendingUp, color: 'text-indigo-600 bg-indigo-50' },
    { label: an.completed, value: analytics?.appointments?.completed || 0, icon: Users, color: 'text-green-600 bg-green-50' },
    { label: an.pending, value: analytics?.appointments?.pending || 0, icon: Calendar, color: 'text-yellow-600 bg-yellow-50' },
    { label: an.totalEarnings, value: `${analytics?.earnings?.total || 0} so'm`, icon: DollarSign, color: 'text-emerald-600 bg-emerald-50' },
    { label: an.monthlyRevenue, value: `${analytics?.earnings?.thisMonth || 0} so'm`, icon: DollarSign, color: 'text-teal-600 bg-teal-50' },
    { label: an.totalReviews, value: analytics?.reviews?.total || 0, icon: Star, color: 'text-yellow-600 bg-yellow-50' },
    { label: an.avgRating, value: analytics?.reviews?.avgRating?.toFixed(1) || '—', icon: Star, color: 'text-orange-600 bg-orange-50' },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-100 py-4">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-4">
          <Link href="/doctor/dashboard" className="text-gray-500 hover:text-primary-600"><ChevronLeft className="w-5 h-5" /></Link>
          <h1 className="text-xl font-bold text-gray-900">{an.title}</h1>
        </div>
      </div>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="card">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center mb-3 ${color}`}>
                <Icon className="w-5 h-5" />
              </div>
              <div className="text-2xl font-bold text-gray-900">{value}</div>
              <div className="text-sm text-gray-500">{label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
