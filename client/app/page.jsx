'use client';
import Link from 'next/link';
import { useState } from 'react';
import { Heart, Shield, Clock, Star, ChevronRight, Video, MessageCircle, Brain, Zap } from 'lucide-react';
import { useLang } from '../components/shared/LanguageProvider';
import LanguageSwitcher from '../components/shared/LanguageSwitcher';

const SPECIALTIES_UZ = ['Kardiolog', 'Dermatolog', 'Nevropatolog', 'Pediatr', 'Psixiatr', 'Ginekolog', 'Ortoped', 'LOR mutaxassisi'];
const SPECIALTIES_RU = ['Кардиолог', 'Дерматолог', 'Невролог', 'Педиатр', 'Психиатр', 'Гинеколог', 'Ортопед', 'ЛОР'];

const TESTIMONIALS_UZ = [
  { name: 'Sarvinoz M.', text: 'Kardiolог bilan bir kunda maslahat oldim. Ajoyib platforma!', rating: 5 },
  { name: 'Jasur K.', text: 'SOS funksiyasi hayotimni saqlab qoldi. Shifokor daqiqalar ichida javob berdi.', rating: 5 },
  { name: 'Laylo T.', text: 'Foydalanish oson, professional shifokorlar va yaxshi AI belgi tekshiruvi.', rating: 5 },
];

const TESTIMONIALS_RU = [
  { name: 'Сарвиноз М.', text: 'Получила консультацию кардиолога в тот же день. Отличная платформа!', rating: 5 },
  { name: 'Жасур К.', text: 'Функция SOS спасла мне жизнь. Врач ответил за минуты.', rating: 5 },
  { name: 'Лайло Т.', text: 'Удобно, профессиональные врачи и отличная проверка симптомов ИИ.', rating: 5 },
];

