// ── add_users.js ──
// Adds additional doctors, nurses, and patients WITHOUT wiping existing data.
// Run with: node add_users.js

require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Patient = require('./models/Patient');
const Consultation = require('./models/Consultation');

const NEW_USERS = [
  // ── Doctors ──
  {
    id: 'usr010', name: 'Dr. Sneha Iyer',
    email: 'sneha.iyer@aideows.in', password: 'Doctor@1234',
    role: 'doctor', avatar: 'SI', color: '#178a47',
    medicalLicense: 'MH-DOC-2019-4421', mobileNumber: '+919876501001',
    accountStatus: 'active',
  },
  {
    id: 'usr011', name: 'Dr. Karthik Rajan',
    email: 'karthik.rajan@aideows.in', password: 'Doctor@1234',
    role: 'doctor', avatar: 'KR', color: '#0d7a5e',
    medicalLicense: 'TN-DOC-2017-3382', mobileNumber: '+919876501002',
    accountStatus: 'active',
  },
  {
    id: 'usr012', name: 'Dr. Meera Nambiar',
    email: 'meera.nambiar@aideows.in', password: 'Doctor@1234',
    role: 'doctor', avatar: 'MN', color: '#1a6fa8',
    medicalLicense: 'KL-DOC-2021-7751', mobileNumber: '+919876501003',
    accountStatus: 'active',
  },
  {
    id: 'usr013', name: 'Dr. Vikram Sinha',
    email: 'vikram.sinha@aideows.in', password: 'Doctor@1234',
    role: 'doctor', avatar: 'VS', color: '#2a5298',
    medicalLicense: 'DL-DOC-2015-2213', mobileNumber: '+919876501004',
    accountStatus: 'active',
  },

  // ── Nurses ──
  {
    id: 'usr020', name: 'Nurse Divya Pillai',
    email: 'divya.pillai@aideows.in', password: 'Nurse@1234',
    role: 'nurse', avatar: 'DP', color: '#b06a00',
    medicalLicense: 'KL-NRS-2022-0981', mobileNumber: '+919876502001',
    accountStatus: 'active',
  },
  {
    id: 'usr021', name: 'Nurse Ravi Kumar',
    email: 'ravi.kumar@aideows.in', password: 'Nurse@1234',
    role: 'nurse', avatar: 'RK', color: '#b06a00',
    medicalLicense: 'AP-NRS-2020-1145', mobileNumber: '+919876502002',
    accountStatus: 'active',
  },
  {
    id: 'usr022', name: 'Nurse Sunita Rao',
    email: 'sunita.rao@aideows.in', password: 'Nurse@1234',
    role: 'nurse', avatar: 'SR', color: '#c07830',
    medicalLicense: 'KA-NRS-2018-3302', mobileNumber: '+919876502003',
    accountStatus: 'active',
  },

  // ── Patients ──
  {
    id: 'usr030', name: 'Rahul Desai',
    email: 'rahul.desai@gmail.com', password: 'Patient@1234',
    role: 'patient', avatar: 'RD', color: '#e85520',
    mobileNumber: '+919876503001', accountStatus: 'active',
  },
  {
    id: 'usr031', name: 'Priya Nair',
    email: 'priya.nair@gmail.com', password: 'Patient@1234',
    role: 'patient', avatar: 'PN', color: '#c0392b',
    mobileNumber: '+919876503002', accountStatus: 'active',
  },
  {
    id: 'usr032', name: 'Amit Joshi',
    email: 'amit.joshi@gmail.com', password: 'Patient@1234',
    role: 'patient', avatar: 'AJ', color: '#9b59b6',
    mobileNumber: '+919876503003', accountStatus: 'active',
  },
  {
    id: 'usr033', name: 'Lakshmi Venkataraman',
    email: 'lakshmi.v@gmail.com', password: 'Patient@1234',
    role: 'patient', avatar: 'LV', color: '#d35400',
    mobileNumber: '+919876503004', accountStatus: 'active',
  },
  {
    id: 'usr034', name: 'Suresh Babu',
    email: 'suresh.babu@gmail.com', password: 'Patient@1234',
    role: 'patient', avatar: 'SB', color: '#27ae60',
    mobileNumber: '+919876503005', accountStatus: 'active',
  },
];

