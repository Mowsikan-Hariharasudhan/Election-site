import React from 'react';
import { isSupabaseAvailable } from '../lib/supabase';
import Icon from '../components/AppIcon';

const OfflineIndicator = ({ language = 'en' }) => {
  if (isSupabaseAvailable) {
    return null; // Don't show anything when online
  }

  return (
    <div className="bg-yellow-50 dark:bg-yellow-900/20 border-l-4 border-yellow-400 p-3 mb-4">
      <div className="flex items-center">
        <div className="flex-shrink-0">
          <Icon name="AlertTriangle" className="h-5 w-5 text-yellow-400" />
        </div>
        <div className="ml-3">
          <p className="text-sm text-yellow-700 dark:text-yellow-300">
            {language === 'en' 
              ? 'Running in offline mode - Authentication and database features are disabled.'
              : 'ஆஃப்லைன் பயன்முறையில் இயங்குகிறது - அங்கீகாரம் மற்றும் தரவுத்தள அம்சங்கள் முடக்கப்பட்டுள்ளன.'
            }
          </p>
        </div>
      </div>
    </div>
  );
};

export default OfflineIndicator;
