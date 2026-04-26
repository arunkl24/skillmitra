# ⛓️ SkillChain – Proof-Based Hiring Platform

> **No Resume. No Degree. Just Real Skills.**

SkillChain replaces resume-based hiring with proof-based hiring. Users demonstrate skills through videos, get an AI-powered Trust Score, and get hired based on what they can *actually do*.

## 🚀 Quick Start

### 1. Setup Firebase
1. Go to [Firebase Console](https://console.firebase.google.com) → Create a new project
2. Enable **Authentication** → Sign-in method → **Google**
3. Enable **Firestore Database** (start in test mode)
4. Enable **Storage**
5. Go to Project Settings → Your apps → Add web app → Copy config

### 2. Configure Environment
```bash
cp .env.example .env
```
Edit `.env` with your Firebase credentials:
```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
VITE_GEMINI_API_KEY=your_gemini_key  # from Google AI Studio
```

### 3. Install & Run
```bash
npm install
npm run dev
```
Open http://localhost:5173

### 4. Deploy Firestore Rules
```bash
npm install -g firebase-tools
firebase login
firebase deploy --only firestore:rules
```

## 📁 Project Structure
```
src/
├── firebase/
│   └── config.js          # Firebase init & exports
├── contexts/
│   └── AuthContext.jsx     # Google auth + user state
├── services/
│   ├── firebaseService.js  # Firestore & Storage helpers
│   └── geminiService.js    # Gemini AI + Trust Score calc
├── pages/
│   ├── Landing.jsx         # Public landing page
│   ├── Onboarding.jsx      # 3-step new user setup
│   ├── Home.jsx            # Dashboard + leaderboard
│   ├── SkillPassport.jsx   # User profile & proof viewer
│   ├── UploadProof.jsx     # Video upload + AI analysis
│   ├── RecruiterBrowse.jsx # Browse & hire workers
│   └── LiveChallenge.jsx   # Real-time skill challenges
├── components/
│   ├── BottomNav.jsx       # Role-aware nav bar
│   ├── TrustScoreRing.jsx  # Circular score indicator
│   ├── TrustBreakdown.jsx  # 5-metric progress bars
│   ├── ProofVideoCard.jsx  # Video card with AI tags
│   └── HireModal.jsx       # Hire request bottom sheet
└── index.css               # Full design system
```

## ✨ Features
| Feature | Status |
|---|---|
| Google Sign-In | ✅ |
| 3-Step Onboarding | ✅ |
| Video Proof Upload | ✅ |
| Gemini AI Analysis | ✅ (with demo fallback) |
| Trust Score (5 metrics) | ✅ |
| Skill Passport View | ✅ |
| Recruiter Browse & Hire | ✅ |
| Live Skill Challenges | ✅ |
| Community Voting | ✅ |
| Role-Based UI | ✅ |

## 🎨 Design System
- **Colors:** Deep Navy `#121222` · Violet `#6C3BF5` · Cyan `#00D2FD` · Gold `#F5A623`
- **Fonts:** Space Grotesk (headings) + Manrope (body)
- **Style:** Glassmorphism · Gradient text · Glow effects · Animated SVG rings
- **UX:** Mobile-first · Video-first · Micro-animations

## 🔑 Gemini API Key
Get a free key at [Google AI Studio](https://aistudio.google.com/app/apikey). Without it, the app uses a **demo fallback** that still works for showcasing.
