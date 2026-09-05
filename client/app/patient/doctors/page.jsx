'use client';
import { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Search, Star, Video, MapPin, Heart } from 'lucide-react';
import api from '../../../lib/api';
import { useLang } from '../../../components/shared/LanguageProvider';

const SPECIALTIES_UZ = ['Kardiolog', 'Dermatolog', 'Nevropatolog', 'Ortoped', 'Pediatr',
  'Psixiatr', 'Ginekolog', 'Oftalmalog', 'LOR mutaxassisi', 'Gastroenterolog', 'Umumiy amaliyot'];
const SPECIALTIES_RU = ['Кардиолог', 'Дерматолог', 'Невролог', 'Ортопед', 'Педиатр',
  'Психиатр', 'Гинеколог', 'Офтальмолог', 'ЛОР', 'Гастроэнтеролог', 'Врач общей практики'];

function DoctorCard({ doctor, t }) {
  const dl = t.doctors;
  const user = doctor.userId || {};
  return (
    <div className="card hover:shadow-md transition-shadow">
      <div className="flex items-start gap-4">
        <img
          src={user.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.fullName || 'Doctor')}&background=dbeafe&color=2563eb`}
          alt={user.fullName}
          className="w-16 h-16 rounded-xl object-cover flex-shrink-0"
        />
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-gray-900">Dr. {user.fullName}</h3>
          <p className="text-primary-600 text-sm font-medium">{doctor.specialty}</p>
          <div className="flex items-center gap-3 mt-1 text-xs text-gray-500">
            <span className="flex items-center gap-1"><Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />{doctor.rating?.toFixed(1) || '0.0'} ({dl.reviews(doctor.totalReviews || 0)})</span>
            {doctor.city && <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{doctor.city}</span>}
            <span>{dl.exp(doctor.experience || 0)}</span>
          </div>
        </div>
      </div>
      <div className="flex items-center gap-2 mt-4">
        {doctor.consultationType?.includes('video') && (
          <span className="badge bg-blue-100 text-blue-700 flex items-center gap-1">
            <Video className="w-3 h-3" /> {dl.video}
          </span>
        )}
        {doctor.consultationType?.includes('in-person') && (
          <span className="badge bg-green-100 text-green-700">{dl.inPerson}</span>
        )}
        {doctor.isOnline && <span className="badge bg-emerald-100 text-emerald-700">{dl.online}</span>}
      </div>
      <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100">
        <div>
          <span className="text-sm text-gray-500">{t.from} </span>
          <span className="font-bold text-gray-900">{doctor.consultationFee?.video || 0} so'm</span>
        </div>
        <Link href={`/patient/doctors/${doctor._id}`} className="btn-primary text-sm py-2 px-4">
          {dl.bookNow}
        </Link>
      </div>
    </div>
  );
}

function DoctorsList() {
  const searchParams = useSearchParams();
  const { t, lang } = useLang();
  const dl = t.doctors;
  const specialties = [t.all, ...(lang === 'ru' ? SPECIALTIES_RU : SPECIALTIES_UZ)];

  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({
    specialty: searchParams.get('specialty') || '',
    city: '', type: '', search: '',
  });

  useEffect(() => { fetchDoctors(); }, [filters, page]);

  const fetchDoctors = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 12 });
      if (filters.specialty && filters.specialty !== t.all) params.append('specialty', filters.specialty);
      if (filters.city) params.append('city', filters.city);
      if (filters.type) params.append('type', filters.type);
      const { data } = await api.get(`/doctors?${params}`);
      setDoctors(data.data || []);
      setTotal(data.pagination?.total || 0);
    } catch { setDoctors([]); } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-100 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 mb-4">
            <Link href="/patient/dashboard" className="text-gray-500 hover:text-primary-600 text-sm">{t.appName}</Link>
            <span className="text-gray-300">/</span>
            <span className="text-gray-900 text-sm font-medium">{dl.title}</span>
          </div>
          <div className="relative max-w-xl">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input className="input pl-10" placeholder={dl.searchPlaceholder}
              value={filters.search} onChange={(e) => setFilters({ ...filters, search: e.target.value })} />
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex gap-2 overflow-x-auto pb-2 mb-6">
          {specialties.map((s) => (
            <button key={s} onClick={() => { setFilters({ ...filters, specialty: s === t.all ? '' : s }); setPage(1); }}
              className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition ${(filters.specialty === s || (s === t.all && !filters.specialty)) ? 'bg-primary-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'}`}>
              {s}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-4 mb-6">
          <div className="flex gap-3">
            <select className="input w-auto text-sm" value={filters.type} onChange={(e) => { setFilters({ ...filters, type: e.target.value }); setPage(1); }}>
              <option value="">{dl.allTypes}</option>
              <option value="video">{dl.video}</option>
              <option value="in-person">{dl.inPerson}</option>
            </select>
            <input className="input w-auto text-sm" placeholder={dl.cityPlaceholder} value={filters.city}
              onChange={(e) => { setFilters({ ...filters, city: e.target.value }); setPage(1); }} />
          </div>
          <span className="text-sm text-gray-500 ml-auto">{dl.found(total)}</span>
        </div>

        {loading ? (
          <div className="flex justify-center py-20"><div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full" /></div>
        ) : doctors.length === 0 ? (
          <div className="text-center py-20 text-gray-400">
            <Heart className="w-16 h-16 mx-auto mb-4 opacity-20" />
            <p className="text-lg">{dl.noFound}</p>
            <p className="text-sm mt-1">{dl.noFoundDesc}</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {doctors.map((doctor) => <DoctorCard key={doctor._id} doctor={doctor} t={t} />)}
          </div>
        )}

        {total > 12 && (
          <div className="flex justify-center gap-2 mt-8">
            <button disabled={page === 1} onClick={() => setPage(p => p - 1)} className="btn-outline text-sm py-2 px-4 disabled:opacity-50">{dl.previous}</button>
            <span className="py-2 px-4 text-sm text-gray-600">{dl.page(page)}</span>
            <button disabled={page * 12 >= total} onClick={() => setPage(p => p + 1)} className="btn-outline text-sm py-2 px-4 disabled:opacity-50">{dl.next}</button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function DoctorsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full" /></div>}>
      <DoctorsList />
    </Suspense>
  );
}
