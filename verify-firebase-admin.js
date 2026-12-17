#!/usr/bin/env node

/**
 * Verify Firebase Admin SDK Credentials
 * 
 * This script checks if your .env file has valid Firebase Admin credentials
 * Run: node verify-firebase-admin.js
 */

const fs = require('fs');
const path = require('path');

// Read .env file manually
const envPath = path.join(process.cwd(), '.env');
if (!fs.existsSync(envPath)) {
  console.log('❌ .env file not found!');
  process.exit(1);
}

const envContent = fs.readFileSync(envPath, 'utf8');
const envVars = {};

// Parse .env file
envContent.split('\n').forEach(line => {
  if (line.trim() && !line.startsWith('#')) {
    const match = line.match(/^([^=]+)=(.*)$/);
    if (match) {
      const key = match[1].trim();
      let value = match[2].trim();
      // Remove quotes if present
      if ((value.startsWith('"') && value.endsWith('"')) || 
          (value.startsWith("'") && value.endsWith("'"))) {
        value = value.slice(1, -1);
      }
      envVars[key] = value;
    }
  }
});

console.log('🔍 Verifying Firebase Admin SDK Configuration...\n');

const serviceAccountJson = envVars.FIREBASE_SERVICE_ACCOUNT_JSON;
const projectId = envVars.FIREBASE_PROJECT_ID;
const clientEmail = envVars.FIREBASE_CLIENT_EMAIL;
const privateKey = envVars.FIREBASE_PRIVATE_KEY;

let hasValidConfig = false;

// Check Option 1: Service Account JSON
if (serviceAccountJson) {
  console.log('✅ Found FIREBASE_SERVICE_ACCOUNT_JSON');
  
  try {
    const parsed = JSON.parse(serviceAccountJson);
    
    if (parsed.type === 'service_account') {
      console.log('✅ Valid service account type');
    } else {
      console.log('❌ Invalid type (should be "service_account")');
    }
    
    if (parsed.project_id) {
      console.log(`✅ Project ID: ${parsed.project_id}`);
    } else {
      console.log('❌ Missing project_id');
    }
    
    if (parsed.client_email) {
      console.log(`✅ Client Email: ${parsed.client_email}`);
    } else {
      console.log('❌ Missing client_email');
    }
    
    if (parsed.private_key && parsed.private_key.includes('BEGIN PRIVATE KEY')) {
      console.log('✅ Private key found and appears valid');
    } else {
      console.log('❌ Private key missing or invalid');
    }
    
    if (parsed.type === 'service_account' && parsed.project_id && parsed.client_email && parsed.private_key) {
      hasValidConfig = true;
      console.log('\n✅ Service Account JSON is VALID!\n');
    } else {
      console.log('\n❌ Service Account JSON is incomplete\n');
    }
  } catch (error) {
    console.log('❌ Failed to parse FIREBASE_SERVICE_ACCOUNT_JSON');
    console.log('Error:', error.message);
    console.log('\nMake sure the JSON is properly formatted:');
    console.log('FIREBASE_SERVICE_ACCOUNT_JSON={"type":"service_account",...}');
  }
} else {
  console.log('❌ FIREBASE_SERVICE_ACCOUNT_JSON not found');
  console.log('\nChecking individual credentials...\n');
  
  // Check Option 2: Individual credentials
  if (projectId) {
    console.log(`✅ FIREBASE_PROJECT_ID: ${projectId}`);
  } else {
    console.log('❌ FIREBASE_PROJECT_ID not found');
  }
  
  if (clientEmail) {
    console.log(`✅ FIREBASE_CLIENT_EMAIL: ${clientEmail}`);
  } else {
    console.log('❌ FIREBASE_CLIENT_EMAIL not found');
  }
  
  if (privateKey && privateKey.includes('BEGIN PRIVATE KEY')) {
    console.log('✅ FIREBASE_PRIVATE_KEY found and appears valid');
  } else {
    console.log('❌ FIREBASE_PRIVATE_KEY not found or invalid');
  }
  
  if (projectId && clientEmail && privateKey) {
    hasValidConfig = true;
    console.log('\n✅ Individual credentials are VALID!\n');
  } else {
    console.log('\n❌ Individual credentials are incomplete\n');
  }
}

console.log('═══════════════════════════════════════════════════════\n');

if (hasValidConfig) {
  console.log('🎉 Firebase Admin SDK should work!\n');
  console.log('Next steps:');
  console.log('1. Restart your dev server: npm run dev');
  console.log('2. Try creating a project');
  console.log('3. Check console logs for [Firebase Admin] messages\n');
} else {
  console.log('❌ Firebase Admin SDK is NOT properly configured\n');
  console.log('How to fix:');
  console.log('1. Go to: https://console.firebase.google.com/project/client-mvp-d8d1a/settings/serviceaccounts/adminsdk');
  console.log('2. Click "Generate New Private Key"');
  console.log('3. Download the JSON file');
  console.log('4. Open the JSON file and copy its ENTIRE content');
  console.log('5. Add to .env file (on ONE line):');
  console.log('   FIREBASE_SERVICE_ACCOUNT_JSON={"type":"service_account",...}');
  console.log('6. Restart dev server\n');
}
