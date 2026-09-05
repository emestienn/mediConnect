/**
 * AI Service — works WITHOUT any API key.
 * Uses rule-based logic for symptom checking, note formatting, and specialist suggestion.
 * To enable real AI: set GEMINI_API_KEY in .env (Google Gemini is free at ai.google.dev)
 */

// ─── Optional Gemini integration ─────────────────────────────────────────────
let gemini = null;
if (process.env.GEMINI_API_KEY) {
  try {
    const { GoogleGenerativeAI } = require('@google/generative-ai');
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    gemini = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    console.log('AI: Google Gemini enabled');
  } catch {
    console.log('AI: @google/generative-ai not installed, using rule-based AI');
  }
} else {
  console.log('AI: No GEMINI_API_KEY set — using built-in rule-based AI (works offline)');
}

const askGemini = async (prompt) => {
  if (!gemini) return null;
  try {
    const result = await gemini.generateContent(prompt);
    const text = result.response.text().trim();
    const match = text.match(/\{[\s\S]*\}/);
    return match ? JSON.parse(match[0]) : null;
  } catch (err) {
    console.error('Gemini error:', err.message);
    return null;
  }
};

// ─── Rule-based symptom → condition map ──────────────────────────────────────
const SYMPTOM_RULES = [
  {
    keywords: ['yurak', 'ko\'krak', 'chest', 'heart', 'palpitation', 'pulse', 'pressure', 'bosim', 'infarkt'],
    conditions: ["Yurak aritmiyasi", "Ko'krak og'rig'i", "Arterial gipertenziya", "Stenokardiya"],
    specialist: 'Kardiolog',
    urgency: 'urgent',
    advice: ["Dam oling va chuqur nafas oling", "Qahva va spirtli ichimliklardan saqlaning", "Qon bosimingizni o'lchang"],
    redFlags: ["Nafas qisilishi", "Chap qo'lga tarqaluvchi og'riq", "Hushdan ketish"],
  },
  {
    keywords: ['bosh', 'head', 'migrain', 'headache', "bosh og'riq", 'golova', 'skull', 'temple'],
    conditions: ["Migren", "Gipotonik og'riq", "Zo'riqish bosh og'rig'i", "Arterial bosim o'zgarishi"],
    specialist: 'Nevropatolog',
    urgency: 'routine',
    advice: ["Qorong'i, sokin xonada yoting", "Ko'p suv iching", "Ekrandan uzoqroq bo'ling"],
    redFlags: ["To'satdan juda kuchli bosh og'rig'i", "Ko'rish buzilishi", "Nutq buzilishi"],
  },
  {
    keywords: ['teri', 'skin', 'toshmalar', 'rash', 'qichish', 'itch', 'dermatit', 'acne', "ko'karishlar"],
    conditions: ["Dermatit", "Allergik reaktsiya", "Ekzema", "Psoriaz"],
    specialist: 'Dermatolog',
    urgency: 'routine',
    advice: ["Zararlanган joyni tirnamaslik", "Gipоallergik sovun ishlating", "Quruq saqlang"],
    redFlags: ["Shish va nafas qisilishi bilan birga", "Tez tarqaluvchi toshmalar", "Isitma bilan birga"],
  },
  {
    keywords: ['nafas', 'breath', "o'pka", 'lung', 'yo\'tal', 'cough', 'astma', 'asthma', 'bronxit'],
    conditions: ["Bronxial astma", "Bronxit", "Pnevmoniya", "OQUA"],
    specialist: "O'pka shifokori (Pulmonolog)",
    urgency: 'urgent',
    advice: ["Toza havoda bo'ling", "Changli joylardan saqlaning", "Issiq suv bug'ini nafas oling"],
    redFlags: ["Qon aralash balg'am", "Ko'k rangga kirish", "Nafas olish imkonsizligi"],
  },
  {
    keywords: ['qorin', "ich", 'stomach', 'belly', 'nauzea', 'ko\'ngil aynash', 'qusish', 'vomit', 'diare', 'ich ketish'],
    conditions: ["Gastrit", "Irritabel ichak sindromi", "Oziq-ovqat zahарlanishi", "Xoletsistit"],
    specialist: 'Gastroenterolog',
    urgency: 'routine',
    advice: ["Engil ovqat yeying", "Ko'p suv iching", "Spirtli va achishtiruvchi ovqatlardan saqlaning"],
    redFlags: ["Qon aralash qusish", "Kuchli keskin qorin og'rig'i", "Qorin qattiqlashishi"],
  },
  {
    keywords: ['isitma', 'temperatura', 'fever', 'temperature', 'temperature', 'gripp', 'flu', 'shamollash', 'cold', 'ORZ'],
    conditions: ["Gripp", "ORZ (shamollash)", "COVID-19", "Bakterial infeksiya"],
    specialist: 'Terapevt (Umumiy shifokori)',
    urgency: 'routine',
    advice: ["Ko'p suv iching", "Dam oling", "Paratsetamol qabul qiling (38.5°C dan yuqori bo'lsa)"],
    redFlags: ["39.5°C dan yuqori isitma", "Nafas qisilishi", "Yo'ldan ketish"],
  },
  {
    keywords: ['bo\'g\'im', 'joint', 'suyak', 'bone', 'orqa', 'back', 'bel', 'umurtqa', 'artrit', 'arthritis'],
    conditions: ["Artrit", "Osteoxondroz", "Bel og'rig'i sindromi", "Podagra"],
    specialist: 'Ortoped',
    urgency: 'routine',
    advice: ["Uy haroratida yuring", "Og'riqli joyga issiq kompres qo'ying", "Og'ir yuklamalardan saqlaning"],
    redFlags: ["Bo'g'im shishishi va qizarishi", "Harakat qilishning mutlaq imkonsizligi", "Isitma bilan birga"],
  },
  {
    keywords: ['ko\'z', 'eye', 'vision', "ko'rish", 'ko\'rish', 'conjunctivit', 'glaukoma'],
    conditions: ["Konyunktivit", "Katarakta", "Glaukoma", "Ko'rish keskinligining pasayishi"],
    specialist: 'Oftalмolog (Ko\'z shifokori)',
    urgency: 'routine',
    advice: ["Ko'zni ishqalamaslik", "Ko'z tomchilarini ishlating", "Yorqin nurdan saqlaning"],
    redFlags: ["To'satdan ko'rish yo'qolishi", "Kuchli ko'z og'rig'i", "Ko'z oldida qora dog'lar"],
  },
  {
    keywords: ['ruhiy', 'stress', 'depressiya', 'depression', 'anxiety', "xavotir", "uxlay olmayapman", 'sleep', 'uyqu', 'panic'],
    conditions: ["Depressiya", "Tashvish buzilishi (Anxiety)", "Uyqu buzilishi", "Stress"],
    specialist: 'Psixiatr / Psixolog',
    urgency: 'routine',
    advice: ["Muntazam uyqu rejimini saqlang", "Sport bilan shug'ullaning", "Yaqinlaringiz bilan suhbatlashing"],
    redFlags: ["O'ziga zarar yetkazish fikrlari", "Reallikdan uzilish", "Uzoq davom etuvchi hissiyotsizlik"],
  },
  {
    keywords: ['siydik', 'urine', 'buyrak', 'kidney', 'prostat', 'qovuq', 'bladder', 'achishish', 'frequent urination'],
    conditions: ["Sistitit", "Pielonefrit", "Buyrak toshi", "Prostatit"],
    specialist: 'Urolog',
    urgency: 'urgent',
    advice: ["Ko'p suv iching", "Issiq joyda yoting", "Spirtli ichimliklardan saqlaning"],
    redFlags: ["Qon aralash siydik", "Qorin pastida kuchli og'riq", "Isitma bilan birga"],
  },
];

