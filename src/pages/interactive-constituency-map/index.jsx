import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import Header from '../../components/ui/Header';
import FilterPanel from './components/FilterPanel';
import EmbeddedMap from './components/EmbeddedMap';
import MapLegend from './components/MapLegend';
import BreadcrumbNavigation from './components/BreadcrumbNavigation';

const InteractiveConstituencyMap = () => {
  const [language, setLanguage] = useState('en');
  const [isFilterPanelOpen, setIsFilterPanelOpen] = useState(false);
  const [isLegendVisible, setIsLegendVisible] = useState(true);
  const [highContrast, setHighContrast] = useState(false);

  const [filters, setFilters] = useState({
    electionType: 'assembly', // 'assembly' or 'parliament'
    year: '2021',
    party: 'all',
    gender: 'all',
    turnout: [40, 90],
    margin: 100
  });

  // Load language preference from localStorage
  useEffect(() => {
    const savedLanguage = localStorage.getItem('language');
    if (savedLanguage) {
      setLanguage(savedLanguage);
    }
  }, []);

  // Save language preference to localStorage
  useEffect(() => {
    localStorage.setItem('language', language);
  }, [language]);

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const handleFilterRemove = (key) => {
    if (key === 'turnout') {
      setFilters(prev => ({ ...prev, turnout: [40, 90] }));
    } else if (key === 'margin') {
      setFilters(prev => ({ ...prev, margin: 100 }));
    } else {
      setFilters(prev => ({ ...prev, [key]: 'all' }));
    }
  };

  const handleResetFilters = () => {
    setFilters({
      electionType: 'assembly',
      year: '2021',
      party: 'all',
      gender: 'all',
      turnout: [40, 90],
      margin: 100
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>
          {language === 'en' 
            ? 'Interactive Constituency Map - TN Elect Historical'
            : 'ஊடாடும் தொகுதி வரைபடம் - TN Elect Historical'
          }
        </title>
        <meta 
          name="description" 
          content={language === 'en' 
            ? 'Explore Tamil Nadu\'s constituencies through interactive map visualization with detailed electoral data and historical analysis.'
            : 'விரிவான தேர்தல் தரவு மற்றும் வரலாற்று பகுப்பாய்வுடன் ஊடாடும் வரைபட காட்சிப்படுத்தல் மூலம் தமிழ்நாட்டின் தொகுதிகளை ஆராயுங்கள்.'
          }
        />
      </Helmet>

      <Header />
      
      <BreadcrumbNavigation
        language={language}
        filters={filters}
        onFilterRemove={handleFilterRemove}
        onReset={handleResetFilters}
      />

      <div className="flex h-[calc(100vh-120px)]">
        <FilterPanel
          language={language}
          isOpen={isFilterPanelOpen}
          onToggle={() => setIsFilterPanelOpen(!isFilterPanelOpen)}
          filters={filters}
          onFilterChange={handleFilterChange}
          onReset={handleResetFilters}
        />

        <div className="flex-1 relative">
          <EmbeddedMap
            electionType={filters.electionType}
            year={filters.year}
            language={language}
          />

          <MapLegend
            language={language}
            isVisible={isLegendVisible}
            onToggle={() => setIsLegendVisible(!isLegendVisible)}
            highContrast={highContrast}
            onHighContrastToggle={() => setHighContrast(!highContrast)}
          />
        </div>
      </div>
    </div>
  );
};

export default InteractiveConstituencyMap;
