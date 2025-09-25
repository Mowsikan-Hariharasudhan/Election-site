import React, { useEffect, useRef, useState } from 'react';
import StaticMapFallback from './StaticMapFallback';

// Predefined configurations for Datawrapper charts
const mapConfigs = {
  assembly: {
    '2021': { chartId: 'TgW9b', version: '1', height: 765, titleEn: 'Tamil Nadu Assembly Election 2021 - Constituency Map', titleTa: 'தமிழ்நாடு சட்டமன்றத் தேர்தல் 2021 - தொகுதி வரைபடம்' },
    '2016': { chartId: 'Wrk9H', version: '1', height: 765, titleEn: 'Tamil Nadu Assembly Election 2016 - Constituency Map', titleTa: 'தமிழ்நாடு சட்டமன்றத் தேர்தல் 2016 - தொகுதி வரைபடம்' },
    '2011': { chartId: 'lX86S', version: '1', height: 765, titleEn: 'Tamil Nadu Assembly Election 2011 - Constituency Map', titleTa: 'தமிழ்நாடு சட்டமன்றத் தேர்தல் 2011 - தொகுதி வரைபடம்' }
  },
  parliament: {
    '2024': { chartId: 'TgW9b', version: '1', height: 765, titleEn: 'Tamil Nadu Parliamentary Election 2024 - Constituency Map', titleTa: 'தமிழ்நாடு நாடாளமன்றத் தேர்தல் 2024 - தொகுதி வரைபடம்' },
    '2019': { chartId: 'TgW9b', version: '1', height: 765, titleEn: 'Tamil Nadu Parliamentary Election 2019 - Constituency Map', titleTa: 'தமிழ்நாடு நாடாளமன்றத் தேர்தல் 2019 - தொகுதி வரைபடம்' }
  }
};

const EmbeddedMap = ({ electionType = 'assembly', year = '2021', language = 'en' }) => {
  const containerRef = useRef(null);

  // Ensure Datawrapper auto-resize listener is added once
  useEffect(() => {
    if (!window.__dwListenerAdded) {
      window.__dwListenerAdded = true;
      const lw = () => {
        if (window && window.addEventListener) {
          window.addEventListener('message', e => {
            const data = e.data && e.data['datawrapper-height'];
            if (data) {
              for (const id in data) {
                const el = document.getElementById('datawrapper-chart-' + id);
                if (el) el.style.height = data[id] + 'px';
              }
            }
          });
        }
      };
      lw();
    }
  }, []);

  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  const config = mapConfigs[electionType]?.[year] || mapConfigs.assembly['2021'];

  useEffect(() => {
    if (!containerRef.current) return;
    setIsLoading(true);
    setHasError(false);
    containerRef.current.innerHTML = '';

    const { chartId, height } = config;
    // Create Datawrapper container
    const wrapperDiv = document.createElement('div');
    wrapperDiv.id = `datawrapper-vis-${chartId}`;
    wrapperDiv.style.width = '100%';
    wrapperDiv.style.minHeight = `${height}px`;
    containerRef.current.appendChild(wrapperDiv);
    // Inject Datawrapper embed script with data-target
    const script = document.createElement('script');
    script.type = 'text/javascript';
    script.defer = true;
    script.src = `https://datawrapper.dwcdn.net/${chartId}/embed.js`;
    script.charset = 'utf-8';
    script.setAttribute('data-target', `#datawrapper-vis-${chartId}`);
    script.onload = () => setIsLoading(false);
    script.onerror = () => { setIsLoading(false); setHasError(true); };
    containerRef.current.appendChild(script);

    return () => { if (containerRef.current) containerRef.current.innerHTML = ''; };
  }, [config]);

  if (hasError) {
    return <StaticMapFallback electionType={electionType} year={year} language={language} />;
  }

  return (
    <div className="flex flex-col w-full h-full bg-background pl-4">
      {/* Map Title */}
      <div className="mb-4 text-center">
        
        <p className="text-sm text-muted-foreground mt-1">
          {language === 'en'
            ? `${electionType === 'assembly' ? 'Assembly' : 'Parliamentary'} Election ${year}`
            : `${electionType === 'assembly' ? 'சட்டமன்றம்' : 'நாடாளமன்றம்'} தேர்தல் ${year}`}
        </p>
      </div>
      {/* Map Display Area */}
      <div className="relative flex-1 w-full">
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-background z-10">
            <div className="animate-spin h-12 w-12 rounded-full border-b-2 border-primary" />
          </div>
        )}
        <div ref={containerRef} className="w-full h-full" />
      </div>
      {/* Map Info */}
      {!isLoading && (
        <div className="mt-4 text-center text-xs text-muted-foreground">
          {language === 'en'
            ? 'Interactive map powered by Datawrapper. Click on constituencies for detailed information.'
            : 'Datawrapper மூலம் செயல்படும் ஊடாடும் வரைபடம். விரிவான தகவலுக்கு தொகுதிகளைக் கிளிக் செய்யவும்.'}
        </div>
      )}
    </div>
  );
};

export default EmbeddedMap;
