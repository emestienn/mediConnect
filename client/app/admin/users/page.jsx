'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, Trash2, Users } from 'lucide-react';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import api from '../../../lib/api';
import { useLang } from '../../../components/shared/LanguageProvider';

export default function AdminUsersPage() {
  const { t } = useLang();
  const u = t.adminPage.users;

  const [users, setUsers] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [page, setPage] = useState(1);

  useEffect(() => { fetchUsers(); }, [filter, page]);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 20 });
      if (filter) params.append('role', filter);
      const { data } = await api.get(`/admin/users?${params}`);
      setUsers(data.data || []);
      setTotal(data.pagination?.total || 0);
    } catch { toast.error(t.notifications.loadError); }
    finally { setLoading(false); }
  };

  const handleDelete = async (userId) => {
    if (!confirm(u.deleteConfirm)) return;
    try {
      await api.delete(`/admin/users/${userId}`);
      toast.success(t.notifications.saveSuccess);
      fetchUsers();
    } catch { toast.error(t.notifications.actionFailed); }
  };

  const ROLE_STYLES = { patient: 'bg-blue-100 text-blue-700', doctor: 'bg-green-100 text-green-700', admin: 'bg-red-100 text-red-700' };
  const ROLE_LABELS = { patient: t.patient, doctor: t.doctor, admin: t.admin };
  const FILTERS = [['', t.all], ['patient', t.patient], ['doctor', t.doctor], ['admin', t.admin]];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-100 py-4">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/admin/dashboard" className="text-gray-500 hover:text-primary-600"><ChevronLeft className="w-5 h-5" /></Link>
            <h1 className="text-xl font-bold text-gray-900">{u.title}</h1>
            <span className="text-sm text-gray-500">{u.total(total)}</span>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex gap-2 mb-6">
          {FILTERS.map(([role, label]) => (
            <button key={role} onClick={() => { setFilter(role); setPage(1); }}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition ${filter === role ? 'bg-primary-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'}`}>
              {label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex justify-center py-20"><div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full" /></div>
        ) : (
          <div className="card overflow-hidden p-0">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-left py-3 px-4 text-gray-500 font-medium">{u.user}</th>
                  <th className="text-left py-3 px-4 text-gray-500 font-medium">{u.role}</th>
                  <th className="text-left py-3 px-4 text-gray-500 font-medium">{u.joined}</th>
                  <th className="text-left py-3 px-4 text-gray-500 font-medium">{u.status}</th>
                  <th className="py-3 px-4" />
                </tr>
              </thead>
              <tbody>
                {users.map((usr) => (
                  <tr key={usr._id} className="border-t border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <img src={usr.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(usr.fullName)}&size=32&background=f3f4f6`}
                          className="w-8 h-8 rounded-full" alt="" />
                        <div>
                          <p className="font-medium">{usr.fullName}</p>
                          <p className="text-xs text-gray-400">{usr.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4"><span className={`badge ${ROLE_STYLES[usr.role]}`}>{ROLE_LABELS[usr.role] || usr.role}</span></td>
                    <td className="py-3 px-4 text-gray-500">{format(new Date(usr.createdAt), 'dd.MM.yyyy')}</td>
                    <td className="py-3 px-4"><span className={`badge ${usr.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>{usr.isActive ? u.active : u.inactive}</span></td>
                    <td className="py-3 px-4">
                      <button onClick={() => handleDelete(usr._id)} className="text-red-400 hover:text-red-600 transition">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {total > 20 && (
          <div className="flex justify-center gap-2 mt-6">
            <button disabled={page === 1} onClick={() => setPage(p => p - 1)} className="btn-outline text-sm py-2 px-4 disabled:opacity-50">{t.doctors.previous}</button>
            <span className="py-2 px-4 text-sm text-gray-600">{t.doctors.page(page)}</span>
            <button disabled={page * 20 >= total} onClick={() => setPage(p => p + 1)} className="btn-outline text-sm py-2 px-4 disabled:opacity-50">{t.doctors.next}</button>
          </div>
        )}
      </div>
    </div>
  );
}
