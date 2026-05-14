import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart, Users, Sparkles } from 'lucide-react';

function Home({ user, setUser }) {
  const navigate = useNavigate();
  const [hasProfile, setHasProfile] = useState(false);

  useEffect(() => {
    const savedEmail = localStorage.getItem('plateDropEmail');
    setHasProfile(!!savedEmail);
  }, []);

  const handleGetStarted = () => {
    if (hasProfile) {
      navigate('/matches');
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
    <div className="min-h-screen">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-cardinal rounded-full flex items-center justify-center">
                <Heart className="w-5 h-5 text-white" fill="white" />
              </div>
              <h1 className="text-2xl font-bold text-cardinal">Plate Drop</h1>
            </div>
            <div className="flex space-x-4">
              <button
                onClick={() => navigate('/profile')}
                className="text-gray-700 hover:text-cardinal transition"
              >
                Profile
              </button>
              <button
                onClick={() => navigate('/matches')}
                className="text-gray-700 hover:text-cardinal transition"
              >
                Matches
              </button>
              {hasProfile && (
                <button
                  onClick={handleSignOut}
                  className="text-gray-700 hover:text-cardinal transition"
                >
                  Sign Out
                </button>
              )}
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-16">
          <div className="flex justify-center mb-6">
            <div className="relative">
              <div className="w-24 h-24 bg-gradient-to-br from-cardinal to-cardinal-light rounded-full flex items-center justify-center shadow-lg">
                <Heart className="w-12 h-12 text-white" fill="white" />
              </div>
              <div className="absolute -top-2 -right-2">
                <Sparkles className="w-8 h-8 text-yellow-400" fill="currentColor" />
              </div>
            </div>
          </div>
          
          <h2 className="text-5xl font-bold text-gray-900 mb-4">
            CS106B Section Leader
            <br />
            <span className="text-cardinal">Plate Drop</span>
          </h2>
          
          {hasProfile ? (
            <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
              <span className="text-cardinal font-semibold">Welcome back!</span> Ready to see your matches?
            </p>
          ) : (
            <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
              Find your perfect platonic match! Connect with fellow CS106B section leaders 
              for coffee, study sessions, or just good conversation.
            </p>
          )}

          <button
            onClick={handleGetStarted}
            className="bg-cardinal hover:bg-cardinal-dark text-white font-semibold px-8 py-4 rounded-full text-lg shadow-lg hover:shadow-xl transition-all transform hover:scale-105"
          >
            {hasProfile ? 'View My Matches' : 'Get Started'}
          </button>
        </div>

        <div className="grid md:grid-cols-3 gap-8 mt-20">
          <div className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-xl transition-shadow">
            <div className="w-14 h-14 bg-red-100 rounded-full flex items-center justify-center mb-4">
              <Users className="w-8 h-8 text-cardinal" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Easy Matching</h3>
            <p className="text-gray-600">
              Answer a few simple questions about your interests and preferences, 
              and we'll find your perfect platonic match.
            </p>
          </div>

          <div className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-xl transition-shadow">
            <div className="w-14 h-14 bg-orange-100 rounded-full flex items-center justify-center mb-4">
              <Heart className="w-8 h-8 text-orange-600" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Meaningful Connections</h3>
            <p className="text-gray-600">
              Build genuine friendships with other section leaders who share 
              your interests and teaching philosophy.
            </p>
          </div>

          <div className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-xl transition-shadow">
            <div className="w-14 h-14 bg-yellow-100 rounded-full flex items-center justify-center mb-4">
              <Sparkles className="w-8 h-8 text-yellow-600" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Fun & Simple</h3>
            <p className="text-gray-600">
              No pressure, just fun! Get matched with someone new and enjoy 
              a casual hangout on or around campus.
            </p>
          </div>
        </div>

        <div className="mt-20 text-center">
          <p className="text-gray-500 text-sm">
            Made with ❤️ for CS106B Section Leaders
          </p>
        </div>
      </div>
    </div>
  );
}

export default Home;
