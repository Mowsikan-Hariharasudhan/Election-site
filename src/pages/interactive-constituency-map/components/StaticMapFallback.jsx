import React from 'react';

const StaticMapFallback = ({ 
  electionType = 'assembly', 
  year = '2021',
  language = 'en' 
}) => {
  const mapTitle = language === 'en' 
    ? `Tamil Nadu ${electionType === 'assembly' ? 'Assembly' : 'Parliamentary'} Election ${year} - Constituency Map`
    : `தமிழ்நாடு ${electionType === 'assembly' ? 'சட்டமன்றத்' : 'நாடாளுமன்றத்'} தேர்தல் ${year} - தொகுதி வரைபடம்`;

  return (
    <div className="w-full h-full bg-background">
      {/* Map Title */}
      <div className="mb-4 text-center">
        <h2 className="text-xl font-bold text-foreground">
          {mapTitle}
        </h2>
        <p className="text-sm text-muted-foreground mt-1">
          {language === 'en' 
            ? `${electionType === 'assembly' ? 'Assembly' : 'Parliamentary'} Election ${year}`
            : `${electionType === 'assembly' ? 'சட்டமன்றம்' : 'நாடாளுமன்றம்'} தேர்தல் ${year}`
          }
        </p>
      </div>

      {/* Placeholder Map Container */}
      <div className="w-full bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center" style={{ height: '765px' }}>
        <div className="text-center p-8">
          <div className="text-6xl mb-4">🗺️</div>
          <h3 className="text-lg font-medium text-foreground mb-2">
            {language === 'en' ? 'Interactive Map Coming Soon' : 'ஊடாடும் வரைபடம் விரைவில்'}
          </h3>
          <p className="text-muted-foreground mb-4">
            {language === 'en' 
              ? 'The interactive constituency map will be loaded here. This is a placeholder while we resolve connectivity issues.'
              : 'ஊடாடும் தொகுதி வரைபடம் இங்கே ஏற்றப்படும். இணைப்பு சிக்கல்களைத் தீர்க்கும் வரை இது ஒரு இடைக்காலத் தீர்வு.'
            }
          </p>
          
          {/* Sample Constituency Info */}
          <div className="mt-6 max-w-md mx-auto">
            <div className="bg-card border border-border rounded-lg p-4">
              <h4 className="font-medium mb-2">
                {language === 'en' ? 'Sample Constituency Data' : 'மாதிரி தொகுதி தரவு'}
              </h4>
              <div className="text-sm text-muted-foreground space-y-1">
                <div className="flex justify-between">
                  <span>{language === 'en' ? 'Total Constituencies:' : 'மொத்த தொகுதிகள்:'}</span>
                  <span>{electionType === 'assembly' ? '234' : '39'}</span>
                </div>
                <div className="flex justify-between">
                  <span>{language === 'en' ? 'Election Year:' : 'தேர்தல் ஆண்டு:'}</span>
                  <span>{year}</span>
                </div>
                <div className="flex justify-between">
                  <span>{language === 'en' ? 'Type:' : 'வகை:'}</span>
                  <span>{language === 'en' 
                    ? (electionType === 'assembly' ? 'Assembly' : 'Parliamentary')
                    : (electionType === 'assembly' ? 'சட்டமன்றம்' : 'நாடாளுமன்றம்')
                  }</span>
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="mt-6 space-y-2">
            <button 
              onClick={() => window.location.reload()}
              className="w-full px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors"
            >
              {language === 'en' ? 'Try Loading Map Again' : 'வரைபடத்தை மீண்டும் ஏற்ற முயற்சிக்கவும்'}
            </button>
            <p className="text-xs text-muted-foreground">
              {language === 'en' 
                ? 'If the issue persists, please check your internet connection or try again later.'
                : 'சிக்கல் தொடர்ந்தால், உங்கள் இணைய இணைப்பைச் சரிபார்க்கவும் அல்லது பின்னர் முயற்சிக்கவும்.'
              }
            </p>
          </div>
        </div>
      </div>

      {/* Map Info */}
      <div className="mt-4 text-center text-xs text-muted-foreground">
        <p>
          {language === 'en' 
            ? 'Interactive map will be powered by Datawrapper when connectivity is restored.'
            : 'இணைப்பு மீட்டெடுக்கப்படும்போது ஊடாடும் வரைபடம் Datawrapper மூலம் இயங்கும்.'
          }
        </p>
      </div>
    </div>
  );
};

export default StaticMapFallback;
