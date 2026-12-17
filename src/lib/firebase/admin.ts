import { cert, getApps, initializeApp, type App } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

let adminApp: App | null = null;

function parsePrivateKey(privateKey?: string): string | undefined {
  if (!privateKey) {
    return undefined;
  }

  return privateKey.replace(/\\n/g, "\n");
}

export function getAdminApp(): App {
  const frontendProjectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  const configuredAdminProjectId = process.env.FIREBASE_PROJECT_ID;
  if (frontendProjectId && configuredAdminProjectId && frontendProjectId !== configuredAdminProjectId) {
    throw new Error(`Firebase project mismatch: browser config targets ${frontendProjectId}, but Admin SDK targets ${configuredAdminProjectId}. Use the same Firebase project for both.`);
  }

  const rawServiceAccount = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  if (rawServiceAccount && frontendProjectId) {
    try {
      const parsedServiceAccount = JSON.parse(rawServiceAccount);
      if (parsedServiceAccount.project_id && parsedServiceAccount.project_id !== frontendProjectId) {
        throw new Error(`Firebase service account targets ${parsedServiceAccount.project_id}, but browser config targets ${frontendProjectId}.`);
      }
    } catch (error) {
      if (error instanceof SyntaxError) {
        // Existing initialisation logic below will report the malformed JSON with context.
      } else {
        throw error;
      }
    }
  }

  if (adminApp) {
    return adminApp;
  }

  if (getApps().length > 0) {
    adminApp = getApps()[0] as App;
    return adminApp;
  }

  console.log("[Firebase Admin] Initializing Firebase Admin SDK...");

  // Try full service account JSON first (production)
  const serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  if (serviceAccountJson) {
    try {
      const serviceAccount = JSON.parse(serviceAccountJson);
      console.log("[Firebase Admin] Using service account JSON");
      adminApp = initializeApp({
        credential: cert(serviceAccount),
      });
      return adminApp;
    } catch (error) {
      console.error("[Firebase Admin] Failed to parse service account JSON:", error);
    }
  }

  // Try individual credentials (production)
  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = parsePrivateKey(process.env.FIREBASE_PRIVATE_KEY);

  if (projectId && clientEmail && privateKey) {
    console.log("[Firebase Admin] Using individual credentials", { projectId, clientEmail });
    adminApp = initializeApp({
      credential: cert({
        projectId,
        clientEmail,
        privateKey,
      }),
    });
    return adminApp;
  }

  // Fallback for development: Use Application Default Credentials
  // This works if you're authenticated with gcloud CLI
  const fallbackProjectId = projectId ?? process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  
  if (!fallbackProjectId) {
    throw new Error(
      "Firebase Admin SDK: No credentials found. Please set either:\n" +
      "1. FIREBASE_SERVICE_ACCOUNT_JSON (full service account)\n" +
      "2. FIREBASE_PROJECT_ID + FIREBASE_CLIENT_EMAIL + FIREBASE_PRIVATE_KEY\n" +
      "3. Authenticate with 'gcloud auth application-default login'\n" +
      "See: https://firebase.google.com/docs/admin/setup#initialize-sdk"
    );
  }

  console.warn("[Firebase Admin] Using fallback initialization with Application Default Credentials");
  console.warn("[Firebase Admin] This only works if authenticated with gcloud CLI");
  console.warn("[Firebase Admin] For production, set proper service account credentials");
  
  try {
    adminApp = initializeApp({
      projectId: fallbackProjectId,
    });
    console.log(`[Firebase Admin] Initialized with project ID: ${fallbackProjectId}`);
    return adminApp;
  } catch (error) {
    console.error("[Firebase Admin] Initialization failed:", error);
    throw new Error(
      `Firebase Admin initialization failed. Please authenticate with:\n` +
      `gcloud auth application-default login --project ${fallbackProjectId}\n` +
      `Or set proper service account credentials in environment variables.`
    );
  }
}

export function getAdminFirestore() {
  return getFirestore(getAdminApp());
}
