# 💰 Finance Manager App

A secure, production-ready full-stack personal finance manager built with Node.js, Express, EJS, and Firebase.

## 🚀 Key Features
- **User Authentication**: Secure sign-up/login with Firebase Auth & Password Hashing.
- **Financial Dashboard**: Total Income, Expense, Balance, and Savings overview.
- **Transaction History**: Full CRUD (Create, Read, Update, Delete) for your money movements.
- **Budget Tracking**: Set monthly limits per category and track progress visually.
- **Savings Goals**: Plan for your future with target goals and visual progress.
- **Visual Analytics**: Interactive Category-wise charts using Chart.js.
- **Export Reports**: Download your transaction data as a CSV file.
- **Customizable Profile**: Set your preferred currency and manage personal details.

---

## 🛠 Tech Stack
- **Backend**: Node.js, Express.js
- **Frontend**: EJS (Embedded JavaScript Templates), Modern CSS (Dark Mode), Vanilla JS
- **Database**: Google Cloud Firestore (NoSQL)
- **Auth**: Firebase Authentication
- **Visualization**: Chart.js
- **Middleware**: body-parser, express-session, connect-flash, method-override

---

## ⚙️ Environment Variables (.env)
Create a `.env` file in the root directory with the following variables:

```env
PORT=3000
SESSION_SECRET=your_unique_session_secret

# Firebase Configuration
FIREBASE_API_KEY=xxx
FIREBASE_AUTH_DOMAIN=xxx.firebaseapp.com
FIREBASE_PROJECT_ID=xxx
FIREBASE_STORAGE_BUCKET=xxx.appspot.com
FIREBASE_MESSAGING_SENDER_ID=xxx
FIREBASE_APP_ID=xxx

# Firebase Admin Service Account (JSON values)
FIREBASE_PRIVATE_KEY_ID=xxx
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
FIREBASE_CLIENT_EMAIL=xxx
FIREBASE_CLIENT_ID=xxx
FIREBASE_CLIENT_X509_CERT_URL=xxx
```

---

## 📦 Local Setup
1. Clone the repository.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set up your Firebase project:
   - Go to [Firebase Console](https://console.firebase.google.com/).
   - Add a Web App to get your **Client Config**.
   - Enable **Cloud Firestore** and **Authentication** (Email/Password).
   - Go to Project Settings > Service Accounts > Generate New Private Key to get your **Admin SDK Service Account**.
4. Create the `.env` file using the template above (or `.env.example`).
5. Run the app:
   ```bash
   npm run dev
   ```

---

## ☁️ Deployment on Render

1. **Connect Repository**: Link your GitHub/GitLab repository to Render.
2. **Setup Web Service**:
   - **Environment**: Node
   - **Build Command**: `npm install`
   - **Start Command**: `node app.js`
3. **Environment Variables**:
   - Go to the "Environment" tab in your Render service settings.
   - Add all variables defined in your `.env`.
   - **CRITICAL**: For `FIREBASE_PRIVATE_KEY`, ensure you copy the entire string including `-----BEGIN...` and `-----END...`. If you face newline issues, use `replace(/\\n/g, '\n')` in your code which is already implemented.
4. **Deploy**: Render will automatically build and deploy your app.

---

## 🔒 Security Measures
- **Password Hashing**: Storing any sensitive credentials using `bcrypt`.
- **Protected Routes**: Middleware verifies sessions before allowing access to internal pages.
- **Input Sanitization**: Body-parser and EJS logic for preventing XSS.
- **Environment Isolation**: No sensitive keys exposed in frontend code.
- **Session Handling**: Secure cookies implemented for production.

---

## 📄 License
MIT
