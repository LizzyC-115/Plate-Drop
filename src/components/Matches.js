import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Clock, Mail, Bell, Calendar } from 'lucide-react';

function Matches({ user }) {
  const navigate = useNavigate();
  const [hasProfile, setHasProfile] = useState(false);
  const [userEmail, setUserEmail] = useState('');

  useEffect(() => {
    const savedEmail = String(localStorage.getItem('plateDropEmail') || '')
      .trim()
      .toLowerCase();
    if (savedEmail) {
      setHasProfile(true);
      setUserEmail(savedEmail);
    }
  }, []);

  // Set your reveal date here!
  const revealDate = new Date(
    process.env.REACT_APP_REVEAL_AT || '2026-05-27T12:00:00-07:00'
  );
  const now = new Date();
  const isRevealed = now >= revealDate;

  const formatDate = (date) => {
    return date.toLocaleString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      timeZoneName: 'short'
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-gray-50">
      <nav className="bg-white shadow-sm border-b-4 border-cardinal">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <button
              onClick={() => navigate('/')}
              className="flex items-center space-x-2 text-gray-700 hover:text-cardinal transition"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>Back</span>
            </button>
            <div className="flex items-center space-x-3">
              <img src="/images/bit.svg" alt="Bit" className="w-8 h-8" />
              <h1 className="text-xl font-bold text-cardinal">Plate Drop</h1>
            </div>
            <div className="w-20"></div>
          </div>
        </div>
      </nav>

      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {!isRevealed ? (
          // Coming Soon View
          <div className="text-center">
            <div className="mb-8">
              <div className="relative inline-block">
                <img 
                  src="/images/bit.svg" 
                  alt="Bit" 
                  className="w-32 h-32 mx-auto opacity-50"
                />
                <div className="absolute inset-0 flex items-center justify-center">
                  <Clock className="w-16 h-16 text-cardinal animate-pulse" />
                </div>
              </div>
            </div>

            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Matches Coming Soon! 🎉
            </h2>
            
            <p className="text-xl text-gray-600 mb-8">
              Your matches will be emailed on:
            </p>

            <div className="bg-cardinal/10 rounded-2xl p-6 mb-8 inline-block">
              <div className="flex items-center justify-center space-x-3 text-cardinal">
                <Calendar className="w-6 h-6" />
                <span className="text-2xl font-bold">{formatDate(revealDate)}</span>
              </div>
            </div>

            {hasProfile ? (
              <div className="bg-green-50 border border-green-200 rounded-xl p-6 mb-8">
                <div className="flex items-center justify-center space-x-2 text-green-700 mb-2">
                  <Bell className="w-5 h-5" />
                  <span className="font-semibold">You're all set!</span>
                </div>
                <p className="text-green-600 text-sm">
                  We'll send your matches to <strong>{userEmail}</strong> on Wednesday, May 27, 2026 at noon.
                </p>
              </div>
            ) : (
              <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-6 mb-8">
                <p className="text-yellow-700 mb-4">
                  ⚠️ You haven't completed your profile yet!
                </p>
                <button
                  onClick={() => navigate('/profile')}
                  className="bg-cardinal text-white px-6 py-3 rounded-lg hover:bg-cardinal-dark transition font-semibold"
                >
                  Complete Profile Now
                </button>
              </div>
            )}

            <div className="bg-white rounded-2xl shadow-lg p-8 text-left">
              <h3 className="text-xl font-bold text-gray-900 mb-4">How it works:</h3>
              <div className="space-y-4">
                <div className="flex items-start space-x-3">
                  <div className="w-8 h-8 bg-cardinal/10 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-cardinal font-bold">1</span>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">Complete your profile</p>
                    <p className="text-sm text-gray-500">Answer fun questions about yourself</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-8 h-8 bg-cardinal/10 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-cardinal font-bold">2</span>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">Wait for reveal day</p>
                    <p className="text-sm text-gray-500">The anticipation is part of the fun!</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-8 h-8 bg-cardinal/10 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-cardinal font-bold">3</span>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">Get your matches via email</p>
                    <p className="text-sm text-gray-500">Matches are emailed at noon on Wednesday, May 27, 2026.</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-8 h-8 bg-cardinal/10 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-cardinal font-bold">4</span>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">Go on platonic dates!</p>
                    <p className="text-sm text-gray-500">Grab coffee, study together, or just hang</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 flex items-center justify-center space-x-2 text-gray-400">
              <Mail className="w-4 h-4" />
              <span className="text-sm">Matches will be sent to your saved email</span>
            </div>
          </div>
        ) : (
          // Post-reveal: Show message to check email
          <div className="text-center">
            <div className="mb-8">
              <img 
                src="/images/bit.svg" 
                alt="Bit" 
                className="w-32 h-32 mx-auto"
              />
            </div>

            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Matches Have Been Revealed! 🎊
            </h2>
            
            <p className="text-xl text-gray-600 mb-8">
              Check your email for your matches!
            </p>

            <div className="bg-cardinal/10 rounded-2xl p-6 mb-8">
              <div className="flex items-center justify-center space-x-3 text-cardinal">
                <Mail className="w-6 h-6" />
                <span className="text-lg font-semibold">
                  Sent to: {userEmail || 'your Stanford email'}
                </span>
              </div>
            </div>

            <p className="text-gray-500 text-sm">
              Didn't get an email? Check your spam folder or contact the organizers.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default Matches;
