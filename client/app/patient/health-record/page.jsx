'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, Heart, FileText, Plus, X } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../../lib/api';
import { useLang } from '../../../components/shared/LanguageProvider';

export default function HealthRecordPage() {
  const { t } = useLang();
  const hr = t.healthRecord;

  const [record, setRecord] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({});
  const [allergyInput, setAllergyInput] = useState('');
  const [conditionInput, setConditionInput] = useState('');
  const [medInput, setMedInput] = useState('');

  useEffect(() => { fetchRecord(); }, []);

  const fetchRecord = async () => {
    try {
      const { data } = await api.get('/patients/health-record');
      setRecord(data.data);
      const p = data.data.patient || {};
      setForm({
        dateOfBirth: p.dateOfBirth ? p.dateOfBirth.split('T')[0] : '',
        gender: p.gender || '',
        bloodType: p.bloodType || '',
        allergies: p.allergies || [],
        chronicConditions: p.chronicConditions || [],
        currentMedications: p.currentMedications || [],
        emergencyContact: p.emergencyContact || {},
      });
    } catch { toast.error(t.notifications.loadError); }
    finally { setLoading(false); }
  };

  const handleSave = async () => {
    try {
      await api.put('/patients/profile', form);
      toast.success(hr.updateSuccess);
      setEditing(false);
      fetchRecord();
    } catch { toast.error(t.notifications.saveError); }
  };

  const addToList = (field, value, setter) => {
    if (!value.trim()) return;
    setForm((f) => ({ ...f, [field]: [...(f[field] || []), value.trim()] }));
    setter('');
  };

  const removeFromList = (field, idx) => {
    setForm((f) => ({ ...f, [field]: f[field].filter((_, i) => i !== idx) }));
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full" /></div>;

  const patient = record?.patient || {};
  const prescriptions = record?.prescriptions || [];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-100 py-4">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/patient/dashboard" className="text-gray-500 hover:text-primary-600"><ChevronLeft className="w-5 h-5" /></Link>
            <h1 className="text-xl font-bold text-gray-900">{hr.title}</h1>
          </div>
          <button onClick={() => editing ? handleSave() : setEditing(true)}
            className={editing ? 'btn-primary py-2 px-4 text-sm' : 'btn-outline py-2 px-4 text-sm'}>
            {editing ? hr.saveChanges : hr.editRecord}
          </button>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="card">
          <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2"><Heart className="w-5 h-5 text-red-500" /> {hr.basicInfo}</h3>
          <div className="grid sm:grid-cols-3 gap-4">
            {[
              { label: hr.dateOfBirth, field: 'dateOfBirth', type: 'date' },
              { label: hr.gender, field: 'gender', type: 'select', options: [['male', hr.genders.male], ['female', hr.genders.female], ['other', hr.genders.other]] },
              { label: hr.bloodType, field: 'bloodType', type: 'select', options: [['A+','A+'],['A-','A-'],['B+','B+'],['B-','B-'],['AB+','AB+'],['AB-','AB-'],['O+','O+'],['O-','O-']] },
            ].map(({ label, field, type, options }) => (
              <div key={field}>
                <p className="text-xs text-gray-500 mb-1">{label}</p>
                {editing ? (
                  type === 'select' ? (
                    <select className="input text-sm" value={form[field] || ''} onChange={(e) => setForm({ ...form, [field]: e.target.value })}>
                      <option value="">—</option>
                      {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                    </select>
                  ) : (
                    <input type={type} className="input text-sm" value={form[field] || ''} onChange={(e) => setForm({ ...form, [field]: e.target.value })} />
                  )
                ) : (
                  <p className="font-medium text-gray-900">{patient[field] || '—'}</p>
                )}
              </div>
            ))}
          </div>
        </div>

        {[
          { title: hr.allergies, field: 'allergies', input: allergyInput, setInput: setAllergyInput, placeholder: hr.addAllergy, color: 'bg-red-100 text-red-700' },
          { title: hr.conditions, field: 'chronicConditions', input: conditionInput, setInput: setConditionInput, placeholder: hr.addCondition, color: 'bg-orange-100 text-orange-700' },
          { title: hr.medications, field: 'currentMedications', input: medInput, setInput: setMedInput, placeholder: hr.addMedication, color: 'bg-blue-100 text-blue-700' },
        ].map(({ title, field, input, setInput, placeholder, color }) => (
          <div key={field} className="card">
            <h3 className="font-semibold text-gray-900 mb-3">{title}</h3>
            <div className="flex flex-wrap gap-2 mb-3">
              {(editing ? form[field] : patient[field] || []).map((item, i) => (
                <span key={i} className={`badge ${color} flex items-center gap-1`}>
                  {item}
                  {editing && <button onClick={() => removeFromList(field, i)}><X className="w-3 h-3" /></button>}
                </span>
              ))}
              {(editing ? form[field] : patient[field] || []).length === 0 && <p className="text-sm text-gray-400">{hr.none}</p>}
            </div>
            {editing && (
              <div className="flex gap-2">
                <input className="input text-sm flex-1" placeholder={placeholder} value={input} onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && addToList(field, input, setInput)} />
                <button onClick={() => addToList(field, input, setInput)} className="btn-outline text-sm py-2 px-3"><Plus className="w-4 h-4" /></button>
              </div>
            )}
          </div>
        ))}

        {prescriptions.length > 0 && (
          <div className="card">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2"><FileText className="w-5 h-5 text-green-500" /> {hr.recentPrescriptions}</h3>
            <div className="space-y-3">
              {prescriptions.map((p) => (
                <div key={p._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium text-sm">Dr. {p.doctorId?.fullName}</p>
                    <p className="text-xs text-gray-500">{p.diagnosis} · {new Date(p.issuedAt).toLocaleDateString()}</p>
                  </div>
                  <a href={`/api/prescriptions/${p._id}/pdf`} target="_blank" rel="noreferrer"
                    className="text-primary-600 hover:underline text-sm font-medium">{hr.downloadPDF}</a>
                </div>
              ))}
            </div>
          </div>
        )}

        {editing && (
          <div className="card">
            <h3 className="font-semibold text-gray-900 mb-4">{hr.emergencyContact}</h3>
            <div className="grid sm:grid-cols-3 gap-4">
              {[['name', hr.name], ['phone', hr.phone], ['relation', hr.relation]].map(([f, label]) => (
                <div key={f}>
                  <label className="label">{label}</label>
                  <input className="input text-sm" value={form.emergencyContact?.[f] || ''}
                    onChange={(e) => setForm({ ...form, emergencyContact: { ...form.emergencyContact, [f]: e.target.value } })} />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
