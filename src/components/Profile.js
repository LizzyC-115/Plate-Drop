import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Save, CheckCircle } from 'lucide-react';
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
      options: ['Coffee chat and walk around campus', 'Lunch at a new restaurant', 'Study session at a café', 'Outdoor adventure/hike', 'Museum or cultural event', 'Sports game or activity', 'Just hanging out and talking']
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
      options: ['Hiking/outdoors', 'Exploring SF/Bay Area', 'Catching up on sleep', 'Working on side projects', 'Sports/fitness', 'Arts & culture', 'Hanging with friends']
    },
    {
      id: 'traitsValued',
      question: 'What traits do you value most in others? (Select 5)',
      type: 'multiselect',
      maxSelect: 5,
      options: ['Honesty', 'Humor', 'Kindness', 'Intelligence', 'Creativity', 'Loyalty', 'Ambition', 'Empathy', 'Confidence', 'Patience', 'Adventurous', 'Reliability']
    },
    {
      id: 'friendsDescribe',
      question: 'How would your friends describe you? (Select 5)',
      type: 'multiselect',
      maxSelect: 5,
      options: ['Funny', 'Caring', 'Smart', 'Chill', 'Energetic', 'Thoughtful', 'Outgoing', 'Quiet', 'Creative', 'Dependable', 'Spontaneous', 'Organized']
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
      question: 'I\'d be OK with my child being LGBTQ',
      type: 'range',
      min: 1,
      max: 7,
      minLabel: 'Strongly Disagree',
      maxLabel: 'Strongly Agree'
    }
  ];

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleMultiSelect = (field, option, maxSelect) => {
    setFormData(prev => {
      const current = prev[field] || [];
      if (current.includes(option)) {
        return { ...prev, [field]: current.filter(item => item !== option) };
      } else if (current.length < maxSelect) {
        return { ...prev, [field]: [...current, option] };
      }
      return prev;
    });
  };

  const [draggedItem, setDraggedItem] = useState(null);
  const [dragOverCategory, setDragOverCategory] = useState(null);

  const handleDragStart = (e, option) => {
    setDraggedItem(option);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', option);
  };

  const handleDragEnd = () => {
    setDraggedItem(null);
    setDragOverCategory(null);
  };

  const handleDragOver = (e, category) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverCategory(category);
  };

  const handleDragLeave = () => {
    setDragOverCategory(null);
  };

  const safeKMK = (value) => {
    if (value && typeof value === 'object' && Array.isArray(value.kiss)) {
      return value;
    }
    return { kiss: [], marry: [], kill: [] };
  };

  const handleKMKDrop = (e, field, category) => {
    e.preventDefault();
    const option = draggedItem || e.dataTransfer.getData('text/plain');
    
    setFormData(prev => {
      const current = safeKMK(prev[field]);
      const newData = {
        kiss: current.kiss.filter(item => item !== option),
        marry: current.marry.filter(item => item !== option),
        kill: current.kill.filter(item => item !== option)
      };
      
      if (newData[category].length < 2) {
        newData[category] = [...newData[category], option];
      }
      
      return { ...prev, [field]: newData };
    });
    
    setDraggedItem(null);
    setDragOverCategory(null);
  };

  const handleKMKRemove = (field, option) => {
    setFormData(prev => {
      const current = safeKMK(prev[field]);
      return {
        ...prev,
        [field]: {
          kiss: current.kiss.filter(item => item !== option),
          marry: current.marry.filter(item => item !== option),
          kill: current.kill.filter(item => item !== option)
        }
      };
    });
  };

  const getKMKCategory = (field, option) => {
    const current = safeKMK(formData[field]);
    if (current.kiss.includes(option)) return 'kiss';
    if (current.marry.includes(option)) return 'marry';
    if (current.kill.includes(option)) return 'kill';
    return null;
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
  
  const isCurrentStepComplete = (() => {
    const value = formData[currentQuestion.id];
    if (currentQuestion.type === 'multiselect') {
      const minRequired = currentQuestion.minSelect || currentQuestion.maxSelect;
      return Array.isArray(value) && value.length >= minRequired;
    } else if (currentQuestion.type === 'kmk') {
      const kmk = safeKMK(value);
      return kmk.kiss.length === 2 && kmk.marry.length === 2 && kmk.kill.length === 2;
    } else if (currentQuestion.type === 'range') {
      return true;
    } else {
      return value && String(value).trim() !== '';
    }
  })();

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
              ) : currentQuestion.type === 'multiselect' ? (
                <>
                  <p className="text-sm text-gray-500 mb-4">
                    Selected: {(formData[currentQuestion.id] || []).length} / {currentQuestion.maxSelect}
                    {currentQuestion.minSelect && currentQuestion.minSelect < currentQuestion.maxSelect && (
                      <span className="ml-2 text-gray-400">(min {currentQuestion.minSelect})</span>
                    )}
                  </p>
                  <div className="grid grid-cols-2 gap-3">
                    {currentQuestion.options.map((option) => (
                      <button
                        key={option}
                        onClick={() => handleMultiSelect(currentQuestion.id, option, currentQuestion.maxSelect)}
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
                <>
                  <p className="text-sm text-gray-500 mb-4">
                    Drag and drop options into the boxes below (2 per box)
                  </p>
                  
                  {/* Draggable Options Pool */}
                  <div className="mb-6 p-4 bg-gray-50 rounded-xl border-2 border-gray-200">
                    <p className="text-xs text-gray-500 mb-3 font-medium">Drag these options:</p>
                    <div className="flex flex-wrap gap-2 min-h-[40px]">
                      {currentQuestion.options.filter(opt => !getKMKCategory(currentQuestion.id, opt)).map((option) => (
                        <div
                          key={option}
                          draggable
                          onDragStart={(e) => handleDragStart(e, option)}
                          onDragEnd={handleDragEnd}
                          className={`px-4 py-2 bg-white rounded-lg border-2 border-gray-300 cursor-grab active:cursor-grabbing hover:border-cardinal hover:shadow-md transition-all text-sm font-medium select-none ${
                            draggedItem === option ? 'opacity-50 scale-95' : ''
                          }`}
                        >
                          {option}
                        </div>
                      ))}
                      {currentQuestion.options.filter(opt => !getKMKCategory(currentQuestion.id, opt)).length === 0 && (
                        <p className="text-gray-400 text-sm italic">All options placed!</p>
                      )}
                    </div>
                  </div>

                  {/* Drop Zones */}
                  <div className="grid grid-cols-3 gap-4">
                    {[
                      { key: 'kiss', label: '💋 Kiss', color: 'pink', borderColor: 'border-pink-300', bgColor: 'bg-pink-50', hoverBg: 'bg-pink-100', itemBg: 'bg-pink-200', itemText: 'text-pink-800' },
                      { key: 'marry', label: '💍 Marry', color: 'purple', borderColor: 'border-purple-300', bgColor: 'bg-purple-50', hoverBg: 'bg-purple-100', itemBg: 'bg-purple-200', itemText: 'text-purple-800' },
                      { key: 'kill', label: '💀 Kill', color: 'gray', borderColor: 'border-gray-400', bgColor: 'bg-gray-100', hoverBg: 'bg-gray-200', itemBg: 'bg-gray-300', itemText: 'text-gray-800' }
                    ].map(({ key, label, borderColor, bgColor, hoverBg, itemBg, itemText }) => {
                      const kmkData = safeKMK(formData[currentQuestion.id]);
                      const items = kmkData[key] || [];
                      const isOver = dragOverCategory === key;
                      const isFull = items.length >= 2;
                      
                      return (
                        <div
                          key={key}
                          onDragOver={(e) => !isFull && handleDragOver(e, key)}
                          onDragLeave={handleDragLeave}
                          onDrop={(e) => !isFull && handleKMKDrop(e, currentQuestion.id, key)}
                          className={`p-4 rounded-xl border-3 border-dashed min-h-[140px] transition-all ${borderColor} ${
                            isOver && !isFull ? `${hoverBg} border-solid scale-105 shadow-lg` : bgColor
                          } ${isFull ? 'opacity-75' : ''}`}
                        >
                          <p className="text-center font-bold mb-1 text-sm">{label}</p>
                          <p className={`text-center text-xs mb-3 ${isFull ? 'text-green-600 font-semibold' : 'text-gray-400'}`}>
                            {items.length}/2 {isFull && '✓'}
                          </p>
                          <div className="space-y-2">
                            {items.map((item) => (
                              <div
                                key={item}
                                draggable
                                onDragStart={(e) => handleDragStart(e, item)}
                                onDragEnd={handleDragEnd}
                                className={`px-3 py-2 rounded-lg text-sm font-medium flex justify-between items-center cursor-grab active:cursor-grabbing ${itemBg} ${itemText}`}
                              >
                                <span className="truncate">{item}</span>
                                <button
                                  onClick={() => handleKMKRemove(currentQuestion.id, item)}
                                  className="ml-2 w-5 h-5 rounded-full bg-white/50 hover:bg-red-500 hover:text-white flex items-center justify-center text-xs transition-colors"
                                >
                                  ✕
                                </button>
                              </div>
                            ))}
                          </div>
                          {items.length === 0 && !isOver && (
                            <p className="text-center text-xs text-gray-400 mt-4">Drop here</p>
                          )}
                          {isOver && !isFull && (
                            <div className="mt-2 p-2 border-2 border-dashed border-white rounded-lg text-center text-xs text-gray-500">
                              Drop to add
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </>
              ) : currentQuestion.type === 'range' ? (
                <div className="space-y-4">
                  <div className="flex justify-between text-sm text-gray-600">
                    <span>{currentQuestion.minLabel}</span>
                    <span>{currentQuestion.maxLabel}</span>
                  </div>
                  <input
                    type="range"
                    min={currentQuestion.min}
                    max={currentQuestion.max}
                    value={formData[currentQuestion.id]}
                    onChange={(e) => handleInputChange(currentQuestion.id, parseInt(e.target.value))}
                    className="w-full h-3 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-cardinal"
                  />
                  <div className="flex justify-between text-xs text-gray-400">
                    {[...Array(currentQuestion.max)].map((_, i) => (
                      <span key={i} className={formData[currentQuestion.id] === i + 1 ? 'text-cardinal font-bold' : ''}>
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
