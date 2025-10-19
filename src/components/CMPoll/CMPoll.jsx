import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, ChevronLeft, Vote, Check, X, Phone, Shield } from 'lucide-react';
import {
  getFeaturedCandidates,
  getOtherCandidates,
  requestOTP,
  verifyOTP,
  submitVote,
  getPollResults,
  subscribeToPollResults
} from '../../services/cmPollService';
import { useLanguage } from '../../contexts/LanguageContext';
import CMPollResults from './CMPollResults';

const CMPoll = () => {
  const { language } = useLanguage();
  const [featuredCandidates, setFeaturedCandidates] = useState([]);
  const [otherCandidates, setOtherCandidates] = useState([]);
  const [showMoreCandidates, setShowMoreCandidates] = useState(false);
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [step, setStep] = useState('select'); // select, mobile, otp, success
  const [mobileNumber, setMobileNumber] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [sessionToken, setSessionToken] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [pollResults, setPollResults] = useState([]);
  const [hasVoted, setHasVoted] = useState(false);
  const otpRefs = useRef([]);
  const scrollContainerRef = useRef(null);

  // Load candidates on mount
  useEffect(() => {
    loadCandidates();
    loadPollResults();
  }, []);

  // Subscribe to real-time results
  useEffect(() => {
    const subscription = subscribeToPollResults((results) => {
      setPollResults(results);
    });

    return () => {
      subscription?.unsubscribe();
    };
  }, []);

  const loadCandidates = async () => {
    try {
      const [featured, others] = await Promise.all([
        getFeaturedCandidates(),
        getOtherCandidates()
      ]);
      setFeaturedCandidates(featured);
      setOtherCandidates(others);
    } catch (error) {
      console.error('Error loading candidates:', error);
    }
  };

  const loadPollResults = async () => {
    try {
      const results = await getPollResults();
      setPollResults(results);
    } catch (error) {
      console.error('Error loading poll results:', error);
    }
  };

  const handleCandidateSelect = (candidate) => {
    if (hasVoted) {
      setError(language === 'ta' ? 'நீங்கள் ஏற்கனவே வாக்களித்துவிட்டீர்கள்' : 'You have already voted');
      return;
    }
    setSelectedCandidate(candidate);
    setStep('mobile');
    setError('');
  };

  const handleMobileSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const result = await requestOTP(mobileNumber);
      setSessionToken(result.otpId);
      setStep('otp');
    } catch (err) {
      if (err.message === 'ALREADY_VOTED') {
        setError(language === 'ta' ? 'இந்த எண்ணில் ஏற்கனவே வாக்களிக்கப்பட்டுள்ளது' : 'This number has already voted');
        setHasVoted(true);
      } else {
        setError(language === 'ta' ? 'OTP அனுப்புவதில் பிழை' : 'Error sending OTP');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleOtpChange = (index, value) => {
    if (!/^\d*$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value.slice(-1);
    setOtp(newOtp);

    // Auto-focus next input
    if (value && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpSubmit = async (e) => {
    e.preventDefault();
    const otpCode = otp.join('');
    
    if (otpCode.length !== 6) {
      setError(language === 'ta' ? 'முழு OTP-ஐ உள்ளிடவும்' : 'Please enter complete OTP');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const verifyResult = await verifyOTP(mobileNumber, otpCode);
      setSessionToken(verifyResult.sessionToken);
      
      // Submit vote
      await submitVote(verifyResult.sessionToken, selectedCandidate.id, mobileNumber);
      setStep('success');
      setHasVoted(true);
      loadPollResults(); // Refresh results
    } catch (err) {
      setError(language === 'ta' ? 'தவறான OTP' : 'Invalid OTP');
    } finally {
      setLoading(false);
    }
  };

  const resetPoll = () => {
    setStep('select');
    setSelectedCandidate(null);
    setMobileNumber('');
    setOtp(['', '', '', '', '', '']);
    setSessionToken(null);
    setError('');
  };

  // Scroll functions for candidate carousel
  const scrollLeft = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({
        left: -300,
        behavior: 'smooth'
      });
    }
  };

  const scrollRight = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({
        left: 300,
        behavior: 'smooth'
      });
    }
  };

  return (
    <div className="w-full bg-gradient-to-br from-blue-50 via-white to-orange-50 py-12 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            {language === 'ta' ? 'நீங்கள் விரும்பும் முதலமைச்சர் வேட்பாளர் யார்?' : 'Who is your preferred CM candidate?'}
          </h2>
          <p className="text-lg text-gray-600">
            {language === 'ta' ? 'உங்கள் கருத்தை பதிவு செய்யுங்கள்' : 'Cast your opinion vote'}
          </p>
        </motion.div>

        {/* Voting Section */}
        <AnimatePresence mode="wait">
          {step === 'select' && (
            <motion.div
              key="select"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="mb-16"
            >
              {/* Featured Candidates */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
                {featuredCandidates.map((candidate, index) => (
                  <CandidateCard
                    key={candidate.id}
                    candidate={candidate}
                    onSelect={handleCandidateSelect}
                    index={index}
                    language={language}
                  />
                ))}
              </div>

              {/* More Candidates Button */}
              {otherCandidates.length > 0 && (
                <div className="text-center mb-6">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setShowMoreCandidates(!showMoreCandidates)}
                    className="inline-flex items-center gap-2 px-6 py-3 bg-white border-2 border-gray-300 rounded-full shadow-md hover:shadow-lg transition-all"
                  >
                    <span className="font-semibold">
                      {language === 'ta' ? 'மேலும் வேட்பாளர்கள்' : 'More Candidates'}
                    </span>
                    <motion.div
                      animate={{ rotate: showMoreCandidates ? 90 : 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      <ChevronRight className="w-5 h-5" />
                    </motion.div>
                  </motion.button>
                </div>
              )}

              {/* Other Candidates (Scrollable) */}
              <AnimatePresence>
                {showMoreCandidates && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="relative">
                      {/* Left Scroll Button */}
                      <button
                        onClick={scrollLeft}
                        className="absolute left-7 top-1/2 -translate-y-1/2 z-20 w-12 h-12 bg-white rounded-full shadow-xl border-2 border-blue-300 flex items-center justify-center hover:bg-blue-50 hover:scale-110 transition-all -ml-6"
                        aria-label="Scroll left"
                      >
                        <ChevronLeft className="w-6 h-6 text-blue-600" />
                      </button>

                      {/* Scrollable Container */}
                      <div 
                        ref={scrollContainerRef}
                        className="flex gap-6 overflow-x-auto pb-4 px-2 scrollbar-hide scroll-smooth"
                        style={{ paddingLeft: '20px', paddingRight: '20px' }}
                      >
                        {otherCandidates.map((candidate, index) => (
                          <div key={candidate.id} className="flex-shrink-0 w-72">
                            <CandidateCard
                              candidate={candidate}
                              onSelect={handleCandidateSelect}
                              index={index}
                              language={language}
                            />
                          </div>
                        ))}
                      </div>

                      {/* Right Scroll Button */}
                      <button
                        onClick={scrollRight}
                        className="absolute right-7 top-1/2 -translate-y-1/2 z-20 w-12 h-12 bg-white rounded-full shadow-xl border-2 border-blue-300 flex items-center justify-center hover:bg-blue-50 hover:scale-110 transition-all -mr-6"
                        aria-label="Scroll right"
                      >
                        <ChevronRight className="w-6 h-6 text-blue-600" />
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}

          {step === 'mobile' && (
            <MobileNumberStep
              mobileNumber={mobileNumber}
              setMobileNumber={setMobileNumber}
              onSubmit={handleMobileSubmit}
              onBack={resetPoll}
              loading={loading}
              error={error}
              language={language}
              selectedCandidate={selectedCandidate}
            />
          )}

          {step === 'otp' && (
            <OTPStep
              otp={otp}
              otpRefs={otpRefs}
              onOtpChange={handleOtpChange}
              onOtpKeyDown={handleOtpKeyDown}
              onSubmit={handleOtpSubmit}
              onBack={() => setStep('mobile')}
              loading={loading}
              error={error}
              language={language}
              mobileNumber={mobileNumber}
            />
          )}

          {step === 'success' && (
            <SuccessStep
              selectedCandidate={selectedCandidate}
              onViewResults={() => setStep('select')}
              language={language}
            />
          )}
        </AnimatePresence>

        {/* Poll Results */}
        <CMPollResults results={pollResults} language={language} />
      </div>
    </div>
  );
};

// Candidate Card Component
const CandidateCard = ({ candidate, onSelect, index, language }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      whileHover={{ scale: 1.05, y: -5 }}
      whileTap={{ scale: 0.98 }}
      onClick={() => onSelect(candidate)}
      className="bg-white rounded-2xl shadow-lg overflow-hidden cursor-pointer border-2 border-transparent hover:border-blue-500 transition-all group"
    >
      {/* Candidate Image */}
      <div className="h-48 bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center overflow-hidden">
        {candidate.candidate_image_url ? (
          <img
            src={candidate.candidate_image_url}
            alt={candidate.name}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
          />
        ) : (
          <div className="w-24 h-24 rounded-full bg-gray-300 flex items-center justify-center">
            <span className="text-4xl font-bold text-gray-600">
              {candidate.name.charAt(0)}
            </span>
          </div>
        )}
      </div>

      {/* Candidate Info */}
      <div className="p-4">
        <h3 className="text-xl font-bold text-gray-900 mb-1">
          {language === 'ta' ? candidate.name_tamil : candidate.name}
        </h3>
        <p className="text-sm text-gray-600 mb-3">
          {language === 'ta' ? candidate.party_name_tamil : candidate.party_name}
        </p>

        {/* Vote Button */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="w-full py-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg font-semibold flex items-center justify-center gap-2 group-hover:from-blue-700 group-hover:to-blue-800 transition-all"
        >
          <Vote className="w-4 h-4" />
          {language === 'ta' ? 'வாக்களிக்க' : 'Vote'}
        </motion.button>
      </div>
    </motion.div>
  );
};

// Mobile Number Step Component
const MobileNumberStep = ({ mobileNumber, setMobileNumber, onSubmit, onBack, loading, error, language, selectedCandidate }) => {
  return (
    <motion.div
      key="mobile"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="max-w-md mx-auto"
    >
      <div className="bg-white rounded-2xl shadow-xl p-8">
        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Phone className="w-8 h-8 text-blue-600" />
          </div>
          <h3 className="text-2xl font-bold text-gray-900 mb-2">
            {language === 'ta' ? 'மொபைல் எண்ணை உள்ளிடவும்' : 'Enter Mobile Number'}
          </h3>
          <p className="text-gray-600 mb-3">
            {language === 'ta' ? 'OTP அனுப்ப உங்கள் மொபைல் எண்ணை உள்ளிடவும்' : 'We will send you an OTP to verify'}
          </p>
          
          {/* Phone Call Info */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gradient-to-r from-green-50 to-blue-50 border-2 border-green-200 rounded-lg p-3 mt-3"
          >
            <div className="flex items-center justify-center gap-2 text-green-800">
              <Phone className="w-5 h-5 animate-pulse" />
              <p className="text-sm font-semibold">
                {language === 'ta' 
                  ? '📞 OTP தொலைபேசி அழைப்பு மூலம் வரும்' 
                  : '📞 OTP will be sent via phone call'}
              </p>
            </div>
          </motion.div>
        </div>

        <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
          <p className="text-sm text-blue-800 mb-2">
            {language === 'ta' ? 'தேர்ந்தெடுக்கப்பட்ட வேட்பாளர்:' : 'Selected Candidate:'}
          </p>
          <p className="font-bold text-blue-900">
            {language === 'ta' ? selectedCandidate?.name_tamil : selectedCandidate?.name}
          </p>
        </div>

        <form onSubmit={onSubmit}>
          <div className="mb-6">
            <input
              type="tel"
              value={mobileNumber}
              onChange={(e) => setMobileNumber(e.target.value)}
              placeholder={language === 'ta' ? '10 இலக்க மொபைல் எண்' : '10-digit mobile number'}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none text-lg"
              maxLength="10"
              pattern="[6-9]\d{9}"
              required
            />
          </div>

          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-800"
            >
              <X className="w-5 h-5" />
              <span>{error}</span>
            </motion.div>
          )}

          <div className="flex gap-3">
            <button
              type="button"
              onClick={onBack}
              className="flex-1 py-3 border-2 border-gray-300 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
            >
              {language === 'ta' ? 'திரும்பு' : 'Back'}
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg font-semibold hover:from-blue-700 hover:to-blue-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              {loading ? (language === 'ta' ? 'அனுப்புகிறது...' : 'Sending...') : (language === 'ta' ? 'OTP அனுப்பு' : 'Send OTP')}
            </button>
          </div>
        </form>
      </div>
    </motion.div>
  );
};

// OTP Step Component
const OTPStep = ({ otp, otpRefs, onOtpChange, onOtpKeyDown, onSubmit, onBack, loading, error, language, mobileNumber }) => {
  return (
    <motion.div
      key="otp"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="max-w-md mx-auto"
    >
      <div className="bg-white rounded-2xl shadow-xl p-8">
        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Phone className="w-8 h-8 text-green-600 animate-pulse" />
          </div>
          <h3 className="text-2xl font-bold text-gray-900 mb-2">
            {language === 'ta' ? 'OTP-ஐ சரிபார்க்கவும்' : 'Verify OTP'}
          </h3>
          <p className="text-gray-600 mb-3">
            {language === 'ta' ? `${mobileNumber}-க்கு அனுப்பப்பட்ட OTP-ஐ உள்ளிடவும்` : `Enter the OTP sent to ${mobileNumber}`}
          </p>
          
          {/* Phone Call Alert */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-gradient-to-r from-blue-50 to-green-50 border-2 border-blue-200 rounded-xl p-4 mt-4"
          >
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0">
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                  <Phone className="w-5 h-5 text-blue-600" />
                </div>
              </div>
              <div className="text-left">
                <p className="font-semibold text-blue-900 mb-1">
                  {language === 'ta' ? '📞 உங்களுக்கு அழைப்பு வரும்!' : '📞 You will get a call!'}
                </p>
                <p className="text-sm text-blue-800">
                  {language === 'ta' 
                    ? 'அழைப்பை எடுத்து OTP-ஐ கேட்டு உள்ளிடவும்.' 
                    : 'Answer the call, listen to the OTP and enter it here.'}
                </p>
              </div>
            </div>
          </motion.div>
        </div>

        <form onSubmit={onSubmit}>
          <div className="flex gap-2 justify-center mb-6">
            {otp.map((digit, index) => (
              <input
                key={index}
                ref={(el) => (otpRefs.current[index] = el)}
                type="text"
                inputMode="numeric"
                value={digit}
                onChange={(e) => onOtpChange(index, e.target.value)}
                onKeyDown={(e) => onOtpKeyDown(index, e)}
                className="w-12 h-12 text-center text-2xl font-bold border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
                maxLength="1"
              />
            ))}
          </div>

          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-800"
            >
              <X className="w-5 h-5" />
              <span>{error}</span>
            </motion.div>
          )}

          <div className="flex gap-3">
            <button
              type="button"
              onClick={onBack}
              className="flex-1 py-3 border-2 border-gray-300 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
            >
              {language === 'ta' ? 'திரும்பு' : 'Back'}
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-3 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-lg font-semibold hover:from-green-700 hover:to-green-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              {loading ? (language === 'ta' ? 'சரிபார்க்கிறது...' : 'Verifying...') : (language === 'ta' ? 'சரிபார்' : 'Verify')}
            </button>
          </div>
        </form>
      </div>
    </motion.div>
  );
};

// Success Step Component
const SuccessStep = ({ selectedCandidate, onViewResults, language }) => {
  return (
    <motion.div
      key="success"
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.8 }}
      className="max-w-md mx-auto"
    >
      <div className="bg-white rounded-2xl shadow-xl p-8 text-center">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', delay: 0.2 }}
          className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6"
        >
          <Check className="w-12 h-12 text-green-600" />
        </motion.div>

        <h3 className="text-3xl font-bold text-gray-900 mb-4">
          {language === 'ta' ? 'வாக்கு பதிவு செய்யப்பட்டது!' : 'Vote Recorded!'}
        </h3>

        <p className="text-gray-600 mb-6">
          {language === 'ta' ? 'உங்கள் கருத்து வெற்றிகரமாக பதிவு செய்யப்பட்டது' : 'Your opinion has been successfully recorded'}
        </p>

        <div className="p-4 bg-blue-50 rounded-lg border border-blue-200 mb-6">
          <p className="text-sm text-blue-800 mb-2">
            {language === 'ta' ? 'நீங்கள் வாக்களித்தவர்:' : 'You voted for:'}
          </p>
          <p className="text-xl font-bold text-blue-900">
            {language === 'ta' ? selectedCandidate?.name_tamil : selectedCandidate?.name}
          </p>
        </div>

        <button
          onClick={onViewResults}
          className="w-full py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg font-semibold hover:from-blue-700 hover:to-blue-800 transition-all"
        >
          {language === 'ta' ? 'முடிவுகளைப் பார்க்க' : 'View Results'}
        </button>
      </div>
    </motion.div>
  );
};

export default CMPoll;
