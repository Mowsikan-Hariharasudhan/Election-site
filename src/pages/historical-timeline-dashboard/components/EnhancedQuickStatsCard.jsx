import React from 'react';
import Icon from '../../../components/AppIcon';

const EnhancedQuickStatsCard = ({ stat, index, language }) => {
  // Define color themes
  const themes = {
    0: {
      bg: 'from-blue-50 to-blue-100/50 dark:from-blue-900/30 dark:to-blue-900/10',
      border: 'border-blue-200 dark:border-blue-800/50',
      iconBg: 'bg-blue-100 dark:bg-blue-900/30',
      icon: 'text-blue-600 dark:text-blue-400',
      text: 'text-blue-600 dark:text-blue-400',
      gradient: 'from-blue-500 to-blue-600',
      progress: 'bg-blue-500',
      hoverBorder: 'border-blue-500',
      accent: 'bg-blue-500'
    },
    1: {
      bg: 'from-green-50 to-green-100/50 dark:from-green-900/30 dark:to-green-900/10',
      border: 'border-green-200 dark:border-green-800/50',
      iconBg: 'bg-green-100 dark:bg-green-900/30',
      icon: 'text-green-600 dark:text-green-400',
      text: 'text-green-600 dark:text-green-400',
      gradient: 'from-green-500 to-green-600',
      progress: 'bg-green-500',
      hoverBorder: 'border-green-500',
      accent: 'bg-green-500'
    },
    2: {
      bg: 'from-purple-50 to-purple-100/50 dark:from-purple-900/30 dark:to-purple-900/10',
      border: 'border-purple-200 dark:border-purple-800/50',
      iconBg: 'bg-purple-100 dark:bg-purple-900/30',
      icon: 'text-purple-600 dark:text-purple-400',
      text: 'text-purple-600 dark:text-purple-400',
      gradient: 'from-purple-500 to-purple-600',
      progress: 'bg-purple-500',
      hoverBorder: 'border-purple-500',
      accent: 'bg-purple-500'
    },
    3: {
      bg: 'from-orange-50 to-orange-100/50 dark:from-orange-900/30 dark:to-orange-900/10',
      border: 'border-orange-200 dark:border-orange-800/50',
      iconBg: 'bg-orange-100 dark:bg-orange-900/30',
      icon: 'text-orange-600 dark:text-orange-400',
      text: 'text-orange-600 dark:text-orange-400',
      gradient: 'from-orange-500 to-orange-600',
      progress: 'bg-orange-500',
      hoverBorder: 'border-orange-500',
      accent: 'bg-orange-500'
    }
  };
  
  const theme = themes[index] || themes[0];
  
  // Extract numeric value from trendValue for progress calculation
  const progressValue = Math.abs(parseInt(stat.trendValue?.match(/\d+/)?.[0] || '0'));
  
  return (
    <div 
      className={`group relative bg-gradient-to-br ${theme.bg} ${theme.border} border rounded-2xl p-6 shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden cursor-pointer transform hover:-translate-y-1`}
    >
      {/* Background accent */}
      <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${theme.gradient} rounded-full opacity-5 -translate-y-16 translate-x-16 transition-transform duration-500 group-hover:scale-150`}></div>
      
      {/* Content */}
      <div className="relative z-10">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className={`${theme.iconBg} w-12 h-12 rounded-xl flex items-center justify-center`}>
            <Icon 
              name={stat.icon} 
              size={24} 
              className={theme.icon} 
            />
          </div>
          
          {stat.trend && (
            <div className={`flex items-center space-x-1 px-2 py-1 rounded-lg ml-4 ${
              stat.trend === 'up' 
                ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400' 
                : stat.trend === 'down' 
                  ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400' 
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-400'
            }`}>
              <Icon 
                name={stat.trend === 'up' ? 'TrendingUp' : stat.trend === 'down' ? 'TrendingDown' : 'Minus'} 
                size={14} 
              />
              <span className="text-xs font-medium">{stat.trendValue}</span>
            </div>
          )}
        </div>
        
        {/* Stats */}
        <div className="space-y-2">
          <div className="flex items-baseline space-x-2">
            <span className={`text-3xl font-bold bg-gradient-to-r ${theme.gradient} bg-clip-text text-transparent`}>
              {stat.value}
            </span>
          </div>
          
          <div>
            <h3 className="font-semibold text-gray-900 dark:text-gray-100 group-hover:text-gray-700 dark:group-hover:text-gray-300 transition-colors">
              {stat.title}
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              {stat.subtitle}
            </p>
          </div>
        </div>
        
        
      </div>
      
      {/* Hover border effect */}
      <div className={`absolute inset-0 rounded-2xl border-2 border-transparent bg-gradient-to-r ${theme.gradient} opacity-0 group-hover:opacity-20 transition-opacity duration-300 pointer-events-none`}></div>
    </div>
  );
};

export default EnhancedQuickStatsCard;