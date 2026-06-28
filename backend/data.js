// ── AIDEOWS In-Memory Data Store ──
// In production, replace with PostgreSQL / MongoDB

const bcrypt = require('bcryptjs');

// ── USERS (5-role RBAC) ──
const USERS_RAW = [
  { id: 'usr001', name: 'Dr. Priya Sharma',    email: 'admin@aideows.in',    password: 'Admin@1234',   role: 'superadmin', avatar: 'PS', color: '#0080aa' },
  { id: 'usr002', name: 'Dr. Arjun Mehta',     email: 'doctor@aideows.in',   password: 'Doctor@1234',  role: 'doctor',     avatar: 'AM', color: '#178a47' },
  { id: 'usr003', name: 'Nurse Kavitha R.',     email: 'nurse@aideows.in',    password: 'Nurse@1234',   role: 'nurse',      avatar: 'KR', color: '#c98a00' },
  { id: 'usr004', name: 'Rahul Patil',          email: 'analyst@aideows.in',  password: 'Analyst@1234', role: 'analyst',    avatar: 'RP', color: '#6040a8' },
  { id: 'usr005', name: 'Ananya Krishnan',      email: 'patient@aideows.in',  password: 'Patient@1234', role: 'patient',    avatar: 'AK', color: '#e85520' },
];

let usersDB = USERS_RAW.map(u => ({
  ...u,
  passwordHash: bcrypt.hashSync(u.password, 10),
  createdAt: new Date('2025-01-01').toISOString(),
  lastLogin: null,
}));

// ── ALERTS ──
let alertsDB = [
  { id: 1, lv: 'red',    dis: 'Dengue Fever',           zone: 'Chennai, TN',     sc: 91, cases: 142, msg: 'Critical cluster — 142 confirmed cases in 7 days.', ack: false, t: '14 min ago',  auto: false, createdAt: new Date(Date.now() - 14*60000).toISOString() },
  { id: 2, lv: 'red',    dis: 'Malaria (P.falciparum)', zone: 'Kolkata, WB',     sc: 87, cases: 98,  msg: 'Artemisinin-resistant strain flagged by genomic surveillance.', ack: false, t: '31 min ago',  auto: false, createdAt: new Date(Date.now() - 31*60000).toISOString() },
  { id: 3, lv: 'orange', dis: 'Leptospirosis',           zone: 'Mumbai, MH',      sc: 74, cases: 67,  msg: 'Post-flood surge — 67 suspected cases linked to waterlogging.', ack: false, t: '1h 12m ago', auto: false, createdAt: new Date(Date.now() - 72*60000).toISOString() },
  { id: 4, lv: 'orange', dis: 'Typhoid Fever',           zone: 'Jaipur, RJ',      sc: 68, cases: 45,  msg: 'Contaminated water supply — 45 cases in 5 days.', ack: false, t: '2h 05m ago', auto: false, createdAt: new Date(Date.now() - 125*60000).toISOString() },
  { id: 5, lv: 'yellow', dis: 'Scrub Typhus',            zone: 'Pune, MH',        sc: 52, cases: 28,  msg: 'Uptick above seasonal baseline.', ack: false, t: '3h 40m ago', auto: false, createdAt: new Date(Date.now() - 220*60000).toISOString() },
  { id: 6, lv: 'yellow', dis: 'Influenza A (H3N2)',      zone: 'Delhi, NCT',      sc: 44, cases: 189, msg: 'Seasonal surge above threshold.', ack: false, t: '4h 10m ago', auto: false, createdAt: new Date(Date.now() - 250*60000).toISOString() },
];
let alertIdSeq = 100;

