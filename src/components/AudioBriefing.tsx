'use client';

import { useState, useRef, useEffect } from 'react';

interface AudioBriefingProps {
  audioData: string;
}

export function AudioBriefing({ audioData }: AudioBriefingProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (audioData && !audioRef.current) {
      const audio = new Audio(`data:audio/mp3;base64,${audioData}`);
      audioRef.current = audio;
      
      audio.addEventListener('ended', () => {
        setIsPlaying(false);
      });
    }
  }, [audioData]);

  const togglePlay = () => {
    if (!audioRef.current) return;

    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
    setIsPlaying(!isPlaying);
  };

  return (
    <div className="mt-4 p-3 rounded-lg" style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)' }}>
      <div className="flex items-center gap-3">
        <button
          onClick={togglePlay}
          className="w-10 h-10 rounded-full flex items-center justify-center transition-all hover:opacity-90"
          style={{ background: 'var(--accent-primary)', color: 'var(--text-inverse)' }}
        >
          {isPlaying ? '⏸' : '▶'}
        </button>
        
        {/* Waveform visualization */}
        <div className="flex-1 flex items-center gap-0.5 h-8">
          {Array.from({ length: 20 }).map((_, i) => (
            <div
              key={i}
              className="w-1 rounded-full transition-all"
              style={{
                height: isPlaying 
                  ? `${20 + Math.random() * 20}px` 
                  : '8px',
                background: 'var(--accent-cyan)',
                opacity: isPlaying ? 1 : 0.5,
              }}
            />
          ))}
        </div>

        <span className="text-xs font-mono" style={{ color: 'var(--text-muted)' }}>
          AEGIS Briefing
        </span>
      </div>
    </div>
  );
}