// ── Sample Patient health records ──
const PATIENT_RECORDS = [
  {
    userId: 'usr030',
    healthHistory: ['Hypertension (controlled)', 'Type 2 Diabetes'],
    vaccinations: [
      { name: 'COVID-19 (Covishield)', status: 'Completed', dateAdministered: new Date('2021-07-20') },
      { name: 'Hepatitis B', status: 'Completed', dateAdministered: new Date('2020-03-10') },
      { name: 'Typhoid (TCV)', status: 'Pending' },
    ],
    vitals: [
      { heartRate: 82, bloodPressure: '138/88', temperature: 98.4, spo2: 97, date: new Date(Date.now() - 2*86400000) },
      { heartRate: 80, bloodPressure: '135/86', temperature: 98.6, spo2: 97, date: new Date() },
    ],
    wellnessTips: ['Monitor blood sugar daily.', 'Low-salt diet recommended.', 'Walk 30 min/day.'],
  },
  {
    userId: 'usr031',
    healthHistory: ['Allergic Rhinitis', 'No chronic illness'],
    vaccinations: [
      { name: 'COVID-19 (Covaxin)', status: 'Completed', dateAdministered: new Date('2021-09-15') },
      { name: 'Influenza (Flu)', status: 'Completed', dateAdministered: new Date('2024-10-05') },
      { name: 'Dengue (Dengvaxia)', status: 'Pending' },
    ],
    vitals: [
      { heartRate: 72, bloodPressure: '112/74', temperature: 98.2, spo2: 99, date: new Date(Date.now() - 86400000) },
    ],
    wellnessTips: ['Avoid allergens during monsoon.', 'Keep antihistamines handy.'],
  },
  {
    userId: 'usr032',
    healthHistory: ['Asthma (moderate)', 'No known drug allergies'],
    vaccinations: [
      { name: 'COVID-19 (Covishield)', status: 'Completed', dateAdministered: new Date('2022-01-10') },
      { name: 'Pneumococcal (PCV13)', status: 'Completed', dateAdministered: new Date('2023-06-20') },
    ],
    vitals: [
      { heartRate: 76, bloodPressure: '118/76', temperature: 98.8, spo2: 96, date: new Date() },
    ],
    wellnessTips: ['Carry rescue inhaler at all times.', 'Avoid smoke and dust.'],
  },
  {
    userId: 'usr033',
    healthHistory: ['Hypothyroidism (on levothyroxine)', 'Iron deficiency anaemia'],
    vaccinations: [
      { name: 'COVID-19 (Covishield)', status: 'Completed', dateAdministered: new Date('2021-08-25') },
      { name: 'Hepatitis A', status: 'Pending' },
      { name: 'Influenza (Flu)', status: 'Pending' },
    ],
    vitals: [
      { heartRate: 68, bloodPressure: '110/70', temperature: 97.8, spo2: 98, date: new Date(Date.now() - 3*86400000) },
      { heartRate: 70, bloodPressure: '112/72', temperature: 98.0, spo2: 99, date: new Date() },
    ],
    wellnessTips: ['Take thyroid medication on empty stomach.', 'Include iron-rich foods.'],
  },
  {
    userId: 'usr034',
    healthHistory: ['No known medical conditions', 'Seasonal allergies'],
    vaccinations: [
      { name: 'COVID-19 (Covaxin)', status: 'Completed', dateAdministered: new Date('2021-06-30') },
      { name: 'Influenza (Flu)', status: 'Completed', dateAdministered: new Date('2024-11-20') },
      { name: 'Tetanus-Diphtheria (Td)', status: 'Completed', dateAdministered: new Date('2022-04-15') },
    ],
    vitals: [
      { heartRate: 74, bloodPressure: '120/78', temperature: 98.6, spo2: 99, date: new Date() },
    ],
    wellnessTips: ['Annual flu shot recommended.', 'Stay active with 150 min/week exercise.'],
  },
];

