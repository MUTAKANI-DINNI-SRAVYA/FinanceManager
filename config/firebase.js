require('dotenv').config();
const admin = require('firebase-admin');

// IMPORTANT: For production/Render, you can either provide a path 
// to the serviceAccountKey.json or provide the JSON fields in env variables.
let serviceAccount;

if (process.env.FIREBASE_SERVICE_ACCOUNT_PATH) {
    serviceAccount = require(`../${process.env.FIREBASE_SERVICE_ACCOUNT_PATH}`);
} else {
    // If using individual env variables for Render/production environment
    serviceAccount = {
        type: "service_account",
        project_id: process.env.FIREBASE_PROJECT_ID,
        private_key_id: process.env.FIREBASE_PRIVATE_KEY_ID,
        private_key: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'), // Handle newline in env
        client_email: process.env.FIREBASE_CLIENT_EMAIL,
        client_id: process.env.FIREBASE_CLIENT_ID,
        auth_uri: "https://accounts.google.com/o/oauth2/auth",
        token_uri: "https://oauth2.googleapis.com/token",
        auth_provider_x509_cert_url: "https://www.googleapis.com/oauth2/v1/certs",
        client_x509_cert_url: process.env.FIREBASE_CLIENT_X509_CERT_URL
    };
}

try {
    admin.initializeApp({
        credential: admin.credential.cert(serviceAccount)
    });
    console.log('Firebase Admin SDK initialized successfully');
} catch (error) {
    if (!/already exists/.test(error.message)) {
        console.error('Firebase Admin initialization error:', error.stack);
    }
}

const db = admin.firestore();
const auth = admin.auth();

module.exports = { admin, db, auth };
