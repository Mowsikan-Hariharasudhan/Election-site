import React, { useState, useRef, useEffect } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import { electionService } from '../../../services/electionService';

const AudioControls = ({ language }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTrack, setCurrentTrack] = useState(0);
  const [volume, setVolume] = useState(0.7);
  const [isVisible, setIsVisible] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isMinimized, setIsMinimized] = useState(false);
  const [tracks, setTracks] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const audioRef = useRef(null);

  // Fetch party theme data from backend
  useEffect(() => {
    const fetchPartyThemes = async () => {
      setIsLoading(true);
      try {
        // Get unique party short names from elections data
        const elections = await electionService.getElections();
        const uniqueParties = [...new Set(elections.map(e => e.winning_party).filter(Boolean))];
        
        // Fetch theme data for these parties
        const themes = await electionService.getPartyThemes(uniqueParties);
        
        // Transform themes to tracks format
        const transformedTracks = themes.map((theme, index) => ({
          id: theme.short_name || index,
          title: language === 'en' ? theme.title_en : theme.title_ta,
          artist: language === 'en' ? theme.artist_en : theme.artist_ta,
          party: theme.short_name,
          duration: theme.duration || '3:30',
          color: getPartyColor(theme.short_name),
          src: theme.audio_url || '#' // Use actual audio URL from backend
        }));

        // Add a default "Unity Song" track if no themes found
        if (transformedTracks.length === 0) {
          transformedTracks.push({
            id: 'unity',
            title: language === 'en' ? 'Unity Song' : 'ஒற்றுமை பாடல்',
            artist: language === 'en' ? 'All Parties Collective' : 'அனைத்து கட்சிகள் கூட்டு',
            party: 'ALL',
            duration: '3:30',
            color: '#8B5CF6',
            src: '#'
          });
        }

        setTracks(transformedTracks);
      } catch (error) {
        console.error('Error fetching party themes:', error);
        // Fallback to static data in case of error
        setTracks([
          {
            id: 1,
            title: language === 'en' ? 'DMK Victory Anthem' : 'திமுக வெற்றிப் பாடல்',
            artist: language === 'en' ? 'Party Campaign Team' : 'கட்சி பிரச்சார குழு',
            party: 'DMK',
            duration: '3:45',
            color: '#EF4444',
            src: '#' // Mock audio source
          },
          {
            id: 2,
            title: language === 'en' ? 'AIADMK Theme Song' : 'அதிமுக கொடை பாடல்',
            artist: language === 'en' ? 'Cultural Wing' : 'கலை பிரிவு',
            party: 'AIADMK',
            duration: '4:12',
            color: '#10B981',
            src: '#' // Mock audio source
          },
          {
            id: 3,
            title: language === 'en' ? 'Congress March' : 'காங்கிரஸ் அணிவகுப்பு',
            artist: language === 'en' ? 'Youth Congress' : 'இளைஞர் காங்கிரஸ்',
            party: 'INC',
            duration: '2:58',
            color: '#3B82F6',
            src: '#' // Mock audio source
          },
          {
            id: 4,
            title: language === 'en' ? 'Unity Song' : 'ஒற்றுமை பாடல்',
            artist: language === 'en' ? 'All Parties Collective' : 'அனைத்து கட்சிகள் கூட்டு',
            party: 'ALL',
            duration: '3:30',
            color: '#8B5CF6',
            src: '#' // Mock audio source
          }
        ]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchPartyThemes();
  }, [language]);

  const getPartyColor = (party) => {
    const colors = {
      'DMK': '#EF4444',
      'AIADMK': '#10B981',
      'INC': '#3B82F6',
      'BJP': '#FF9933',
      'CPI': '#FF0000',
      'CPIM': '#CC0000',
      'ALL': '#8B5CF6'
    };
    return colors?.[party] || '#64748B';
  };

  const togglePlay = () => {
    if (isPlaying) {
      setIsPlaying(false);
    } else {
      setIsPlaying(true);
      // Simulate progress
      const interval = setInterval(() => {
        setCurrentTime(prev => {
          if (prev >= 225) { // 3:45 in seconds
            clearInterval(interval);
            setIsPlaying(false);
            return 0;
          }
          return prev + 1;
        });
      }, 1000);
    }
  };

  const nextTrack = () => {
    setCurrentTrack((prev) => (prev + 1) % tracks?.length);
    setCurrentTime(0);
  };

  const prevTrack = () => {
    setCurrentTrack((prev) => (prev - 1 + tracks?.length) % tracks?.length);
    setCurrentTime(0);
  };

  const handleVolumeChange = (e) => {
    const newVolume = parseFloat(e?.target?.value);
    setVolume(newVolume);
  };

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const handleProgressClick = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const percent = (e.clientX - rect.left) / rect.width;
    const newTime = Math.floor(percent * 225); // Total duration in seconds
    setCurrentTime(newTime);
  };

  const currentTrackData = tracks[currentTrack] || {};
  const progress = (currentTime / 225) * 100;

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {/* Floating Toggle Button */}
      <div className="relative">
        <Button
          variant="default"
          size="icon"
          onClick={() => setIsVisible(!isVisible)}
          className={`w-14 h-14 rounded-full shadow-2xl transition-all duration-300 bg-gradient-to-r ${currentTrackData?.color === '#EF4444' ? 'from-red-500 to-red-600' : 
            currentTrackData?.color === '#10B981' ? 'from-green-500 to-green-600' :
            currentTrackData?.color === '#3B82F6' ? 'from-blue-500 to-blue-600' :
            'from-purple-500 to-purple-600'} hover:scale-110 ${
            isVisible ? 'rotate-180' : ''
          } ${isPlaying ? 'animate-pulse' : ''}`}
        >
          <Icon name={isVisible ? "X" : "Music"} size={24} className="text-white" />
        </Button>
        
        {/* Playing indicator */}
        {isPlaying && !isVisible && (
          <div className="absolute -top-1 -right-1">
            <div className="w-4 h-4 bg-green-400 rounded-full animate-ping"></div>
            <div className="absolute top-0 w-4 h-4 bg-green-500 rounded-full"></div>
          </div>
        )}
      </div>

      {/* Enhanced Audio Player Panel */}
      {isVisible && (
        <div className={`absolute bottom-20 right-0 transition-all duration-500 transform ${
          isMinimized ? 'scale-75 opacity-80' : 'scale-100'
        }`}>
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl shadow-2xl w-96 overflow-hidden backdrop-blur-xl">
            {/* Header */}
            <div className="flex items-center justify-between p-4 bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-900 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center space-x-3">
                <div 
                  className="w-8 h-8 rounded-lg flex items-center justify-center shadow-sm"
                  style={{ backgroundColor: currentTrackData?.color }}
                >
                  <Icon name="Music" size={16} className="text-white" />
                </div>
                <div>
                  <h4 className="font-semibold text-sm text-foreground">
                    {language === 'en' ? 'Party Anthems' : 'கட்சி கீதங்கள்'}
                  </h4>
                  <p className="text-xs text-muted-foreground">
                    {language === 'en' ? 'Tamil Nadu Politics' : 'தமிழ்நாடு அரசியல்'}
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsMinimized(!isMinimized)}
                  className="w-8 h-8 p-0"
                >
                  <Icon name={isMinimized ? "Maximize2" : "Minimize2"} size={14} />
                </Button>
              </div>
            </div>

            {!isMinimized && (
              <>
                {/* Track Info */}
                <div className="p-6 text-center space-y-4">
                  <div 
                    className="w-20 h-20 mx-auto rounded-2xl flex items-center justify-center shadow-lg"
                    style={{ backgroundColor: currentTrackData?.color }}
                  >
                    <Icon name="Music" size={32} className="text-white" />
                  </div>
                  <div className="space-y-2">
                    <h4 className="font-bold text-foreground text-lg leading-tight">
                      {currentTrackData?.title}
                    </h4>
                    <p className="text-sm text-muted-foreground">
                      {currentTrackData?.artist}
                    </p>
                    <div className="flex items-center justify-center space-x-2">
                      <div 
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: currentTrackData?.color }}
                      />
                      <span className="text-xs font-medium text-muted-foreground">
                        {currentTrackData?.party}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="px-6 space-y-3">
                  <div 
                    className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 cursor-pointer relative overflow-hidden"
                    onClick={handleProgressClick}
                  >
                    <div 
                      className="h-2 rounded-full transition-all duration-300 relative overflow-hidden"
                      style={{ 
                        width: `${progress}%`,
                        backgroundColor: currentTrackData?.color
                      }}
                    >
                      <div className="absolute inset-0 bg-white/20 animate-pulse"></div>
                    </div>
                  </div>
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>{formatTime(currentTime)}</span>
                    <span>{currentTrackData?.duration}</span>
                  </div>
                </div>

                {/* Controls */}
                <div className="flex items-center justify-center space-x-6 p-6">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={prevTrack}
                    className="w-10 h-10 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800"
                  >
                    <Icon name="SkipBack" size={18} />
                  </Button>
                  
                  <Button
                    variant="default"
                    size="sm"
                    onClick={togglePlay}
                    className="w-14 h-14 rounded-full shadow-lg transition-all duration-200 hover:scale-105"
                    style={{ backgroundColor: currentTrackData?.color }}
                  >
                    <Icon name={isPlaying ? "Pause" : "Play"} size={20} className="text-white" />
                  </Button>
                  
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={nextTrack}
                    className="w-10 h-10 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800"
                  >
                    <Icon name="SkipForward" size={18} />
                  </Button>
                </div>

                {/* Volume Control */}
                <div className="px-6 pb-4">
                  <div className="flex items-center space-x-3">
                    <Icon name="Volume2" size={16} className="text-muted-foreground" />
                    <div className="flex-1 relative">
                      <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.1"
                        value={volume}
                        onChange={handleVolumeChange}
                        className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer slider"
                        style={{
                          background: `linear-gradient(to right, ${currentTrackData?.color} 0%, ${currentTrackData?.color} ${volume * 100}%, #E5E7EB ${volume * 100}%, #E5E7EB 100%)`
                        }}
                      />
                    </div>
                    <span className="text-xs text-muted-foreground w-10 text-center">
                      {Math.round(volume * 100)}%
                    </span>
                  </div>
                </div>

                {/* Track List */}
                <div className="border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
                  <div className="p-4">
                    <h5 className="text-sm font-semibold text-foreground mb-3 flex items-center">
                      <Icon name="List" size={16} className="mr-2" />
                      {language === 'en' ? 'Playlist' : 'பாடல் பட்டியல்'}
                    </h5>
                    <div className="space-y-2 max-h-40 overflow-y-auto">
                      {tracks?.map((track, index) => (
                        <button
                          key={track?.id}
                          onClick={() => setCurrentTrack(index)}
                          className={`w-full text-left p-3 rounded-lg text-sm transition-all duration-200 flex items-center space-x-3 ${
                            currentTrack === index
                              ? 'bg-white dark:bg-gray-700 shadow-sm border-l-4 scale-[0.98]'
                              : 'hover:bg-white/50 dark:hover:bg-gray-700/50 hover:scale-[1.02]'
                          }`}
                          style={{
                            borderLeftColor: currentTrack === index ? track?.color : 'transparent'
                          }}
                        >
                          <div 
                            className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                            style={{ backgroundColor: track?.color }}
                          >
                            <Icon name="Music" size={12} className="text-white" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex justify-between items-start">
                              <div className="min-w-0 flex-1">
                                <p className={`truncate font-medium ${
                                  currentTrack === index ? 'text-foreground' : 'text-muted-foreground'
                                }`}>
                                  {track?.title}
                                </p>
                                <p className="text-xs text-muted-foreground truncate">
                                  {track?.party} • {track?.duration}
                                </p>
                              </div>
                              {currentTrack === index && isPlaying && (
                                <div className="flex items-center space-x-1 ml-2">
                                  <div className="w-1 h-3 bg-current animate-pulse rounded-full" style={{ color: track?.color }}></div>
                                  <div className="w-1 h-2 bg-current animate-pulse rounded-full delay-75" style={{ color: track?.color }}></div>
                                  <div className="w-1 h-4 bg-current animate-pulse rounded-full delay-150" style={{ color: track?.color }}></div>
                                </div>
                              )}
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* Minimized View */}
            {isMinimized && (
              <div className="p-4 flex items-center space-x-3">
                <div 
                  className="w-10 h-10 rounded-lg flex items-center justify-center"
                  style={{ backgroundColor: currentTrackData?.color }}
                >
                  <Icon name="Music" size={16} className="text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">
                    {currentTrackData?.title}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {currentTrackData?.party}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={togglePlay}
                  className="w-8 h-8 p-0"
                >
                  <Icon name={isPlaying ? "Pause" : "Play"} size={14} />
                </Button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Hidden Audio Element */}
      <audio
        ref={audioRef}
        src={currentTrackData?.src}
        onEnded={() => setIsPlaying(false)}
        preload="none"
      />

      {/* Custom CSS for slider */}
      <style jsx>{`
        .slider::-webkit-slider-thumb {
          appearance: none;
          width: 16px;
          height: 16px;
          border-radius: 50%;
          background: white;
          border: 2px solid ${currentTrackData?.color};
          cursor: pointer;
          box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
        .slider::-moz-range-thumb {
          width: 16px;
          height: 16px;
          border-radius: 50%;
          background: white;
          border: 2px solid ${currentTrackData?.color};
          cursor: pointer;
          box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
      `}</style>
    </div>
  );
};

export default AudioControls;