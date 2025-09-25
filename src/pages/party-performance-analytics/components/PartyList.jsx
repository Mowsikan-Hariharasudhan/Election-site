import React, { useState, useMemo } from 'react';
import Icon from '../../../components/AppIcon';
import PartySymbol from '../../../components/PartySymbol';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import { useLanguage } from '../../../contexts/LanguageContext';
import { useRealtimeParties } from '../../../hooks/useRealtimeData';

const PartyList = ({ selectedParties = [], onPartyToggle, onPartySelect }) => {
  const { language } = useLanguage();
  const [searchQuery, setSearchQuery] = useState('');
  const [showSelected, setShowSelected] = useState(false);

  // Fetch parties with real-time updates
  const searchFilters = useMemo(() => ({
    searchQuery
  }), [searchQuery]);

  const realtimeOptions = useMemo(() => ({
    onUpdate: (newData, payload) => {
      console.log('🔔 Parties updated in real-time:', payload);
    },
    onError: (err) => {
      console.error('❌ Real-time parties error:', err);
    }
  }), []);

  const {
    data: realtimeParties,
    loading,
    error,
    lastUpdated,
    isConnected,
    subscriptionCount,
    refresh
  } = useRealtimeParties(searchFilters, realtimeOptions);

  // Use realtime data directly
  const parties = realtimeParties;

  // Get party colors and symbols from backend data with fallbacks
  const getPartyColor = (party) => {
    // Use backend data if available
    if (party?.primary_color) {
      return party.primary_color;
    }
    
    // Fallback to frontend mapping for parties without backend data
    const fallbackColors = {
      'DMK': '#DC2626', // red-600
      'AIADMK': '#16A34A', // green-600
      'INC': '#2563EB', // blue-600
      'BJP': '#EA580C', // orange-600
      'PMK': '#CA8A04', // yellow-600
      'MDMK': '#9333EA', // purple-600
      'VCK': '#1D4ED8', // blue-700
      'DMDK': '#0D9488', // teal-600
      'TVK': '#4F46E5', // indigo-600
      'NTK': '#DB2777', // pink-600
    };
    return fallbackColors[party?.short_name] || '#6B7280'; // gray-500
  };

  // Filter and search parties
  const filteredParties = useMemo(() => {
    let filtered = parties || [];
    
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(party => 
        party?.name_en?.toLowerCase()?.includes(query) ||
        party?.name_ta?.toLowerCase()?.includes(query) ||
        party?.short_name?.toLowerCase()?.includes(query)
      );
    }

    if (showSelected) {
      filtered = filtered.filter(party => selectedParties?.includes(party?.short_name));
    }

    return filtered;
  }, [parties, searchQuery, showSelected, selectedParties]);

  const handlePartyClick = (party) => {
    if (onPartyToggle) {
      onPartyToggle(party?.short_name);
    }
    if (onPartySelect) {
      onPartySelect(party);
    }
  };

  const isPartySelected = (party) => {
    return selectedParties?.includes(party?.short_name);
  };

  const handleSelectAll = () => {
    const allPartyNames = filteredParties.map(p => p.short_name);
    allPartyNames.forEach(partyName => {
      if (!selectedParties.includes(partyName)) {
        onPartyToggle(partyName);
      }
    });
  };

  const handleClearAll = () => {
    selectedParties.forEach(partyName => {
      onPartyToggle(partyName);
    });
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="animate-pulse">
          <div className="h-10 bg-muted rounded-lg mb-4"></div>
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map(i => (
              <div key={i} className="h-16 bg-muted rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center p-6 space-y-4">
        <Icon name="AlertCircle" size={32} className="text-destructive mx-auto" />
        <div>
          <p className="text-sm text-destructive font-medium mb-2">
            {language === 'en' ? 'Failed to load parties' : 'கட்சிகளை ஏற்ற முடியவில்லை'}
          </p>
          <Button 
            onClick={refresh} 
            variant="outline" 
            size="sm"
            iconName="RefreshCw"
            iconPosition="left"
          >
            {language === 'en' ? 'Retry' : 'மீண்டும் முயற்சிக்கவும்'}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Search and Filter Controls */}
      <div className="space-y-3">
        <div className="relative">
          <Icon 
            name="Search" 
            size={16} 
            className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" 
          />
          <Input
            placeholder={language === 'en' ? 'Search parties...' : 'கட்சிகளைத் தேடுங்கள்...'}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 h-10"
          />
        </div>

        {/* Filter Toggle */}
        <div className="flex items-center justify-between">
          <Button
            variant={showSelected ? "default" : "outline"}
            size="sm"
            onClick={() => setShowSelected(!showSelected)}
            iconName="Filter"
            iconPosition="left"
            className="text-xs"
          >
            {language === 'en' ? 'Selected Only' : 'தேர்ந்தெடுத்தவை மட்டும்'}
          </Button>
          
          <div className="flex gap-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleSelectAll}
              className="text-xs px-2"
              disabled={filteredParties.length === 0}
            >
              {language === 'en' ? 'All' : 'அனைத்தும்'}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleClearAll}
              className="text-xs px-2"
              disabled={selectedParties.length === 0}
            >
              {language === 'en' ? 'Clear' : 'அழிக்கவும்'}
            </Button>
          </div>
        </div>
      </div>

      {/* Selected Count */}
      {selectedParties.length > 0 && (
        <div className="bg-primary/10 border border-primary/20 rounded-lg p-3">
          <div className="flex items-center space-x-2">
            <Icon name="CheckCircle" size={16} className="text-primary" />
            <span className="text-sm font-medium text-primary">
              {language === 'en' 
                ? `${selectedParties.length} selected`
                : `${selectedParties.length} தேர்ந்தெடுக்கப்பட்டது`
              }
            </span>
          </div>
        </div>
      )}

      {/* Parties List */}
      <div className="space-y-2">
        {filteredParties.length === 0 ? (
          <div className="text-center py-8 space-y-2">
            <Icon name="Search" size={32} className="text-muted-foreground mx-auto opacity-50" />
            <p className="text-sm text-muted-foreground">
              {language === 'en' ? 'No parties found' : 'கட்சிகள் கிடைக்கவில்லை'}
            </p>
          </div>
        ) : (
          filteredParties.map(party => {
            const isSelected = isPartySelected(party);
            const partyColor = getPartyColor(party);

            return (
              <div
                key={party.id}
                onClick={() => handlePartyClick(party)}
                className={`
                  relative p-3 rounded-lg border-2 transition-all duration-200 cursor-pointer group
                  ${isSelected 
                    ? 'border-primary bg-primary/5 shadow-sm' 
                    : 'border-border bg-card hover:border-primary/30 hover:bg-primary/5'
                  }
                `}
              >
                <div className="flex items-center space-x-3">
                  {/* Party Icon */}
                  <div 
                    className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
                    style={{ backgroundColor: partyColor }}
                  >
                    <PartySymbol 
                      party={party} 
                      size={18} 
                      fallbackColor="white"
                    />
                  </div>

                  {/* Party Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-2">
                      <h4 className="font-semibold text-sm text-foreground truncate">
                        {party.short_name}
                      </h4>
                      {isSelected && (
                        <Icon name="Check" size={14} className="text-primary flex-shrink-0" />
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground truncate">
                      {language === 'en' ? party.name_en : party.name_ta}
                    </p>
                  </div>
                </div>

                {/* Selection Indicator */}
                {isSelected && (
                  <div className="absolute top-2 right-2">
                    <div className="w-2 h-2 bg-primary rounded-full"></div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Connection Status */}
      {lastUpdated && (
        <div className="pt-2 border-t border-border">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <div className="flex items-center space-x-1">
              <div className={`w-1.5 h-1.5 rounded-full ${isConnected ? 'bg-green-500' : 'bg-yellow-500'}`}></div>
              <span>
                {isConnected 
                  ? (language === 'en' ? 'Live' : 'நேரலை')
                  : (language === 'en' ? 'Offline' : 'ஆஃப்லைன்')
                }
              </span>
            </div>
            <span>
              {language === 'en' ? 'Updated' : 'புதுப்பிக்கப்பட்டது'}: {lastUpdated.toLocaleTimeString()}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default PartyList;