// ── DISEASES ──
const DISEASES = [
  { n: 'Dengue Fever',           icd: '1D2Z', cat: 'vector_borne', r: 'high',     vax: true,  cfr: '1.0%', sym: ['Fever','Headache','Retro-orbital pain','Myalgia','Rash'],          radar: [{a:'Spread',v:82},{a:'Severity',v:55},{a:'Mortality',v:18},{a:'Treatability',v:72},{a:'Vaccine',v:62},{a:'Speed',v:76}] },
  { n: 'Malaria',                icd: '1F40', cat: 'vector_borne', r: 'critical',  vax: true,  cfr: '2.5%', sym: ['Fever','Chills','Myalgia','Jaundice','Anaemia'],                   radar: [{a:'Spread',v:72},{a:'Severity',v:80},{a:'Mortality',v:42},{a:'Treatability',v:65},{a:'Vaccine',v:52},{a:'Speed',v:62}] },
  { n: 'COVID-19',               icd: 'RA01', cat: 'respiratory',  r: 'high',     vax: true,  cfr: '1.4%', sym: ['Fever','Cough','Dyspnoea','Fatigue','Loss of smell'],              radar: [{a:'Spread',v:95},{a:'Severity',v:62},{a:'Mortality',v:28},{a:'Treatability',v:72},{a:'Vaccine',v:85},{a:'Speed',v:90}] },
  { n: 'Pulmonary TB',           icd: '1B10', cat: 'respiratory',  r: 'high',     vax: true,  cfr: '10%',  sym: ['Cough','Night sweats','Weight loss','Fatigue'],                    radar: [{a:'Spread',v:55},{a:'Severity',v:78},{a:'Mortality',v:65},{a:'Treatability',v:55},{a:'Vaccine',v:42},{a:'Speed',v:36}] },
  { n: 'Typhoid Fever',          icd: '1A07', cat: 'waterborne',   r: 'medium',   vax: true,  cfr: '1.5%', sym: ['Fever','Headache','Abdominal pain'],                               radar: [{a:'Spread',v:60},{a:'Severity',v:52},{a:'Mortality',v:22},{a:'Treatability',v:78},{a:'Vaccine',v:64},{a:'Speed',v:48}] },
  { n: 'Cholera',                icd: '1A00', cat: 'waterborne',   r: 'critical',  vax: true,  cfr: '25%',  sym: ['Diarrhoea','Vomiting','Dehydration'],                              radar: [{a:'Spread',v:72},{a:'Severity',v:90},{a:'Mortality',v:88},{a:'Treatability',v:82},{a:'Vaccine',v:68},{a:'Speed',v:80}] },
  { n: 'Leptospirosis',          icd: '1C10', cat: 'zoonotic',     r: 'high',     vax: false, cfr: '5%',   sym: ['Fever','Myalgia','Jaundice','Haematuria'],                         radar: [{a:'Spread',v:28},{a:'Severity',v:68},{a:'Mortality',v:32},{a:'Treatability',v:78},{a:'Vaccine',v:0},{a:'Speed',v:22}] },
  { n: 'Nipah Virus',            icd: '1D6B', cat: 'emerging',     r: 'critical',  vax: false, cfr: '70%',  sym: ['Fever','Dyspnoea','Altered consciousness'],                        radar: [{a:'Spread',v:35},{a:'Severity',v:98},{a:'Mortality',v:95},{a:'Treatability',v:14},{a:'Vaccine',v:4},{a:'Speed',v:30}] },
  { n: 'Japanese Encephalitis',  icd: '1C81', cat: 'vector_borne', r: 'high',     vax: true,  cfr: '30%',  sym: ['Fever','Stiff neck','Seizures'],                                   radar: [{a:'Spread',v:45},{a:'Severity',v:85},{a:'Mortality',v:72},{a:'Treatability',v:40},{a:'Vaccine',v:88},{a:'Speed',v:42}] },
  { n: 'Chikungunya',            icd: '1D0B', cat: 'vector_borne', r: 'medium',   vax: false, cfr: '0.1%', sym: ['Fever','Joint pain','Rash'],                                       radar: [{a:'Spread',v:65},{a:'Severity',v:35},{a:'Mortality',v:5},{a:'Treatability',v:72},{a:'Vaccine',v:0},{a:'Speed',v:62}] },
  { n: 'Scrub Typhus',           icd: '1C32', cat: 'zoonotic',     r: 'medium',   vax: false, cfr: '6%',   sym: ['Fever','Rash','Eschar','Myalgia'],                                 radar: [{a:'Spread',v:30},{a:'Severity',v:60},{a:'Mortality',v:38},{a:'Treatability',v:82},{a:'Vaccine',v:0},{a:'Speed',v:25}] },
  { n: 'Measles',                icd: '1F03', cat: 'respiratory',  r: 'high',     vax: true,  cfr: '2%',   sym: ['Fever','Rash','Cough','Red eyes'],                                 radar: [{a:'Spread',v:98},{a:'Severity',v:50},{a:'Mortality',v:18},{a:'Treatability',v:55},{a:'Vaccine',v:97},{a:'Speed',v:95}] },
];

