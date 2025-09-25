import React, { useState, useEffect, useMemo } from 'react';
import { 
  LineChart, 
  Line, 
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar
} from 'recharts';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import { useLanguage } from '../../../contexts/LanguageContext';
import { useRealtimeParties } from '../../../hooks/useRealtimeData';
import { electionService } from '../../../services/electionService';

const PartyComparisonChart = ({ selectedParties, onPartyToggle }) => {
  const { language } = useLanguage();
  const [chartData, setChartData] = useState([]);
  const [viewType, setViewType] = useState('voteShare');
  const [chartType, setChartType] = useState('line');
  const [comparisonMode, setComparisonMode] = useState('timeline');
  const [selectedElection, setSelectedElection] = useState('2021');
  const [timeRange, setTimeRange] = useState({ startYear: 2000, endYear: 2025 });

  // Fetch all available parties with real-time updates
  const {
    data: allParties = [],
    loading: partiesLoading
  } = useRealtimeParties();

  // Get party IDs for comparison
  const partyIds = useMemo(() => {
    if (!allParties || !selectedParties?.length) return [];
    console.log('🔍 Debug partyIds mapping:', JSON.stringify({
      allParties: allParties?.map(p => ({ id: p.id, short_name: p.short_name, name_en: p.name_en })),
      selectedParties,
    }, null, 2));
    const ids = selectedParties
      .map(shortName => {
        const party = allParties.find(p => p.short_name === shortName);
        console.log(`🔍 Mapping ${shortName} -> party:`, JSON.stringify(party, null, 2));
        return party?.id;
      })
      .filter(Boolean);
    console.log('🔍 Final party IDs:', JSON.stringify(ids));
    return ids;
  }, [allParties, selectedParties]);

  // Fetch comparison data with real-time updates
  // Local state for comparison data
  const [comparisonData, setComparisonData] = useState([]);
  const [comparisonLoading, setComparisonLoading] = useState(false);
  const [comparisonError, setComparisonError] = useState(null);
  const [isConnected] = useState(true);

  // Default party colors for visualization
  const defaultPartyColors = {
    'DMK': '#FF6B35',
    'AIADMK': '#2E8B57', 
    'INC': '#1E40AF',
    'BJP': '#FF8C00',
    'PMK': '#8B4513',
    'ADMK': '#2E8B57',
    'CPI': '#DC2626',
    'CPM': '#991B1B'
  };

  const partyLabels = {
    en: {
      'DMK': 'Dravida Munnetra Kazhagam',
      'AIADMK': 'All India Anna Dravida Munnetra Kazhagam',
      'INC': 'Indian National Congress',
      'BJP': 'Bharatiya Janata Party',
      'PMK': 'Pattali Makkal Katchi'
    },
    ta: {
      'DMK': 'திராவிட முன்னேற்றக் கழகம்',
      'AIADMK': 'அனைத்திந்திய அண்ணா திராவிட முன்னேற்றக் கழகம்',
      'INC': 'இந்திய தேசிய காங்கிரஸ்',
      'BJP': 'பாரதீய ஜனதா கட்சி',
      'PMK': 'பட்டாலி மக்கள் கட்சி'
    }
  };

  // Fetch comparison data when partyIds or timeRange change
  useEffect(() => {
    if (!partyIds.length) {
      setComparisonData([]);
      return;
    }
    setComparisonLoading(true);
    setComparisonError(null);
    electionService.compareParties(partyIds, { startYear: timeRange.startYear, endYear: timeRange.endYear })
      .then(data => setComparisonData(data || []))
      .catch(err => {
        console.error('Comparison fetch error:', err);
        setComparisonError(err);
      })
      .finally(() => setComparisonLoading(false));
  }, [partyIds, timeRange]);
  
  // Generate chart data based on comparisonData
  useEffect(() => {
    try {
      if (selectedParties?.length === 0) {
        setChartData([]);
        return;
      }

    if (!comparisonData || comparisonData.length === 0) {
      console.log('📊 No comparison data available yet...');
      setChartData([]);
      return;
    }

    console.log(`📊 Using real-time data for comparison:`, { 
      comparisonData: comparisonData?.length,
      selectedParties,
      comparisonMode,
      viewType 
    });

    if (comparisonMode === 'timeline') {
      // Timeline comparison using real-time data
      const allYears = new Set();
      comparisonData?.forEach(item => {
        if (item?.election_year) {
          allYears.add(item?.election_year);
        }
      });

      const sortedYears = Array.from(allYears)?.sort();
      const data = sortedYears?.map(year => {
        const yearData = { year };
        selectedParties?.forEach(partyShortName => {
          const partyData = comparisonData?.find(item => 
            item?.election_year === year && 
            item?.party?.short_name === partyShortName
          );
          if (partyData) {
            yearData[partyShortName] = partyData?.[viewType] || 0;
          }
        });
        return yearData;
      });
      setChartData(data);

    } else if (comparisonMode === 'election') {
      // Single election comparison using real-time data
      const electionYear = parseInt(selectedElection);
      const data = selectedParties?.map(partyShortName => {
        const partyData = comparisonData?.find(item => 
          item?.election_year === electionYear && 
          item?.party?.short_name === partyShortName
        );
        
        if (partyData) {
          return {
            party: partyShortName,
            fullName: partyData?.party?.full_name || partyData?.party?.name_en || partyLabels?.en?.[partyShortName] || partyShortName,
            value: partyData?.[viewType] || 0,
            seats: partyData?.seats || 0,
            voteShare: partyData?.voteShare || 0,
            winRate: partyData?.winRate || 0,
            avgMargin: partyData?.avgMargin || 0,
            color: defaultPartyColors?.[partyShortName] || '#666666'
          };
        }
        return null;
      }).filter(Boolean);
      setChartData(data);

    } else if (comparisonMode === 'performance') {
      // Performance radar using real-time data - get latest year data
      const latestYear = Math.max(...comparisonData.map(item => item?.election_year || 0));
      const data = selectedParties?.map(partyShortName => {
        const partyData = comparisonData?.find(item => 
          item?.election_year === latestYear && 
          item?.party?.short_name === partyShortName
        );
        
        if (partyData) {
          return {
            party: partyShortName,
            voteShare: partyData?.voteShare || 0,
            winRate: partyData?.winRate || 0,
            avgMargin: partyData?.avgMargin || 0,
            efficiency: partyData?.efficiency || 0,
            deposits: partyData?.deposits || 0,
            color: defaultPartyColors?.[partyShortName] || '#666666'
          };
        }
        return null;
      }).filter(Boolean);
      setChartData(data);
    }
    } catch (err) {
      console.error('Error in PartyComparisonChart data transform:', err);
    }
  }, [selectedParties, viewType, comparisonMode, selectedElection, comparisonData]);


  // Get available parties from real-time data
  const availableParties = useMemo(() => {
    if (allParties?.length > 0) {
      return allParties.map(party => party.short_name).filter(Boolean);
    }
    return [];
  }, [allParties]);

  // Get available election years for timeline range
  const availableYears = useMemo(() => {
    if (!comparisonData || !comparisonData.length) return [];
    return Array.from(new Set(comparisonData.map(item => item.election_year))).sort((a, b) => a - b);
  }, [comparisonData]);

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload?.length) {
      return (
        <div className="bg-card border border-border rounded-lg p-3 shadow-lg">
          <p className="font-medium text-foreground mb-2">{`${language === 'en' ? 'Year' : 'ஆண்டு'}: ${label}`}</p>
          {payload?.map((entry, index) => (
            <p key={index} className="text-sm" style={{ color: entry?.color }}>
              {`${partyLabels?.[language]?.[entry?.dataKey] || entry?.dataKey}: ${entry?.value}${['voteShare','winRate','avgMargin'].includes(viewType) ? '%' : ''}`}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  // Helper functions for chart rendering
  const renderTimelineChart = () => (
    <div className="h-80 lg:h-96">
      <ResponsiveContainer width="100%" height="100%">
        {chartType === 'line' ? (
          <LineChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
            <XAxis 
              dataKey="year" 
              stroke="var(--color-muted-foreground)"
              fontSize={12}
            />
            <YAxis 
              stroke="var(--color-muted-foreground)"
              fontSize={12}
              label={{ 
                value: viewType === 'voteShare' ? 'Vote Share (%)' : 
                       viewType === 'seats' ? 'Seats Won' : 
                       viewType === 'winRate' ? 'Win Rate (%)' : 'Average Margin (%)', 
                angle: -90, 
                position: 'insideLeft' 
              }}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            {selectedParties?.map(party => (
              <Line
                key={party}
                type="monotone"
                dataKey={party}
                stroke={defaultPartyColors[party]}
                strokeWidth={2}
                dot={{ fill: defaultPartyColors[party], r: 4 }}
                activeDot={{ r: 6, stroke: defaultPartyColors[party], strokeWidth: 2 }}
                name={partyLabels[language][party] || party}
              />
            ))}
          </LineChart>
        ) : (
          <BarChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
            <XAxis 
              dataKey="year" 
              stroke="var(--color-muted-foreground)"
              fontSize={12}
            />
            <YAxis 
              stroke="var(--color-muted-foreground)"
              fontSize={12}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            {selectedParties?.map(party => (
              <Bar
                key={party}
                dataKey={party}
                fill={defaultPartyColors[party]}
                name={partyLabels[language][party] || party}
              />
            ))}
          </BarChart>
        )}
      </ResponsiveContainer>
    </div>
  );

  const renderElectionChart = () => (
    <div className="h-80 lg:h-96">
      <ResponsiveContainer width="100%" height="100%">
        {chartType === 'bar' ? (
          <BarChart data={chartData} margin={{ top: 5, right: 30, left: 60, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
            <XAxis 
              dataKey="party" 
              stroke="var(--color-muted-foreground)"
              fontSize={12}
              angle={-45}
              textAnchor="end"
              height={60}
            />
            <YAxis 
              stroke="var(--color-muted-foreground)"
              fontSize={12}
            />
            <Tooltip 
              formatter={(value, name) => [
                `${value}${['voteShare','winRate','avgMargin'].includes(viewType) ? '%' : ''}`,
                name
              ]}
            />
            <Bar dataKey="value" fill={(entry) => entry.color} />
          </BarChart>
        ) : (
          <PieChart>
            <Pie
              data={chartData}
              dataKey="value"
              nameKey="party"
              cx="50%"
              cy="50%"
              outerRadius={100}
              label={(entry) => `${entry.party}: ${entry.value}${['voteShare','winRate','avgMargin'].includes(viewType) ? '%' : ''}`}
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        )}
      </ResponsiveContainer>
    </div>
  );

  const renderPerformanceChart = () => (
    <div className="h-80 lg:h-96">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart data={chartData}>
          <PolarGrid />
          <PolarAngleAxis dataKey="party" />
          <PolarRadiusAxis angle={90} domain={[0, 100]} />
          <Radar
            name="Vote Share"
            dataKey="voteShare"
            stroke="#8884d8"
            fill="#8884d8"
            fillOpacity={0.1}
          />
          <Radar
            name="Win Rate"
            dataKey="winRate"
            stroke="#82ca9d"
            fill="#82ca9d"
            fillOpacity={0.1}
          />
          <Radar
            name="Efficiency"
            dataKey="efficiency"
            stroke="#ffc658"
            fill="#ffc658"
            fillOpacity={0.1}
          />
          <Legend />
          <Tooltip />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );

  // Loading and error states
  if (partiesLoading || comparisonLoading) {
    return (
      <div className="text-center p-8">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
        <p className="text-muted-foreground">
          {language === 'en' ? 'Loading comparison data...' : 'உருமாற்ற தரவு ஏற்றுகிறது...'}
        </p>
      </div>
    );
  }
  if (comparisonError) {
    return (
      <div className="text-center p-8">
        <Icon name="AlertCircle" size={48} className="text-destructive mx-auto mb-4" />
        <p className="text-destructive">
          {language === 'en' ? 'Failed to load comparison data.' : 'உருமாற்ற தரவை ஏற்ற முடியவில்லை.'}
        </p>
      </div>
    );
  }

  // No parties selected or no valid party IDs
  if (!selectedParties || selectedParties.length === 0 || partyIds.length === 0) {
    return (
      <div className="text-center p-8">
        <p className="text-muted-foreground">
          {language === 'en' ? 'Select parties to compare.' : 'ஒப்பிட கட்சிகளைத் தேர்ந்தெடுக்கவும்.'}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Party Comparison Header */}
      <div className="bg-card rounded-lg border border-border p-4 lg:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-6">
          <div>
            <h2 className="text-xl font-semibold text-foreground mb-2">
              {language === 'en' ? 'Party Performance Comparison' : 'கட்சி செயல்திறன் ஒப்பீடு'}
            </h2>
            <p className="text-sm text-muted-foreground">
              {language === 'en' 
                ? 'Compare multiple parties across different metrics and timeframes'
                : 'பல கட்சிகளை வெவ்வேறு அளவீடுகள் மற்றும் கால அளவுகளில் ஒப்பிடுங்கள்'
              }
            </p>
          </div>
          
          {/* Real-time indicator */}
          {isConnected && (
            <div className="flex items-center space-x-2 text-sm text-green-600">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span>{language === 'en' ? 'Live Data' : 'நேரடி தரவு'}</span>
            </div>
          )}
        </div>

        {/* Control Panel */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {/* Comparison Mode */}
          <div>
            <label className="text-sm font-medium text-foreground mb-2 block">
              {language === 'en' ? 'Comparison Mode' : 'ஒப்பீட்டு முறை'}
            </label>
            <div className="flex flex-col gap-1">
              {[
                { id: 'timeline', label: language === 'en' ? 'Timeline' : 'காலவரிசை' },
                { id: 'election', label: language === 'en' ? 'Single Election' : 'ஒற்றை தேர்தல்' },
                { id: 'performance', label: language === 'en' ? 'Performance Radar' : 'செயல்திறன் ரேடார்' }
              ].map(mode => (
                <Button
                  key={mode.id}
                  variant={comparisonMode === mode.id ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setComparisonMode(mode.id)}
                  className="justify-start text-xs"
                >
                  {mode.label}
                </Button>
              ))}
            </div>
          </div>

          {/* Metric Selection */}
          <div>
            <label className="text-sm font-medium text-foreground mb-2 block">
              {language === 'en' ? 'Metric' : 'அளவீடு'}
            </label>
            <div className="flex flex-col gap-1">
              {[
                { id: 'voteShare', label: language === 'en' ? 'Vote Share' : 'வாக்கு பங்கு' },
                { id: 'seats', label: language === 'en' ? 'Seats Won' : 'வென்ற இடங்கள்' },
                { id: 'winRate', label: language === 'en' ? 'Win Rate' : 'வெற்றி விகிதம்' },
                { id: 'avgMargin', label: language === 'en' ? 'Avg Margin' : 'சராசரி வித்தியாசம்' }
              ].map(metric => (
                <Button
                  key={metric.id}
                  variant={viewType === metric.id ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setViewType(metric.id)}
                  className="justify-start text-xs"
                >
                  {metric.label}
                </Button>
              ))}
            </div>
          </div>

          {/* Chart Type */}
          <div>
            <label className="text-sm font-medium text-foreground mb-2 block">
              {language === 'en' ? 'Chart Type' : 'விளக்கப்பட வகை'}
            </label>
            <div className="flex flex-col gap-1">
              {comparisonMode === 'timeline' && [
                { id: 'line', label: language === 'en' ? 'Line Chart' : 'வரி வரைபடம்' },
                { id: 'bar', label: language === 'en' ? 'Bar Chart' : 'பட்டை வரைபடம்' }
              ].map(type => (
                <Button
                  key={type.id}
                  variant={chartType === type.id ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setChartType(type.id)}
                  className="justify-start text-xs"
                >
                  {type.label}
                </Button>
              ))}
              
              {comparisonMode === 'election' && [
                { id: 'bar', label: language === 'en' ? 'Bar Chart' : 'பட்டை வரைபடம்' },
                { id: 'pie', label: language === 'en' ? 'Pie Chart' : 'பை வரைபடம்' }
              ].map(type => (
                <Button
                  key={type.id}
                  variant={chartType === type.id ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setChartType(type.id)}
                  className="justify-start text-xs"
                >
                  {type.label}
                </Button>
              ))}
            </div>
          </div>

          {/* Time Range Selection (only for timeline mode) */}
          {comparisonMode === 'timeline' && (
            <div>
              <label className="text-sm font-medium text-foreground mb-2 block">
                {language === 'en' ? 'Time Range' : 'கால வரம்பு'}
              </label>
              <div className="flex space-x-2">
                <select
                  value={timeRange.startYear}
                  onChange={(e) => setTimeRange(prev => ({ ...prev, startYear: parseInt(e.target.value) }))}
                  className="w-1/2 px-3 py-2 text-sm border border-border rounded-md bg-card"
                >
                  {availableYears.map(year => (
                    <option key={year} value={year}>{year}</option>
                  ))}
                </select>
                <select
                  value={timeRange.endYear}
                  onChange={(e) => setTimeRange(prev => ({ ...prev, endYear: parseInt(e.target.value) }))}
                  className="w-1/2 px-3 py-2 text-sm border border-border rounded-md bg-card"
                >
                  {availableYears.map(year => (
                    <option key={year} value={year}>{year}</option>
                  ))}
                </select>
              </div>
            </div>
          )}
          {/* Election Year Selection (only for single election mode) */}
          {comparisonMode === 'election' && (
            <div>
              <label className="text-sm font-medium text-foreground mb-2 block">
                {language === 'en' ? 'Election Year' : 'தேர்தல் ஆண்டு'}
              </label>
              <select
                value={selectedElection}
                onChange={(e) => setSelectedElection(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-border rounded-md bg-card"
              >
                {availableYears.map(year => (
                  <option key={year} value={year}>{year}</option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Party Selection */}
        <div className="mb-6">
          <h4 className="text-sm font-medium text-foreground mb-3">
            {language === 'en' ? 'Select Parties to Compare:' : 'ஒப்பிட கட்சிகளைத் தேர்ந்தெடுக்கவும்:'}
          </h4>
          <div className="flex flex-wrap gap-2">
            {availableParties?.map(party => (
              <Button
                key={party}
                variant={selectedParties?.includes(party) ? 'default' : 'outline'}
                size="sm"
                onClick={() => onPartyToggle(party)}
                className="text-xs"
              >
                <div 
                  className="w-3 h-3 rounded-full mr-2" 
                  style={{ backgroundColor: defaultPartyColors?.[party] || '#666666' }}
                />
                {party}
              </Button>
            ))}
          </div>
        </div>
      </div>

      {/* Chart Section */}
      <div className="bg-card rounded-lg border border-border p-4 lg:p-6">
        {chartData?.length > 0 ? (
          <>
            {comparisonMode === 'timeline' && renderTimelineChart()}
            {comparisonMode === 'election' && renderElectionChart()}
            {comparisonMode === 'performance' && renderPerformanceChart()}
          </>
        ) : (
          <div className="h-80 lg:h-96 flex items-center justify-center border-2 border-dashed border-border rounded-lg">
            <div className="text-center">
              <Icon name="BarChart3" size={48} className="text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">
                {language === 'en' 
                  ? 'Select parties to view comparison chart' 
                  : 'ஒப்பீட்டு விளக்கப்படத்தைப் பார்க்க கட்சிகளைத் தேர்ந்தெடுக்கவும்'
                }
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Party Details Summary */}
      {selectedParties?.length > 0 && (
        <div className="bg-card rounded-lg border border-border p-4 lg:p-6">
          <h3 className="text-lg font-semibold text-foreground mb-4">
            {language === 'en' ? 'Selected Parties Overview' : 'தேர்ந்தெடுக்கப்பட்ட கட்சிகளின் மேலோட்டம்'}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {selectedParties.map(party => {
              const partyMeta = allParties.find(p => p.short_name === party) || {};
              const latestStats = comparisonData.find(item =>
                item.party.short_name === party &&
                item.election_year === Math.max(...comparisonData.map(d => d.election_year))
              ) || {};
              const displayName = language === 'en' ? partyMeta.name_en : partyMeta.name_ta;
              return (
                <div key={party} className="border border-border rounded-lg p-4">
                  <div className="flex items-center space-x-3 mb-3">
                    {partyMeta.symbol_url && (
                      <img src={partyMeta.symbol_url} alt={`${party} symbol`} className="w-6 h-6 rounded-full" />
                    )}
                    <div>
                      <h4 className="font-medium text-foreground">{party}</h4>
                      <p className="text-xs text-muted-foreground">{displayName}</p>
                    </div>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">
                        {language === 'en' ? 'Founded:' : 'நிறுவப்பட்டது:'}
                      </span>
                      <span className="text-foreground">{partyMeta.founded_year || 'N/A'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">
                        {language === 'en' ? 'Latest Vote Share:' : 'சமீபத்திய வாக்கு பங்கு:'}
                      </span>
                      <span className="text-foreground">{latestStats.voteShare || 0}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">
                        {language === 'en' ? 'Seats Won:' : 'வெற்றி பெற்ற இடங்கள்:'}
                      </span>
                      <span className="text-foreground">{latestStats.seats || 0}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">
                        {language === 'en' ? 'Win Rate:' : 'வெற்றி விகிதம்:'}
                      </span>
                      <span className="text-foreground">{latestStats.winRate || 0}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">
                        {language === 'en' ? 'Avg Margin:' : 'சராசரி வித்தியாசம்:'}
                      </span>
                      <span className="text-foreground">{latestStats.avgMargin || 0}%</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default PartyComparisonChart;