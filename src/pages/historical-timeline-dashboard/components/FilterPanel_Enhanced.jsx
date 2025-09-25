import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import { useLanguage } from '../../../contexts/LanguageContext';

const FilterPanel = ({ filters, onFiltersChange, isOpen, onToggle }) => {
  const { language } = useLanguage();
  const [localFilters, setLocalFilters] = useState(filters);

  const parties = [
    { id: 'all', name: language === 'en' ? 'All Parties' : 'அனைத்து கட்சிகள்', color: '#64748B' },
    { id: 'dmk', name: 'DMK', color: '#FF0000' },
    { id: 'aiadmk', name: 'AIADMK', color: '#00FF00' },
    { id: 'inc', name: 'INC', color: '#19AAED' },
    { id: 'bjp', name: 'BJP', color: '#FF9933' },
    { id: 'cpi', name: 'CPI', color: '#FF0000' },
    { id: 'cpim', name: 'CPI(M)', color: '#CC0000' }
  ];

  const constituencies = [
    { id: 'all', name: language === 'en' ? 'All Constituencies' : 'அனைத்து தொகுதிகள்' },
    { id: 'chennai-central', name: language === 'en' ? 'Chennai Central' : 'சென்னை மத்திய' },
    { id: 'coimbatore', name: language === 'en' ? 'Coimbatore' : 'கோயம்புத்தூர்' },
    { id: 'madurai', name: language === 'en' ? 'Madurai' : 'மதுரை' },
    { id: 'salem', name: language === 'en' ? 'Salem' : 'சேலம்' },
    { id: 'tiruchirappalli', name: language === 'en' ? 'Tiruchirappalli' : 'திருச்சிராப்பள்ளி' }
  ];

  const handleFilterChange = (key, value) => {
    const newFilters = { ...localFilters, [key]: value };
    setLocalFilters(newFilters);
    onFiltersChange(newFilters);
  };

  const handleReset = () => {
    const resetFilters = {
      yearRange: [1952, 2021],
      party: 'all',
      constituency: 'all',
      turnoutRange: [0, 100]
    };
    setLocalFilters(resetFilters);
    onFiltersChange(resetFilters);
  };

  const content = (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-border/30">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
            <Icon name="Filter" size={20} className="text-white" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-foreground">
              {language === 'en' ? 'Advanced Filters' : 'மேம்பட்ட வடிகட்டிகள்'}
            </h3>
            <p className="text-sm text-muted-foreground">
              {language === 'en' ? 'Refine your search criteria' : 'உங்கள் தேடல் அளவுகோல்களை செம்மைப்படுத்துங்கள்'}
            </p>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={handleReset}
          className="shrink-0 hover:bg-destructive/10 hover:text-destructive hover:border-destructive/20 transition-all duration-200"
        >
          <Icon name="RotateCcw" size={16} className="mr-2" />
          {language === 'en' ? 'Reset' : 'மீட்டமை'}
        </Button>
      </div>

      {/* Year Range Filter */}
      <div className="space-y-4">
        <div className="flex items-center space-x-2">
          <Icon name="Calendar" size={18} className="text-blue-500" />
          <label className="text-sm font-semibold text-foreground">
            {language === 'en' ? 'Election Year Range' : 'தேர்தல் ஆண்டு வரம்பு'}
          </label>
        </div>
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/30 dark:to-indigo-950/30 rounded-xl p-4 border border-blue-100 dark:border-blue-900/30">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-medium text-blue-700 dark:text-blue-300 uppercase tracking-wide">
                {language === 'en' ? 'From Year' : 'ஆண்டிலிருந்து'}
              </label>
              <Input
                type="number"
                placeholder="1952"
                value={localFilters?.yearRange?.[0]}
                onChange={(e) => handleFilterChange('yearRange', [parseInt(e?.target?.value) || 1952, localFilters?.yearRange?.[1]])}
                min="1952"
                max="2021"
                className="bg-white dark:bg-gray-900 border-blue-200 dark:border-blue-800 focus:border-blue-400 focus:ring-blue-200"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-medium text-blue-700 dark:text-blue-300 uppercase tracking-wide">
                {language === 'en' ? 'To Year' : 'ஆண்டு வரை'}
              </label>
              <Input
                type="number"
                placeholder="2021"
                value={localFilters?.yearRange?.[1]}
                onChange={(e) => handleFilterChange('yearRange', [localFilters?.yearRange?.[0], parseInt(e?.target?.value) || 2021])}
                min="1952"
                max="2021"
                className="bg-white dark:bg-gray-900 border-blue-200 dark:border-blue-800 focus:border-blue-400 focus:ring-blue-200"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Party Filter */}
      <div className="space-y-4">
        <div className="flex items-center space-x-2">
          <Icon name="Users" size={18} className="text-red-500" />
          <label className="text-sm font-semibold text-foreground">
            {language === 'en' ? 'Political Party' : 'அரசியல் கட்சி'}
          </label>
        </div>
        <div className="bg-gradient-to-r from-red-50 to-pink-50 dark:from-red-950/30 dark:to-pink-950/30 rounded-xl p-4 border border-red-100 dark:border-red-900/30">
          <div className="grid grid-cols-1 gap-3">
            {parties?.map((party) => (
              <label 
                key={party?.id} 
                className={`flex items-center space-x-3 p-3 rounded-lg cursor-pointer transition-all duration-200 hover:scale-105 ${
                  localFilters?.party === party?.id 
                    ? 'bg-white dark:bg-gray-900 shadow-md border border-gray-200 dark:border-gray-700' 
                    : 'hover:bg-white/50 dark:hover:bg-gray-900/50'
                }`}
              >
                <div className="relative">
                  <input
                    type="radio"
                    name="party"
                    value={party?.id}
                    checked={localFilters?.party === party?.id}
                    onChange={(e) => handleFilterChange('party', e?.target?.value)}
                    className="sr-only"
                  />
                  <div 
                    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all duration-200 ${
                      localFilters?.party === party?.id 
                        ? 'border-current scale-110' 
                        : 'border-gray-300 dark:border-gray-600'
                    }`}
                    style={{ color: party?.color }}
                  >
                    {localFilters?.party === party?.id && (
                      <div 
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ backgroundColor: party?.color }}
                      />
                    )}
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <div 
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: party?.color }}
                  />
                  <span className="text-sm font-medium text-foreground">{party?.name}</span>
                </div>
              </label>
            ))}
          </div>
        </div>
      </div>

      {/* Constituency Filter */}
      <div className="space-y-4">
        <div className="flex items-center space-x-2">
          <Icon name="MapPin" size={18} className="text-green-500" />
          <label className="text-sm font-semibold text-foreground">
            {language === 'en' ? 'Constituency' : 'தொகுதி'}
          </label>
        </div>
        <div className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-950/30 dark:to-emerald-950/30 rounded-xl p-4 border border-green-100 dark:border-green-900/30">
          <select
            value={localFilters?.constituency}
            onChange={(e) => handleFilterChange('constituency', e?.target?.value)}
            className="w-full px-4 py-3 border border-green-200 dark:border-green-800 rounded-lg bg-white dark:bg-gray-900 text-foreground focus:outline-none focus:ring-2 focus:ring-green-400 focus:border-green-400 transition-all duration-200"
          >
            {constituencies?.map((constituency) => (
              <option key={constituency?.id} value={constituency?.id}>
                {constituency?.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Turnout Range Filter */}
      <div className="space-y-4">
        <div className="flex items-center space-x-2">
          <Icon name="TrendingUp" size={18} className="text-purple-500" />
          <label className="text-sm font-semibold text-foreground">
            {language === 'en' ? 'Voter Turnout Range (%)' : 'வாக்காளர் வருகை வரம்பு (%)'}
          </label>
        </div>
        <div className="bg-gradient-to-r from-purple-50 to-violet-50 dark:from-purple-950/30 dark:to-violet-950/30 rounded-xl p-4 border border-purple-100 dark:border-purple-900/30">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-medium text-purple-700 dark:text-purple-300 uppercase tracking-wide">
                {language === 'en' ? 'Minimum %' : 'குறைந்தபட்ச %'}
              </label>
              <Input
                type="number"
                placeholder="0"
                value={localFilters?.turnoutRange?.[0]}
                onChange={(e) => handleFilterChange('turnoutRange', [parseInt(e?.target?.value) || 0, localFilters?.turnoutRange?.[1]])}
                min="0"
                max="100"
                className="bg-white dark:bg-gray-900 border-purple-200 dark:border-purple-800 focus:border-purple-400 focus:ring-purple-200"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-medium text-purple-700 dark:text-purple-300 uppercase tracking-wide">
                {language === 'en' ? 'Maximum %' : 'அதிகபட்ச %'}
              </label>
              <Input
                type="number"
                placeholder="100"
                value={localFilters?.turnoutRange?.[1]}
                onChange={(e) => handleFilterChange('turnoutRange', [localFilters?.turnoutRange?.[0], parseInt(e?.target?.value) || 100])}
                min="0"
                max="100"
                className="bg-white dark:bg-gray-900 border-purple-200 dark:border-purple-800 focus:border-purple-400 focus:ring-purple-200"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Active Filters Summary */}
      <div className="pt-4 border-t border-border/30">
        <div className="flex items-center space-x-2 mb-3">
          <Icon name="Check" size={16} className="text-green-500" />
          <span className="text-sm font-medium text-foreground">
            {language === 'en' ? 'Active Filters' : 'செயலில் உள்ள வடிகட்டிகள்'}
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          <div className="px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-full text-xs font-medium">
            {localFilters?.yearRange?.[0]} - {localFilters?.yearRange?.[1]}
          </div>
          {localFilters?.party !== 'all' && (
            <div className="px-3 py-1 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 rounded-full text-xs font-medium">
              {parties.find(p => p.id === localFilters?.party)?.name}
            </div>
          )}
          {localFilters?.constituency !== 'all' && (
            <div className="px-3 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 rounded-full text-xs font-medium">
              {constituencies.find(c => c.id === localFilters?.constituency)?.name}
            </div>
          )}
          <div className="px-3 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 rounded-full text-xs font-medium">
            {localFilters?.turnoutRange?.[0]}% - {localFilters?.turnoutRange?.[1]}%
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Filter Toggle */}
      <div className="lg:hidden mb-4">
        <Button
          variant="outline"
          onClick={onToggle}
          className="w-full justify-center bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/30 dark:to-indigo-950/30 border-blue-200 dark:border-blue-800 hover:from-blue-100 hover:to-indigo-100 dark:hover:from-blue-900/40 dark:hover:to-indigo-900/40 transition-all duration-200"
        >
          <Icon name="Filter" size={18} className="mr-2 text-blue-600" />
          <span className="font-medium text-blue-700 dark:text-blue-300">
            {language === 'en' ? 'Advanced Filters' : 'மேம்பட்ட வடிகட்டிகள்'}
          </span>
        </Button>
      </div>

      {/* Mobile Filter Panel */}
      {isOpen && (
        <div className="lg:hidden fixed inset-0 z-50 bg-black/20 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700 rounded-t-2xl p-6 max-h-[85vh] overflow-y-auto animate-in slide-in-from-bottom duration-300">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
                  <Icon name="Filter" size={16} className="text-white" />
                </div>
                <h3 className="text-lg font-semibold text-foreground">
                  {language === 'en' ? 'Filters' : 'வடிகட்டிகள்'}
                </h3>
              </div>
              <Button variant="ghost" size="sm" onClick={onToggle} className="shrink-0">
                <Icon name="X" size={20} />
              </Button>
            </div>
            {content}
          </div>
        </div>
      )}

      {/* Desktop Filter Panel */}
      <div className="hidden lg:block bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl p-6 shadow-lg">
        {content}
      </div>
    </>
  );
};

export default FilterPanel;