export default function LandingPage() {
  const { t, lang } = useLang();
  const l = t.landing;
  const [email, setEmail] = useState('');

  const specialties = lang === 'ru' ? SPECIALTIES_RU : SPECIALTIES_UZ;
  const testimonials = lang === 'ru' ? TESTIMONIALS_RU : TESTIMONIALS_UZ;

  return (
    <div className="min-h-screen bg-white">
      <nav className="bg-white border-b border-gray-100 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
              <Heart className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-primary-700">{t.appName}</span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm text-gray-600">
            <a href="#features" className="hover:text-primary-600 transition">{l.nav.features}</a>
            <a href="#specialties" className="hover:text-primary-600 transition">{l.nav.specialties}</a>
            <a href="#how-it-works" className="hover:text-primary-600 transition">{l.nav.howItWorks}</a>
          </div>
          <div className="flex items-center gap-2">
            <LanguageSwitcher />
            <Link href="/login" className="text-sm font-medium text-gray-700 hover:text-primary-600 transition hidden sm:block">{t.login}</Link>
            <Link href="/register" className="btn-primary text-sm py-2 px-4">{t.register}</Link>
          </div>
        </div>
      </nav>

      <section className="relative bg-gradient-to-br from-primary-600 via-primary-700 to-blue-800 text-white py-24 overflow-hidden">
        <div className="absolute inset-0 bg-grid-white/5" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative">
          <div className="inline-flex items-center gap-2 bg-white/10 rounded-full px-4 py-1.5 text-sm mb-6">
            <Zap className="w-4 h-4" /> {l.hero.badge}
          </div>
          <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
            {l.hero.title}<br />
            <span className="text-blue-200">{l.hero.titleHighlight}</span>
          </h1>
          <p className="text-xl text-blue-100 mb-10 max-w-2xl mx-auto">{l.hero.description}</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/register" className="bg-white text-primary-700 hover:bg-blue-50 font-semibold py-3 px-8 rounded-lg transition flex items-center gap-2 justify-center">
              {l.hero.findDoctor} <ChevronRight className="w-4 h-4" />
            </Link>
            <Link href="/register?role=doctor" className="bg-white/10 hover:bg-white/20 border border-white/30 font-semibold py-3 px-8 rounded-lg transition">
              {l.hero.joinAsDoctor}
            </Link>
          </div>
          <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[['500+', l.stats.doctors], ['50 000+', l.stats.patients], ['98%', l.stats.satisfaction], ['24/7', l.stats.emergency]].map(([num, label]) => (
              <div key={label}>
                <div className="text-3xl font-bold">{num}</div>
                <div className="text-blue-200 text-sm mt-1">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="features" className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold text-gray-900">{l.features.title}</h2>
            <p className="text-gray-500 mt-3">{l.features.subtitle}</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: Video, key: 'video', color: 'text-blue-600 bg-blue-50' },
              { icon: Brain, key: 'ai', color: 'text-purple-600 bg-purple-50' },
              { icon: Zap, key: 'sos', color: 'text-red-600 bg-red-50' },
              { icon: Shield, key: 'secure', color: 'text-green-600 bg-green-50' },
              { icon: MessageCircle, key: 'chat', color: 'text-orange-600 bg-orange-50' },
              { icon: Clock, key: 'schedule', color: 'text-indigo-600 bg-indigo-50' },
              { icon: Heart, key: 'health', color: 'text-pink-600 bg-pink-50' },
              { icon: Star, key: 'prescription', color: 'text-yellow-600 bg-yellow-50' },
            ].map(({ icon: Icon, key, color }) => (
              <div key={key} className="card hover:shadow-md transition-shadow">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${color}`}>
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">{l.features[key].title}</h3>
                <p className="text-sm text-gray-500">{l.features[key].desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="how-it-works" className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold text-gray-900">{l.howItWorks.title}</h2>
            <p className="text-gray-500 mt-3">{l.howItWorks.subtitle}</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { step: '01', ...l.howItWorks.step1 },
              { step: '02', ...l.howItWorks.step2 },
              { step: '03', ...l.howItWorks.step3 },
            ].map(({ step, title, desc }) => (
              <div key={step} className="text-center">
                <div className="w-16 h-16 bg-primary-600 text-white rounded-2xl flex items-center justify-center text-xl font-bold mx-auto mb-6">{step}</div>
                <h3 className="text-xl font-semibold mb-3">{title}</h3>
                <p className="text-gray-500">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="specialties" className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900">{l.specialties.title}</h2>
            <p className="text-gray-500 mt-3">{l.specialties.subtitle}</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {specialties.map((specialty) => (
              <Link key={specialty} href={`/patient/doctors?specialty=${specialty}`}
                className="card text-center hover:border-primary-300 hover:shadow-md transition-all cursor-pointer group">
                <div className="w-12 h-12 bg-primary-50 rounded-xl mx-auto mb-3 flex items-center justify-center group-hover:bg-primary-100 transition">
                  <Heart className="w-6 h-6 text-primary-600" />
                </div>
                <p className="font-medium text-gray-700 text-sm">{specialty}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900">{l.testimonials.title}</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map((t) => (
              <div key={t.name} className="card">
                <div className="flex mb-3">
                  {[...Array(t.rating)].map((_, i) => <Star key={i} className="w-4 h-4 text-yellow-400 fill-yellow-400" />)}
                </div>
                <p className="text-gray-600 mb-4">"{t.text}"</p>
                <p className="font-semibold text-gray-900">{t.name}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 bg-primary-600 text-white">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">{l.cta.title}</h2>
          <p className="text-blue-100 mb-8">{l.cta.subtitle}</p>
          <div className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
              placeholder={l.cta.placeholder}
              className="flex-1 px-4 py-3 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-white" />
            <Link href={`/register${email ? `?email=${encodeURIComponent(email)}` : ''}`}
              className="bg-white text-primary-700 hover:bg-blue-50 font-semibold py-3 px-6 rounded-lg transition whitespace-nowrap">
              {l.cta.button}
            </Link>
          </div>
        </div>
      </section>

      <footer className="bg-gray-900 text-gray-400 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-sm">
          © 2024 MediConnect. Barcha huquqlar himoyalangan.
        </div>
      </footer>
    </div>
  );
}
