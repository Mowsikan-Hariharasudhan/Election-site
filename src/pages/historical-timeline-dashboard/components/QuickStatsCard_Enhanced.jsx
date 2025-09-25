import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import { useLanguage } from '../../../contexts/LanguageContext';

const QuickStatsCard = ({ icon, title, value, subtitle, trend, trendValue, color = 'blue' }) => {
  const { language } = useLanguage();
  const [isHovered, setIsHovered] = useState(false);

  const getTrendColor = (trend) => {
    if (trend === 'up') return 'text-green-600 dark:text-green-400';
    if (trend === 'down') return 'text-red-600 dark:text-red-400';
    return 'text-gray-500 dark:text-gray-400';
  };

  const getTrendBg = (trend) => {
    if (trend === 'up') return 'bg-green-100 dark:bg-green-900/30 border-green-200 dark:border-green-800';
    if (trend === 'down') return 'bg-red-100 dark:bg-red-900/30 border-red-200 dark:border-red-800';
    return 'bg-gray-100 dark:bg-gray-800 border-gray-200 dark:border-gray-700';
  };

  const getTrendIcon = (trend) => {
    if (trend === 'up') return 'TrendingUp';
    if (trend === 'down') return 'TrendingDown';
    return 'Minus';
  };

  const getColorTheme = (color) => {
    const themes = {
      blue: {
        gradient: 'from-blue-500 to-blue-600',
        bg: 'from-blue-50 to-indigo-50 dark:from-blue-950/20 dark:to-indigo-950/20',
        border: 'border-blue-100 dark:border-blue-900/30',
        icon: 'from-blue-500/20 to-blue-600/20',
        text: 'text-blue-600 dark:text-blue-400',
        shadow: 'shadow-blue-500/20'
      },
      green: {
        gradient: 'from-green-500 to-emerald-600',
        bg: 'from-green-50 to-emerald-50 dark:from-green-950/20 dark:to-emerald-950/20',
        border: 'border-green-100 dark:border-green-900/30',
        icon: 'from-green-500/20 to-emerald-600/20',
        text: 'text-green-600 dark:text-green-400',
        shadow: 'shadow-green-500/20'
      },
      purple: {
        gradient: 'from-purple-500 to-violet-600',
        bg: 'from-purple-50 to-violet-50 dark:from-purple-950/20 dark:to-violet-950/20',
        border: 'border-purple-100 dark:border-purple-900/30',
        icon: 'from-purple-500/20 to-violet-600/20',
        text: 'text-purple-600 dark:text-purple-400',
        shadow: 'shadow-purple-500/20'
      },
      orange: {
        gradient: 'from-orange-500 to-red-600',
        bg: 'from-orange-50 to-red-50 dark:from-orange-950/20 dark:to-red-950/20',
        border: 'border-orange-100 dark:border-orange-900/30',
        icon: 'from-orange-500/20 to-red-600/20',
        text: 'text-orange-600 dark:text-orange-400',
        shadow: 'shadow-orange-500/20'
      }
    };
    return themes[color] || themes.blue;
  };

  const theme = getColorTheme(color);

  return (
    <div 
      className={`group relative bg-gradient-to-br ${theme.bg} border ${theme.border} rounded-2xl p-6 transition-all duration-500 transform hover:-translate-y-2 hover:scale-105 overflow-hidden cursor-pointer ${
        isHovered ? `shadow-2xl ${theme.shadow}` : 'shadow-lg hover:shadow-xl'
      }`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Animated Background Elements */}
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
        <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl ${theme.gradient} opacity-10 rounded-full transform translate-x-8 -translate-y-8 group-hover:scale-150 transition-transform duration-700`}></div>
        <div className={`absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-tr ${theme.gradient} opacity-10 rounded-full transform -translate-x-4 translate-y-4 group-hover:scale-125 transition-transform duration-700`}></div>
      </div>

      {/* Floating Particles Effect */}
      <div className="absolute inset-0 overflow-hidden opacity-0 group-hover:opacity-100 transition-opacity duration-500">
        {[...Array(6)].map((_, i) => (
          <div
            key={i}
            className={`absolute w-2 h-2 bg-gradient-to-r ${theme.gradient} rounded-full animate-float`}
            style={{
              left: `${20 + i * 15}%`,
              top: `${30 + (i % 2) * 40}%`,
              animationDelay: `${i * 0.3}s`,
              animationDuration: '3s'
            }}
          />
        ))}
      </div>
      
      {/* Content */}
      <div className="relative z-10">
        {/* Header Section */}
        <div className="flex items-center justify-between mb-6">
          {/* Icon Container */}
          <div className={`relative w-16 h-16 bg-gradient-to-br ${theme.icon} rounded-2xl flex items-center justify-center shadow-lg group-hover:shadow-xl transition-all duration-300 group-hover:scale-110 group-hover:rotate-3`}>
            <div className={`absolute inset-0 bg-gradient-to-br ${theme.gradient} rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300`}></div>
            <Icon 
              name={icon} 
              size={28} 
              className={`relative z-10 ${theme.text} group-hover:text-white transition-colors duration-300`} 
            />
            {/* Pulse effect */}
            <div className={`absolute inset-0 bg-gradient-to-br ${theme.gradient} rounded-2xl opacity-0 group-hover:opacity-30 animate-ping`}></div>
          </div>
          
          {/* Trend Badge */}
          {trend && (
            <div className={`flex items-center space-x-2 px-3 py-2 rounded-xl border transition-all duration-300 ${getTrendBg(trend)} group-hover:scale-110 group-hover:shadow-md`}>
              <Icon name={getTrendIcon(trend)} size={14} className={getTrendColor(trend)} />
              <span className={`text-xs font-bold ${getTrendColor(trend)}`}>{trendValue}</span>
            </div>
          )}
        </div>
        
        {/* Stats Section */}
        <div className="space-y-3">
          {/* Main Value */}
          <div className="relative">
            <h3 className={`text-4xl font-bold bg-gradient-to-r ${theme.gradient} bg-clip-text text-transparent leading-tight group-hover:scale-105 transition-transform duration-300`}>
              {value}
            </h3>
            {/* Animated underline */}
            <div className={`absolute -bottom-1 left-0 h-1 bg-gradient-to-r ${theme.gradient} rounded-full transition-all duration-500 ${
              isHovered ? 'w-full opacity-100' : 'w-0 opacity-0'
            }`}></div>
          </div>
          
          {/* Title */}
          <div className="space-y-1">
            <p className="text-lg font-semibold text-foreground group-hover:text-gray-800 dark:group-hover:text-gray-100 transition-colors duration-300">
              {title}
            </p>
            {subtitle && (
              <p className="text-sm text-muted-foreground leading-relaxed group-hover:text-gray-600 dark:group-hover:text-gray-300 transition-colors duration-300">
                {subtitle}
              </p>
            )}
          </div>
        </div>

        {/* Progress Bar (optional visual element) */}
        <div className="mt-6 space-y-2">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>{language === 'en' ? 'Progress' : 'முன்னேற்றம்'}</span>
            <span>
              {trend === 'up' ? '↗' : trend === 'down' ? '↘' : '→'} 
              {Math.abs(parseInt(trendValue || '0'))}%
            </span>
          </div>
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 overflow-hidden">
            <div 
              className={`h-2 bg-gradient-to-r ${theme.gradient} rounded-full transition-all duration-1000 ease-out relative overflow-hidden ${
                isHovered ? 'w-3/4' : 'w-1/2'
              }`}
            >
              <div className="absolute inset-0 bg-white/30 animate-shimmer"></div>
            </div>
          </div>
        </div>
      </div>

      {/* Hover Border Effect */}
      <div className={`absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none border-2 border-transparent bg-gradient-to-r ${theme.gradient} bg-clip-border`}>
        <div className="absolute inset-[2px] bg-white dark:bg-gray-900 rounded-2xl"></div>
      </div>

      {/* Corner Accent */}
      <div className={`absolute top-4 right-4 w-3 h-3 bg-gradient-to-br ${theme.gradient} rounded-full opacity-0 group-hover:opacity-100 transition-all duration-300 delay-200 group-hover:scale-150`}></div>
    </div>
  );
};

// Custom CSS for animations
const styles = `
  @keyframes float {
    0%, 100% { transform: translateY(0px) rotate(0deg); }
    50% { transform: translateY(-10px) rotate(180deg); }
  }
  
  @keyframes shimmer {
    0% { transform: translateX(-100%); }
    100% { transform: translateX(100%); }
  }
  
  .animate-float {
    animation: float 3s ease-in-out infinite;
  }
  
  .animate-shimmer {
    animation: shimmer 2s infinite;
  }
`;

// Inject styles
if (typeof document !== 'undefined') {
  const styleElement = document.createElement('style');
  styleElement.textContent = styles;
  document.head.appendChild(styleElement);
}

export default QuickStatsCard;