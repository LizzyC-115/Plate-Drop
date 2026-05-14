import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart, ArrowLeft, Save, CheckCircle } from 'lucide-react';
import { db } from '../firebase';
import { collection, addDoc, query, where, getDocs, updateDoc, doc } from 'firebase/firestore';

function Profile({ user, setUser }) {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(0);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    year: '',
    favoriteCS106BTopic: '',
    teachingStyle: '',
    coffeeOrTea: '',
    preferredHangout: '',
    weekendActivity: '',
    debuggingApproach: '',
    favoriteDataStructure: '',
    idealDate: ''
  });

  useEffect(() => {
    loadSavedProfile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadSavedProfile = async () => {
    try {
      const savedEmail = localStorage.getItem('plateDropEmail');
      if (savedEmail) {
        const usersRef = collection(db, 'users');
        const q = query(usersRef, where('email', '==', savedEmail));
        const querySnapshot = await getDocs(q);
        
        if (!querySnapshot.empty) {
          const userData = querySnapshot.docs[0].data();
          setFormData(userData);
          setUser(userData);
        }
      }
    } catch (error) {
      console.error('Error loading saved profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleClearProfile = () => {
    if (window.confirm('Are you sure you want to clear your saved profile? You will need to fill out the form again.')) {
      localStorage.removeItem('plateDropEmail');
      setFormData({
        name: '',
        email: '',
        year: '',
        favoriteCS106BTopic: '',
        teachingStyle: '',
        coffeeOrTea: '',
        preferredHangout: '',
        weekendActivity: '',
        debuggingApproach: '',
        favoriteDataStructure: '',
        idealDate: ''
      });
      setCurrentStep(0);
      setUser(null);
    }
  };

  const questions = [
    {
      id: 'name',
      question: 'What\'s your name?',
      type: 'text',
      placeholder: 'Enter your full name'
    },
    {
      id: 'email',
      question: 'What\'s your Stanford email?',
      type: 'email',
      placeholder: 'youremail@stanford.edu'
    },
    {
      id: 'year',
      question: 'What year are you?',
      type: 'select',
      options: ['Freshman', 'Sophomore', 'Junior', 'Senior', 'Coterm', 'Graduate']
    },
    {
      id: 'favoriteCS106BTopic',
      question: 'What\'s your favorite CS106B topic?',
      type: 'select',
      options: ['Recursion', 'Pointers', 'Linked Lists', 'Trees', 'Graphs', 'Sorting Algorithms', 'Hash Tables', 'Backtracking']
    },
    {
      id: 'teachingStyle',
      question: 'How would you describe your teaching style?',
      type: 'select',
      options: ['Socratic - I ask lots of questions', 'Hands-on - I love live coding', 'Conceptual - I focus on the big picture', 'Detailed - I explain every step', 'Collaborative - We figure it out together']
    },
    {
      id: 'coffeeOrTea',
      question: 'Coffee or tea?',
      type: 'select',
      options: ['Coffee all the way ☕', 'Tea person 🍵', 'Both!', 'Neither - I prefer other drinks']
    },
    {
      id: 'preferredHangout',
      question: 'Preferred hangout spot on campus?',
      type: 'select',
      options: ['Coupa Café', 'Tresidder', 'Green Library', 'Main Quad', 'Lake Lag', 'Arrillaga Alumni Center', 'Off-campus']
    },
    {
      id: 'weekendActivity',
      question: 'Ideal weekend activity?',
      type: 'select',
      options: ['Hiking/outdoors', 'Exploring SF/Bay Area', 'Catching up on sleep', 'Working on side projects', 'Sports/fitness', 'Arts & culture', 'Hanging with friends']
    },
    {
      id: 'debuggingApproach',
      question: 'When you hit a bug in your code, you...',
      type: 'select',
      options: ['Print statements everywhere', 'Use a debugger like a pro', 'Stare at it until it makes sense', 'Take a walk and come back', 'Ask for help immediately', 'Rewrite from scratch']
    },
    {
      id: 'favoriteDataStructure',
      question: 'If you were a data structure, which would you be?',
      type: 'select',
      options: ['Vector - flexible and dynamic', 'Stack - organized and methodical', 'Queue - fair and patient', 'Tree - branching and connected', 'Graph - complex and interconnected', 'Hash Table - quick and efficient']
    },
    {
      id: 'idealDate',
      question: 'What would be your ideal platonic date?',
      type: 'select',
      options: ['Coffee chat and walk around campus', 'Lunch at a new restaurant', 'Study session at a café', 'Outdoor adventure/hike', 'Museum or cultural event', 'Sports game or activity', 'Just hanging out and talking']
    }
  ];

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleNext = () => {
    if (currentStep < questions.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = async () => {
    try {
      const usersRef = collection(db, 'users');
      const q = query(usersRef, where('email', '==', formData.email));
      const querySnapshot = await getDocs(q);

      if (!querySnapshot.empty) {
        const userDoc = querySnapshot.docs[0];
        await updateDoc(doc(db, 'users', userDoc.id), {
          ...formData,
          updatedAt: new Date()
        });
      } else {
        await addDoc(collection(db, 'users'), {
          ...formData,
          createdAt: new Date()
        });
      }

      localStorage.setItem('plateDropEmail', formData.email);
      setUser(formData);
      setSaved(true);
      setTimeout(() => {
        navigate('/matches');
      }, 1500);
    } catch (error) {
      console.error('Error saving profile:', error);
      alert('Error saving profile. Please try again.');
    }
  };

  const currentQuestion = questions[currentStep];
  const progress = ((currentStep + 1) / questions.length) * 100;
  const isCurrentStepComplete = formData[currentQuestion.id] && formData[currentQuestion.id].trim() !== '';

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
            {formData.email && !loading && (
              <button
                onClick={handleClearProfile}
                className="text-sm text-gray-600 hover:text-cardinal transition"
              >
                Clear Profile
              </button>
            )}
          </div>
        </div>
      </nav>

      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {loading ? (
          <div className="text-center py-20">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-cardinal mx-auto mb-4"></div>
            <p className="text-gray-600">Loading your profile...</p>
          </div>
        ) : saved ? (
          <div className="text-center py-20">
            <CheckCircle className="w-20 h-20 text-green-500 mx-auto mb-6" />
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Profile Saved!</h2>
            <p className="text-gray-600">Redirecting to your matches...</p>
          </div>
        ) : (
          <>
            <div className="mb-8">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium text-gray-700">
                  Question {currentStep + 1} of {questions.length}
                </span>
                <span className="text-sm font-medium text-cardinal">
                  {Math.round(progress)}% Complete
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-cardinal h-2 rounded-full transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-xl p-8 mb-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">
                {currentQuestion.question}
              </h2>

              {currentQuestion.type === 'text' || currentQuestion.type === 'email' ? (
                <input
                  type={currentQuestion.type}
                  value={formData[currentQuestion.id]}
                  onChange={(e) => handleInputChange(currentQuestion.id, e.target.value)}
                  placeholder={currentQuestion.placeholder}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cardinal focus:border-transparent outline-none text-lg"
                />
              ) : (
                <div className="space-y-3">
                  {currentQuestion.options.map((option) => (
                    <button
                      key={option}
                      onClick={() => handleInputChange(currentQuestion.id, option)}
                      className={`w-full text-left px-6 py-4 rounded-lg border-2 transition-all ${
                        formData[currentQuestion.id] === option
                          ? 'border-cardinal bg-red-50 text-cardinal font-semibold'
                          : 'border-gray-200 hover:border-cardinal hover:bg-gray-50'
                      }`}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="flex justify-between">
              <button
                onClick={handlePrevious}
                disabled={currentStep === 0}
                className={`px-6 py-3 rounded-lg font-semibold transition ${
                  currentStep === 0
                    ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                Previous
              </button>

              {currentStep === questions.length - 1 ? (
                <button
                  onClick={handleSubmit}
                  disabled={!isCurrentStepComplete}
                  className={`flex items-center space-x-2 px-6 py-3 rounded-lg font-semibold transition ${
                    isCurrentStepComplete
                      ? 'bg-cardinal text-white hover:bg-cardinal-dark'
                      : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                  }`}
                >
                  <Save className="w-5 h-5" />
                  <span>Save Profile</span>
                </button>
              ) : (
                <button
                  onClick={handleNext}
                  disabled={!isCurrentStepComplete}
                  className={`px-6 py-3 rounded-lg font-semibold transition ${
                    isCurrentStepComplete
                      ? 'bg-cardinal text-white hover:bg-cardinal-dark'
                      : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                  }`}
                >
                  Next
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default Profile;