// ── Sample Consultations ──
const CONSULTATIONS = [
  {
    patientId: 'usr030', patientName: 'Rahul Desai',
    doctorId: 'usr010', doctorName: 'Dr. Sneha Iyer',
    status: 'Active',
    messages: [
      { sender: 'Patient', text: 'Dr. Sneha, my blood sugar has been high despite medication. Should I be worried?', timestamp: new Date(Date.now() - 5*3600000) },
      { sender: 'Doctor', text: "Hi Rahul. Please log your readings for the next 3 days and share them. Also avoid sugary drinks and refined carbs this week. We'll adjust your dosage if needed.", timestamp: new Date(Date.now() - 4*3600000) },
      { sender: 'Patient', text: "Understood, Doctor. I'll track and send the readings.", timestamp: new Date(Date.now() - 3*3600000) },
    ],
    prescriptions: [
      { tabletName: 'Metformin 500mg', dosage: '1 tablet twice daily after meals', duration: '30 days', prescribedAt: new Date(Date.now() - 4*3600000) },
    ],
  },
  {
    patientId: 'usr031', patientName: 'Priya Nair',
    doctorId: 'usr011', doctorName: 'Dr. Karthik Rajan',
    status: 'Active',
    messages: [
      { sender: 'Patient', text: 'Hello Doctor, I have had a runny nose, sneezing and itchy eyes for 3 days. Is this dengue-related?', timestamp: new Date(Date.now() - 2*86400000) },
      { sender: 'Doctor', text: "Hi Priya. Your symptoms sound like allergic rhinitis rather than dengue. Dengue typically presents with high fever and body aches. Try cetirizine 10mg OD for 5 days and let me know if fever develops.", timestamp: new Date(Date.now() - 2*86400000 + 3600000) },
    ],
    prescriptions: [
      { tabletName: 'Cetirizine 10mg', dosage: '1 tablet once daily at night', duration: '5 days', prescribedAt: new Date(Date.now() - 2*86400000 + 3600000) },
    ],
  },
  {
    patientId: 'usr032', patientName: 'Amit Joshi',
    doctorId: 'usr012', doctorName: 'Dr. Meera Nambiar',
    status: 'Closed',
    messages: [
      { sender: 'Patient', text: "Dr. Meera, I had a severe asthma attack last night. My inhaler helped but I'm still wheezing.", timestamp: new Date(Date.now() - 7*86400000) },
      { sender: 'Doctor', text: "Amit, please go to the nearest ER if the wheezing persists. I am also prescribing a short course of oral prednisolone. Are you near a hospital?", timestamp: new Date(Date.now() - 7*86400000 + 1800000) },
      { sender: 'Patient', text: 'Yes, I went to the ER. They gave me nebulisation and I feel better now. Thank you.', timestamp: new Date(Date.now() - 7*86400000 + 7200000) },
      { sender: 'Doctor', text: "Glad you are better. Please follow up with me in one week. Continue your Seretide inhaler as prescribed and avoid cold air.", timestamp: new Date(Date.now() - 7*86400000 + 9000000) },
    ],
    prescriptions: [
      { tabletName: 'Prednisolone 10mg', dosage: '2 tablets once daily in morning', duration: '5 days', prescribedAt: new Date(Date.now() - 7*86400000 + 1800000) },
      { tabletName: 'Seretide 250 Inhaler', dosage: '2 puffs twice daily', duration: '30 days', prescribedAt: new Date(Date.now() - 7*86400000 + 1800000) },
    ],
  },
  {
    patientId: 'usr033', patientName: 'Lakshmi Venkataraman',
    doctorId: 'usr010', doctorName: 'Dr. Sneha Iyer',
    status: 'Active',
    messages: [
      { sender: 'Patient', text: 'Doctor, I feel very tired lately and have headaches. My thyroid test was done last week.', timestamp: new Date(Date.now() - 86400000) },
      { sender: 'Doctor', text: "Hi Lakshmi. I reviewed your TSH report — it is slightly elevated at 5.8. I am increasing your Levothyroxine dose slightly. Also please get a haemogram to check for anaemia as it can cause similar symptoms.", timestamp: new Date(Date.now() - 86400000 + 3600000) },
    ],
    prescriptions: [
      { tabletName: 'Levothyroxine 75mcg', dosage: '1 tablet every morning on empty stomach', duration: '90 days', prescribedAt: new Date(Date.now() - 86400000 + 3600000) },
      { tabletName: 'Ferrous Sulphate 150mg', dosage: '1 tablet once daily after dinner', duration: '60 days', prescribedAt: new Date(Date.now() - 86400000 + 3600000) },
    ],
  },
];

async function addUsers() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('\n🍃 Connected to MongoDB...\n');

    let added = 0, skipped = 0;

    for (const u of NEW_USERS) {
      const exists = await User.findOne({ $or: [{ id: u.id }, { email: u.email }] });
      if (exists) {
        console.log(`  ⚠️  Skipped (already exists): ${u.name} <${u.email}>`);
        skipped++;
        continue;
      }
      const passwordHash = await bcrypt.hash(u.password, 10);
      await User.create({ ...u, passwordHash, createdAt: new Date(), lastLogin: null });
      console.log(`  ✅ Added ${u.role.padEnd(9)} : ${u.name} (${u.email})`);
      added++;
    }

    console.log(`\n👤 Users: ${added} added, ${skipped} skipped.\n`);

    // Add patient health records
    let prAdded = 0;
    for (const pr of PATIENT_RECORDS) {
      const exists = await Patient.findOne({ userId: pr.userId });
      if (!exists) {
        await Patient.create(pr);
        console.log(`  📋 Patient record created for: ${pr.userId}`);
        prAdded++;
      }
    }
    console.log(`\n🏥 Patient records: ${prAdded} added.\n`);

    // Add consultations
    let cAdded = 0;
    for (const c of CONSULTATIONS) {
      await Consultation.create(c);
      console.log(`  💬 Consultation: ${c.patientName} ↔ ${c.doctorName} [${c.status}]`);
      cAdded++;
    }
    console.log(`\n💬 Consultations: ${cAdded} added.\n`);

    console.log('✨ Done! All new users are ready to log in.\n');
    console.log('──────────────────────────────────────────────────');
    console.log('  CREDENTIALS (all use same passwords below):');
    console.log('  Doctors  → Doctor@1234');
    console.log('  Nurses   → Nurse@1234');
    console.log('  Patients → Patient@1234');
    console.log('──────────────────────────────────────────────────\n');

    process.exit(0);
  } catch (err) {
    console.error('\n❌ Error:', err.message);
    process.exit(1);
  }
}

addUsers();
