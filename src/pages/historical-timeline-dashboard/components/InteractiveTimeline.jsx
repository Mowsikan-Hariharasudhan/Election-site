import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Image from '../../../components/AppImage';
import { electionService } from '../../../services/electionService';
import { useLanguage } from '../../../contexts/LanguageContext';

const InteractiveTimeline = ({ elections, onElectionClick }) => {
  const { language } = useLanguage();
  const [selectedElection, setSelectedElection] = useState(null);
  const [hoveredElection, setHoveredElection] = useState(null);

  // Debug log to see what elections data looks like
  React.useEffect(() => {
    if (elections && elections.length > 0) {
      console.log('🎯 Timeline received elections:', elections.length);
      elections.forEach(election => {
        console.log(`📊 Election ${election.year}: Party=${election.winningParty}, Symbol=${election.partySymbol || 'No symbol'}`);
      });
    }
  }, [elections]);

  const handleElectionClick = (election) => {
    setSelectedElection(election);
    onElectionClick(election);
  };

  const getPartyColor = (party) => {
    const colors = {
      'DMK': '#FF0000',
      'AIADMK': '#00FF00',
      'INC': '#19AAED',
      'BJP': '#FF9933',
      'CPI': '#FF0000',
      'CPIM': '#CC0000'
    };
    return colors?.[party] || '#64748B';
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
      {/* Header Section */}
      <div className="mb-8">
        <div className="flex items-center space-x-3 mb-2">
          <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center">
            <Icon name="Calendar" size={20} className="text-white" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-900">
              {language === 'en' ? 'Electoral Timeline' : 'தேர்தல் காலவரிசை'}
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              {language === 'en' ? 'Tamil Nadu Assembly Elections' : 'தமிழ்நாடு சட்டமன்ற தேர்தல்கள்'}
            </p>
          </div>
        </div>
      </div>

      {/* Timeline Container */}
      <div className="relative">
        <div className="flex items-center justify-center space-x-8 py-6 px-4">
          {/* Simple Timeline Line */}
          <div className="absolute top-1/2 left-4 right-4 h-0.5 bg-gray-300 transform -translate-y-1/2 z-0"></div>
          
          {elections?.map((election, index) => (
            <div
              key={election?.id}
              className="relative flex-shrink-0 z-10 group"
              onMouseEnter={() => setHoveredElection(election)}
              onMouseLeave={() => setHoveredElection(null)}
            >
              {/* Timeline Node */}
              <div
                className={`relative w-12 h-12 rounded-full cursor-pointer transition-all duration-200 flex items-center justify-center border-3 ${
                  selectedElection?.id === election?.id
                    ? 'scale-110 shadow-lg' : 'shadow-md hover:shadow-lg hover:scale-105'
                }`}
                style={{ 
                  backgroundColor: selectedElection?.id === election?.id ? getPartyColor(election?.winningParty) : '#ffffff',
                  borderColor: getPartyColor(election?.winningParty),
                  borderWidth: '3px'
                }}
                onClick={() => handleElectionClick(election)}
              >
                {/* Party symbol image */}
                <Image
                  src={election?.partySymbol || electionService.getDefaultPartySymbol(election?.winningParty)}
                  alt={`${election?.winningParty} symbol`}
                  className="w-8 h-8 object-contain rounded-full"
                  onError={(e) => {
                    e.target.style.display = 'none';
                    const fallback = e.target.nextSibling;
                    if (fallback) fallback.style.display = 'flex';
                  }}
                  onLoad={(e) => {
                    const fallback = e.target.nextSibling;
                    if (fallback) fallback.style.display = 'none';
                  }}
                />
                {/* Fallback initials */}
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white"
                  style={{ backgroundColor: getPartyColor(election?.winningParty), display: 'none' }}
                >
                  {election?.winningParty?.substring(0, 2) || 'NA'}
                </div>
              </div>

              {/* Year Label */}
              <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 text-center">
                <div className={`px-2 py-1 rounded-md text-xs font-medium transition-all duration-200 ${
                  selectedElection?.id === election?.id
                    ? 'text-white' 
                    : 'bg-gray-100 text-gray-700'
                }`}
                style={{
                  backgroundColor: selectedElection?.id === election?.id ? getPartyColor(election?.winningParty) : undefined
                }}>
                  {election?.year}
                </div>
              </div>

              {/* Hover Card */}
              {hoveredElection?.id === election?.id && (
                <div className="absolute bottom-16 left-1/2 transform -translate-x-1/2 z-30">
                  <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-lg w-72 animate-in slide-in-from-bottom-2 duration-200">
                    {/* Card Header */}
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-2">
                        <Image
                          src={election?.partySymbol || electionService.getDefaultPartySymbol(election?.winningParty)}
                          alt={`${election?.winningParty} symbol`}
                          className="w-6 h-6 object-contain rounded-full"
                        />
                        <div>
                          <h3 className="font-semibold text-gray-900">{election?.year}</h3>
                          <p className="text-xs text-gray-500">{language === 'en' ? 'Assembly Election' : 'சட்டமன்ற தேர்தல்'}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-gray-500">{election?.date}</p>
                      </div>
                    </div>
                    
                    {/* Card Content */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between py-2 px-3 bg-gray-50 rounded-md">
                        <span className="text-sm text-gray-600">{language === 'en' ? 'Winning Party' : 'வெற்றி கட்சி'}</span>
                        <span className="font-semibold text-gray-900">{election?.winningParty}</span>
                      </div>
                      <div className="flex items-center justify-between py-2 px-3 bg-gray-50 rounded-md">
                        <span className="text-sm text-gray-600">{language === 'en' ? 'Chief Minister' : 'முதலமைச்சர்'}</span>
                        <span className="font-semibold text-gray-900 text-sm">{election?.chiefMinister}</span>
                      </div>
                      
                    </div>
                    
                    {/* Card Arrow */}
                    <div className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 w-3 h-3 bg-white border-r border-b border-gray-200 rotate-45"></div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
      {/* Legend */}
      <div className="mt-6 pt-4 border-t border-gray-200">
        <div className="flex flex-wrap items-center justify-between">
          <div className="flex flex-wrap gap-4">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 rounded-full bg-blue-500" />
              <span className="text-sm text-gray-600">{language === 'en' ? 'Selected Election' : 'தேர்ந்தெடுக்கப்பட்ட தேர்தல்'}</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 rounded-full border-2 border-gray-300 bg-white" />
              <span className="text-sm text-gray-600">{language === 'en' ? 'Available Elections' : 'கிடைக்கக்கூடிய தேர்தல்கள்'}</span>
            </div>
          </div>
          
          {/* Timeline Stats */}
          <div className="flex items-center space-x-4 mt-2 md:mt-0">
            <div className="text-center">
              <p className="text-xs text-gray-500">{language === 'en' ? 'Total Elections' : 'மொத்த தேர்தல்கள்'}</p>
              <p className="font-semibold text-sm text-gray-900">{elections?.length || 0}</p>
            </div>
            <div className="w-px h-6 bg-gray-300"></div>
            <div className="text-center">
              <p className="text-xs text-gray-500">{language === 'en' ? 'Years Covered' : 'ஆண்டுகள் உள்ளடக்கம்'}</p>
              <p className="font-semibold text-sm text-gray-900">
                {elections?.length > 0 
                  ? `${Math.min(...elections.map(e => e.year))} - ${Math.max(...elections.map(e => e.year))}`
                  : '1952 - 2021'
                }
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InteractiveTimeline;