'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, Users, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../../lib/api';
import { useLang } from '../../../components/shared/LanguageProvider';

export default function PatientsPage() {
  const { t } = useLang();
  const p = t.patients;

  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => { fetchPatients(); }, []);

  const fetchPatients = async () => {
    try {
      const { data } = await api.get('/patients/my-patients');
      setPatients(data.data || []);
    } catch { toast.error(t.notifications.loadError); }
    finally { setLoading(false); }
  };

  const filtered = patients.filter((pt) =>
    pt.fullName?.toLowerCase().includes(search.toLowerCase()) ||
    pt.email?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-100 py-4">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-4">
          <Link href="/doctor/dashboard" className="text-gray-500 hover:text-primary-600"><ChevronLeft className="w-5 h-5" /></Link>
          <h1 className="text-xl font-bold text-gray-900">{p.title}</h1>
          <span className="text-sm text-gray-500">{p.total(patients.length)}</span>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="relative mb-6">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input className="input pl-10" placeholder={p.searchPlaceholder} value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>

        {loading ? (
          <div className="flex justify-center py-20"><div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full" /></div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 text-gray-400">
            <Users className="w-16 h-16 mx-auto mb-4 opacity-20" />
            <p className="text-lg">{p.noPatients}</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((patient) => (
              <Link key={patient._id} href={`/doctor/patients/${patient._id}`} className="card hover:shadow-md transition-shadow">
                <div className="flex items-center gap-3">
                  <img src={patient.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(patient.fullName)}&background=f3f4f6`}
                    className="w-12 h-12 rounded-full object-cover" alt="" />
                  <div>
                    <p className="font-medium text-gray-900">{patient.fullName}</p>
                    <p className="text-sm text-gray-500">{patient.email}</p>
                    {patient.city && <p className="text-xs text-gray-400">{patient.city}</p>}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
