// Check Firestore data and verify userId fields
require('dotenv').config();
const admin = require('firebase-admin');

// Parse service account from environment
if (!process.env.FIREBASE_SERVICE_ACCOUNT_JSON) {
  console.error('❌ FIREBASE_SERVICE_ACCOUNT_JSON not found in .env file');
  process.exit(1);
}

const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON);

// Initialize Firebase Admin
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  projectId: 'client-mvp-d8d1a'
});

const db = admin.firestore();

async function checkProjectData() {
  console.log('\n=== CHECKING PROJECT DATA ===\n');
  
  try {
    // Check the specific project
    const projectId = 'QoaDDkAB9U18tdd6FruA';
    const projectRef = db.collection('projects').doc(projectId);
    const projectDoc = await projectRef.get();
    
    if (!projectDoc.exists) {
      console.log('❌ Project NOT FOUND:', projectId);
      return;
    }
    
    const projectData = projectDoc.data();
    console.log('✅ Project found:', projectId);
    console.log('   Title:', projectData.title);
    console.log('   UserId:', projectData.userId);
    console.log('   Status:', projectData.status);
    console.log('   Score:', projectData.startupScore);
    
    // Check project report
    console.log('\n=== CHECKING PROJECT REPORT ===\n');
    const reportsQuery = db.collection('projectReports').where('projectId', '==', projectId);
    const reportsSnapshot = await reportsQuery.get();
    
    if (reportsSnapshot.empty) {
      console.log('❌ No project report found for:', projectId);
    } else {
      const reportDoc = reportsSnapshot.docs[0];
      const reportData = reportDoc.data();
      console.log('✅ Project report found:', reportDoc.id);
      console.log('   ProjectId:', reportData.projectId);
      console.log('   UserId:', reportData.userId);
      console.log('   Has research:', !!reportData.research);
      console.log('   Has validation:', !!reportData.validation);
      console.log('   Has prd:', !!reportData.prd);
      console.log('   Has architecture:', !!reportData.architecture);
      console.log('   Has codePlan:', !!reportData.codePlan);
    }
    
    // Check user document
    console.log('\n=== CHECKING USER DOCUMENT ===\n');
    const userId = projectData.userId;
    const userRef = db.collection('users').doc(userId);
    const userDoc = await userRef.get();
    
    if (!userDoc.exists) {
      console.log('❌ User document NOT FOUND:', userId);
    } else {
      const userData = userDoc.data();
      console.log('✅ User found:', userId);
      console.log('   Email:', userData.email);
      console.log('   Display Name:', userData.displayName);
    }
    
    console.log('\n=== SUMMARY ===\n');
    console.log('Project UserId:', projectData.userId);
    console.log('Make sure your logged-in user UID matches this!');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
  
  process.exit(0);
}

checkProjectData();
