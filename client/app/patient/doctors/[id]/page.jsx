'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Star, MapPin, Video, Clock, ChevronLeft, Calendar } from 'lucide-react';
import toast from 'react-hot-toast';
import { format, addDays } from 'date-fns';
import api from '../../../../lib/api';
import { getUser } from '../../../../lib/auth';
import { useLang } from '../../../../components/shared/LanguageProvider';

export default function DoctorProfilePage() {
  const { id } = useParams();
  const router = useRouter();
  const user = getUser();
  const { t, lang } = useLang();
  const dp = t.doctorProfile;
  const dl = t.doctors;

  const DAYS_UZ = ['Yak', 'Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh'];
  const DAYS_RU = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
  const DAYS = lang === 'ru' ? DAYS_RU : DAYS_UZ;

  const [doctor, setDoctor] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [slots, setSlots] = useState([]);
  const [selectedDate, setSelectedDate] = useState(format(addDays(new Date(), 1), 'yyyy-MM-dd'));
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [appointmentType, setAppointmentType] = useState('video');
  const [symptoms, setSymptoms] = useState('');
  const [booking, setBooking] = useState(false);
  const [loading, setLoading] = useState(true);

  const dates = Array.from({ length: 14 }, (_, i) => addDays(new Date(), i + 1));

  useEffect(() => { fetchDoctor(); }, [id]);
  useEffect(() => { if (doctor) fetchSlots(); }, [selectedDate, doctor]);

  const fetchDoctor = async () => {
    try {
      const { data } = await api.get(`/doctors/${id}`);
      setDoctor(data.data.doctor);
      setReviews(data.data.reviews || []);
    } catch { toast.error(t.notifications.loadError); router.push('/patient/doctors'); }
    finally { setLoading(false); }
  };

  const fetchSlots = async () => {
    try {
      const { data } = await api.get(`/doctors/${id}/slots?date=${selectedDate}`);
      setSlots(data.data || []);
      setSelectedSlot(null);
    } catch { setSlots([]); }
  };

  const handleBook = async () => {
    if (!user) { router.push('/login'); return; }
    if (!selectedSlot) { toast.error(t.notifications.bookError); return; }
    setBooking(true);
    try {
      const doctorUser = doctor.userId;
      await api.post('/appointments', {
        doctorId: doctorUser._id,
        date: selectedDate,
        timeSlot: selectedSlot,
        type: appointmentType,
        symptoms,
      });
      toast.success(dp.bookSuccess);
      router.push('/patient/appointments');
    } catch (err) {
      toast.error(err.response?.data?.message || t.notifications.bookError);
    } finally { setBooking(false); }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full" /></div>;
  if (!doctor) return null;

  const docUser = doctor.userId || {};

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-100 py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link href="/patient/doctors" className="flex items-center gap-2 text-gray-500 hover:text-primary-600 text-sm">
            <ChevronLeft className="w-4 h-4" /> {dp.backToDoctors}
          </Link>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="card">
              <div className="flex items-start gap-6">
                <img src={docUser.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(docUser.fullName || 'D')}&background=dbeafe&color=2563eb&size=200`}
                  className="w-24 h-24 rounded-2xl object-cover" alt={docUser.fullName} />
                <div className="flex-1">
                  <h1 className="text-2xl font-bold text-gray-900">Dr. {docUser.fullName}</h1>
                  <p className="text-primary-600 font-medium">{doctor.specialty}</p>
                  <div className="flex flex-wrap gap-3 mt-2 text-sm text-gray-500">
                    <span className="flex items-center gap-1"><Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />{doctor.rating?.toFixed(1)} ({dl.reviews(doctor.totalReviews || 0)})</span>
                    <span>{dp.experience(doctor.experience)}</span>
                    {doctor.city && <span className="flex items-center gap-1"><MapPin className="w-4 h-4" />{doctor.city}</span>}
                  </div>
                  <div className="flex gap-2 mt-3">
                    {doctor.languages?.map((lng) => (
                      <span key={lng} className="badge bg-gray-100 text-gray-600">{lng}</span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {doctor.bio && (
              <div className="card">
                <h3 className="font-semibold text-gray-900 mb-3">{dp.about}</h3>
                <p className="text-gray-600 text-sm leading-relaxed">{doctor.bio}</p>
              </div>
            )}

            {doctor.education?.length > 0 && (
              <div className="card">
                <h3 className="font-semibold text-gray-900 mb-3">{dp.education}</h3>
                <div className="space-y-2">
                  {doctor.education.map((edu, i) => (
                    <div key={i} className="flex items-start gap-3">
                      <div className="w-2 h-2 rounded-full bg-primary-600 mt-2 flex-shrink-0" />
                      <div>
                        <p className="font-medium text-sm">{edu.degree}</p>
                        <p className="text-gray-500 text-sm">{edu.institution} · {edu.year}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {reviews.length > 0 && (
              <div className="card">
                <h3 className="font-semibold text-gray-900 mb-4">{dp.reviews}</h3>
                <div className="space-y-4">
                  {reviews.map((r) => (
                    <div key={r._id} className="border-b border-gray-100 pb-4 last:border-0">
                      <div className="flex items-center gap-2 mb-2">
                        <img src={`https://ui-avatars.com/api/?name=${encodeURIComponent(r.patientId?.fullName || 'P')}&size=32&background=f3f4f6`}
                          className="w-8 h-8 rounded-full" alt="" />
                        <div>
                          <p className="text-sm font-medium">{r.patientId?.fullName}</p>
                          <div className="flex">{[...Array(r.rating)].map((_, i) => <Star key={i} className="w-3 h-3 text-yellow-400 fill-yellow-400" />)}</div>
                        </div>
                      </div>
                      {r.comment && <p className="text-sm text-gray-600">{r.comment}</p>}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="space-y-4">
            <div className="card">
              <div className="flex gap-2 mb-4">
                {doctor.consultationType?.map((ct) => (
                  <button key={ct} onClick={() => setAppointmentType(ct)}
                    className={`flex-1 py-2 text-sm font-medium rounded-lg transition ${appointmentType === ct ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                    {ct === 'video' ? `📹 ${dl.video}` : `🏥 ${dl.inPerson}`}
                  </button>
                ))}
              </div>

              <div className="mb-1 text-sm font-medium text-gray-700">{dp.fee}: <span className="text-primary-600 font-bold">{appointmentType === 'video' ? doctor.consultationFee?.video : doctor.consultationFee?.inPerson} so'm</span></div>

              <div className="mt-4 mb-3">
                <label className="label">{dp.selectDate}</label>
                <div className="flex gap-2 overflow-x-auto pb-2">
                  {dates.map((date) => {
                    const dateStr = format(date, 'yyyy-MM-dd');
                    return (
                      <button key={dateStr} onClick={() => setSelectedDate(dateStr)}
                        className={`flex-shrink-0 flex flex-col items-center px-3 py-2 rounded-lg text-xs transition ${selectedDate === dateStr ? 'bg-primary-600 text-white' : 'bg-gray-100 hover:bg-gray-200 text-gray-600'}`}>
                        <span className="font-medium">{DAYS[date.getDay()]}</span>
                        <span>{date.getDate()}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mb-4">
                <label className="label">{dp.availableSlots}</label>
                {slots.length === 0 ? (
                  <p className="text-sm text-gray-400 text-center py-4">{dp.noSlots}</p>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    {slots.map((slot) => (
                      <button key={slot.startTime} onClick={() => setSelectedSlot(slot)}
                        className={`py-2 px-3 rounded-lg text-sm transition flex items-center gap-1 ${selectedSlot?.startTime === slot.startTime ? 'bg-primary-600 text-white' : 'bg-gray-100 hover:bg-gray-200 text-gray-700'}`}>
                        <Clock className="w-3 h-3" /> {slot.startTime}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="mb-4">
                <label className="label">{dp.symptomsLabel}</label>
                <textarea className="input resize-none" rows={3} placeholder={dp.symptomsPlaceholder}
                  value={symptoms} onChange={(e) => setSymptoms(e.target.value)} />
              </div>

              <button onClick={handleBook} disabled={booking || !selectedSlot}
                className="btn-primary w-full flex items-center justify-center gap-2">
                <Calendar className="w-4 h-4" />
                {booking ? dp.booking : dp.bookAppointment}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
