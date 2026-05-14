import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart, ArrowLeft, Mail, Sparkles, RefreshCw } from 'lucide-react';
import { db } from '../firebase';
import { collection, getDocs } from 'firebase/firestore';

function Matches({ user }) {
  const navigate = useNavigate();
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    loadMatches();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const calculateMatchScore = (user1, user2) => {
    let score = 0;
    const weights = {
      favoriteCS106BTopic: 15,
      teachingStyle: 20,
      coffeeOrTea: 10,
      preferredHangout: 15,
      weekendActivity: 15,
      debuggingApproach: 10,
      favoriteDataStructure: 5,
      idealDate: 10
    };

    Object.keys(weights).forEach(key => {
      if (user1[key] && user2[key] && user1[key] === user2[key]) {
        score += weights[key];
      }
    });

    return score;
  };

  const loadMatches = async () => {
    try {
      setLoading(true);
      const usersRef = collection(db, 'users');
      const snapshot = await getDocs(usersRef);
      const allUsers = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

      let userEmail = user?.email || localStorage.getItem('plateDropEmail');
      if (!userEmail) {
        const email = prompt('Please enter your email to see matches:');
        if (!email) {
          navigate('/profile');
          return;
        }
        userEmail = email;
        localStorage.setItem('plateDropEmail', email);
      }

      const currentUserData = allUsers.find(u => u.email === userEmail);
      if (!currentUserData) {
        alert('Profile not found. Please complete your profile first.');
        navigate('/profile');
        return;
      }

      setCurrentUser(currentUserData);

      const otherUsers = allUsers.filter(u => u.email !== userEmail);
      const matchesWithScores = otherUsers.map(otherUser => ({
        ...otherUser,
        matchScore: calculateMatchScore(currentUserData, otherUser)
      }));

      matchesWithScores.sort((a, b) => b.matchScore - a.matchScore);
      setMatches(matchesWithScores);
      setLoading(false);
    } catch (error) {
      console.error('Error loading matches:', error);
      setLoading(false);
    }
  };

  const getMatchLevel = (score) => {
    if (score >= 70) return { label: 'Excellent Match!', color: 'text-green-600', bgColor: 'bg-green-100' };
    if (score >= 50) return { label: 'Great Match', color: 'text-blue-600', bgColor: 'bg-blue-100' };
    if (score >= 30) return { label: 'Good Match', color: 'text-yellow-600', bgColor: 'bg-yellow-100' };
    return { label: 'Potential Match', color: 'text-gray-600', bgColor: 'bg-gray-100' };
  };

  return (
    <div className="min-h-screen">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <button
              onClick={() => navigate('/')}
              className="flex items-center space-x-2 text-gray-700 hover:text-cardinal transition"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>Back</span>
            </button>
            <div className="flex items-center space-x-2">
              <Heart className="w-6 h-6 text-cardinal" fill="currentColor" />
              <h1 className="text-xl font-bold text-cardinal">Plate Drop</h1>
            </div>
            <button
              onClick={loadMatches}
              className="flex items-center space-x-2 text-gray-700 hover:text-cardinal transition"
            >
              <RefreshCw className="w-5 h-5" />
              <span>Refresh</span>
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            Your Matches
          </h2>
          {currentUser && (
            <p className="text-lg text-gray-600">
              Hey {currentUser.name}! Here are your top platonic matches 💫
            </p>
          )}
        </div>

        {loading ? (
          <div className="text-center py-20">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-cardinal mx-auto"></div>
            <p className="mt-4 text-gray-600">Finding your perfect matches...</p>
          </div>
        ) : matches.length === 0 ? (
          <div className="text-center py-20">
            <Heart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No matches yet</h3>
            <p className="text-gray-600 mb-6">Be the first to complete your profile!</p>
            <button
              onClick={() => navigate('/profile')}
              className="bg-cardinal text-white px-6 py-3 rounded-lg hover:bg-cardinal-dark transition"
            >
              Complete Profile
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {matches.map((match, index) => {
              const matchLevel = getMatchLevel(match.matchScore);
              return (
                <div
                  key={match.id}
                  className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-shadow p-6"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <h3 className="text-2xl font-bold text-gray-900">{match.name}</h3>
                        {index === 0 && (
                          <Sparkles className="w-6 h-6 text-yellow-400" fill="currentColor" />
                        )}
                      </div>
                      <p className="text-gray-600">{match.year}</p>
                    </div>
                    <div className="text-right">
                      <div className={`inline-block px-4 py-2 rounded-full ${matchLevel.bgColor} ${matchLevel.color} font-semibold text-sm mb-2`}>
                        {matchLevel.label}
                      </div>
                      <div className="text-3xl font-bold text-cardinal">
                        {match.matchScore}%
                      </div>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <p className="text-sm text-gray-500 font-medium">Favorite Topic</p>
                      <p className="text-gray-900">{match.favoriteCS106BTopic}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500 font-medium">Teaching Style</p>
                      <p className="text-gray-900">{match.teachingStyle}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500 font-medium">Preferred Hangout</p>
                      <p className="text-gray-900">{match.preferredHangout}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500 font-medium">Ideal Date</p>
                      <p className="text-gray-900">{match.idealDate}</p>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-gray-200">
                    <a
                      href={`mailto:${match.email}?subject=Plate Drop Match - Let's hang out!&body=Hi ${match.name},%0D%0A%0D%0AI saw we matched on Plate Drop! Would you like to grab ${match.coffeeOrTea?.includes('Coffee') ? 'coffee' : 'tea'} sometime?`}
                      className="inline-flex items-center space-x-2 bg-cardinal text-white px-6 py-3 rounded-lg hover:bg-cardinal-dark transition font-semibold"
                    >
                      <Mail className="w-5 h-5" />
                      <span>Send Email</span>
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default Matches;
