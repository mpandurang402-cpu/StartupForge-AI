require('dotenv').config();
const admin = require('firebase-admin');

const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON);

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  projectId: 'client-mvp-d8d1a'
});

const db = admin.firestore();

async function getProjectDetails() {
  const projectId = 'G4uzZv85Ph5Qlc3uFxe5';
  
  console.log('\n========================================');
  console.log('PROJECT DETAILS');
  console.log('========================================\n');
  
  // Get project
  const projectDoc = await db.collection('projects').doc(projectId).get();
  
  if (!projectDoc.exists) {
    console.log('❌ PROJECT NOT FOUND!');
    process.exit(1);
  }
  
  const project = projectDoc.data();
  console.log('✅ PROJECT FOUND!\n');
  console.log('Project ID:', projectId);
  console.log('Title:', project.title);
  console.log('Idea:', project.idea);
  console.log('Industry:', project.industry);
  console.log('Target Audience:', project.targetAudience);
  console.log('Status:', project.status);
  console.log('Startup Score:', project.startupScore);
  console.log('Owner User ID:', project.userId);
  console.log('Created:', project.createdAt?.toDate());
  console.log('Updated:', project.updatedAt?.toDate());
  
  // Get user info
  console.log('\n========================================');
  console.log('OWNER DETAILS');
  console.log('========================================\n');
  
  const userDoc = await db.collection('users').doc(project.userId).get();
  if (userDoc.exists) {
    const user = userDoc.data();
    console.log('✅ OWNER FOUND!\n');
    console.log('Email:', user.email);
    console.log('Display Name:', user.displayName || 'None');
    console.log('UID:', project.userId);
  } else {
    console.log('❌ Owner user document not found');
  }
  
  // Get project report
  console.log('\n========================================');
  console.log('PROJECT REPORT DATA');
  console.log('========================================\n');
  
  const reportsQuery = await db.collection('projectReports')
    .where('projectId', '==', projectId)
    .get();
  
  if (reportsQuery.empty) {
    console.log('❌ NO REPORT FOUND!');
  } else {
    const reportDoc = reportsQuery.docs[0];
    const report = reportDoc.data();
    
    console.log('✅ REPORT FOUND!\n');
    console.log('Report ID:', reportDoc.id);
    console.log('Has Research:', !!report.research);
    console.log('Has Validation:', !!report.validation);
    console.log('Has PRD:', !!report.prd);
    console.log('Has Architecture:', !!report.architecture);
    console.log('Has Code Plan:', !!report.codePlan);
    console.log('Has Database:', !!report.database);
    console.log('Has API Design:', !!report.apiDesign);
    console.log('Has Roadmap:', !!report.roadmap);
    
    if (report.validation) {
      console.log('\n--- VALIDATION SCORES ---');
      console.log('Market Need Score:', report.validation.marketNeedScore);
      console.log('Competition Score:', report.validation.competitionScore);
      console.log('Feasibility:', report.validation.feasibility);
      console.log('Technical Complexity:', report.validation.technicalComplexity);
      console.log('Revenue Potential:', report.validation.revenuePotential);
      console.log('Overall Startup Score:', report.validation.overallStartupScore);
    }
    
    if (report.research) {
      console.log('\n--- RESEARCH DATA ---');
      console.log('Industry Summary:', report.research.industrySummary?.substring(0, 100) + '...');
      console.log('Number of Competitors:', report.research.competitors?.length || 0);
      if (report.research.competitors?.length > 0) {
        console.log('First Competitor:', report.research.competitors[0].name);
      }
    }
  }
  
  console.log('\n========================================');
  console.log('ACCESS INFORMATION');
  console.log('========================================\n');
  
  console.log('🔑 TO ACCESS THIS PROJECT:');
  console.log('   Sign in with:', userDoc.exists ? userDoc.data().email : 'Unknown');
  console.log('   User UID:', project.userId);
  console.log('\n📍 PROJECT URL:');
  console.log('   http://localhost:3000/dashboard/projects/' + projectId);
  
  console.log('\n========================================\n');
  
  process.exit(0);
}

getProjectDetails();