const DEFAULT_RULE = {
  conditions: ["Aniqlanmagan holat", "Umumiy og'riq sindromi"],
  specialist: 'Terapevt (Umumiy shifokori)',
  urgency: 'routine',
  advice: ["Ko'p dam oling", "Suv ko'proq iching", "Shifokor ko'rigiga boring"],
  redFlags: ["Holat yomonlashsa", "Isitma ko'tarilsa", "Kuchli og'riq paydo bo'lsa"],
};

const matchRuleBySymptoms = (symptoms) => {
  const lower = symptoms.toLowerCase();
  let bestMatch = null;
  let bestScore = 0;

  for (const rule of SYMPTOM_RULES) {
    const score = rule.keywords.filter((kw) => lower.includes(kw.toLowerCase())).length;
    if (score > bestScore) { bestScore = score; bestMatch = rule; }
  }

  return bestScore > 0 ? bestMatch : DEFAULT_RULE;
};

const URGENCY_KEYWORDS = {
  emergency: ['hushdan ketdi', 'nafas olmayapti', "yurak to'xtadi", 'qon ketmoqda', 'unconscious', 'not breathing', 'cardiac arrest'],
  urgent: ["kuchli og'riq", 'severe pain', 'yuqori isitma', 'high fever', '39', '40', 'nafas qisilishi', 'chest pain'],
};

const detectUrgency = (symptoms, ruleUrgency) => {
  const lower = symptoms.toLowerCase();
  if (URGENCY_KEYWORDS.emergency.some((kw) => lower.includes(kw))) return 'emergency';
  if (URGENCY_KEYWORDS.urgent.some((kw) => lower.includes(kw))) return 'urgent';
  return ruleUrgency || 'routine';
};

