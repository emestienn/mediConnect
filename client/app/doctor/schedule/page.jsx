'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, Plus, Trash2, Save } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../../lib/api';
import { useLang } from '../../../components/shared/LanguageProvider';

const DEFAULT_SLOTS = [
  { startTime: '09:00', endTime: '09:30' },
  { startTime: '09:30', endTime: '10:00' },
  { startTime: '10:00', endTime: '10:30' },
  { startTime: '10:30', endTime: '11:00' },
  { startTime: '14:00', endTime: '14:30' },
  { startTime: '14:30', endTime: '15:00' },
];

export default function SchedulePage() {
  const { t } = useLang();
  const sc = t.schedule;

  const [workingHours, setWorkingHours] = useState(sc.days.map((_, i) => ({ day: i, slots: i >= 1 && i <= 5 ? DEFAULT_SLOTS : [] })));
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => { setLoading(false); }, []);

  const addSlot = (dayIdx) => {
    const updated = [...workingHours];
    updated[dayIdx].slots.push({ startTime: '09:00', endTime: '09:30' });
    setWorkingHours(updated);
  };

  const removeSlot = (dayIdx, slotIdx) => {
    const updated = [...workingHours];
    updated[dayIdx].slots.splice(slotIdx, 1);
    setWorkingHours([...updated]);
  };

  const updateSlot = (dayIdx, slotIdx, field, value) => {
    const updated = [...workingHours];
    updated[dayIdx].slots[slotIdx][field] = value;
    setWorkingHours([...updated]);
  };

  const toggleDay = (dayIdx) => {
    const updated = [...workingHours];
    updated[dayIdx].slots = updated[dayIdx].slots.length > 0 ? [] : [...DEFAULT_SLOTS];
    setWorkingHours([...updated]);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.put('/doctors/schedule', { workingHours, vacationDates: [] });
      toast.success(sc.saveSuccess);
    } catch { toast.error(t.notifications.saveError); }
    finally { setSaving(false); }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full" /></div>;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-100 py-4">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/doctor/dashboard" className="text-gray-500 hover:text-primary-600"><ChevronLeft className="w-5 h-5" /></Link>
            <h1 className="text-xl font-bold text-gray-900">{sc.title}</h1>
          </div>
          <button onClick={handleSave} disabled={saving}
            className="btn-primary flex items-center gap-2 py-2 px-4 text-sm">
            <Save className="w-4 h-4" /> {saving ? sc.saving : sc.saveSchedule}
          </button>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-4">
        {workingHours.map((daySchedule, dayIdx) => (
          <div key={dayIdx} className="card">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <button onClick={() => toggleDay(dayIdx)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${daySchedule.slots.length > 0 ? 'bg-primary-600' : 'bg-gray-300'}`}>
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${daySchedule.slots.length > 0 ? 'translate-x-6' : 'translate-x-1'}`} />
                </button>
                <h3 className="font-semibold text-gray-900">{sc.days[dayIdx]}</h3>
                <span className="text-xs text-gray-400">({sc.slots(daySchedule.slots.length)})</span>
              </div>
              {daySchedule.slots.length > 0 && (
                <button onClick={() => addSlot(dayIdx)} className="flex items-center gap-1 text-sm text-primary-600 hover:text-primary-700">
                  <Plus className="w-4 h-4" /> {sc.addSlot}
                </button>
              )}
            </div>

            {daySchedule.slots.length > 0 && (
              <div className="grid sm:grid-cols-2 gap-2">
                {daySchedule.slots.map((slot, slotIdx) => (
                  <div key={slotIdx} className="flex items-center gap-2 bg-gray-50 p-2 rounded-lg">
                    <input type="time" className="input text-sm py-1.5 flex-1" value={slot.startTime}
                      onChange={(e) => updateSlot(dayIdx, slotIdx, 'startTime', e.target.value)} />
                    <span className="text-gray-400 text-sm">—</span>
                    <input type="time" className="input text-sm py-1.5 flex-1" value={slot.endTime}
                      onChange={(e) => updateSlot(dayIdx, slotIdx, 'endTime', e.target.value)} />
                    <button onClick={() => removeSlot(dayIdx, slotIdx)} className="text-red-400 hover:text-red-600">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
