// src/components/Profile.js

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Save, CheckCircle } from 'lucide-react';
import { db } from '../firebase';
import { collection, addDoc, query, where, getDocs, updateDoc, doc } from 'firebase/firestore';
import KMKQuestion from './questions/KMKQuestion';
import { isKMKComplete, normalizeKMKAnswer } from '../utils/kmk';

const DEFAULT_FORM_DATA = {
  name: '',
  email: '',
  year: '',
  idealDate: '',
  preferredHangout: '',
  weekendActivity: '',
  traitsValued: [],
  friendsDescribe: [],
  matchYears: [],
  kmkADT: { kiss: [], marry: [], kill: [] },
  kmk198Events: { kiss: [], marry: [], kill: [] },
  adultsSilly: 4,
  sarcasticHumor: 4,
  activeLifestyle: 4,
  cityOrCountry: 4,
  lastFinishedBook: 4,
  lgbtqOk: 4
};

function Profile({ user, setUser }) {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(0);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);

  const [formData, setFormData] = useState(DEFAULT_FORM_DATA);

  useEffect(() => {
    loadSavedProfile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadSavedProfile = async () => {
    try {
      const savedEmail = String(localStorage.getItem('plateDropEmail') || '')
        .trim()
        .toLowerCase();

      if (savedEmail) {
        const usersRef = collection(db, 'users');
        const q = query(usersRef, where('email', '==', savedEmail));
        const querySnapshot = await getDocs(q);

        if (!querySnapshot.empty) {
          const userData = querySnapshot.docs[0].data();

          const normalizedUserData = {
            ...DEFAULT_FORM_DATA,
            ...userData,
            kmkADT: normalizeKMKAnswer(userData.kmkADT),
            kmk198Events: normalizeKMKAnswer(userData.kmk198Events)
          };

          setFormData(normalizedUserData);
          setUser(normalizedUserData);
        }
      }
    } catch (error) {
      console.error('Error loading saved profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleClearProfile = () => {
    if (
      window.confirm(
        'Are you sure you want to clear your saved profile? You will need to fill out the form again.'
      )
    ) {
      localStorage.removeItem('plateDropEmail');
      setFormData(DEFAULT_FORM_DATA);
      setCurrentStep(0);
      setUser(null);
    }
  };

  const questions = [
    {
      id: 'name',
      question: "What's your name?",
      type: 'text',
      placeholder: 'Enter your full name'
    },
    {
      id: 'email',
      question: "What's your Stanford email?",
      type: 'email',
      placeholder: 'youremail@stanford.edu'
    },
    {
      id: 'year',
      question: 'What year are you?',
      type: 'select',
      options: ['Freshman', 'Sophomore', 'Junior', 'Senior', 'Coterm']
    },
    {
      id: 'matchYears',
      question: 'I want to be matched with: (Select all that apply)',
      type: 'multiselect',
      minSelect: 1,
      maxSelect: 5,
      options: ['Freshman', 'Sophomore', 'Junior', 'Senior', 'Coterm']
    },
    {
      id: 'idealDate',
      question: 'What would be your ideal platonic date?',
      type: 'select',
      options: [
        'Coffee chat and walk around campus',
        'Lunch at a new restaurant',
        'Study session at a café',
        'Outdoor adventure/hike',
        'Museum or cultural event',
        'Sports game or activity',
        'Just hanging out and talking'
      ]
    },
    {
      id: 'preferredHangout',
      question: 'Preferred hangout spot on campus?',
      type: 'select',
      options: ['Coupa Café', 'Tresidder', 'Lake Lag', 'Off-campus', 'Far-illaga', 'CoDa Voyager']
    },
    {
      id: 'weekendActivity',
      question: 'Ideal weekend activity?',
      type: 'select',
      options: [
        'Hiking/outdoors',
        'Exploring SF/Bay Area',
        'Catching up on sleep',
        'Working on side projects',
        'Sports/fitness',
        'Arts & culture',
        'Hanging with friends'
      ]
    },
    {
      id: 'traitsValued',
      question: 'What traits do you value most in others? (Select 5)',
      type: 'multiselect',
      maxSelect: 5,
      options: [
        'Honesty',
        'Humor',
        'Kindness',
        'Intelligence',
        'Creativity',
        'Loyalty',
        'Ambition',
        'Empathy',
        'Confidence',
        'Patience',
        'Adventurous',
        'Reliability'
      ]
    },
    {
      id: 'friendsDescribe',
      question: 'How would your friends describe you? (Select 5)',
      type: 'multiselect',
      maxSelect: 5,
      options: [
        'Funny',
        'Caring',
        'Smart',
        'Chill',
        'Energetic',
        'Thoughtful',
        'Outgoing',
        'Quiet',
        'Creative',
        'Dependable',
        'Spontaneous',
        'Organized'
      ]
    },
    {
      id: 'kmkADT',
      question: 'Kiss, Marry, Kill: ADT Edition 💀',
      type: 'kmk',
      options: ['Vector', 'Grid', 'Stack', 'Queue', 'Set', 'Map']
    },
    {
      id: 'kmk198Events',
      question: 'Kiss, Marry, Kill: 198 Events Edition 🎉',
      type: 'kmk',
      options: ['Special-D', 'BAWK', 'HMK', '106B Final Grading', 'Yas-Matcha', 'EOQ BBQ']
    },
    {
      id: 'adultsSilly',
      question: 'Adults should be more silly',
      type: 'range',
      min: 1,
      max: 7,
      minLabel: 'Strongly Disagree',
      maxLabel: 'Strongly Agree'
    },
    {
      id: 'sarcasticHumor',
      question: 'My humor is quite sarcastic',
      type: 'range',
      min: 1,
      max: 7,
      minLabel: 'Strongly Disagree',
      maxLabel: 'Strongly Agree'
    },
    {
      id: 'activeLifestyle',
      question: 'I lead a very active lifestyle',
      type: 'range',
      min: 1,
      max: 7,
      minLabel: 'Strongly Disagree',
      maxLabel: 'Strongly Agree'
    },
    {
      id: 'cityOrCountry',
      question: 'After graduation, I will most likely live in:',
      type: 'range',
      min: 1,
      max: 7,
      minLabel: 'The countryside',
      maxLabel: 'A big city'
    },
    {
      id: 'lastFinishedBook',
      question: 'When did you last finish a book?',
      type: 'range',
      min: 1,
      max: 7,
      minLabel: 'Years ago',
      maxLabel: 'This week'
    },
    {
      id: 'lgbtqOk',
      question: "I'd be OK with my child being LGBTQ",
      type: 'range',
      min: 1,
      max: 7,
      minLabel: 'Strongly Disagree',
      maxLabel: 'Strongly Agree'
    }
  ];

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value
    }));
  };

  const handleMultiSelect = (field, option, maxSelect) => {
    setFormData((prev) => {
      const current = prev[field] || [];

      if (current.includes(option)) {
        return {
          ...prev,
          [field]: current.filter((item) => item !== option)
        };
      }

      if (current.length < maxSelect) {
        return {
          ...prev,
          [field]: [...current, option]
        };
      }

      return prev;
    });
  };

  const handleKMKChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: normalizeKMKAnswer(value)
    }));
  };

  const handleNext = () => {
    if (currentStep < questions.length - 1) {
      setCurrentStep((prev) => prev + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  const handleSubmit = async () => {
    try {
      const normalizedEmail = String(formData.email || '').trim().toLowerCase();

      const profileToSave = {
        ...formData,
        email: normalizedEmail,
        kmkADT: normalizeKMKAnswer(formData.kmkADT),
        kmk198Events: normalizeKMKAnswer(formData.kmk198Events)
      };

      const usersRef = collection(db, 'users');
      const q = query(usersRef, where('email', '==', normalizedEmail));
      const querySnapshot = await getDocs(q);

      if (!querySnapshot.empty) {
        const userDoc = querySnapshot.docs[0];

        await updateDoc(doc(db, 'users', userDoc.id), {
          ...profileToSave,
          updatedAt: new Date()
        });
      } else {
        await addDoc(collection(db, 'users'), {
          ...profileToSave,
          createdAt: new Date(),
          updatedAt: new Date()
        });
      }

      localStorage.setItem('plateDropEmail', normalizedEmail);
      setUser(profileToSave);
      setSaved(true);

      fetch('/api/recompute-matches', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          source: 'profile_save'
        })
      }).catch((error) => {
        console.warn(
          'Profile saved, but match recomputation was not triggered:',
          error
        );
      });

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

  const isCurrentStepComplete = (() => {
    const value = formData[currentQuestion.id];

    if (currentQuestion.type === 'multiselect') {
      const minRequired = currentQuestion.minSelect || currentQuestion.maxSelect;
      return Array.isArray(value) && value.length >= minRequired;
    }

    if (currentQuestion.type === 'kmk') {
      return isKMKComplete(value);
    }

    if (currentQuestion.type === 'range') {
      return true;
    }

    return value && String(value).trim() !== '';
  })();

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-gray-50">
      <nav className="bg-white shadow-sm border-b-4 border-cardinal">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center gap-3">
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

            {formData.email && !loading ? (
              <button
                onClick={handleClearProfile}
                className="text-sm text-gray-600 hover:text-cardinal transition"
              >
                Clear Profile
              </button>
            ) : (
              <div className="w-20" />
            )}
          </div>
        </div>
      </nav>

      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {loading ? (
          <div className="text-center py-20">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-cardinal mx-auto mb-4" />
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

            <div className="bg-white rounded-2xl shadow-xl p-5 sm:p-8 mb-6">
              {currentQuestion.type !== 'kmk' && (
                <h2 className="text-2xl font-bold text-gray-900 mb-6">
                  {currentQuestion.question}
                </h2>
              )}

              {currentQuestion.type === 'text' || currentQuestion.type === 'email' ? (
                <input
                  type={currentQuestion.type}
                  value={formData[currentQuestion.id]}
                  onChange={(e) => handleInputChange(currentQuestion.id, e.target.value)}
                  placeholder={currentQuestion.placeholder}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cardinal focus:border-transparent outline-none text-lg"
                />
              ) : currentQuestion.type === 'multiselect' ? (
                <>
                  <p className="text-sm text-gray-500 mb-4">
                    Selected: {(formData[currentQuestion.id] || []).length} /{' '}
                    {currentQuestion.maxSelect}
                    {currentQuestion.minSelect &&
                      currentQuestion.minSelect < currentQuestion.maxSelect && (
                        <span className="ml-2 text-gray-400">
                          (min {currentQuestion.minSelect})
                        </span>
                      )}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {currentQuestion.options.map((option) => (
                      <button
                        key={option}
                        onClick={() =>
                          handleMultiSelect(
                            currentQuestion.id,
                            option,
                            currentQuestion.maxSelect
                          )
                        }
                        className={`text-left px-4 py-3 rounded-lg border-2 transition-all ${
                          (formData[currentQuestion.id] || []).includes(option)
                            ? 'border-cardinal bg-red-50 text-cardinal font-semibold'
                            : 'border-gray-200 hover:border-cardinal hover:bg-gray-50'
                        }`}
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                </>
              ) : currentQuestion.type === 'kmk' ? (
                <KMKQuestion
                  question={currentQuestion}
                  value={formData[currentQuestion.id]}
                  onChange={(answer) => handleKMKChange(currentQuestion.id, answer)}
                />
              ) : currentQuestion.type === 'range' ? (
                <div className="space-y-4">
                  <div className="flex justify-between gap-4 text-sm text-gray-600">
                    <span>{currentQuestion.minLabel}</span>
                    <span className="text-right">{currentQuestion.maxLabel}</span>
                  </div>

                  <input
                    type="range"
                    min={currentQuestion.min}
                    max={currentQuestion.max}
                    value={formData[currentQuestion.id]}
                    onChange={(e) =>
                      handleInputChange(currentQuestion.id, parseInt(e.target.value, 10))
                    }
                    className="w-full h-3 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-cardinal"
                  />

                  <div className="flex justify-between text-xs text-gray-400">
                    {[...Array(currentQuestion.max)].map((_, i) => (
                      <span
                        key={i}
                        className={
                          formData[currentQuestion.id] === i + 1
                            ? 'text-cardinal font-bold'
                            : ''
                        }
                      >
                        {i + 1}
                      </span>
                    ))}
                  </div>

                  <div className="text-center text-lg font-semibold text-cardinal">
                    {formData[currentQuestion.id]}
                  </div>
                </div>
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

            <div className="flex justify-between gap-4">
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