// ─── Public API ───────────────────────────────────────────────────────────────
const symptomCheck = async ({ symptoms, age, gender, conditions }) => {
  // Try Gemini first if available
  if (gemini) {
    const prompt = `Siz tibbiy yordamchisiz. Bemor belgilarini tahlil qiling.
Bemor: yoshi ${age || '?'}, jinsi ${gender || '?'}, mavjud kasalliklari: ${conditions?.join(', ') || 'yo\'q'}.
Belgilari: "${symptoms}"

Faqat JSON formatda javob bering:
{
  "possibleConditions": ["holat1", "holat2", "holat3"],
  "urgencyLevel": "routine" yoki "urgent" yoki "emergency",
  "recommendedSpecialist": "mutaxassis nomi",
  "selfCareAdvice": ["maslahat1", "maslahat2", "maslahat3"],
  "redFlags": ["ogohlantirish1", "ogohlantirish2"],
  "disclaimer": "Bu shifokor tashxisi emas. Albatta mutaxassisga murojaat qiling."
}`;
    const result = await askGemini(prompt);
    if (result) return result;
  }

  // Fallback: rule-based
  const rule = matchRuleBySymptoms(symptoms);
  const urgency = detectUrgency(symptoms, rule.urgency);

  return {
    possibleConditions: rule.conditions,
    urgencyLevel: urgency,
    recommendedSpecialist: rule.specialist,
    selfCareAdvice: rule.advice,
    redFlags: rule.redFlags,
    disclaimer: "Bu tizim tibbiy tashxis qo'ymaydi. Albatta mutaxassis shifokorga murojaat qiling.",
  };
};

const formatNotes = async ({ rawNotes, patientName, date }) => {
  if (gemini) {
    const prompt = `Siz tibbiy kotibsiz. Shifokorning qo'pol yozuvlarini tuzilgan tibbiy yozuvga aylantiring.
Bemor: ${patientName || 'Noma\'lum'}. Sana: ${date || new Date().toLocaleDateString('uz-UZ')}.
Yozuvlar: "${rawNotes}"
Faqat JSON formatda:
{"chiefComplaint":"...","historyOfPresentIllness":"...","assessment":"...","plan":"...","followUpInstructions":"...","formattedDate":"..."}`;
    const result = await askGemini(prompt);
    if (result) return result;
  }

  // Fallback: structured parsing
  const sentences = rawNotes.split(/[.!?\n]+/).map((s) => s.trim()).filter(Boolean);
  return {
    chiefComplaint: sentences[0] || rawNotes.slice(0, 100),
    historyOfPresentIllness: sentences.slice(1, 3).join('. ') || 'Berilmagan',
    assessment: sentences.slice(3, 5).join('. ') || 'Tekshiruv talab qilinadi',
    plan: sentences.slice(5, 7).join('. ') || 'Shifokor xulосasiga qarang',
    followUpInstructions: sentences.slice(7).join('. ') || '1 haftadan keyin qayta ko\'rik',
    formattedDate: date || new Date().toLocaleDateString('uz-UZ'),
  };
};

const SPECIALTIES = [
  'Kardiolog', 'Dermatolog', 'Nevropatolog', 'Ortoped', 'Pediatr',
  'Psixiatr', 'Ginekolog', "Oftalмolog", 'LOR mutaxassisi', 'Gastroenterolog',
  'Pulmonolog', 'Urolog', 'Endokrinolog', 'Onkolog', 'Terapevt',
];

const suggestSpecialist = async ({ symptoms }) => {
  if (gemini) {
    const prompt = `Belgilar asosida mutaxassislar taklif qiling: "${symptoms}"
Ro'yxat: ${SPECIALTIES.join(', ')}
Faqat JSON: {"recommendations":[{"specialty":"...","reasoning":"...","urgency":"routine|soon|urgent"},{"specialty":"...","reasoning":"...","urgency":"routine|soon|urgent"}]}`;
    const result = await askGemini(prompt);
    if (result) return result;
  }

  // Fallback
  const rule = matchRuleBySymptoms(symptoms);
  return {
    recommendations: [
      {
        specialty: rule.specialist,
        reasoning: `Belgilaringiz asosida bu mutaxassis eng mos keladi`,
        urgency: rule.urgency,
      },
      {
        specialty: 'Terapevt',
        reasoning: "Umumiy tekshiruv va yo'naltirish uchun",
        urgency: 'routine',
      },
    ],
  };
};

module.exports = { symptomCheck, formatNotes, suggestSpecialist };
