import React, { useState, useRef, useEffect } from 'react';
import { ShoppingCart, Gift, Phone, FileText, DollarSign, AlertCircle } from 'lucide-react';

// API configuration
const API_BASE_URL = "https://spin-deploy-backedn.onrender.com/api";

const SpinWheelApp = () => {
  const [currentPage, setCurrentPage] = useState('form');
  const [formData, setFormData] = useState({
    mobileNumber: '',
    billNumber: '',
    amount: ''
  });
  const [isSpinning, setIsSpinning] = useState(false);
  const [showPrizeModal, setShowPrizeModal] = useState(false);
  const [wonPrize, setWonPrize] = useState(0);
  const [formErrors, setFormErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const wheelRef = useRef(null);

  // Check screen size on mount and resize
  useEffect(() => {
    const checkScreenSize = () => {
      setIsMobile(window.innerWidth < 640);
    };
    
    checkScreenSize();
    window.addEventListener('resize', checkScreenSize);
    
    return () => window.removeEventListener('resize', checkScreenSize);
  }, []);

  // Prize configuration - 70 and 100 are decoys
  const prizes = [10, 20, 50, 70, 100, 10, 20, 50];
  const actualPrizes = [10, 20, 50]; // Only these can be won
  const wheelColors = ['#1E3A8A', '#059669', '#DC2626', '#7C3AED', '#EA580C', '#1E3A8A', '#059669', '#DC2626'];

  const validateForm = () => {
    const errors = {};
    
    // Mobile number validation (10 digits)
    if (!formData.mobileNumber || !/^\d{10}$/.test(formData.mobileNumber)) {
      errors.mobileNumber = 'Mobile number must be 10 digits';
    }
    
    // Bill number validation (starts with 'b' or 'B')
    if (!formData.billNumber || !/^[bB]/.test(formData.billNumber)) {
      errors.billNumber = 'Bill number must start with letter "B"';
    }
    
    // Amount validation (>= 999)
    if (!formData.amount || parseFloat(formData.amount) < 999) {
      errors.amount = 'Amount must be greater than or equal to 999';
    }
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Clear error when user starts typing
    if (formErrors[name]) {
      setFormErrors(prev => ({ ...prev, [name]: '' }));
    }
    
    // Clear API error
    if (apiError) {
      setApiError('');
    }
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;
    
    setIsSubmitting(true);
    setApiError('');
    
    try {
      const response = await fetch(`${API_BASE_URL}/store-bill`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to store bill information');
      }

      console.log('Bill stored successfully:', data);
      setCurrentPage('wheel');
    } catch (error) {
      console.error('Error storing bill:', error);
      setApiError(error.message || 'Network error. Please check your connection and try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const updatePrizeInDatabase = async (prizeAmount) => {
    try {
      const response = await fetch(`${API_BASE_URL}/update-prize`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          billNumber: formData.billNumber,
          prizeWon: prizeAmount,
        }),
      });

      if (!response.ok) {
        console.error('Failed to update prize in database');
      }
    } catch (error) {
      console.error('Error updating prize:', error);
    }
  };

  const spinWheel = () => {
    if (isSpinning) return;
    
    setIsSpinning(true);
    
    // Select a random actual prize (not 70 or 100)
    const randomPrize = actualPrizes[Math.floor(Math.random() * actualPrizes.length)];
    
    // Find the index of this prize in the wheel (use first occurrence)
    let targetIndex = prizes.findIndex(prize => prize === randomPrize);
    
    // Calculate rotation with smooth easing
    const segmentAngle = 360 / prizes.length;
    const targetAngle = targetIndex * segmentAngle;
    const spins = 6; // 6 full rotations
    // Adjust the rotation to point to center of the segment
    const totalRotation = spins * 360 + (360 - targetAngle) + (segmentAngle / 2);
    
    if (wheelRef.current) {
      // Apply smooth cubic-bezier easing for more natural deceleration
      wheelRef.current.style.transition = 'transform 4s cubic-bezier(0.23, 1, 0.32, 1)';
      wheelRef.current.style.transform = `rotate(${totalRotation}deg)`;
    }
    
    // Show prize modal 2 seconds before spin ends (at 2 seconds instead of 3 seconds)
    setTimeout(async () => {
      setWonPrize(randomPrize);
      setShowPrizeModal(true);
      
      // Smooth modal entrance
      setTimeout(() => {
        setModalVisible(true);
      }, 50);
      
      // Update prize in database
      await updatePrizeInDatabase(randomPrize);
    }, 2000);
    
    // End spinning state after full animation
    setTimeout(() => {
      setIsSpinning(false);
    }, 4200);
  };

  const resetGame = () => {
    // Smooth modal exit
    setModalVisible(false);
    
    setTimeout(() => {
      setCurrentPage('form');
      setFormData({ mobileNumber: '', billNumber: '', amount: '' });
      setShowPrizeModal(false);
      setWonPrize(0);
      setFormErrors({});
      setApiError('');
      if (wheelRef.current) {
        wheelRef.current.style.transition = 'none';
        wheelRef.current.style.transform = 'rotate(0deg)';
      }
    }, 300);
  };

  // Demo mode for testing without API
  const handleDemoSubmit = () => {
    if (!validateForm()) return;
    setCurrentPage('wheel');
  };

  if (currentPage === 'form') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl shadow-2xl p-6 sm:p-8 w-full max-w-md transform transition-all duration-500 hover:shadow-3xl border border-gray-100">
          {/* Logo and Shop Name */}
          <div className="text-center mb-6 sm:mb-8">
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full p-3 sm:p-4 w-16 h-16 sm:w-20 sm:h-20 mx-auto mb-4 flex items-center justify-center transform transition-transform duration-300 hover:scale-110 shadow-lg">
              <ShoppingCart className="text-white text-2xl sm:text-3xl" />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-800 mb-2">Priyam Supermarket</h1>
            <p className="text-gray-600 text-sm sm:text-base">Spin & Win Exciting Prizes!</p>
          </div>

          {/* API Error Display */}
          {apiError && (
            <div className="mb-4 sm:mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start transition-all duration-300">
              <AlertCircle className="text-red-500 w-5 h-5 mr-2 mt-0.5 flex-shrink-0" />
              <p className="text-red-700 text-sm">{apiError}</p>
            </div>
          )}

          <div className="space-y-4 sm:space-y-6">
            {/* Mobile Number */}
            <div className="transform transition-all duration-200 hover:scale-[1.02]">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                <Phone className="inline w-4 h-4 mr-2 text-blue-600" />
                Mobile Number
              </label>
              <input
                type="tel"
                name="mobileNumber"
                value={formData.mobileNumber}
                onChange={handleInputChange}
                placeholder="Enter 10-digit mobile number"
                className={`w-full px-4 py-3 sm:py-4 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 text-base ${
                  formErrors.mobileNumber ? 'border-red-300 bg-red-50' : 'border-gray-300 hover:border-gray-400'
                }`}
                maxLength="10"
                disabled={isSubmitting}
              />
              {formErrors.mobileNumber && (
                <p className="text-red-500 text-xs sm:text-sm mt-2 transition-opacity duration-300">{formErrors.mobileNumber}</p>
              )}
            </div>

            {/* Bill Number */}
            <div className="transform transition-all duration-200 hover:scale-[1.02]">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                <FileText className="inline w-4 h-4 mr-2 text-blue-600" />
                Bill Number
              </label>
              <input
                type="text"
                name="billNumber"
                value={formData.billNumber}
                onChange={handleInputChange}
                placeholder="Enter bill number (starts with B)"
                className={`w-full px-4 py-4 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 text-base ${
                  formErrors.billNumber ? 'border-red-300 bg-red-50' : 'border-gray-300 hover:border-gray-400'
                }`}
                disabled={isSubmitting}
              />
              {formErrors.billNumber && (
                <p className="text-red-500 text-xs sm:text-sm mt-2 transition-opacity duration-300">{formErrors.billNumber}</p>
              )}
            </div>

            {/* Amount */}
            <div className="transform transition-all duration-200 hover:scale-[1.02]">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                <DollarSign className="inline w-4 h-4 mr-2 text-blue-600" />
                Amount
              </label>
              <input
                type="number"
                name="amount"
                value={formData.amount}
                onChange={handleInputChange}
                placeholder="Enter amount (min 999)"
                min="999"
                className={`w-full px-4 py-3 sm:py-4 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 text-base ${
                  formErrors.amount ? 'border-red-300 bg-red-50' : 'border-gray-300 hover:border-gray-400'
                }`}
                disabled={isSubmitting}
              />
              {formErrors.amount && (
                <p className="text-red-500 text-xs sm:text-sm mt-2 transition-opacity duration-300">{formErrors.amount}</p>
              )}
            </div>

            {/* Main Submit Button */}
            <button
              type="button"
              onClick={handleSubmit}
              disabled={isSubmitting}
              className={`w-full py-3 sm:py-4 px-6 rounded-xl font-semibold text-base transition-all duration-300 shadow-lg transform ${
                isSubmitting
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 hover:scale-[1.02] hover:shadow-xl'
              }`}
            >
              {isSubmitting ? (
                <span className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                  Processing...
                </span>
              ) : (
                'Continue to Spin Wheel'
              )}
            </button>

            {/* Demo Button */}
            <button
              type="button"
              onClick={handleDemoSubmit}
              className="w-full py-2 px-4 rounded-lg font-medium text-sm transition-all duration-300 bg-gray-100 text-gray-700 hover:bg-gray-200 border border-gray-300"
            >
              Try Demo (No API Required)
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (currentPage === 'wheel') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 flex flex-col items-center justify-center p-4 relative">
        <div className="bg-white rounded-3xl shadow-2xl p-4 sm:p-8 text-center transform transition-all duration-500 border border-gray-100 w-full max-w-lg">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-2">Spin the Wheel!</h1>
          <p className="text-gray-600 mb-6 sm:mb-8 text-sm sm:text-base">Good luck, {formData.mobileNumber}!</p>

          {/* Wheel Container - Responsive sizing */}
          <div className="relative w-64 h-64 sm:w-80 sm:h-80 mx-auto mb-6 sm:mb-8">
            {/* Pointer */}
            <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-2 z-10">
              <div className="w-0 h-0 border-l-3 border-r-3 border-b-6 sm:border-l-4 sm:border-r-4 sm:border-b-8 border-l-transparent border-r-transparent border-b-red-600 drop-shadow-lg"></div>
            </div>

            {/* Wheel */}
            <div
              ref={wheelRef}
              className="w-full h-full rounded-full border-4 border-gray-800 shadow-2xl relative overflow-hidden"
              style={{
                background: `conic-gradient(${wheelColors.map((color, index) => 
                  `${color} ${index * (360/8)}deg ${(index + 1) * (360/8)}deg`
                ).join(', ')})`,
                filter: isSpinning ? 'blur(1px)' : 'none',
              }}
            >
              {/* Segment separators */}
              {prizes.map((_, index) => {
                const angle = (index * 360) / prizes.length;
                return (
                  <div
                    key={`separator-${index}`}
                    className="absolute w-0.5 bg-white opacity-30"
                    style={{
                      height: '50%',
                      left: '50%',
                      top: '0%',
                      transformOrigin: '0 100%',
                      transform: `translateX(-50%) rotate(${angle}deg)`,
                    }}
                  />
                );
              })}

              {/* Prize Labels - Mobile responsive with proper positioning */}
              {prizes.map((prize, index) => {
                const segmentAngle = 360 / prizes.length;
                const middleAngle = (index * segmentAngle) + (segmentAngle / 2);
                const radian = (middleAngle * Math.PI) / 180;
                // Use responsive radius based on screen size
                const radius = isMobile ? 70 : 95;
                const x = Math.cos(radian - Math.PI/2) * radius;
                const y = Math.sin(radian - Math.PI/2) * radius;
                
                return (
                  <div
                    key={index}
                    className="absolute text-white font-bold drop-shadow-lg flex items-center justify-center transition-all duration-300"
                    style={{
                      left: `calc(50% + ${x}px)`,
                      top: `calc(50% + ${y}px)`,
                      transform: 'translate(-50%, -50%)',
                      textShadow: '2px 2px 4px rgba(0,0,0,0.8)',
                    }}
                  >
                    <span className={`bg-black bg-opacity-50 rounded-full border border-white border-opacity-30 ${
                      isMobile 
                        ? 'px-1.5 py-0.5 text-xs' 
                        : 'px-2.5 py-1 text-sm'
                    }`}>
                      ₹{prize}
                    </span>
                  </div>
                );
              })}
              
              {/* Center circle */}
              <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-6 h-6 sm:w-8 sm:h-8 bg-gray-800 rounded-full border-2 border-white shadow-lg"></div>
            </div>
          </div>

          <button
            onClick={spinWheel}
            disabled={isSpinning}
            className={`px-6 sm:px-8 py-3 sm:py-4 rounded-full font-bold text-lg sm:text-xl transition-all duration-300 transform ${
              isSpinning
                ? 'bg-gray-400 cursor-not-allowed scale-95'
                : 'bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 hover:scale-110 shadow-lg hover:shadow-xl'
            } text-white`}
          >
            {isSpinning ? (
              <span className="flex items-center">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                SPINNING...
              </span>
            ) : (
              'SPIN NOW!'
            )}
          </button>
        </div>

        {/* Prize Modal Overlay - Mobile responsive */}
        {showPrizeModal && (
          <div className={`fixed inset-0 bg-black transition-all duration-500 flex items-center justify-center z-50 p-4 ${
            modalVisible ? 'bg-opacity-70 backdrop-blur-sm' : 'bg-opacity-0'
          }`}>
            <div className={`bg-gradient-to-br from-emerald-400 via-green-500 to-teal-600 rounded-3xl p-6 sm:p-8 text-center w-full max-w-sm transform transition-all duration-500 border-4 border-white shadow-2xl ${
              modalVisible ? 'scale-100 opacity-100 translate-y-0 rotate-0' : 'scale-50 opacity-0 translate-y-8 rotate-12'
            }`}>
              <div className="animate-bounce mb-4">
                <Gift className="w-16 h-16 sm:w-20 sm:h-20 text-white mx-auto drop-shadow-lg" />
              </div>
              <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4 drop-shadow-lg animate-pulse">🎉 WINNER! 🎉</h2>
              <p className="text-white text-base sm:text-lg mb-4 drop-shadow">You won amazing</p>
              <div className="text-5xl sm:text-7xl font-bold text-white mb-6 animate-pulse drop-shadow-lg bg-black bg-opacity-30 rounded-2xl py-3 sm:py-4">
                ₹{wonPrize}
              </div>
              <div className="bg-white bg-opacity-20 rounded-lg p-3 mb-6 backdrop-blur-sm">
                <p className="text-xs sm:text-sm text-white drop-shadow">Bill Number: <span className="font-bold">{formData.billNumber}</span></p>
                <p className="text-xs sm:text-sm text-white drop-shadow mt-1">Mobile: <span className="font-bold">{formData.mobileNumber}</span></p>
              </div>
              <button
                onClick={resetGame}
                className="px-6 sm:px-8 py-3 bg-white text-green-600 rounded-full font-bold text-base sm:text-lg hover:bg-gray-100 transition-all duration-200 transform hover:scale-105 shadow-lg"
              >
                Thank You for Visiting
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }
};

export default SpinWheelApp;
