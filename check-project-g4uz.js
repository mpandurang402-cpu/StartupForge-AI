require('dotenv').config();
const admin = require('firebase-admin');

const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON);

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  projectId: 'client-mvp-d8d1a'
});

const db = admin.firestore();

async function checkProject() {
  const projectId = 'G4uzZv85Ph5Qlc3uFxe5';
  
  const projectDoc = await db.collection('projects').doc(projectId).get();
  
  if (!projectDoc.exists) {
    console.log('❌ Project not found');
    process.exit(1);
  }
  
  const data = projectDoc.data();
  console.log('\n=== PROJECT INFO ===');
  console.log('Project ID:', projectId);
  console.log('Title:', data.title);
  console.log('Owner UserId:', data.userId);
  console.log('Status:', data.status);
  console.log('Startup Score:', data.startupScore);
  
  // Get user email
  const userDoc = await db.collection('users').doc(data.userId).get();
  if (userDoc.exists) {
    console.log('Owner Email:', userDoc.data().email);
  }
  
  console.log('\n=== ACTION REQUIRED ===');
  console.log('Sign in with the account that has UID:', data.userId);
  console.log('Or sign in with email:', userDoc.exists ? userDoc.data().email : 'Unknown');
  
  process.exit(0);
}

checkProject();
