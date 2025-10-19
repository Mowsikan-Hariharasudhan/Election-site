import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
import Icon from '../../../components/AppIcon';
import { useLanguage } from '../../../contexts/LanguageContext';
import { electionService } from '../../../services/electionService';

const FeaturedInsights = ({ insights = [], loading = false }) => {
  const { language } = useLanguage();
  const [activeTab, setActiveTab] = useState('trends');
  const [genderData, setGenderData] = useState([]);
  const [turnoutData, setTurnoutData] = useState([]);
  const [partyDominanceData, setPartyDominanceData] = useState([]);
  const [milestones, setMilestones] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  // Fetch dynamic data when component mounts
  useEffect(() => {
    const fetchDynamicData = async () => {
      setIsLoading(true);
      try {
        // Fetch gender representation data
        const genderResponse = await electionService.getGenderRepresentationData();
        setGenderData(genderResponse || []);
        
        // Fetch voter turnout data
        const turnoutResponse = await electionService.getVoterTurnoutData();
        setTurnoutData(turnoutResponse || []);
        
        // Fetch party dominance data
        const partyDominanceResponse = await electionService.getPartyDominanceData();
        setPartyDominanceData(partyDominanceResponse || []);
        
        // Set milestones data (this can be static or fetched from backend)
        setMilestones([
          {
            year: '1967',
            title: language === 'en' ? 'First DMK Victory' : 'முதல் திமுக வெற்றி',
            description: language === 'en' ? 'DMK wins its first election, ending Congress dominance in Tamil Nadu' : 'திமுக தனது முதல் தேர்தலில் வெற்றி பெற்று, தமிழ்நாட்டில் காங்கிரஸ் ஆதிக்கத்தை முடிவுக்கு கொண்டு வந்தது',
            icon: 'Trophy',
            color: 'from-yellow-400 to-orange-500'
          },
          {
            year: '1977',
            title: language === 'en' ? 'AIADMK Formation' : 'அதிமுக உருவாக்கம்',
            description: language === 'en' ? 'AIADMK formed and wins first election under MGR leadership' : 'எம்ஜிஆர் தலைமையில் அதிமுக உருவாக்கப்பட்டு முதல் தேர்தலில் வெற்றி',
            icon: 'Star',
            color: 'from-green-400 to-emerald-500'
          },
          {
            year: '1989',
            title: language === 'en' ? 'Highest Turnout' : 'அதிக வாக்குப்பதிவு',
            description: language === 'en' ? 'Record voter turnout of 78.9% achieved in Tamil Nadu elections' : 'தமிழ்நாடு தேர்தலில் 78.9% என்ற சாதனை வாக்குப்பதிவு',
            icon: 'TrendingUp',
            color: 'from-blue-400 to-indigo-500'
          },
          {
            year: '1991',
            title: language === 'en' ? 'First Woman CM' : 'முதல் பெண் முதலமைச்சர்',
            description: language === 'en' ? 'Jayalalithaa becomes the first woman Chief Minister of Tamil Nadu' : 'ஜெயலலிதா தமிழ்நாட்டின் முதல் பெண் முதலமைச்சராக ஆனார்',
            icon: 'Crown',
            color: 'from-purple-400 to-pink-500'
          }
        ]);
      } catch (error) {
        console.error('Error fetching dynamic data:', error);
        // Fallback to static data in case of error
        setGenderData([
          { year: '1952', male: 95, female: 5 },
          { year: '1967', male: 92, female: 8 },
          { year: '1977', male: 88, female: 12 },
          { year: '1989', male: 85, female: 15 },
          { year: '2001', male: 82, female: 18 },
          { year: '2011', male: 78, female: 22 },
          { year: '2021', male: 75, female: 25 }
        ]);
        
        setTurnoutData([
          { year: '1952', turnout: 65.2 },
          { year: '1957', turnout: 68.4 },
          { year: '1962', turnout: 71.8 },
          { year: '1967', turnout: 74.2 },
          { year: '1971', turnout: 72.6 },
          { year: '1977', turnout: 75.8 },
          { year: '1980', turnout: 73.4 },
          { year: '1984', turnout: 76.2 },
          { year: '1989', turnout: 78.9 },
          { year: '1991', turnout: 68.5 },
          { year: '1996', turnout: 73.8 },
          { year: '2001', turnout: 71.2 },
          { year: '2006', turnout: 74.6 },
          { year: '2011', turnout: 78.2 },
          { year: '2016', turnout: 74.3 },
          { year: '2021', turnout: 71.9 }
        ]);
        
        setPartyDominanceData([
          { name: 'DMK', value: 35, color: '#EF4444' },
          { name: 'AIADMK', value: 32, color: '#10B981' },
          { name: 'INC', value: 18, color: '#3B82F6' },
          { name: 'Others', value: 15, color: '#64748B' }
        ]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDynamicData();
  }, [language]);

  const tabs = [
    { id: 'trends', label: language === 'en' ? 'Trends' : 'போக்குகள்', icon: 'TrendingUp' },
    { id: 'milestones', label: language === 'en' ? 'Milestones' : 'மைல்கற்கள்', icon: 'Flag' },
    { id: 'analytics', label: language === 'en' ? 'Analytics' : 'பகுப்பாய்வு', icon: 'BarChart3' }
  ];

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg p-3 shadow-lg">
          <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{`Year: ${label}`}</p>
          {payload.map((entry, index) => (
            <p key={index} className="text-sm" style={{ color: entry.color }}>
              {`${entry.name}: ${entry.value}${entry.name.includes('%') ? '' : entry.name.includes('Turnout') ? '%' : ''}`}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-8">
      {/* Header Section */}
      <div className="text-center space-y-4">
        <div className="flex items-center justify-center space-x-3 mb-4">
          <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
            <Icon name="BarChart3" size={24} className="text-white" />
          </div>
          <div>
            <h2 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              {language === 'en' ? 'Featured Insights' : 'சிறப்பு நுண்ணறிவுகள்'}
            </h2>
            <p className="text-muted-foreground mt-1">
              {language === 'en' ? 'Key trends and milestones in Tamil Nadu electoral history' : 'தமிழ்நாடு தேர்தல் வரலாற்றில் முக்கிய போக்குகள் மற்றும் மைல்கற்கள்'}
            </p>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center justify-center">
          <div className="bg-gray-100 dark:bg-gray-800 rounded-xl p-1 flex space-x-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  activeTab === tab.id
                    ? 'bg-white dark:bg-gray-700 text-indigo-600 dark:text-indigo-400 shadow-sm'
                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
                }`}
              >
                <Icon name={tab.icon} size={16} />
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Dynamic Real-time Insights */}
      {insights.length > 0 && (
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/20 dark:to-indigo-950/20 rounded-2xl p-6 border border-blue-100 dark:border-blue-900/30">
          <div className="flex items-center space-x-3 mb-6">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center">
              <Icon name="Zap" size={20} className="text-white" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-foreground">
                {language === 'en' ? 'Live Election Insights' : 'நேரலை தேர்தல் நுண்ணறிவுகள்'}
              </h3>
              <p className="text-sm text-muted-foreground">
                {language === 'en' ? 'Real-time data and analysis' : 'நேரலை தரவு மற்றும் பகுப்பாய்வு'}
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {insights.map((insight, index) => (
              <div key={index} className="bg-white dark:bg-gray-900 rounded-xl p-4 shadow-sm border border-gray-200 dark:border-gray-700 hover:shadow-md transition-all duration-200 group">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-2">
                    <Icon 
                      name={
                        insight.type === 'turnout' ? 'TrendingUp' :
                        insight.type === 'margin' ? 'Target' :
                        insight.type === 'seats' ? 'Trophy' : 'Info'
                      } 
                      size={16} 
                      className="text-indigo-500" 
                    />
                    <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 bg-indigo-100 dark:bg-indigo-900/40 px-2 py-1 rounded-full">
                      {insight.year}
                    </span>
                  </div>
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                </div>
                <h4 className="font-semibold text-foreground mb-2 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                  {insight.title}
                </h4>
                <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{insight.description}</p>
                <div className="text-xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                  {insight.value}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Loading State */}
      {(loading || isLoading) && (
        <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-200 dark:border-gray-700">
          <div className="animate-pulse space-y-4">
            <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded-lg w-1/3"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="bg-gray-100 dark:bg-gray-800 rounded-xl p-4 space-y-3">
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
                  <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-full"></div>
                  <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-3/4"></div>
                  <div className="h-5 bg-gray-200 dark:bg-gray-700 rounded w-1/3"></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab Content */}
      <div className="space-y-8">
        {activeTab === 'milestones' && (
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-200 dark:border-gray-700 shadow-sm">
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-10 h-10 bg-gradient-to-br from-amber-500 to-orange-600 rounded-xl flex items-center justify-center">
                <Icon name="Flag" size={20} className="text-white" />
              </div>
              <h3 className="text-xl font-semibold text-foreground">
                {language === 'en' ? 'Electoral Milestones' : 'தேர்தல் மைல்கற்கள்'}
              </h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {milestones?.map((milestone, index) => (
                <div key={index} className="group relative bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-900 rounded-xl p-6 border border-gray-200 dark:border-gray-700 hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
                  <div className="flex items-start space-x-4">
                    <div className={`w-12 h-12 bg-gradient-to-br ${milestone?.color} rounded-xl flex items-center justify-center flex-shrink-0 shadow-lg group-hover:scale-110 transition-transform duration-200`}>
                      <Icon name={milestone?.icon} size={20} className="text-white" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-3">
                        <span className="text-sm font-bold text-white bg-gradient-to-r from-indigo-500 to-purple-600 px-3 py-1 rounded-full shadow-sm">
                          {milestone?.year}
                        </span>
                      </div>
                      <h4 className="font-bold text-foreground mb-2 text-lg group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                        {milestone?.title}
                      </h4>
                      <p className="text-sm text-muted-foreground leading-relaxed">{milestone?.description}</p>
                    </div>
                  </div>
                  <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                    <Icon name="ArrowUpRight" size={16} className="text-indigo-500" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'trends' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Gender Representation Trend */}
            <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-200 dark:border-gray-700 shadow-sm">
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-10 h-10 bg-gradient-to-br from-pink-500 to-rose-600 rounded-xl flex items-center justify-center">
                  <Icon name="Users" size={20} className="text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-foreground">
                    {language === 'en' ? 'Gender Representation' : 'பாலின பிரதிநிதித்துவம்'}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {language === 'en' ? 'Over time trend' : 'காலப்போக்கில் போக்கு'}
                  </p>
                </div>
              </div>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={genderData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                    <XAxis dataKey="year" stroke="#6B7280" fontSize={12} />
                    <YAxis stroke="#6B7280" fontSize={12} />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="male" fill="#3B82F6" name={language === 'en' ? 'Male' : 'ஆண்'} radius={[2, 2, 0, 0]} />
                    <Bar dataKey="female" fill="#EC4899" name={language === 'en' ? 'Female' : 'பெண்'} radius={[2, 2, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Voter Turnout Trend */}
            <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-200 dark:border-gray-700 shadow-sm">
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center">
                  <Icon name="TrendingUp" size={20} className="text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-foreground">
                    {language === 'en' ? 'Voter Turnout Trend' : 'வாக்காளர் வருகை போக்கு'}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {language === 'en' ? 'Historical participation' : 'வரலாற்று பங்கேற்பு'}
                  </p>
                </div>
              </div>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={turnoutData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                    <XAxis dataKey="year" stroke="#6B7280" fontSize={12} />
                    <YAxis stroke="#6B7280" fontSize={12} />
                    <Tooltip content={<CustomTooltip />} />
                    <Line 
                      type="monotone" 
                      dataKey="turnout" 
                      stroke="#10B981" 
                      strokeWidth={3}
                      dot={{ fill: '#10B981', strokeWidth: 2, r: 5 }}
                      activeDot={{ r: 7, stroke: '#10B981', strokeWidth: 2, fill: '#fff' }}
                      name={language === 'en' ? 'Turnout %' : 'வாக்குப்பதிவு %'}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'analytics' && (
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-200 dark:border-gray-700 shadow-sm">
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center">
                <Icon name="PieChart" size={20} className="text-white" />
              </div>
              <div>
                <h3 className="text-xl font-semibold text-foreground">
                  {language === 'en' ? 'Historical Party Dominance (1952-2021)' : 'வரலாற்று கட்சி ஆதிக்கம் (1952-2021)'}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {language === 'en' ? 'Electoral success distribution' : 'தேர்தல் வெற்றி விநியோகம்'}
                </p>
              </div>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={partyDominanceData}
                      cx="50%"
                      cy="50%"
                      outerRadius={120}
                      innerRadius={60}
                      dataKey="value"
                      startAngle={90}
                      endAngle={450}
                    >
                      {partyDominanceData?.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry?.color} />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-4">
                {partyDominanceData?.map((party, index) => (
                  <div key={index} className="group flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 transition-all duration-200 hover:scale-105">
                    <div className="flex items-center space-x-4">
                      <div 
                        className="w-6 h-6 rounded-full shadow-sm"
                        style={{ backgroundColor: party?.color }}
                      />
                      <div>
                        <span className="font-semibold text-foreground text-lg">{party?.name}</span>
                        <p className="text-sm text-muted-foreground">
                          {language === 'en' ? 'Electoral dominance' : 'தேர்தல் ஆதிக்கம்'}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-2xl font-bold text-foreground">{party?.value}%</span>
                      <p className="text-xs text-muted-foreground">
                        {language === 'en' ? 'of victories' : 'வெற்றிகளின்'}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default FeaturedInsights;