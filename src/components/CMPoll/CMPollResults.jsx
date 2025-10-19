import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, Users } from 'lucide-react';

const CMPollResults = ({ results, language }) => {
  if (!results || results.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">
          {language === 'ta' ? 'இன்னும் வாக்குகள் இல்லை' : 'No votes yet'}
        </p>
      </div>
    );
  }

  const totalVotes = results.reduce((sum, r) => sum + parseInt(r.vote_count || 0), 0);

  // Sort by vote count
  const sortedResults = [...results].sort((a, b) => parseInt(b.vote_count) - parseInt(a.vote_count));

  return (
    <div className="w-full">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-2xl shadow-xl p-8"
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h3 className="text-3xl font-bold text-gray-900 mb-2">
              {language === 'ta' ? 'நேரடி கருத்துக்கணிப்பு முடிவுகள்' : 'Live Poll Results'}
            </h3>
            <div className="flex items-center gap-2 text-gray-600">
              <Users className="w-5 h-5" />
              <span className="text-lg">
                {language === 'ta' ? `மொத்தம் ${totalVotes} வாக்குகள்` : `Total ${totalVotes} votes`}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 bg-green-100 rounded-full">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-green-700 font-semibold">
              {language === 'ta' ? 'நேரடி' : 'Live'}
            </span>
          </div>
        </div>

        {/* Results List */}
        <div className="space-y-4">
          {sortedResults.map((result, index) => (
            <ResultCard
              key={result.candidate_id}
              result={result}
              index={index}
              totalVotes={totalVotes}
              language={language}
              isLeading={index === 0}
            />
          ))}
        </div>

        {/* Footer Note */}
        <div className="mt-8 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <p className="text-sm text-yellow-800 text-center">
            {language === 'ta' 
              ? '* இது ஒரு கருத்துக்கணிப்பு மட்டுமே, உண்மையான தேர்தல் அல்ல' 
              : '* This is an opinion poll only, not an actual election'}
          </p>
        </div>
      </motion.div>
    </div>
  );
};

const ResultCard = ({ result, index, totalVotes, language, isLeading }) => {
  const percentage = parseFloat(result.vote_percentage) || 0;
  const voteCount = parseInt(result.vote_count) || 0;

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.1 }}
      className={`relative overflow-hidden rounded-xl border-2 ${
        isLeading ? 'border-yellow-400 bg-yellow-50' : 'border-gray-200 bg-white'
      } p-4 hover:shadow-md transition-shadow`}
    >
      {/* Leading Badge */}
      {isLeading && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', delay: 0.5 }}
          className="absolute top-2 right-2 flex items-center gap-1 px-3 py-1 bg-yellow-400 rounded-full"
        >
          <TrendingUp className="w-4 h-4 text-yellow-900" />
          <span className="text-xs font-bold text-yellow-900">
            {language === 'ta' ? 'முன்னிலை' : 'Leading'}
          </span>
        </motion.div>
      )}

      <div className="flex items-center gap-4">
        {/* Rank */}
        <div className={`flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center font-bold text-xl ${
          index === 0 ? 'bg-yellow-400 text-yellow-900' :
          index === 1 ? 'bg-gray-300 text-gray-700' :
          index === 2 ? 'bg-orange-300 text-orange-900' :
          'bg-gray-200 text-gray-600'
        }`}>
          {index + 1}
        </div>

        {/* Candidate Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h4 className="text-lg font-bold text-gray-900 truncate">
                {language === 'ta' ? result.candidate_name_tamil : result.candidate_name}
              </h4>
              <p className="text-sm text-gray-600 truncate">
                {language === 'ta' ? result.party_name_tamil : result.party_name}
              </p>
            </div>
            <div className="text-right ml-4">
              <p className="text-2xl font-bold text-blue-600">
                {percentage.toFixed(1)}%
              </p>
              <p className="text-xs text-gray-500">
                {voteCount} {language === 'ta' ? 'வாக்குகள்' : 'votes'}
              </p>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="relative h-3 bg-gray-200 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${percentage}%` }}
              transition={{ duration: 1, delay: index * 0.1, ease: 'easeOut' }}
              className={`absolute top-0 left-0 h-full rounded-full ${
                isLeading 
                  ? 'bg-gradient-to-r from-yellow-400 to-yellow-500' 
                  : 'bg-gradient-to-r from-blue-500 to-blue-600'
              }`}
            >
              {/* Animated shine effect */}
              <motion.div
                className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent opacity-30"
                animate={{ x: ['-100%', '100%'] }}
                transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
              />
            </motion.div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default CMPollResults;
