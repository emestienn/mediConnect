const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const MONGODB_URI = process.env.MONGODB_URI;

// ── Inline minimal schemas (avoid circular requires) ─────────────────────────
const userSchema = new mongoose.Schema({
  email: String, password: String, role: String, fullName: String,
  phone: { type: String, default: '' }, avatar: { type: String, default: '' },
  country: { type: String, default: '' }, city: { type: String, default: '' },
  isActive: { type: Boolean, default: true }, isVerified: { type: Boolean, default: false },
  refreshToken: String, telegramChatId: { type: Number, default: null },
}, { timestamps: true });

const doctorSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  specialty: String,
  bio: { type: String, default: '' },
  experience: { type: Number, default: 0 },
  languages: { type: [String], default: ['uz'] },
  consultationFee: { inPerson: { type: Number, default: 0 }, video: { type: Number, default: 0 } },
  consultationType: { type: [String], default: ['video', 'inPerson'] },
  workingHours: { type: Array, default: [] },
  vacationDates: { type: [Date], default: [] },
  isVerifiedDoctor: { type: Boolean, default: true },
  isOnline: { type: Boolean, default: false },
  isAvailableForSOS: { type: Boolean, default: false },
  rating: { type: Number, default: 0 },
  totalReviews: { type: Number, default: 0 },
  earnings: { total: { type: Number, default: 0 }, thisMonth: { type: Number, default: 0 } },
}, { timestamps: true });

const User = mongoose.models.User || mongoose.model('User', userSchema);
const Doctor = mongoose.models.Doctor || mongoose.model('Doctor', doctorSchema);

// ── Default working hours (Mon–Fri, 09:00–17:00, hourly slots) ───────────────
const makeSlots = () => {
  const slots = [];
  for (let h = 9; h < 17; h++) {
    slots.push({ startTime: `${String(h).padStart(2,'0')}:00`, endTime: `${String(h+1).padStart(2,'0')}:00` });
  }
  return slots;
};
const workingHours = [1,2,3,4,5].map(day => ({ day, slots: makeSlots() }));

