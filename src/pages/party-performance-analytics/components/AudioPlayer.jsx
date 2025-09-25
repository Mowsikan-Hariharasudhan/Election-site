import React, { useState, useRef, useEffect } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import { useLanguage } from '../../../contexts/LanguageContext';
import { electionService } from '../../../services/electionService';

const AudioPlayer = ({ selectedParties }) => {
  const { language } = useLanguage();
  const [currentTrack, setCurrentTrack] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.7);
  const [showVolumeControl, setShowVolumeControl] = useState(false);
  const [partyThemes, setPartyThemes] = useState({});
  const audioRef = useRef(null);

  // Load party theme metadata from backend
  useEffect(() => {
    if (selectedParties?.length) {
      electionService.getPartyThemes(selectedParties)
        .then(list => {
          const map = {};
          list.forEach(item => {
            map[item.short_name] = {
              title: language === 'en' ? item.title_en : item.title_ta,
              artist: language === 'en' ? item.artist_en : item.artist_ta,
              duration: item.duration,
              audioUrl: item.audio_url
            };
          });
          setPartyThemes(map);
        })
        .catch(err => console.error('Failed to load party themes', err));
    }
  }, [selectedParties, language]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs?.toString()?.padStart(2, '0')}`;
  };

  const handlePlayPause = async (party) => {
    if (currentTrack === party && isPlaying) {
      // Pause current track
      setIsPlaying(false);
      if (audioRef.current) {
        audioRef.current.pause();
      }
    } else {
      // Play new track or resume current track
      if (currentTrack !== party) {
        // Switch to new track: reset time and duration
        setCurrentTrack(party);
        setCurrentTime(0);
        setDuration(0);
      }
      
      setIsPlaying(true);
      
      if (audioRef.current && partyThemes[party]) {
        const audio = audioRef.current;
        
        // If switching tracks, load new source
        if (currentTrack !== party) {
          audio.src = partyThemes[party].audioUrl;
          audio.load();
        }
        
        audio.volume = volume;
        
        try {
          await audio.play();
        } catch (error) {
          console.error('Audio play failed:', error);
          setIsPlaying(false);
        }
      }
    }
  };

  const handleStop = () => {
    setIsPlaying(false);
    setCurrentTrack(null);
    setCurrentTime(0);
    if (audioRef?.current) {
      audioRef?.current?.pause();
      audioRef.current.currentTime = 0;
    }
  };

  const handleVolumeChange = (e) => {
    const newVolume = parseFloat(e?.target?.value);
    setVolume(newVolume);
    if (audioRef?.current) {
      audioRef.current.volume = newVolume;
    }
  };

  const handleSeek = (e) => {
    if (audioRef.current && duration > 0) {
      const audio = audioRef.current;
      const rect = e.currentTarget.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const newTime = (clickX / rect.width) * duration;
      audio.currentTime = newTime;
      setCurrentTime(newTime);
    }
  };

  // Update currentTime and duration based on actual audio playback
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const timeUpdate = () => {
      setCurrentTime(audio.currentTime);
    };

    const loadedMetadata = () => {
      setDuration(audio.duration);
    };

    const ended = () => {
      setIsPlaying(false);
      setCurrentTrack(null);
      setCurrentTime(0);
    };

    audio.addEventListener('timeupdate', timeUpdate);
    audio.addEventListener('loadedmetadata', loadedMetadata);
    audio.addEventListener('ended', ended);

    return () => {
      audio.removeEventListener('timeupdate', timeUpdate);
      audio.removeEventListener('loadedmetadata', loadedMetadata);
      audio.removeEventListener('ended', ended);
    };
  }, [currentTrack]);

  const availableThemes = selectedParties?.filter(party => partyThemes[party]);

  if (availableThemes?.length === 0) {
    return (
      <div className="bg-card rounded-lg border border-border p-6 text-center">
        <Icon name="Music" size={48} className="text-muted-foreground mx-auto mb-4" />
        <p className="text-muted-foreground">
          {language === 'en' ?'Select parties to listen to their theme songs' :'அவர்களின் கருப்பொருள் பாடல்களைக் கேட்க கட்சிகளைத் தேர்ந்தெடுக்கவும்'
          }
        </p>
      </div>
    );
  }

  return (
    <div className="bg-card rounded-lg border border-border p-4 lg:p-6">
      {/* Current Playing Track */}
      {currentTrack && (
        <div className="bg-primary/5 border border-primary/20 rounded-lg p-4 mb-6">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-3">
              <div className="relative">
                {/* Playing animation indicator */}
                {isPlaying && (
                  <div className="flex items-center space-x-1">
                    <div className="w-1 h-4 bg-primary rounded-full animate-bounce"></div>
                    <div className="w-1 h-6 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                    <div className="w-1 h-4 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                  </div>
                )}
                {!isPlaying && (
                  <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                    <Icon name="Music" size={16} className="text-primary" />
                  </div>
                )}
              </div>
              <div>
                <h4 className="font-medium text-foreground flex items-center">
                  {partyThemes[currentTrack]?.title}
                  {isPlaying && (
                    <span className="ml-2 text-xs px-2 py-1 bg-primary text-primary-foreground rounded-full">
                      {language === 'en' ? 'Playing' : 'இசைக்கிறது'}
                    </span>
                  )}
                </h4>
                <p className="text-sm text-muted-foreground">{partyThemes[currentTrack]?.artist}</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handlePlayPause(currentTrack)}
              >
                <Icon name={isPlaying ? "Pause" : "Play"} size={16} />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleStop}
              >
                <Icon name="Square" size={16} />
              </Button>
              <div className="relative">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowVolumeControl(!showVolumeControl)}
                >
                  <Icon name={volume === 0 ? "VolumeX" : volume < 0.5 ? "Volume1" : "Volume2"} size={16} />
                </Button>
                {showVolumeControl && (
                  <div className="absolute right-0 top-full mt-2 bg-card border border-border rounded-lg p-3 shadow-lg z-10">
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.1"
                      value={volume}
                      onChange={handleVolumeChange}
                      className="w-20"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="space-y-2">
            <div 
              className="w-full h-3 bg-muted rounded-full cursor-pointer relative group"
              onClick={handleSeek}
            >
              <div 
                className="h-full bg-primary rounded-full transition-all duration-150 relative"
                style={{ width: `${duration > 0 ? (currentTime / duration) * 100 : 0}%` }}
              >
                {/* Progress indicator dot */}
                <div className="absolute right-0 top-1/2 transform translate-x-1/2 -translate-y-1/2 w-3 h-3 bg-primary rounded-full opacity-0 group-hover:opacity-100 transition-opacity"></div>
              </div>
              {/* Visual feedback on hover */}
              <div className="absolute inset-0 bg-primary/20 rounded-full opacity-0 group-hover:opacity-30 transition-opacity"></div>
            </div>
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>{formatTime(currentTime)}</span>
              <span>{formatTime(duration)}</span>
            </div>
          </div>
        </div>
      )}
      {/* Available Tracks */}
      <div className="space-y-3">
        <h4 className="text-sm font-medium text-muted-foreground">
          {language === 'en' ? 'Available Theme Songs:' : 'கிடைக்கும் கருப்பொருள் பாடல்கள்:'}
        </h4>
        
        {availableThemes?.map(party => {
          const theme = partyThemes?.[party];
          const isCurrentTrack = currentTrack === party;
          
          return (
            <div 
              key={party}
              className={`flex items-center justify-between p-3 rounded-lg border transition-colors ${
                isCurrentTrack 
                  ? 'border-primary bg-primary/5' : 'border-border hover:bg-muted'
              }`}
            >
              <div className="flex items-center space-x-3">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                  isCurrentTrack ? 'bg-primary text-primary-foreground' : 'bg-primary/10'
                }`}>
                  {isCurrentTrack && isPlaying ? (
                    <div className="flex items-center space-x-1">
                      <div className="w-1 h-3 bg-primary-foreground rounded-full animate-bounce"></div>
                      <div className="w-1 h-4 bg-primary-foreground rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                      <div className="w-1 h-3 bg-primary-foreground rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                    </div>
                  ) : (
                    <span className={`font-bold text-sm ${isCurrentTrack ? 'text-primary-foreground' : 'text-primary'}`}>
                      {party}
                    </span>
                  )}
                </div>
                <div>
                  <h5 className="font-medium text-foreground text-sm flex items-center">
                    {theme.title}
                    {isCurrentTrack && isPlaying && (
                      <div className="ml-2 w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                    )}
                  </h5>
                  <p className="text-xs text-muted-foreground">{theme.artist}</p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-xs text-muted-foreground">{formatTime(theme.duration)}</span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handlePlayPause(party)}
                  className="w-8 h-8 p-0"
                >
                  <Icon 
                    name={isCurrentTrack && isPlaying ? "Pause" : "Play"} 
                    size={14} 
                  />
                </Button>
              </div>
            </div>
          );
        })}
      </div>
      {/* Hidden audio element for actual playback */}
      <audio
        ref={audioRef}
        preload="metadata"
        onError={(e) => {
          console.error('Audio error:', e);
          setIsPlaying(false);
        }}
      />
    </div>
  );
};

export default AudioPlayer;