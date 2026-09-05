'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Calendar, Video, Clock, ChevronLeft, Star, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import api from '../../../lib/api';
import { useLang } from '../../../components/shared/LanguageProvider';

const STATUS_STYLES = {
  pending: 'bg-yellow-100 text-yellow-700',
  confirmed: 'bg-blue-100 text-blue-700',
  completed: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
};

export default function AppointmentsPage() {
  const { t } = useLang();
  const ap = t.appointments;

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [reviewModal, setReviewModal] = useState(null);
  const [review, setReview] = useState({ rating: 5, comment: '' });

  useEffect(() => { fetchAppointments(); }, []);

  const fetchAppointments = async () => {
    try {
      const { data } = await api.get('/appointments');
      setAppointments(data.data || []);
    } catch { toast.error(t.notifications.loadError); }
    finally { setLoading(false); }
  };

  const handleCancel = async (id) => {
    if (!confirm(ap.cancelConfirm)) return;
    try {
      await api.put(`/appointments/${id}/cancel`, { reason: 'Patient cancelled' });
      toast.success(t.notifications.cancelSuccess);
      fetchAppointments();
    } catch (err) { toast.error(err.response?.data?.message || t.notifications.cancelError); }
  };

  const handleReview = async () => {
    try {
      await api.post(`/appointments/${reviewModal}/review`, review);
      toast.success(t.notifications.reviewSuccess);
      setReviewModal(null);
      fetchAppointments();
    } catch (err) { toast.error(err.response?.data?.message || t.notifications.reviewError); }
  };

  const filterLabels = { all: t.all, pending: ap.status.pending, confirmed: ap.status.confirmed, completed: ap.status.completed, cancelled: ap.status.cancelled };
  const filtered = filter === 'all' ? appointments : appointments.filter((a) => a.status === filter);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-100 py-4">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-4">
          <Link href="/patient/dashboard" className="text-gray-500 hover:text-primary-600">
            <ChevronLeft className="w-5 h-5" />
          </Link>
          <h1 className="text-xl font-bold text-gray-900">{ap.title}</h1>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex gap-2 mb-6 overflow-x-auto">
          {Object.entries(filterLabels).map(([s, label]) => (
            <button key={s} onClick={() => setFilter(s)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition ${filter === s ? 'bg-primary-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'}`}>
              {label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex justify-center py-20"><div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full" /></div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 text-gray-400">
            <Calendar className="w-16 h-16 mx-auto mb-4 opacity-20" />
            <p className="text-lg">{ap.noAppointments}</p>
            <Link href="/patient/doctors" className="text-primary-600 text-sm mt-2 inline-block">{ap.bookFirst}</Link>
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map((apt) => (
              <div key={apt._id} className="card">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <img src={apt.doctorId?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(apt.doctorId?.fullName || 'D')}&background=dbeafe&color=2563eb`}
                      className="w-12 h-12 rounded-xl object-cover" alt="" />
                    <div>
                      <h3 className="font-semibold text-gray-900">Dr. {apt.doctorId?.fullName}</h3>
                      <div className="flex flex-wrap gap-3 mt-1 text-sm text-gray-500">
                        <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{format(new Date(apt.date), 'dd.MM.yyyy')}</span>
                        <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{apt.timeSlot?.startTime}</span>
                        {apt.type === 'video' && <span className="flex items-center gap-1 text-blue-600"><Video className="w-3 h-3" />{ap.type.video}</span>}
                      </div>
                      {apt.symptoms && <p className="text-xs text-gray-400 mt-1 truncate max-w-xs">{ap.symptoms}: {apt.symptoms}</p>}
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <span className={`badge ${STATUS_STYLES[apt.status]}`}>{ap.status[apt.status]}</span>
                    <span className="text-sm font-bold text-gray-900">{apt.fee} so'm</span>
                    <span className={`badge ${apt.isPaid ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-500'}`}>{apt.isPaid ? ap.paid : ap.unpaid}</span>
                  </div>
                </div>

                {apt.doctorNotes && (
                  <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                    <p className="text-xs font-medium text-blue-700 mb-1">{ap.doctorNotes}:</p>
                    <p className="text-sm text-blue-800">{apt.doctorNotes}</p>
                  </div>
                )}

                <div className="flex gap-2 mt-4">
                  {apt.status === 'confirmed' && apt.type === 'video' && (
                    <Link href={`/patient/chat/${apt.doctorId?._id}?room=${apt.videoRoomId}`}
                      className="btn-primary text-sm py-1.5 px-4 flex items-center gap-1">
                      <Video className="w-3 h-3" /> {ap.joinCall}
                    </Link>
                  )}
                  {apt.status === 'completed' && !apt.prescriptionId && (
                    <button onClick={() => setReviewModal(apt._id)}
                      className="btn-outline text-sm py-1.5 px-4 flex items-center gap-1">
                      <Star className="w-3 h-3" /> {ap.leaveReview}
                    </button>
                  )}
                  {['pending', 'confirmed'].includes(apt.status) && (
                    <button onClick={() => handleCancel(apt._id)}
                      className="text-red-500 hover:text-red-700 text-sm flex items-center gap-1">
                      <X className="w-3 h-3" /> {ap.cancelAppointment}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {reviewModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md">
            <h3 className="text-lg font-bold mb-4">{ap.reviewTitle}</h3>
            <div className="mb-4">
              <label className="label">{ap.rating}</label>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button key={n} onClick={() => setReview({ ...review, rating: n })}>
                    <Star className={`w-8 h-8 ${n <= review.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`} />
                  </button>
                ))}
              </div>
            </div>
            <div className="mb-6">
              <label className="label">{ap.comment}</label>
              <textarea className="input resize-none" rows={3} placeholder={ap.commentPlaceholder}
                value={review.comment} onChange={(e) => setReview({ ...review, comment: e.target.value })} />
            </div>
            <div className="flex gap-3">
              <button onClick={() => setReviewModal(null)} className="btn-outline flex-1">{t.cancel}</button>
              <button onClick={handleReview} className="btn-primary flex-1">{ap.submitReview}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
