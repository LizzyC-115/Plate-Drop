# Plate Drop - User Guide

## 🎯 How Profile Persistence Works

Your profile is **automatically saved** and will be there when you return, even if you:
- Close the browser
- Shut down your computer
- Come back days or weeks later

### What Gets Saved

**On Your Computer (localStorage)**
- Your email address (acts as your login)

**In the Cloud (Firebase)**
- Your complete profile with all answers
- All your preferences and interests
- Timestamps of when you created/updated your profile

## 📱 User Journey

### First Time User

1. **Visit the site** → Click "Get Started"
2. **Fill out 11 questions** about your interests and teaching style
3. **Click "Save Profile"** → Your email is saved locally + full profile saved to Firebase
4. **View your matches** → See who you're compatible with!

### Returning User

1. **Visit the site** → See "Welcome back!" message
2. **Click "View My Matches"** → Automatically loads your profile and shows matches
3. **No need to log in** → Your browser remembers you!

### Updating Your Profile

1. **Click "Profile"** in the navigation
2. **Your answers are pre-filled** from your saved profile
3. **Change any answers** you want
4. **Click "Save Profile"** → Updates are saved to Firebase

### Signing Out

1. **Click "Sign Out"** in the navigation (only visible if you have a profile)
2. **Confirm** you want to sign out
3. **Your local data is cleared** (but profile stays in Firebase)
4. **You'll need to enter your email again** to access your profile

## 🔄 How It Works Behind the Scenes

```
┌─────────────────────────────────────────────────────────┐
│                    First Visit                          │
├─────────────────────────────────────────────────────────┤
│ 1. Fill out form                                        │
│ 2. Click "Save Profile"                                 │
│ 3. Email → localStorage (on your computer)              │
│ 4. Full profile → Firebase (in the cloud)               │
└─────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────┐
│                  Return Visit                           │
├─────────────────────────────────────────────────────────┤
│ 1. Open website                                         │
│ 2. Check localStorage for email                         │
│ 3. If found → Load full profile from Firebase           │
│ 4. Show "Welcome back!" + "View My Matches" button      │
└─────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────┐
│                    Sign Out                             │
├─────────────────────────────────────────────────────────┤
│ 1. Click "Sign Out"                                     │
│ 2. Remove email from localStorage                       │
│ 3. Profile still exists in Firebase                     │
│ 4. Can access again by entering email                   │
└─────────────────────────────────────────────────────────┘
```

## 💡 Key Features

### ✅ Automatic Profile Loading
- When you return to the site, your profile loads automatically
- No need to remember a password
- Works as long as you use the same browser on the same computer

### ✅ Cross-Session Persistence
- Close browser → Profile saved ✓
- Restart computer → Profile saved ✓
- Come back weeks later → Profile saved ✓

### ✅ Easy Updates
- Edit your profile anytime
- Changes sync to Firebase immediately
- All your matches update based on new answers

### ✅ Privacy Control
- Click "Sign Out" to remove your data from this browser
- Your profile stays in Firebase (for matching with others)
- Can access again by entering your email

## 🔐 Privacy & Data

### What's Stored Locally
- **Only your email address** is stored in your browser's localStorage
- This acts as your "login" to retrieve your full profile

### What's Stored in Firebase
- Your complete profile (name, email, all answers)
- Visible to the admin dashboard
- Used for matching algorithm
- Shared with other users when you match

### Clearing Your Data

**From Your Browser:**
- Click "Sign Out" → Removes email from localStorage
- Click "Clear Profile" (on Profile page) → Same as sign out

**From Firebase:**
- Contact the admin to delete your profile from the database
- Or use the admin dashboard to remove your entry

## 🎓 Use Cases

### Scenario 1: Daily User
- **Monday**: Create profile, view matches
- **Tuesday**: Close browser, come back → Profile auto-loads
- **Wednesday**: Update preferences → Matches refresh
- **Thursday**: View new matches

### Scenario 2: Weekly User
- **Week 1**: Create profile
- **Week 2**: Return → Profile still there, view matches
- **Week 3**: Update profile with new interests
- **Week 4**: Check for new matches

### Scenario 3: Shared Computer
- **User A**: Creates profile, then clicks "Sign Out"
- **User B**: Creates their own profile
- **User A**: Returns, enters email, profile loads back

## 🚀 Tips & Tricks

1. **Use the same browser** on the same computer for automatic login
2. **Update your profile** if your interests change → Better matches!
3. **Sign out** if using a shared computer
4. **Check matches regularly** as new people join
5. **Use the admin dashboard** to see all users and statistics

## ❓ FAQ

**Q: What if I use a different browser?**
A: You'll need to enter your email again, but your profile will load from Firebase.

**Q: What if I clear my browser data?**
A: Your localStorage will be cleared, but your profile is safe in Firebase. Just enter your email again.

**Q: Can I have multiple profiles?**
A: Each email = one profile. Use different emails for different profiles.

**Q: How do I delete my profile completely?**
A: Contact the admin or ask them to remove it from the Firebase database.

**Q: Is my data secure?**
A: Currently in development mode. For production, we recommend adding Stanford SSO authentication.

## 🎉 Enjoy Matching!

Your profile is now persistent across sessions. Close your browser, come back anytime, and your profile will be waiting for you!