// ── Doctor seed data ──────────────────────────────────────────────────────────
const DOCTORS = [
  {
    fullName: 'Sardor Yusupov',   email: 'sardor.yusupov@mediconnect.uz',  specialty: 'Kardiolog',
    experience: 12, rating: 4.9, totalReviews: 87,
    bio: 'Yurak-qon tomir kasalliklari bo\'yicha 12 yillik tajribaga ega mutaxassis. Toshkent tibbiyot akademiyasini a\'lo baholar bilan tamomlagan.',
    city: 'Toshkent', fee: { inPerson: 150000, video: 100000 },
  },
  {
    fullName: 'Nilufar Xasanova', email: 'nilufar.xasanova@mediconnect.uz', specialty: 'Pediatr',
    experience: 8, rating: 4.8, totalReviews: 134,
    bio: 'Bolalar salomatligi bo\'yicha mutaxassis. Chaqaloqlardan tortib o\'spirinlargacha keng ko\'lamli tibbiy yordam ko\'rsatadi.',
    city: 'Toshkent', fee: { inPerson: 120000, video: 80000 },
  },
  {
    fullName: 'Javlon Mirzayev',  email: 'javlon.mirzayev@mediconnect.uz',  specialty: 'Nevropatolog',
    experience: 15, rating: 4.7, totalReviews: 62,
    bio: 'Asab tizimi kasalliklari, migren, insult va boshqa nevrologik muammolar bo\'yicha yuqori malakali shifokor.',
    city: 'Samarqand', fee: { inPerson: 180000, video: 120000 },
  },
  {
    fullName: 'Zulfiya Qodiрова', email: 'zulfiya.qodirova@mediconnect.uz', specialty: 'Dermatolog',
    experience: 6, rating: 4.6, totalReviews: 95,
    bio: 'Teri kasalliklari, akne, ekzema va allergik reaktsiyalar bo\'yicha ixtisoslashgan. Zamonaviy usullar bilan ishlaydigan mutaxassis.',
    city: 'Toshkent', fee: { inPerson: 130000, video: 90000 },
  },
  {
    fullName: 'Bobur Rahimov',    email: 'bobur.rahimov@mediconnect.uz',    specialty: 'Ortoped',
    experience: 10, rating: 4.8, totalReviews: 48,
    bio: 'Tayanch-harakat tizimi kasalliklari, suyak sinishlari va bo\'g\'im muammolari bo\'yicha tajribali jarrohliq shifokori.',
    city: 'Farg\'ona', fee: { inPerson: 200000, video: 130000 },
  },
  {
    fullName: 'Malika Toshmatova',email: 'malika.toshmatova@mediconnect.uz',specialty: 'Ginekolog',
    experience: 9, rating: 4.9, totalReviews: 211,
    bio: 'Ayollar salomatligi, homiladorlik kuzatuvi va reproduktiv tibbiyot bo\'yicha ixtisoslashgan mutaxassis.',
    city: 'Toshkent', fee: { inPerson: 160000, video: 110000 },
  },
  {
    fullName: 'Sherzod Nazarov',  email: 'sherzod.nazarov@mediconnect.uz',  specialty: 'Gastroenterolog',
    experience: 7, rating: 4.5, totalReviews: 73,
    bio: 'Hazm tizimi kasalliklari, gastrit, yarali kolит va jigar kasalliklari bo\'yicha mutaxassis.',
    city: 'Toshkent', fee: { inPerson: 140000, video: 95000 },
  },
  {
    fullName: 'Dilorom Saidova',  email: 'dilorom.saidova@mediconnect.uz',  specialty: 'Endokrinolog',
    experience: 11, rating: 4.7, totalReviews: 56,
    bio: 'Qandli diabet, qalqonsimon bez kasalliklari va gormon buzilishlari bo\'yicha tajribali endokrinolog.',
    city: 'Toshkent', fee: { inPerson: 170000, video: 115000 },
  },
  {
    fullName: 'Alisher Yo\'ldoshev', email: 'alisher.yoldoshev@mediconnect.uz', specialty: 'Urolog',
    experience: 13, rating: 4.6, totalReviews: 41,
    bio: 'Siydik-tanosil tizimi kasalliklari, buyrak toshi va prostatit bo\'yicha ixtisoslashgan jarroh.',
    city: 'Namangan', fee: { inPerson: 190000, video: 125000 },
  },
  {
    fullName: 'Kamola Ergasheva',  email: 'kamola.ergasheva@mediconnect.uz',  specialty: 'Psixiatr',
    experience: 5, rating: 4.8, totalReviews: 38,
    bio: 'Ruhiy sog\'liq, depressiya, xavotir buzilishlari va uyqu muammolari bo\'yicha mutaxassis psixiatr va psixoterapevt.',
    city: 'Toshkent', fee: { inPerson: 200000, video: 150000 },
  },
];

async function seed() {
  await mongoose.connect(MONGODB_URI);
  console.log('Connected to MongoDB:', mongoose.connection.host);

  let created = 0, skipped = 0;

  for (const data of DOCTORS) {
    const exists = await User.findOne({ email: data.email });
    if (exists) { console.log(`  SKIP  ${data.fullName} (already exists)`); skipped++; continue; }

    const hashedPassword = await bcrypt.hash('doctor123', 10);
    const user = await User.create({
      email: data.email,
      password: hashedPassword,
      fullName: data.fullName,
      role: 'doctor',
      city: data.city,
      country: 'Uzbekistan',
      isActive: true,
    });

    await Doctor.create({
      userId: user._id,
      specialty: data.specialty,
      bio: data.bio,
      experience: data.experience,
      rating: data.rating,
      totalReviews: data.totalReviews,
      languages: ['uz', 'ru'],
      consultationFee: data.fee,
      consultationType: ['video', 'inPerson'],
      workingHours,
      isVerifiedDoctor: true,
      isAvailableForSOS: true,
    });

    console.log(`  ✓  ${data.fullName} — ${data.specialty}`);
    created++;
  }

  console.log(`\nDone: ${created} created, ${skipped} skipped.`);
  await mongoose.disconnect();
}

seed().catch((err) => { console.error(err); process.exit(1); });
