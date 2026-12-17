require('dotenv').config();
const admin = require('firebase-admin');

const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON);

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  projectId: 'client-mvp-d8d1a'
});

const db = admin.firestore();

async function checkAPIDesign() {
  const projectId = 'G4uzZv85Ph5Qlc3uFxe5';
  
  const reportsQuery = await db.collection('projectReports')
    .where('projectId', '==', projectId)
    .get();
  
  if (!reportsQuery.empty) {
    const report = reportsQuery.docs[0].data();
    
    console.log('\n=== API DESIGN DATA ===\n');
    console.log('Type:', typeof report.apiDesign);
    console.log('Is Array:', Array.isArray(report.apiDesign));
    console.log('Length:', report.apiDesign?.length);
    console.log('\nActual Data:');
    console.log(JSON.stringify(report.apiDesign, null, 2));
    
    if (report.architecture?.apiDesign) {
      console.log('\n=== ARCHITECTURE.APIDESIGN ===\n');
      console.log(JSON.stringify(report.architecture.apiDesign, null, 2));
    }
  }
  
  process.exit(0);
}

checkAPIDesign();