// ── COUNTRIES ──
const COUNTRIES = [
  { n: 'DR Congo',       reg: 'Africa',   d: 14200, c: 68000,  v: 32 },
  { n: 'Nigeria',        reg: 'Africa',   d: 12400, c: 55000,  v: 43 },
  { n: 'South Sudan',    reg: 'Africa',   d: 11800, c: 12000,  v: 28 },
  { n: 'Cameroon',       reg: 'Africa',   d: 10600, c: 21000,  v: 38 },
  { n: 'Mozambique',     reg: 'Africa',   d: 10100, c: 18000,  v: 35 },
  { n: 'Ghana',          reg: 'Africa',   d: 7800,  c: 14000,  v: 52 },
  { n: 'Brazil',         reg: 'Americas', d: 5600,  c: 28000,  v: 71 },
  { n: 'Colombia',       reg: 'Americas', d: 4900,  c: 11000,  v: 62 },
  { n: 'Bangladesh',     reg: 'Asia',     d: 5100,  c: 19000,  v: 64 },
  { n: 'India',          reg: 'Asia',     d: 4820,  c: 289000, v: 68 },
  { n: 'Indonesia',      reg: 'Asia',     d: 4400,  c: 95000,  v: 69 },
  { n: 'Philippines',    reg: 'Asia',     d: 3800,  c: 61000,  v: 67 },
  { n: 'Thailand',       reg: 'Asia',     d: 3100,  c: 21000,  v: 77 },
  { n: 'China',          reg: 'Asia',     d: 2800,  c: 420000, v: 88 },
  { n: 'Japan',          reg: 'Asia',     d: 1200,  c: 28000,  v: 92 },
  { n: 'South Africa',   reg: 'Africa',   d: 3500,  c: 22000,  v: 55 },
  { n: 'Mexico',         reg: 'Americas', d: 3200,  c: 18000,  v: 74 },
  { n: 'United States',  reg: 'Americas', d: 980,   c: 85000,  v: 95 },
  { n: 'Germany',        reg: 'Europe',   d: 720,   c: 9500,   v: 93 },
  { n: 'Australia',      reg: 'Oceania',  d: 680,   c: 7200,   v: 91 },
];

// ── VACCINATION DATA ──
const VACCINE_DATA = [
  { disease: 'COVID-19',        vaccine: 'Covaxin / Covishield', schedule: '2 doses + booster',  coverage: 68, target: 85, coldChain: '2–8°C', efficacy: 88, status: 'active',  who: true, doses_given: 2200000000 },
  { disease: 'Measles',         vaccine: 'MMR (M-M-R II)',        schedule: '2 doses (9m, 15m)', coverage: 84, target: 95, coldChain: '2–8°C', efficacy: 97, status: 'active',  who: true, doses_given: 520000000 },
  { disease: 'Polio',           vaccine: 'OPV / IPV',             schedule: '4 doses + booster', coverage: 89, target: 95, coldChain: '2–8°C', efficacy: 99, status: 'active',  who: true, doses_given: 890000000 },
  { disease: 'Dengue',          vaccine: 'Dengvaxia (CYD-TDV)',   schedule: '3 doses (0,6,12m)', coverage: 12, target: 40, coldChain: '2–8°C', efficacy: 62, status: 'limited', who: true, doses_given: 8000000 },
  { disease: 'Typhoid',         vaccine: 'Typbar-TCV / Vi-PS',    schedule: '1 dose + booster',  coverage: 54, target: 80, coldChain: '2–8°C', efficacy: 87, status: 'active',  who: true, doses_given: 145000000 },
  { disease: 'Malaria',         vaccine: 'RTS,S (Mosquirix)',      schedule: '4 doses',           coverage: 8,  target: 30, coldChain: '2–8°C', efficacy: 40, status: 'rollout', who: true, doses_given: 2000000 },
  { disease: 'Cholera',         vaccine: 'Shanchol / Dukoral',    schedule: '2 doses (14 days)', coverage: 22, target: 60, coldChain: '2–8°C', efficacy: 65, status: 'limited', who: true, doses_given: 28000000 },
  { disease: 'Hepatitis A',     vaccine: 'Havrix / Vaqta',        schedule: '2 doses (0, 6–12m)',coverage: 48, target: 70, coldChain: '2–8°C', efficacy: 94, status: 'active',  who: true, doses_given: 380000000 },
  { disease: 'Hepatitis B',     vaccine: 'Recombivax HB',         schedule: '3 doses (0,1,6m)', coverage: 82, target: 90, coldChain: '2–8°C', efficacy: 95, status: 'active',  who: true, doses_given: 1900000000 },
  { disease: 'J. Encephalitis', vaccine: 'SA 14-14-2 / IXIARO',  schedule: '1–2 doses',         coverage: 41, target: 75, coldChain: '2–8°C', efficacy: 88, status: 'active',  who: true, doses_given: 95000000 },
  { disease: 'Rabies',          vaccine: 'HDCV / PCECV',          schedule: '3 doses pre-exp.',  coverage: 15, target: 50, coldChain: '2–8°C', efficacy: 100,status: 'active',  who: true, doses_given: 42000000 },
  { disease: 'Yellow Fever',    vaccine: 'YF-Vax / Stamaril',     schedule: '1 dose (lifelong)', coverage: 55, target: 80, coldChain: '2–8°C', efficacy: 99, status: 'active',  who: true, doses_given: 510000000 },
];

