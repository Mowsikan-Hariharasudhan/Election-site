import React, { useState, useEffect } from 'react';
import Icon from '../../../components/AppIcon';
import PartySymbol from '../../../components/PartySymbol';
import { useLanguage } from '../../../contexts/LanguageContext';
import { electionService } from '../../../services/electionService';


const RegionalAnalysis = ({ selectedParties }) => {
  const { language } = useLanguage();
  const [years, setYears] = useState([]);
  const [selectedYear, setSelectedYear] = useState(null);
  const [regionData, setRegionData] = useState([]);
  const [districtOptions, setDistrictOptions] = useState([]);
  const [selectedRegion, setSelectedRegion] = useState('all');
  const [regionLoading, setRegionLoading] = useState(false);
  const [partiesData, setPartiesData] = useState({}); // Store complete party data with symbol_url
  const [partiesLoading, setPartiesLoading] = useState(true); // Loading state for party symbols

  // Fetch complete party data with symbol_url when component mounts
  useEffect(() => {
    const fetchPartiesData = async () => {
      try {
        setPartiesLoading(true);
        const parties = await electionService.getParties();
        
        const partiesMap = {};
        parties.forEach(party => {
          partiesMap[party.short_name] = party;
        });
        setPartiesData(partiesMap);
        
        // Log summary of symbol data
        const partiesWithSymbols = Object.values(partiesMap).filter(p => p.symbol_url);
        console.log(`✅ Loaded ${parties.length} parties, ${partiesWithSymbols.length} with backend symbols`);
          
      } catch (error) {
        console.error('❌ Error fetching parties data:', error);
      } finally {
        setPartiesLoading(false);
      }
    };
    
    fetchPartiesData();
  }, []);

  // Export regional data as CSV
  const handleExportData = () => {
    if (!regionData.length) return;
    
    const csvData = [];
    const headers = ['District', ...selectedParties.map(party => 
      typeof party === 'string' ? `${party}_VoteShare` : `${party.short_name}_VoteShare`
    ), ...selectedParties.map(party => 
      typeof party === 'string' ? `${party}_Seats` : `${party.short_name}_Seats`
    )];
    
    csvData.push(headers.join(','));
    
    regionData.forEach(district => {
      const row = [district.district];
      selectedParties.forEach(party => {
        const partyName = typeof party === 'string' ? party : party.short_name;
        const perf = district.performance[partyName] || { avgVoteShare: 0, seats: 0 };
        row.push(perf.avgVoteShare.toFixed(2));
      });
      selectedParties.forEach(party => {
        const partyName = typeof party === 'string' ? party : party.short_name;
        const perf = district.performance[partyName] || { avgVoteShare: 0, seats: 0 };
        row.push(perf.seats);
      });
      csvData.push(row.join(','));
    });
    
    const csvContent = csvData.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `regional_analysis_${selectedYear}_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    window.URL.revokeObjectURL(url);
  };

  // Load available election years and set default
  useEffect(() => {
    electionService.getElectionYears().then(data => {
      setYears(data);
      if (data.length) setSelectedYear(data[0]);
    }).catch(console.error);
  }, []);
  
  // Load unique districts from DB for dropdown
  useEffect(() => {
    electionService.getDistricts()
      .then(list => {
        // ensure unique district list
        const unique = Array.from(new Set(list));
        setDistrictOptions(['all', ...unique]);
      })
      .catch(console.error);
  }, []);

  // Fetch regional performance by district when parties or year change
  useEffect(() => {
    if (selectedParties?.length && selectedYear) {
      setRegionLoading(true);
      // Extract party short_names from party objects
      const partyNames = selectedParties.map(party => 
        typeof party === 'string' ? party : party.short_name
      );
      
      electionService.getRegionalPerformanceByDistrict(partyNames, selectedYear)
        .then(data => {
          setRegionData(data || []);
        })
        .catch(err => { 
          console.error('Regional performance error:', err); 
          setRegionData([]); 
        })
        .finally(() => setRegionLoading(false));
    } else {
      setRegionData([]);
    }
  }, [selectedParties, selectedYear]);

  const renderRegionalData = () => {
    if (regionLoading || partiesLoading) {
      return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {[...Array(4)].map((_, index) => (
            <div key={index} className="bg-card border border-border rounded-lg p-6 animate-pulse">
              <div className="h-6 bg-muted rounded mb-4 w-1/3"></div>
              <div className="grid grid-cols-2 gap-3">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="border border-border rounded-lg p-3">
                    <div className="flex items-center space-x-2 mb-2">
                      <div className="w-6 h-6 bg-muted rounded"></div>
                      <div className="h-4 bg-muted rounded w-16"></div>
                    </div>
                    <div className="h-3 bg-muted rounded w-2/3 mb-1"></div>
                    <div className="h-3 bg-muted rounded w-1/2"></div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      );
    }
    
    if (!regionData.length) {
      return (
        <div className="bg-card border border-border rounded-lg p-8 text-center">
          <Icon name="MapPin" size={48} className="text-muted-foreground mx-auto mb-4" />
          <h4 className="text-lg font-medium text-foreground mb-2">
            {language === 'en' ? 'No Regional Data Available' : 'பிராந்திய தரவு கிடைக்கவில்லை'}
          </h4>
          <p className="text-muted-foreground">
            {language === 'en' 
              ? 'Try selecting different parties or election year' 
              : 'வெவ்வேறு கட்சிகள் அல்லது தேர்தல் ஆண்டைத் தேர்ந்தெடுக்க முயற்சிக்கவும்'
            }
          </p>
        </div>
      );
    }

    const filteredData = selectedRegion === 'all'
      ? regionData
      : regionData.filter(item => item.district === selectedRegion);
    
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredData.map(item => (
          <div key={item.district} className="bg-card border border-border rounded-lg p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-lg font-semibold text-foreground flex items-center">
                <Icon name="MapPin" size={18} className="text-primary mr-2" />
                {item.district}
              </h4>
              <div className="text-sm text-muted-foreground">
                {selectedYear}
              </div>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {selectedParties.map(party => {
                const partyName = typeof party === 'string' ? party : party.short_name;
                // Get complete party data from backend with symbol_url
                const fullPartyData = partiesData[partyName] || (typeof party === 'string' ? { short_name: party } : party);
                const perf = item.performance[partyName] || { avgVoteShare: 0, seats: 0 };
                
                // Determine performance level for styling
                const voteShare = perf.avgVoteShare || 0;
                const performanceLevel = voteShare >= 30 ? 'high' : voteShare >= 15 ? 'medium' : 'low';
                const performanceColors = {
                  high: 'border-green-200 bg-green-50',
                  medium: 'border-yellow-200 bg-yellow-50', 
                  low: 'border-gray-200 bg-gray-50'
                };
                
                return (
                  <div 
                    key={partyName} 
                    className={`border rounded-lg p-4 transition-all hover:shadow-sm ${performanceColors[performanceLevel]}`}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-2">
                        <PartySymbol 
                          party={fullPartyData} 
                          size={24} 
                          className="flex-shrink-0"
                        />
                        <span className="font-medium text-sm text-foreground">{partyName}</span>
                      </div>
                      {perf.seats > 0 && (
                        <div className="flex items-center space-x-1">
                          <Icon name="Trophy" size={14} className="text-yellow-600" />
                          <span className="text-xs font-medium text-yellow-700">{perf.seats}</span>
                        </div>
                      )}
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-xs text-muted-foreground">
                          {language === 'en' ? 'Vote Share' : 'வாக்கு பங்கு'}
                        </span>
                        <span className="text-sm font-semibold text-foreground">
                          {voteShare.toFixed(1)}%
                        </span>
                      </div>
                      
                      {/* Vote share progress bar */}
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className={`h-2 rounded-full transition-all ${
                            performanceLevel === 'high' ? 'bg-green-500' :
                            performanceLevel === 'medium' ? 'bg-yellow-500' : 'bg-gray-400'
                          }`}
                          style={{ width: `${Math.min(voteShare, 100)}%` }}
                        ></div>
                      </div>
                      
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-muted-foreground">
                          {language === 'en' ? 'Seats Won' : 'வென்ற இடங்கள்'}
                        </span>
                        <span className="font-medium text-foreground">{perf.seats}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    );
  };

  if (!selectedParties?.length) {
    return (
      <div className="bg-card rounded-lg border border-border p-8 lg:p-12 text-center">
        <div className="max-w-md mx-auto">
          <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <Icon name="Map" size={32} className="text-primary" />
          </div>
          <h3 className="text-xl font-semibold text-foreground mb-2">
            {language === 'en' ? 'Regional Analysis Ready' : 'பிராந்திய பகுப்பாய்வு தயார்'}
          </h3>
          <p className="text-muted-foreground mb-6">
            {language === 'en' 
              ? 'Select parties from the list above to view their performance across different districts and regions'
              : 'வெவ்வேறு மாவட்டங்கள் மற்றும் பிராந்தியங்களில் அவர்களின் செயல்திறனைப் பார்க்க மேலே உள்ள பட்டியலில் இருந்து கட்சிகளைத் தேர்ந்தெடுக்கவும்'
            }
          </p>
          <div className="grid grid-cols-2 gap-4 text-sm text-muted-foreground">
            <div className="flex items-center justify-center space-x-2">
              <Icon name="BarChart3" size={16} />
              <span>{language === 'en' ? 'Vote Share Analysis' : 'வாக்கு பங்கு பகுப்பாய்வு'}</span>
            </div>
            <div className="flex items-center justify-center space-x-2">
              <Icon name="Trophy" size={16} />
              <span>{language === 'en' ? 'Seat Distribution' : 'இருக்கை விநியோகம்'}</span>
            </div>
            <div className="flex items-center justify-center space-x-2">
              <Icon name="MapPin" size={16} />
              <span>{language === 'en' ? 'District Performance' : 'மாவட்ட செயல்திறன்'}</span>
            </div>
            <div className="flex items-center justify-center space-x-2">
              <Icon name="TrendingUp" size={16} />
              <span>{language === 'en' ? 'Regional Trends' : 'பிராந்திய போக்குகள்'}</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-card rounded-lg border border-border p-4 lg:p-6">
      {/* Header with controls and summary */}
      <div className="flex flex-col space-y-4 mb-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h3 className="text-xl font-semibold text-foreground mb-2">
              {language === 'en' ? 'Regional Performance Analysis' : 'பிராந்திய செயல்திறன் பகுப்பாய்வு'}
            </h3>
            <p className="text-sm text-muted-foreground">
              {language === 'en' 
                ? `Analyzing ${selectedParties.length} ${selectedParties.length === 1 ? 'party' : 'parties'} across districts`
                : `மாவட்டங்கள் முழுவதும் ${selectedParties.length} கட்சிகளை பகுப்பாய்வு செய்கிறது`
              }
            </p>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-3 mt-4 lg:mt-0">
            <div className="flex flex-col">
              <label className="text-xs font-medium text-muted-foreground mb-1">
                {language === 'en' ? 'Election Year' : 'தேர்தல் ஆண்டு'}
              </label>
              <select
                value={selectedYear || ''}
                onChange={e => setSelectedYear(parseInt(e.target.value))}
                className="px-3 py-2 border border-border rounded-md bg-input text-foreground text-sm min-w-[120px] focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              >
                {years.map(y => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>
            
            <div className="flex flex-col">
              <label className="text-xs font-medium text-muted-foreground mb-1">
                {language === 'en' ? 'Filter District' : 'மாவட்டம் வடிகட்டு'}
              </label>
              <select
                value={selectedRegion}
                onChange={e => setSelectedRegion(e.target.value)}
                className="px-3 py-2 border border-border rounded-md bg-input text-foreground text-sm min-w-[140px] focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              >
                {districtOptions.map(d => (
                  <option key={d} value={d}>
                    {d === 'all' 
                      ? (language === 'en' ? 'All Districts' : 'அனைத்து மாவட்டங்கள்') 
                      : d
                    }
                  </option>
                ))}
              </select>
            </div>
            
            {/* Export Button */}
            {regionData.length > 0 && !regionLoading && !partiesLoading && (
              <div className="flex flex-col">
                <label className="text-xs font-medium text-muted-foreground mb-1">
                  {language === 'en' ? 'Export Data' : 'தரவு ஏற்றுமதி'}
                </label>
                <button
                  onClick={handleExportData}
                  className="px-3 py-2 bg-primary text-primary-foreground rounded-md text-sm font-medium hover:bg-primary/90 transition-colors flex items-center space-x-2 min-w-[100px] justify-center"
                >
                  <Icon name="Download" size={16} />
                  <span>{language === 'en' ? 'CSV' : 'CSV'}</span>
                </button>
              </div>
            )}
          </div>
        </div>
        
        {/* Quick stats summary */}
        {regionData.length > 0 && !regionLoading && !partiesLoading && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-4 border-t border-border">
            <div className="text-center">
              <div className="text-2xl font-bold text-primary">{regionData.length}</div>
              <div className="text-xs text-muted-foreground">
                {language === 'en' ? 'Districts' : 'மாவட்டங்கள்'}
              </div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {regionData.reduce((sum, district) => 
                  sum + Object.values(district.performance).reduce((s, p) => s + p.seats, 0), 0
                )}
              </div>
              <div className="text-xs text-muted-foreground">
                {language === 'en' ? 'Total Seats' : 'மொத்த இடங்கள்'}
              </div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">
                {(regionData.reduce((sum, district) => 
                  sum + Object.values(district.performance).reduce((s, p) => s + p.avgVoteShare, 0), 0
                ) / (regionData.length * selectedParties.length) || 0).toFixed(1)}%
              </div>
              <div className="text-xs text-muted-foreground">
                {language === 'en' ? 'Avg Vote Share' : 'சராசரி வாக்கு பங்கு'}
              </div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">{selectedParties.length}</div>
              <div className="text-xs text-muted-foreground">
                {language === 'en' ? 'Parties' : 'கட்சிகள்'}
              </div>
            </div>
          </div>
        )}
      </div>
      
      {/* Regional Data */}
      {renderRegionalData()}
    </div>
  );
};

export default RegionalAnalysis;