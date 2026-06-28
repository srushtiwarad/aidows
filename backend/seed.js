require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Alert = require('./models/Alert');
const Case = require('./models/Case');
const Disease = require('./models/Disease');
const AuditLog = require('./models/AuditLog');
const ChatSession = require('./models/ChatSession');
const Consultation = require('./models/Consultation');
const Patient = require('./models/Patient');
const { usersDB, alertsDB, caseLog, DISEASES, reportLog } = require('./data');

const seedData = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('🍃 Connected to MongoDB for seeding...');

        // Clear existing data/collections to avoid index conflicts
        try { await mongoose.connection.db.dropCollection('users'); } catch (e) {}
        try { await mongoose.connection.db.dropCollection('alerts'); } catch (e) {}
        try { await mongoose.connection.db.dropCollection('cases'); } catch (e) {}
        try { await mongoose.connection.db.dropCollection('diseases'); } catch (e) {}
        try { await mongoose.connection.db.dropCollection('auditlogs'); } catch (e) {}
        try { await mongoose.connection.db.dropCollection('chatsessions'); } catch (e) {}
        try { await mongoose.connection.db.dropCollection('consultations'); } catch (e) {}
        try { await mongoose.connection.db.dropCollection('patients'); } catch (e) {}

        console.log('🧹 Dropped existing collections for fresh start.');

        // Seed Users
        await User.insertMany(usersDB);
        console.log(`✅ Seeded ${usersDB.length} users.`);

        // Seed Alerts
        await Alert.insertMany(alertsDB);
        console.log(`✅ Seeded ${alertsDB.length} alerts.`);

        // Seed Cases
        if (caseLog && caseLog.length > 0) {
            await Case.insertMany(caseLog);
            console.log(`✅ Seeded ${caseLog.length} cases.`);
        }

        // Seed Diseases
        await Disease.insertMany(DISEASES);
        console.log(`✅ Seeded ${DISEASES.length} diseases.`);

        // Seed Audit Logs (from reportLog)
        if (reportLog && reportLog.length > 0) {
            await AuditLog.insertMany(reportLog);
            console.log(`✅ Seeded ${reportLog.length} audit logs.`);
        }

        // Seed sample Chat Session
        const sampleChat = new ChatSession({
            userId: 'usr001',
            userName: 'Dr. Priya Sharma',
            messages: [
                { role: 'user', content: 'What are the current high-risk zones for Dengue?', timestamp: new Date(Date.now() - 3600000) },
                { role: 'assistant', content: 'Current high-risk zones include Chennai, TN with 142 cases reported in the last 7 days.', timestamp: new Date(Date.now() - 3500000) }
            ]
        });
        await sampleChat.save();
        console.log('✅ Seeded sample chat session.');

        // Seed Sample Consultation
        const sampleConsultation = new Consultation({
            patientId: 'usr005',
            patientName: 'Ananya Krishnan',
            doctorId: 'usr002',
            doctorName: 'Dr. Arjun Mehta',
            status: 'Active',
            messages: [
                { sender: 'Patient', text: 'Hello Dr. Arjun, I have been feeling slightly feverish and fatigued for the last two days. Could this be related to the recent weather change?', timestamp: new Date(Date.now() - 7200000) },
                { sender: 'Doctor', text: 'Hi Ananya. Given the current viral trends, it is possible. Make sure to stay hydrated. Let us monitor your symptoms today. Please schedule a quick tele-consult if it worsens.', timestamp: new Date(Date.now() - 3600000) }
            ],
            prescriptions: []
        });
        await sampleConsultation.save();
        console.log('✅ Seeded sample consultation.');

        // Seed Sample Patient Record
        const samplePatientData = new Patient({
            userId: 'usr005',
            healthHistory: ['Asthma, well-controlled', 'No known allergies'],
            vaccinations: [
                { name: 'COVID-19 (Covishield)', status: 'Completed', dateAdministered: new Date('2021-08-10') },
                { name: 'Influenza (Flu)', status: 'Completed', dateAdministered: new Date('2024-11-15') }
            ],
            vitals: [
                { heartRate: 75, bloodPressure: '118/78', temperature: 98.6, spo2: 99, date: new Date(Date.now() - 86400000) },
                { heartRate: 78, bloodPressure: '120/80', temperature: 99.2, spo2: 98, date: new Date() }
            ],
            wellnessTips: [
                'Drink at least 2 liters of water daily.',
                'Maintain a consistent sleep schedule to improve immunity.'
            ]
        });
        await samplePatientData.save();
        console.log('✅ Seeded sample patient records.');

        console.log('\n🚀 Comprehensive seeding completed successfully!');
        process.exit();
    } catch (error) {
        console.error(`\n❌ Seeding Error: ${error.message}`);
        process.exit(1);
    }
};

seedData();
