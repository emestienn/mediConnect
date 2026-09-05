'use client';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ChevronLeft, Heart, FileText, Calendar } from 'lucide-react';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import api from '../../../../lib/api';

export default function PatientDetailPage() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notes, setNotes] = useState('');
  const [formattingNotes, setFormattingNotes] = useState(false);
  const [formattedNotes, setFormattedNotes] = useState(null);

  useEffect(() => { fetchPatient(); }, [id]);

  const fetchPatient = async () => {
    try {
      const res = await api.get(`/patients/${id}`);
      setData(res.data.data);
    } catch { toast.error('Patient not found'); }
    finally { setLoading(false); }
  };

  const handleFormatNotes = async () => {
    if (!notes.trim()) { toast.error('Enter notes first'); return; }
    setFormattingNotes(true);
    try {
      const res = await api.post('/ai/format-notes', {
        rawNotes: notes,
        patientName: data?.user?.fullName,
        date: new Date().toLocaleDateString(),
      });
      setFormattedNotes(res.data.data);
    } catch { toast.error('Failed to format notes'); }
    finally { setFormattingNotes(false); }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full" /></div>;
  if (!data) return null;

  const { user, patient, appointments, prescriptions } = data;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-100 py-4">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-4">
          <Link href="/doctor/patients" className="text-gray-500 hover:text-primary-600"><ChevronLeft className="w-5 h-5" /></Link>
          <h1 className="text-xl font-bold text-gray-900">Patient: {user?.fullName}</h1>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="card">
          <div className="flex items-start gap-4">
            <img src={user?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.fullName || 'P')}&background=f3f4f6`}
              className="w-16 h-16 rounded-xl" alt="" />
            <div className="grid sm:grid-cols-3 gap-4 flex-1">
              <div><p className="text-xs text-gray-500">Email</p><p className="font-medium text-sm">{user?.email}</p></div>
              <div><p className="text-xs text-gray-500">Blood Type</p><p className="font-medium text-sm">{patient?.bloodType || '—'}</p></div>
              <div><p className="text-xs text-gray-500">Gender</p><p className="font-medium text-sm capitalize">{patient?.gender || '—'}</p></div>
              <div><p className="text-xs text-gray-500">Allergies</p><p className="font-medium text-sm">{patient?.allergies?.join(', ') || 'None'}</p></div>
              <div><p className="text-xs text-gray-500">Conditions</p><p className="font-medium text-sm">{patient?.chronicConditions?.join(', ') || 'None'}</p></div>
              <div><p className="text-xs text-gray-500">Medications</p><p className="font-medium text-sm">{patient?.currentMedications?.join(', ') || 'None'}</p></div>
            </div>
          </div>
        </div>

        <div className="card">
          <h3 className="font-semibold mb-4 flex items-center gap-2"><FileText className="w-4 h-4" /> AI-Powered Visit Notes</h3>
          <textarea className="input resize-none mb-3" rows={4} placeholder="Enter raw visit notes..."
            value={notes} onChange={(e) => setNotes(e.target.value)} />
          <button onClick={handleFormatNotes} disabled={formattingNotes}
            className="btn-primary text-sm py-2 px-4 flex items-center gap-2">
            {formattingNotes ? 'Formatting...' : '✨ Format with AI'}
          </button>
          {formattedNotes && (
            <div className="mt-4 p-4 bg-blue-50 rounded-xl space-y-3 text-sm">
              {Object.entries(formattedNotes).map(([key, value]) => (
                <div key={key}>
                  <p className="font-semibold text-blue-800 capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}:</p>
                  <p className="text-blue-700">{value}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {appointments?.length > 0 && (
          <div className="card">
            <h3 className="font-semibold mb-4 flex items-center gap-2"><Calendar className="w-4 h-4" /> Appointment History</h3>
            <div className="space-y-2">
              {appointments.map((apt) => (
                <div key={apt._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg text-sm">
                  <div>
                    <p className="font-medium">{format(new Date(apt.date), 'MMM d, yyyy')}</p>
                    <p className="text-gray-500 text-xs capitalize">{apt.type} · {apt.timeSlot?.startTime}</p>
                  </div>
                  <span className={`badge ${apt.status === 'completed' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>{apt.status}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
