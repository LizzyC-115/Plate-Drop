# Quick Setup Guide

## 🚀 Get Started in 5 Minutes

### Step 1: Firebase Setup

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Click "Add project" or select existing project
3. Enter project name (e.g., "plate-drop")
4. Click through the setup wizard
5. Once created, click the web icon (</>) to add a web app
6. Register your app with a nickname (e.g., "Plate Drop Web")
7. Copy the Firebase configuration object

### Step 2: Enable Firestore

1. In Firebase Console, go to "Build" → "Firestore Database"
2. Click "Create database"
3. Choose "Start in test mode" (for development)
4. Select a location (us-central recommended)
5. Click "Enable"

### Step 3: Configure Environment Variables

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```

2. Open `.env` and paste your Firebase config values:
   ```
   REACT_APP_FIREBASE_API_KEY=AIza...
   REACT_APP_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
   REACT_APP_FIREBASE_PROJECT_ID=your-project-id
   REACT_APP_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
   REACT_APP_FIREBASE_MESSAGING_SENDER_ID=123456789
   REACT_APP_FIREBASE_APP_ID=1:123456789:web:abc123
   ```

### Step 4: Run the App

```bash
npm start
```

The app will open at http://localhost:3000

## 📝 Test the App

1. Go to http://localhost:3000
2. Click "Get Started"
3. Fill out the profile questionnaire
4. View your matches (you'll need at least 2 profiles to see matches)
5. Visit http://localhost:3000/admin to see the admin dashboard

## 🎯 Creating Test Data

To test the matching algorithm, create multiple profiles with different emails:
- Use different @stanford.edu emails
- Vary the answers to see different match scores
- Check the admin dashboard to see statistics

## ⚠️ Important Notes

- **Test Mode**: Firestore is in test mode - anyone can read/write. For production, set up proper security rules.
- **No Authentication**: Currently no login required. Users identify by email.
- **Local Development**: The `.env` file is gitignored for security.

## 🔒 Production Security (Optional)

For production deployment, update Firestore security rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read: if true;
      allow write: if request.auth != null;
    }
  }
}
```

## 🐛 Troubleshooting

**Issue**: Firebase errors
- **Solution**: Double-check your `.env` file has correct values

**Issue**: No matches showing
- **Solution**: Create at least 2 user profiles

**Issue**: CSS not loading
- **Solution**: Make sure TailwindCSS is properly installed (already done via npm install)

**Issue**: Port 3000 already in use
- **Solution**: Kill the process or use a different port: `PORT=3001 npm start`

## 📱 Next Steps

1. Customize the questions in `src/components/Profile.js`
2. Adjust matching weights in `src/components/Matches.js`
3. Add your own branding and colors in `tailwind.config.js`
4. Deploy to Firebase Hosting (see README.md)

Happy matching! 🎉