// ── OUTBREAK CLUSTERS ──
const OUTBREAK_CLUSTERS = [
  { id:'OB001', disease:'Dengue Fever',    location:'Chennai, TN',   lat:13.08, lng:80.27, cases:142, deaths:3,  r0:1.8, status:'active',    day0:'2025-01-08', contacts:387, source:'Stagnant water near construction',    color:'#e8293a' },
  { id:'OB002', disease:'Malaria',         location:'Kolkata, WB',   lat:22.57, lng:88.36, cases:98,  deaths:2,  r0:1.6, status:'active',    day0:'2025-01-10', contacts:210, source:'Artemisinin-resistant P.falciparum',   color:'#e05e10' },
  { id:'OB003', disease:'Leptospirosis',   location:'Mumbai, MH',    lat:19.07, lng:72.88, cases:67,  deaths:1,  r0:1.2, status:'contained', day0:'2025-01-05', contacts:145, source:'Post-flood waterlogging, Dharavi',     color:'#0080aa' },
  { id:'OB004', disease:'Nipah Virus',     location:'Kozhikode, KL', lat:11.25, lng:75.78, cases:3,   deaths:1,  r0:0.9, status:'active',    day0:'2025-01-14', contacts:62,  source:'Fruit bat exposure at farm',           color:'#6040a8' },
  { id:'OB005', disease:'Typhoid Fever',   location:'Jaipur, RJ',    lat:26.91, lng:75.79, cases:45,  deaths:0,  r0:1.4, status:'active',    day0:'2025-01-09', contacts:118, source:'Municipal water supply contamination', color:'#c98a00' },
  { id:'OB006', disease:'Cholera',         location:'Patna, BR',     lat:25.59, lng:85.13, cases:31,  deaths:2,  r0:2.1, status:'active',    day0:'2025-01-12', contacts:89,  source:'Open defecation near Ganga river',    color:'#e8293a' },
  { id:'OB007', disease:'Scrub Typhus',    location:'Pune, MH',      lat:18.52, lng:73.85, cases:28,  deaths:0,  r0:1.1, status:'contained', day0:'2025-01-03', contacts:76,  source:'Mite exposure during paddy harvest',   color:'#178a47' },
  { id:'OB008', disease:'Hepatitis A',     location:'Surat, GJ',     lat:21.17, lng:72.83, cases:19,  deaths:0,  r0:1.7, status:'resolved',  day0:'2024-12-28', contacts:54,  source:'Contaminated street food vendor',     color:'#178a47' },
  { id:'OB009', disease:'Chikungunya',     location:'Bengaluru, KA', lat:12.97, lng:77.59, cases:204, deaths:0,  r0:1.9, status:'active',    day0:'2025-02-01', contacts:512, source:'Uncovered water tanks',               color:'#e8293a' },
  { id:'OB010', disease:'Influenza A',     location:'New Delhi, DL', lat:28.61, lng:77.20, cases:430, deaths:4,  r0:2.4, status:'active',    day0:'2025-01-20', contacts:1200,source:'Airborne seasonal spread',            color:'#e05e10' },
  { id:'OB011', disease:'Zika Virus',      location:'Rio, Brazil',   lat:-22.90,lng:-43.17,cases:56,  deaths:0,  r0:1.5, status:'active',    day0:'2025-02-10', contacts:210, source:'Aedes aegypti breeding sites',        color:'#e8293a' },
  { id:'OB012', disease:'Measles',         location:'Johannesburg, ZA',lat:-26.20,lng:28.04, cases:112,deaths:1,  r0:12.0,status:'contained', day0:'2025-01-15', contacts:800, source:'Low vaccination cluster',             color:'#e05e10' },
  { id:'OB013', disease:'West Nile Virus', location:'Miami, USA',    lat:25.76, lng:-80.19,cases:14,  deaths:0,  r0:1.1, status:'resolved',  day0:'2024-11-05', contacts:45,  source:'Culex mosquitoes',                    color:'#178a47' },
];

// ── CASE LOG (for threshold engine) ──
let caseLog = [];
let caseIdSeq = 1000;

// ── REPORT LOG ──
let reportLog = [];

module.exports = {
  usersDB,
  alertsDB,
  alertIdSeq: { value: alertIdSeq },
  caseLog,
  caseIdSeq: { value: caseIdSeq },
  reportLog,
  DISEASES,
  COUNTRIES,
  VACCINE_DATA,
  OUTBREAK_CLUSTERS,
};
