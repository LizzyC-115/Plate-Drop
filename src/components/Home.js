import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, Sparkles, Code, Coffee, Calendar } from 'lucide-react';

function Home({ user, setUser }) {
  const navigate = useNavigate();
  const [hasProfile, setHasProfile] = useState(false);

  useEffect(() => {
    const savedEmail = localStorage.getItem('plateDropEmail');
    setHasProfile(!!savedEmail);
  }, []);

  const handleGetStarted = () => {
    if (hasProfile) {
      navigate('/profile');
    } else {
      navigate('/profile');
    }
  };

  const handleSignOut = () => {
    if (window.confirm('Are you sure you want to sign out?')) {
      localStorage.removeItem('plateDropEmail');
      setHasProfile(false);
      setUser(null);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-gray-50">
      {/* Nav */}
      <nav className="bg-white shadow-sm border-b-4 border-cardinal">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-3">
              <img src="/images/bit.svg" alt="Bit" className="w-10 h-10" />
              <div>
                <h1 className="text-2xl font-bold text-cardinal">Plate Drop</h1>
                <p className="text-xs text-gray-500">CS198 Edition</p>
              </div>
            </div>
            <div className="flex space-x-4 items-center">
              <button
                onClick={() => navigate('/profile')}
                className="text-gray-700 hover:text-cardinal transition font-medium"
              >
                Profile
              </button>
              {hasProfile && (
                <button
                  onClick={handleSignOut}
                  className="text-gray-500 hover:text-cardinal transition text-sm"
                >
                  Sign Out
                </button>
              )}
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <div className="flex justify-center mb-8">
            <div className="relative">
              <img 
                src="/images/bit.svg" 
                alt="Bit mascot" 
                className="w-32 h-32 animate-bounce"
                style={{ animationDuration: '2s' }}
              />
              <div className="absolute -top-2 -right-2">
                <span className="text-3xl">💕</span>
              </div>
            </div>
          </div>
          
          <div className="inline-block bg-cardinal/10 text-cardinal px-4 py-2 rounded-full text-sm font-semibold mb-4">
            🎉 CS198 Section Leader Matching
          </div>
          
          <h2 className="text-5xl font-bold text-gray-900 mb-4">
            <span className="text-cardinal">Plate</span> Drop
          </h2>
          <p className="text-lg text-gray-500 mb-2">
            Like Date Drop, but for <span className="font-mono bg-gray-100 px-2 py-1 rounded">platonic</span> friendships
          </p>
          
          {hasProfile ? (
            <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
              <span className="text-cardinal font-semibold">Welcome back!</span> Update your profile or wait for matches to be released! 🎊
            </p>
          ) : (
            <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
              Find your perfect SL match! Answer some fun questions and we'll pair you with 
              fellow section leaders for coffee, study sessions, or just vibes.
            </p>
          )}

          <button
            onClick={handleGetStarted}
            className="bg-cardinal hover:bg-cardinal-dark text-white font-semibold px-8 py-4 rounded-full text-lg shadow-lg hover:shadow-xl transition-all transform hover:scale-105 inline-flex items-center space-x-2"
          >
            <Code className="w-5 h-5" />
            <span>{hasProfile ? 'Update Profile' : 'Get Started'}</span>
          </button>

          <p className="mt-4 text-sm text-gray-400">
            ⏰ Matches will be released via email on the reveal date!
          </p>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-8 mt-12">
          <div className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-xl transition-shadow border-t-4 border-cardinal">
            <div className="w-14 h-14 bg-red-100 rounded-full flex items-center justify-center mb-4">
              <Users className="w-8 h-8 text-cardinal" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">SL Matching</h3>
            <p className="text-gray-600">
              Get matched with other CS198 section leaders based on your interests, 
              teaching style, and vibe.
            </p>
          </div>

          <div className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-xl transition-shadow border-t-4 border-orange-500">
            <div className="w-14 h-14 bg-orange-100 rounded-full flex items-center justify-center mb-4">
              <Coffee className="w-8 h-8 text-orange-600" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Platonic Dates</h3>
            <p className="text-gray-600">
              No pressure! Just grab coffee at Coupa, study at Green, 
              or hang at Far-illaga with your match.
            </p>
          </div>

          <div className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-xl transition-shadow border-t-4 border-yellow-500">
            <div className="w-14 h-14 bg-yellow-100 rounded-full flex items-center justify-center mb-4">
              <Calendar className="w-8 h-8 text-yellow-600" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Reveal Day</h3>
            <p className="text-gray-600">
              Matches are released on a set date via email. 
              The anticipation is part of the fun! 🎉
            </p>
          </div>
        </div>

        {/* CS198 Fun Section */}
        <div className="mt-16 bg-gradient-to-r from-cardinal/5 to-orange-50 rounded-3xl p-8 text-center">
          <h3 className="text-2xl font-bold text-gray-900 mb-4">
            Questions include... 
          </h3>
          <div className="flex flex-wrap justify-center gap-3">
            {['Kiss Marry Kill: ADTs', '198 Events Ranking', 'Teaching Style', 'Hangout Spots', 'Personality Sliders'].map((tag) => (
              <span key={tag} className="bg-white px-4 py-2 rounded-full text-sm font-medium text-gray-700 shadow-sm">
                {tag}
              </span>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="mt-16 text-center">
          <div className="flex justify-center items-center space-x-2 mb-2">
            <img src="/images/bit.svg" alt="Bit" className="w-6 h-6" />
            <span className="text-gray-400">×</span>
            <span className="text-xl">❤️</span>
          </div>
          <p className="text-gray-500 text-sm">
            Made with love for CS198 Section Leaders
          </p>
          <p className="text-gray-400 text-xs mt-1">
            Stanford University • {new Date().getFullYear()}
          </p>
        </div>
      </div>
    </div>
  );
}

export default Home;
