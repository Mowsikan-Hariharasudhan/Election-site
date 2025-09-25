import React from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import Select from '../../../components/ui/Select';
import Input from '../../../components/ui/Input';

const FilterPanel = ({ 
  language, 
  isOpen, 
  onToggle, 
  filters, 
  onFilterChange, 
  onReset
}) => {
  const electionTypeOptions = [
    { value: 'assembly', label: language === 'en' ? 'Assembly Election' : 'சட்டமன்றத் தேர்தல்' },
    { value: 'parliament', label: language === 'en' ? 'Parliamentary Election' : 'நாடாளுமன்றத் தேர்தல்' }
  ];

  const getYearOptions = (electionType) => {
    if (electionType === 'assembly') {
      return [
        { value: '2021', label: '2021' },
        { value: '2016', label: '2016' },
        { value: '2011', label: '2011' }
      ];
    } else {
      return [
        { value: '2024', label: '2024' },
        { value: '2019', label: '2019' },
        { value: '2014', label: '2014' }
      ];
    }
  };

  const partyOptions = [
    { value: 'all', label: language === 'en' ? 'All Parties' : 'அனைத்து கட்சிகள்' },
    { value: 'dmk', label: language === 'en' ? 'DMK' : 'திமுக' },
    { value: 'aiadmk', label: language === 'en' ? 'AIADMK' : 'அதிமுக' },
    { value: 'bjp', label: language === 'en' ? 'BJP' : 'பாஜக' },
    { value: 'congress', label: language === 'en' ? 'Congress' : 'காங்கிரஸ்' },
    { value: 'others', label: language === 'en' ? 'Others' : 'மற்றவை' }
  ];

  const genderOptions = [
    { value: 'all', label: language === 'en' ? 'All Genders' : 'அனைத்து பாலினங்கள்' },
    { value: 'male', label: language === 'en' ? 'Male' : 'ஆண்' },
    { value: 'female', label: language === 'en' ? 'Female' : 'பெண்' }
  ];

  return (
    <>
      {/* Mobile Toggle Fab */}
      <button
        onClick={onToggle}
        className="lg:hidden fixed bottom-6 right-6 z-30 bg-gradient-to-r from-primary to-primary/80 text-primary-foreground rounded-full p-3 shadow-xl hover:shadow-2xl hover:scale-105 transition-all duration-200 backdrop-blur-sm"
        aria-label={language === 'en' ? 'Toggle filters' : 'வடிகட்டிகள் மாற்று'}
      >
        <Icon name={isOpen ? "X" : "Filter"} size={20} />
      </button>
      
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-40 transition-opacity duration-300"
          onClick={onToggle}
        />
      )}
      
      {/* Modern Filter Panel */}
      <div className={`
        fixed lg:relative top-16 lg:top-0 left-0 h-[calc(100vh-4rem)] lg:h-full w-80 lg:w-72 bg-gradient-to-b from-card/95 to-card backdrop-blur-md border-r border-border/50 z-40
        transform transition-all duration-300 ease-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        overflow-hidden shadow-2xl lg:shadow-none
      `}>
        <div className="h-auto flex flex-col">
          {/* Modern Header with Gradient */}
          

          {/* Scrollable Filter Content */}
          <div className="flex-1 overflow-y-auto p-4 space-y-6">
            {/* Quick Filter Pills */}
            <div className="space-y-3">
              <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
                {language === 'en' ? 'Quick Select' : 'விரைவு தேர்வு'}
              </h3>
              <div className="grid grid-cols-2 gap-2">
                {getYearOptions(filters?.electionType).map((year) => (
                  <button
                    key={year.value}
                    onClick={() => onFilterChange('year', year.value)}
                    className={`p-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                      filters?.year === year.value
                        ? 'bg-primary text-primary-foreground shadow-md scale-105'
                        : 'bg-muted/50 text-muted-foreground hover:bg-muted hover:scale-102'
                    }`}
                  >
                    {year.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Election Type Selector */}
            <div className="space-y-3">
              <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
                {language === 'en' ? 'Election Type' : 'தேர்தல் வகை'}
              </h3>
              <div className="grid grid-cols-1 gap-2">
                {electionTypeOptions.map((option) => (
                  <button
                    key={option.value}
                    onClick={() => {
                      onFilterChange('electionType', option.value);
                      const defaultYear = option.value === 'assembly' ? '2021' : '2024';
                      onFilterChange('year', defaultYear);
                    }}
                    className={`p-4 rounded-xl text-left transition-all duration-200 ${
                      filters?.electionType === option.value
                        ? 'bg-gradient-to-r from-primary/20 to-primary/10 border-2 border-primary/30 text-primary-foreground'
                        : 'bg-muted/30 border-2 border-transparent hover:border-muted-foreground/20 hover:bg-muted/50'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <div className={`p-2 rounded-lg ${
                        filters?.electionType === option.value ? 'bg-primary/20' : 'bg-muted'
                      }`}>
                        <Icon 
                          name={option.value === 'assembly' ? 'Building' : 'Landmark'} 
                          size={16} 
                          className={filters?.electionType === option.value ? 'text-primary' : 'text-muted-foreground'}
                        />
                      </div>
                      <span className="font-medium text-primary">{option.label}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          
        </div>
      </div>
    </>
  );
};

export default FilterPanel;