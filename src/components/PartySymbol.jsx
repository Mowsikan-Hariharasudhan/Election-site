import React, { useState } from 'react';
import Icon from './AppIcon';

/**
 * PartySymbol Component
 * Displays party symbol as image URL or falls back to icon
 * 
 * @param {Object} props
 * @param {Object} props.party - Party data object
 * @param {string} props.party.symbol_url - URL to party symbol image
 * @param {string} props.party.short_name - Party short name for fallback
 * @param {string} props.party.symbol_description - Alt text for accessibility
 * @param {number} props.size - Size in pixels (default: 24)
 * @param {string} props.className - Additional CSS classes
 * @param {string} props.fallbackColor - Color for fallback icon (default: 'currentColor')
 */
const PartySymbol = ({ 
  party, 
  size = 24, 
  className = '', 
  fallbackColor = 'currentColor',
  ...props 
}) => {
  const [imageError, setImageError] = useState(false);
  const [imageLoading, setImageLoading] = useState(true);

  // Fallback icon mapping for parties without symbol URLs
  const getPartyFallbackIcon = (partyShortName) => {
    const iconMap = {
      DMK: "Sun",
      AIADMK: "Leaf", 
      ADMK: "Leaf",
      INC: "Hand",
      BJP: "Flower2",
      PMK: "Cherry",
      VCK: "Users",
      DMDK: "Shield",
      MDMK: "Star",
      TVK: "Zap",
      NTK: "Flag",
      CPI: "Hammer",
      CPM: "Hammer",
      // Add more mappings as needed
    };
    
    return iconMap[partyShortName] || "Users";
  };

  // Handle image load error
  const handleImageError = () => {
    setImageError(true);
    setImageLoading(false);
  };

  // Handle image load success
  const handleImageLoad = () => {
    setImageLoading(false);
    setImageError(false);
  };

  // If we have a symbol URL and no error, try to render the image
  if (party?.symbol_url && !imageError) {
    return (
      <div className={`relative ${className}`} style={{ width: size, height: size }}>
        <img
          src={party.symbol_url}
          alt={party.symbol_description || `${party.name_en || party.short_name} symbol`}
          className="w-full h-full object-contain rounded-sm"
          style={{ width: size, height: size }}
          onError={handleImageError}
          onLoad={handleImageLoad}
          {...props}
        />
        {imageLoading && (
          <div 
            className="absolute inset-0 flex items-center justify-center bg-gray-100 rounded-sm animate-pulse"
            style={{ width: size, height: size }}
          >
            <Icon name="Image" size={size * 0.6} className="text-gray-400" />
          </div>
        )}
      </div>
    );
  }

  // Fallback to icon if no symbol URL or image failed to load
  const fallbackIcon = getPartyFallbackIcon(party?.short_name);
  
  return (
    <div className={`flex items-center justify-center ${className}`}>
      <Icon 
        name={fallbackIcon} 
        size={size} 
        color={fallbackColor}
        {...props}
      />
    </div>
  );
};

export default PartySymbol;
