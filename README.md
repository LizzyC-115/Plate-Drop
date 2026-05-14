# Plate Drop - CS106B Section Leader Matching Platform

A beautiful, modern web application for matching CS106B Section Leaders for platonic dates. Built with React, Firebase, and TailwindCSS.

## Features

- 🎯 **Smart Matching Algorithm**: Matches users based on teaching style, interests, and preferences
- 💫 **Beautiful UI**: Modern, responsive design inspired by Stanford's Date Drop
- 🔥 **Firebase Integration**: Real-time data storage and retrieval
- 📊 **Admin Dashboard**: Track statistics and export data
- 📧 **Easy Contact**: One-click email to matched users
- 🎨 **Stanford Branding**: Cardinal red color scheme

## Tech Stack

- **Frontend**: React 18
- **Styling**: TailwindCSS
- **Icons**: Lucide React
- **Database**: Firebase Firestore
- **Routing**: React Router v6

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- Firebase account

### Installation

1. Clone the repository:
```bash
cd Plate-Drop
```

2. Install dependencies:
```bash
npm install
```

3. Set up Firebase:
   - Create a new Firebase project at [https://console.firebase.google.com](https://console.firebase.google.com)
   - Enable Firestore Database
   - Copy your Firebase configuration

4. Create a `.env` file in the root directory:
```bash
cp .env.example .env
```

5. Add your Firebase credentials to `.env`:
```
REACT_APP_FIREBASE_API_KEY=your_api_key_here
REACT_APP_FIREBASE_AUTH_DOMAIN=your_auth_domain_here
REACT_APP_FIREBASE_PROJECT_ID=your_project_id_here
REACT_APP_FIREBASE_STORAGE_BUCKET=your_storage_bucket_here
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id_here
REACT_APP_FIREBASE_APP_ID=your_app_id_here
```

6. Start the development server:
```bash
npm start
```

The app will open at [http://localhost:3000](http://localhost:3000)

## Usage

### For Users

1. **Complete Your Profile**: Answer 11 easy questions about your interests and preferences
2. **View Matches**: See your top matches ranked by compatibility score
3. **Connect**: Send an email to your matches to set up a platonic date!

### For Admins

Visit `/admin` to:
- View all user data
- See statistics and distributions
- Export data to CSV

## Matching Algorithm

The matching algorithm calculates compatibility based on:

- **Teaching Style** (20%): How you approach teaching CS106B
- **Favorite CS106B Topic** (15%): Your preferred topic to teach
- **Preferred Hangout** (15%): Where you like to spend time on campus
- **Weekend Activity** (15%): Your ideal weekend plans
- **Coffee or Tea** (10%): Beverage preference
- **Debugging Approach** (10%): How you tackle bugs
- **Ideal Date** (10%): Your preferred type of hangout
- **Favorite Data Structure** (5%): Which data structure represents you

Match scores range from 0-100%, with higher scores indicating better compatibility.

## Project Structure

```
Plate-Drop/
├── public/
│   └── index.html
├── src/
│   ├── components/
│   │   ├── Home.js          # Landing page
│   │   ├── Profile.js       # Questionnaire
│   │   ├── Matches.js       # Match results
│   │   └── Admin.js         # Admin dashboard
│   ├── App.js               # Main app component
│   ├── firebase.js          # Firebase configuration
│   ├── index.js             # Entry point
│   └── index.css            # Global styles
├── .env.example             # Environment variables template
├── package.json             # Dependencies
├── tailwind.config.js       # TailwindCSS configuration
└── README.md                # This file
```

## Firebase Firestore Structure

### Users Collection

```javascript
{
  name: string,
  email: string,
  year: string,
  favoriteCS106BTopic: string,
  teachingStyle: string,
  coffeeOrTea: string,
  preferredHangout: string,
  weekendActivity: string,
  debuggingApproach: string,
  favoriteDataStructure: string,
  idealDate: string,
  createdAt: timestamp,
  updatedAt: timestamp
}
```

## Deployment

### Build for Production

```bash
npm run build
```

### Deploy to Firebase Hosting

1. Install Firebase CLI:
```bash
npm install -g firebase-tools
```

2. Login to Firebase:
```bash
firebase login
```

3. Initialize Firebase:
```bash
firebase init
```

4. Deploy:
```bash
firebase deploy
```

## Future Enhancements

- [ ] User authentication with Stanford SSO
- [ ] Photo uploads
- [ ] In-app messaging
- [ ] Event scheduling
- [ ] Match history tracking
- [ ] Feedback system
- [ ] Mobile app version

## Contributing

This is a CS198B final project. Feel free to fork and customize for your own use!

## License

MIT License - feel free to use this for your own matching platform!

## Acknowledgments

- Inspired by Stanford's Date Drop
- Built for CS106B Section Leaders
- Made with ❤️ at Stanford University

---

**Note**: Remember to keep your Firebase credentials secure and never commit your `.env` file to version control!
