# MedVault - Secure Medical Passport

MedVault is a secure, portable medical record system built for patients and doctors.

## Features
- **Patient Dashboard**: Track health stats, manage records, and set health reminders.
- **Doctor Portal**: Access patient records securely via unique IDs or QR scanning.
- **Healthu AI**: AI-powered medical assistant to explain health terms and give wellness advice.
- **QR Medical Passport**: Instantly share records with healthcare providers.
- **Secure Storage**: All records are stored securely with privacy-first controls.

## Tech Stack
- **Frontend**: React (Vite), Tailwind CSS, Framer Motion
- **Backend/Database**: Firebase Firestore, Firebase Authentication
- **AI**: Google Gemini API
- **Icons**: Lucide React

## Setup & Deployment

### 1. Firebase Setup
Go to the [Firebase Console](https://console.firebase.google.com/):
1. Create a new project.
2. Enable **Firestore Database**.
3. Enable **Authentication** (Google Login and Email/Password).
4. Register a web app and copy the `firebaseConfig` object.
5. Create a file `src/lib/firebase-config.json` (or use the AI Studio tool).

### 2. Local Environment
1. Clone the repository.
2. Create a `.env` file in the root:
```env
GEMINI_API_KEY=your_gemini_api_key_here
```
3. Run `npm install` and `npm run dev`.

### 3. Pushing to GitHub
1. Create a new repository on GitHub.
2. Initialize and push your code:
```bash
git init
git add .
git commit -m "Initialize MedVault"
git remote add origin YOUR_GITHUB_REPO_URL
git branch -M main
git push -u origin main
```

## Security Rules
Make sure to deploy the `firestore.rules` provided in this project to prevent unauthorized access. Only doctors can view patient data if `isSharingEnabled` is true.

## AI Chatbot (Healthu)
The chatbot uses the Gemini API. Ensure `GEMINI_API_KEY` is set in your environment for it to work.
In production, you can set this variable in your deployment platform (e.g., Cloud Run, Vercel).
