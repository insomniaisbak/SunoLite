import { useState, useRef, useEffect } from "react";
import type { Track } from "@shared/schema";

interface AudioPlayerProps {
  track?: Track;
}

export default function AudioPlayer({ track }: AudioPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const updateTime = () => setCurrentTime(audio.currentTime);
    const updateDuration = () => setDuration(audio.duration);
    const handleEnded = () => setIsPlaying(false);

    audio.addEventListener('timeupdate', updateTime);
    audio.addEventListener('loadedmetadata', updateDuration);
    audio.addEventListener('ended', handleEnded);

    return () => {
      audio.removeEventListener('timeupdate', updateTime);
      audio.removeEventListener('loadedmetadata', updateDuration);
      audio.removeEventListener('ended', handleEnded);
    };
  }, [track?.audioUrl]);

  const togglePlayPause = () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.pause();
    } else {
      audio.play();
    }
    setIsPlaying(!isPlaying);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getState = () => {
    if (!track) return 'empty';
    if (track.status === 'pending') return 'loading';
    if (track.status === 'failed') return 'error';
    if (track.status === 'completed' && track.audioUrl) return 'success';
    return 'empty';
  };

  const state = getState();

  return (
    <div className="bg-white rounded-2xl shadow-xl border border-gray-200 overflow-hidden">
      <div className="p-6 sm:p-8">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-2xl font-semibold text-gray-900">Your Generated Music</h3>
          <div className="audio-visualizer flex items-center gap-0.5 h-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className={`w-1 bg-gradient-to-t from-purple-600 to-blue-600 rounded-full transition-all duration-300 ${
                  state === 'loading' ? 'bar-loading h-4' : 'h-1'
                }`}
                style={{ 
                  animationDelay: `${i * 100}ms`,
                }}
              />
            ))}
          </div>
        </div>
        
        {/* Empty State */}
        {state === 'empty' && (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3"/>
              </svg>
            </div>
            <p className="text-gray-500 text-lg">No music generated yet</p>
            <p className="text-gray-400 text-sm mt-2">Enter a prompt above and click "Make Music" to get started</p>
          </div>
        )}

        {/* Loading State */}
        {state === 'loading' && (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gradient-to-r from-purple-600 to-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <div className="w-8 h-8 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            </div>
            <p className="text-gray-700 text-lg font-medium">Creating your music...</p>
            <p className="text-gray-500 text-sm mt-2">This usually takes 10-30 seconds</p>
          </div>
        )}

        {/* Error State */}
        {state === 'error' && (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
              </svg>
            </div>
            <p className="text-gray-700 text-lg font-medium">Something went wrong</p>
            <p className="text-gray-500 text-sm mt-2">Please try again with a different prompt</p>
          </div>
        )}

        {/* Success State - Audio Player */}
        {state === 'success' && track && (
          <div>
            <div className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-xl p-6">
              {/* Track Info */}
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h4 className="font-semibold text-gray-900">Your AI Generated Track</h4>
                  <p className="text-gray-600 text-sm">Based on: "{track.prompt}"</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">✨ AI Generated</span>
                  <span className="text-xs text-gray-500">{formatTime(duration || 12)}</span>
                </div>
              </div>
              
              {/* Audio Controls */}
              <div className="flex items-center gap-4">
                <button 
                  onClick={togglePlayPause}
                  className="flex-shrink-0 w-12 h-12 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 rounded-full flex items-center justify-center text-white shadow-lg hover:shadow-xl transition-all duration-200"
                >
                  {isPlaying ? (
                    <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M5.75 3a.75.75 0 00-.75.75v12.5c0 .414.336.75.75.75h1.5a.75.75 0 00.75-.75V3.75A.75.75 0 007.25 3h-1.5zM12.75 3a.75.75 0 00-.75.75v12.5c0 .414.336.75.75.75h1.5a.75.75 0 00.75-.75V3.75a.75.75 0 00-.75-.75h-1.5z"/>
                    </svg>
                  ) : (
                    <svg className="w-6 h-6 ml-0.5" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z"/>
                    </svg>
                  )}
                </button>
                
                {/* Progress Bar */}
                <div className="flex-1">
                  <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
                    <span>{formatTime(currentTime)}</span>
                    <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-purple-600 to-blue-600 transition-all duration-100" 
                        style={{ width: duration ? `${(currentTime / duration) * 100}%` : '0%' }}
                      />
                    </div>
                    <span>{formatTime(duration)}</span>
                  </div>
                </div>
                
                {/* Action Buttons */}
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => {
                      if (track.audioUrl) {
                        const a = document.createElement('a');
                        a.href = track.audioUrl;
                        a.download = `baby-suno-${track.id}.wav`;
                        a.click();
                      }
                    }}
                    className="p-2 text-gray-500 hover:text-purple-600 transition-colors" 
                    title="Download"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10"/>
                    </svg>
                  </button>
                </div>
              </div>
              
              {/* Hidden HTML5 Audio Element */}
              <audio 
                ref={audioRef} 
                src={track.audioUrl || ''}
                preload="metadata"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
