import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../../components/ui/Header';
import EnhancedQuickStatsCard from './components/EnhancedQuickStatsCard';
import InteractiveTimeline from './components/InteractiveTimeline';
import FilterPanel from './components/FilterPanel';
import FeaturedInsights from './components/FeaturedInsights';
import AudioControls from './components/AudioControls';
import Icon from '../../components/AppIcon';
import Button from '../../components/ui/Button';
import { electionService } from '../../services/electionService';
import { useLanguage } from '../../contexts/LanguageContext';
import CMPoll from '../../components/CMPoll/CMPoll';

const HistoricalTimelineDashboard = () => {
  const navigate = useNavigate();
  const { language } = useLanguage();
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [selectedElection, setSelectedElection] = useState(null);
  const [filters, setFilters] = useState({
    yearRange: [1952, 2021],
    party: 'all',
    constituency: 'all',
    turnoutRange: [0, 100]
  });
  
  // Dynamic data states
  const [elections, setElections] = useState([]);
  const [dashboardStats, setDashboardStats] = useState(null);
  const [featuredInsights, setFeaturedInsights] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Fetch all dashboard data
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setError('');
        
        console.log('🚀 Fetching dashboard data...');
        
        // Fetch all data in parallel
        const [
          electionsWithResults,
          statistics,
          insights
        ] = await Promise.all([
          electionService.getElectionsWithResults(),
          electionService.getDashboardStatisticsWithValidation(),
          electionService.getFeaturedInsights()
        ]);

        console.log('📊 Elections fetched:', electionsWithResults.length);
        console.log('📈 Statistics:', statistics);
        console.log('💡 Insights:', insights.length);

        setElections(electionsWithResults);
        setDashboardStats(statistics);
        setFeaturedInsights(insights);
        
      } catch (err) {
        console.error('❌ Failed to fetch dashboard data:', err);
        setError('Failed to load dashboard data. Please try again.');
        
        // Set validated fallback data
        setDashboardStats(electionService.validateDashboardStatistics(electionService.getDefaultDashboardStatistics()));
        setElections([]); // Empty elections array as fallback
        setFeaturedInsights([{
          title: language === 'en' ? 'Historical Data' : 'வரலாற்று தரவு',
          description: language === 'en' ? 'Comprehensive election data available' : 'விரிவான தேர்தல் தரவுகள் கிடைக்கின்றன',
          value: '70+ years',
          type: 'history',
          year: new Date().getFullYear()
        }]);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  // Real-time data subscription for live updates
  useEffect(() => {
    if (elections.length > 0 && dashboardStats) {
      console.log('✅ Dashboard data loaded successfully');
      console.log('📊 Elections:', elections.length);
      console.log('📈 Statistics ready:', dashboardStats);
    }
  }, [elections, dashboardStats]);

  // Set up real-time subscriptions for dashboard updates
  useEffect(() => {
    let subscriptions = [];

    const setupRealtimeSubscriptions = async () => {
      try {
        console.log('🔄 Setting up real-time subscriptions...');

        // Subscribe to elections table changes
        const electionsSubscription = electionService.subscribeToElections((payload) => {
          console.log('🔔 Elections updated:', payload);
          // Refresh dashboard data when elections change
          fetchDashboardData();
        });

        // Subscribe to election results changes
        const resultsSubscription = electionService.subscribeToElectionResults((payload) => {
          console.log('🔔 Election results updated:', payload);
          // Refresh dashboard data when results change
          fetchDashboardData();
        });

        // Subscribe to candidates changes
        const candidatesSubscription = electionService.subscribeToTable('candidates', (payload) => {
          console.log('🔔 Candidates updated:', payload);
          // Update statistics when candidates change
          electionService.getDashboardStatistics().then(setDashboardStats);
        });

        // Subscribe to parties changes
        const partiesSubscription = electionService.subscribeToTable('parties', (payload) => {
          console.log('🔔 Parties updated:', payload);
          // Update statistics when parties change
          electionService.getDashboardStatistics().then(setDashboardStats);
        });

        subscriptions = [
          electionsSubscription,
          resultsSubscription,
          candidatesSubscription,
          partiesSubscription
        ];

        console.log('✅ Real-time subscriptions active:', subscriptions.length);
      } catch (error) {
        console.error('❌ Failed to set up real-time subscriptions:', error);
      }
    };

    // Only set up subscriptions after initial data load
    if (!loading && elections.length > 0) {
      setupRealtimeSubscriptions();
    }

    // Cleanup subscriptions on component unmount
    return () => {
      subscriptions.forEach(subscription => {
        if (subscription && typeof subscription.unsubscribe === 'function') {
          subscription.unsubscribe();
        }
      });
      console.log('🔌 Real-time subscriptions cleaned up');
    };
  }, [loading, elections.length]);

  // Helper function to refresh all dashboard data
  const fetchDashboardData = async () => {
    try {
      console.log('🔄 Refreshing dashboard data...');
      
      const [
        electionsWithResults,
        statistics,
        insights
      ] = await Promise.all([
        electionService.getElectionsWithResults(),
        electionService.getDashboardStatisticsWithValidation(),
        electionService.getFeaturedInsights()
      ]);

      setElections(electionsWithResults);
      setDashboardStats(statistics);
      setFeaturedInsights(insights);
      
      console.log('✅ Dashboard data refreshed');
    } catch (error) {
      console.error('❌ Failed to refresh dashboard data:', error);
    }
  };

  const handleElectionClick = (election) => {
    setSelectedElection(election);
    // Navigate to detailed election results
    navigate(`/election-results-archive?year=${election?.year}`);
  };

  const handleFiltersChange = (newFilters) => {
    setFilters(newFilters);
  };

  // Derive filtered elections based on panel selections
  const filteredElections = React.useMemo(() => {
    return elections.filter(e => {
      const [minYear, maxYear] = filters.yearRange;
      const [minTurnout, maxTurnout] = filters.turnoutRange;
      const withinYear = e.year >= minYear && e.year <= maxYear;
      const partyMatch = filters.party === 'all' || e.winningParty.toLowerCase() === filters.party;
      const turnoutMatch = e.turnout >= minTurnout && e.turnout <= maxTurnout;
      return withinYear && partyMatch && turnoutMatch;
    });
  }, [elections, filters]);

  // Generate dynamic quick stats from real data
  const quickStats = dashboardStats ? [
    {
      icon: 'Calendar',
      title: language === 'en' ? 'Total Elections' : 'மொத்த தேர்தல்கள்',
      value: dashboardStats.totalElections.toString(),
      subtitle: language === 'en' ? 'Since 1952' : '1952 முதல்',
      trend: 'up',
      trendValue: dashboardStats.latestElectionYear ? `Latest: ${dashboardStats.latestElectionYear}` : '+1'
    },
    {
      icon: 'MapPin',
      title: language === 'en' ? 'Constituencies' : 'தொகுதிகள்',
      value: dashboardStats.totalConstituencies.toString(),
      subtitle: language === 'en' ? 'Current count' : 'தற்போதைய எண்ணிக்கை',
      trend: dashboardStats.trends.constituencies.trend,
      trendValue: dashboardStats.trends.constituencies.value
    },
    {
      icon: 'Users',
      title: language === 'en' ? 'Total Candidates' : 'மொத்த வேட்பாளர்கள்',
      value: dashboardStats.totalCandidates.toLocaleString(),
      subtitle: language === 'en' ? 'All elections' : 'அனைத்து தேர்தல்கள்',
      trend: dashboardStats.trends.candidates.trend,
      trendValue: dashboardStats.trends.candidates.value
    },
    {
      icon: 'Vote',
      title: language === 'en' ? 'Active Parties' : 'செயலில் உள்ள கட்சிகள்',
      value: dashboardStats.totalParties.toString(),
      subtitle: language === 'en' ? 'Registered parties' : 'பதிவு செய்யப்பட்ட கட்சிகள்',
      trend: 'up',
      trendValue: `Avg Turnout: ${dashboardStats.averageVoterTurnout}%`
    }
  ] : [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background/95 to-muted/20 relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-primary/10 to-transparent rounded-full blur-3xl"></div>
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-gradient-to-tr from-primary/5 to-transparent rounded-full blur-3xl"></div>
        <div className="absolute top-1/3 left-1/4 w-64 h-64 bg-gradient-to-br from-primary/5 to-transparent rounded-full blur-2xl"></div>
      </div>
      
      <Header />
      <main className="relative z-10 max-w-7xl mx-auto px-4 lg:px-6 py-8">
    

        {/* Enhanced Error State */}
        {error && (
          <div className="relative bg-gradient-to-r from-destructive/10 via-destructive/5 to-destructive/10 border border-destructive/20 rounded-2xl p-8 mb-12 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-destructive/5 to-transparent animate-shimmer"></div>
            <div className="relative z-10 flex items-start space-x-4">
              <div className="w-12 h-12 bg-destructive/20 rounded-xl flex items-center justify-center flex-shrink-0">
                <Icon name="AlertTriangle" size={24} className="text-destructive" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-bold text-destructive mb-2">
                  {language === 'en' ? 'Data Loading Error' : 'தரவு ஏற்றுதல் பிழை'}
                </h3>
                <p className="text-sm text-destructive/80 mb-4">{error}</p>
                <button 
                  onClick={() => window.location.reload()}
                  className="px-4 py-2 bg-destructive/20 hover:bg-destructive/30 text-destructive rounded-lg text-sm font-medium transition-colors duration-200"
                >
                  {language === 'en' ? 'Retry' : 'மீண்டும் முயற்சிக்கவும்'}
                </button>
              </div>
            </div>
          </div>
        )}

       

        {/* Enhanced Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-10">
          {/* Enhanced Filter Panel */}
          <div className="lg:col-span-1 relative">
            <div className="sticky top-8">
              <FilterPanel
                filters={filters}
                onFiltersChange={handleFiltersChange}
                isOpen={isFilterOpen}
                onToggle={() => setIsFilterOpen(!isFilterOpen)}
              />
            </div>
          </div>

          {/* Enhanced Timeline and Content */}
          <div className="lg:col-span-3 space-y-10">
            {/* Quick Stats Cards - Enhanced UI */}
            {dashboardStats && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {quickStats.map((stat, index) => (
                  <EnhancedQuickStatsCard 
                    key={index}
                    stat={stat}
                    index={index}
                    language={language}
                  />
                ))}
              </div>
            )}

            {/* Loading State for Quick Stats */}
            {loading && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="bg-gradient-to-br from-card via-card/95 to-card/90 border border-border/50 rounded-2xl p-6 animate-pulse overflow-hidden relative">
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-primary/5 to-transparent animate-shimmer"></div>
                    <div className="relative z-10 space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="w-12 h-12 bg-gradient-to-br from-muted/50 to-muted/30 rounded-xl"></div>
                        <div className="h-6 w-16 bg-muted/40 rounded-full"></div>
                      </div>
                      <div className="h-8 bg-muted/40 rounded-lg w-3/4"></div>
                      <div className="h-4 bg-muted/40 rounded-lg w-1/2"></div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* CM Candidate Poll - New Feature */}
            {!loading && (
              <div className="mb-10">
                <CMPoll />
              </div>
            )}

            {/* Interactive Timeline */}
            {loading ? (
              <div className="bg-gradient-to-br from-card via-card/95 to-card/90 border border-border/50 rounded-2xl p-10 animate-pulse overflow-hidden relative">
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-primary/5 to-transparent animate-shimmer"></div>
                <div className="relative z-10">
                  <div className="flex items-center space-x-4 mb-8">
                    <div className="w-12 h-12 bg-gradient-to-br from-muted/50 to-muted/30 rounded-xl"></div>
                    <div className="h-8 bg-gradient-to-r from-muted/60 to-muted/40 rounded-lg w-1/3"></div>
                  </div>
                  <div className="flex items-center justify-center space-x-8 py-8">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <div key={i} className="flex flex-col items-center space-y-4">
                        <div className="w-16 h-16 bg-gradient-to-br from-muted/50 to-muted/30 rounded-full animate-pulse"></div>
                        <div className="w-12 h-4 bg-muted/40 rounded-full"></div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <InteractiveTimeline
                elections={filteredElections}
                onElectionClick={handleElectionClick}
              />
            )}

            {/* Quick Actions */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <Button
                variant="outline"
                onClick={() => navigate('/interactive-constituency-map')}
                iconName="Map"
                iconPosition="left"
                fullWidth
              >
                {language === 'en' ? 'View Map' : 'வரைபடம் பார்க்க'}
              </Button>
              <Button
                variant="outline"
                onClick={() => navigate('/candidate-profile-explorer')}
                iconName="Users"
                iconPosition="left"
                fullWidth
              >
                {language === 'en' ? 'Candidates' : 'வேட்பாளர்கள்'}
              </Button>
              <Button
                variant="outline"
                onClick={() => navigate('/party-performance-analytics')}
                iconName="TrendingUp"
                iconPosition="left"
                fullWidth
              >
                {language === 'en' ? 'Analytics' : 'பகுப்பாய்வு'}
              </Button>
              <Button
                variant="outline"
                onClick={() => navigate('/election-results-archive')}
                iconName="Archive"
                iconPosition="left"
                fullWidth
              >
                {language === 'en' ? 'Results' : 'முடிவுகள்'}
              </Button>
            </div>

            {/* Featured Insights */}
            <FeaturedInsights insights={featuredInsights} loading={loading} />
          </div>
        </div>

        {/* Call to Action */}
        <div className="mt-16 text-center bg-card border border-border rounded-lg p-8">
          <h2 className="text-2xl font-bold text-foreground mb-4">
            {language === 'en' ? 'Explore More Features' : 'மேலும் அம்சங்களை ஆராயுங்கள்'}
          </h2>
          <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
            {language === 'en' ?'Dive deeper into Tamil Nadu\'s electoral data with our comprehensive tools and interactive visualizations.' :'எங்கள் விரிவான கருவிகள் மற்றும் ஊடாடும் காட்சிப்படுத்தல்களுடன் தமிழ்நாட்டின் தேர்தல் தரவுகளில் ஆழமாக மூழ்குங்கள்.'
            }
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              variant="default"
              onClick={() => navigate('/authentication-registration')}
              iconName="UserPlus"
              iconPosition="left"
            >
              {language === 'en' ? 'Create Account' : 'கணக்கு உருவாக்கு'}
            </Button>
            <Button
              variant="outline"
              onClick={() => navigate('/interactive-constituency-map')}
              iconName="ExternalLink"
              iconPosition="right"
            >
              {language === 'en' ? 'Start Exploring' : 'ஆராய்ச்சி தொடங்கு'}
            </Button>
          </div>
        </div>
      </main>
      {/* Audio Controls */}
      <AudioControls language={language} />
      {/* Footer */}
      <footer className="bg-card border-t border-border mt-16">
        <div className="max-w-7xl mx-auto px-4 lg:px-6 py-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="md:col-span-2">
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                  <Icon name="Vote" size={24} color="white" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-foreground">TN Elect Historical</h3>
                  <p className="text-sm text-muted-foreground">
                    {language === 'en' ? 'Electoral Data Platform' : 'தேர்தல் தரவு தளம்'}
                  </p>
                </div>
              </div>
              <p className="text-sm text-muted-foreground mb-4">
                {language === 'en' ?'Comprehensive historical election data visualization platform for Tamil Nadu\'s electoral history from 1952 to present.' :'1952 முதல் இன்று வரை தமிழ்நாட்டின் தேர்தல் வரலாற்றுக்கான விரிவான வரலாற்று தேர்தல் தரவு காட்சிப்படுத்தல் தளம்.'
                }
              </p>
            </div>
            
            <div>
              <h4 className="font-semibold text-foreground mb-3">
                {language === 'en' ? 'Quick Links' : 'விரைவு இணைப்புகள்'}
              </h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  <button onClick={() => navigate('/interactive-constituency-map')} className="hover:text-foreground transition-colors">
                    {language === 'en' ? 'Constituency Map' : 'தொகுதி வரைபடம்'}
                  </button>
                </li>
                <li>
                  <button onClick={() => navigate('/candidate-profile-explorer')} className="hover:text-foreground transition-colors">
                    {language === 'en' ? 'Candidate Profiles' : 'வேட்பாளர் சுயவிவரங்கள்'}
                  </button>
                </li>
                <li>
                  <button onClick={() => navigate('/party-performance-analytics')} className="hover:text-foreground transition-colors">
                    {language === 'en' ? 'Party Analytics' : 'கட்சி பகுப்பாய்வு'}
                  </button>
                </li>
                <li>
                  <button onClick={() => navigate('/election-results-archive')} className="hover:text-foreground transition-colors">
                    {language === 'en' ? 'Results Archive' : 'முடிவுகள் காப்பகம்'}
                  </button>
                </li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold text-foreground mb-3">
                {language === 'en' ? 'Contact' : 'தொடர்பு'}
              </h4>
              <div className="space-y-2 text-sm text-muted-foreground">
                <p>info@tnelecthistorical.gov.in</p>
                <p>+91 44 2345 6789</p>
                <p>
                  {language === 'en' ?'Election Commission of Tamil Nadu' :'தமிழ்நாடு தேர்தல் ஆணையம்'
                  }
                </p>
              </div>
            </div>
          </div>
          
          <div className="border-t border-border mt-8 pt-6 text-center text-sm text-muted-foreground">
            <p>
              © {new Date()?.getFullYear()} TN Elect Historical. {language === 'en' ? 'All rights reserved.' : 'அனைத்து உரிமைகளும் பாதுகாக்கப்பட்டவை.'}
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default HistoricalTimelineDashboard;
