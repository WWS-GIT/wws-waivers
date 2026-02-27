'use client';

import { useEffect, useState, useRef } from 'react';

interface VideoPlayerProps {
  videoUrl: string;
  onComplete: () => void;
}

export default function VideoPlayer({ videoUrl, onComplete }: VideoPlayerProps) {
  const [player, setPlayer] = useState<any>(null);
  const [isReady, setIsReady] = useState(false);
  const [hasWatched, setHasWatched] = useState(false);
  const playerRef = useRef<HTMLDivElement>(null);

  // Extract video ID from YouTube URL
  const getYouTubeVideoId = (url: string) => {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    return match && match[2].length === 11 ? match[2] : null;
  };

  const videoId = getYouTubeVideoId(videoUrl);

  useEffect(() => {
    // Load YouTube IFrame API
    if (!window.YT) {
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      const firstScriptTag = document.getElementsByTagName('script')[0];
      firstScriptTag.parentNode?.insertBefore(tag, firstScriptTag);
    }

    // Initialize player when API is ready
    (window as any).onYouTubeIframeAPIReady = () => {
      if (playerRef.current && videoId) {
        const ytPlayer = new (window as any).YT.Player(playerRef.current, {
          videoId: videoId,
          playerVars: {
            controls: 1,
            disablekb: 1, // Disable keyboard controls
            fs: 1, // Allow fullscreen
            modestbranding: 1,
            rel: 0, // Don't show related videos
            showinfo: 0,
          },
          events: {
            onReady: () => setIsReady(true),
            onStateChange: (event: any) => {
              // YT.PlayerState.ENDED === 0
              if (event.data === 0) {
                setHasWatched(true);
                onComplete();
              }
            },
          },
        });
        setPlayer(ytPlayer);
      }
    };

    // If YT is already loaded, initialize immediately
    if (window.YT && window.YT.Player) {
      (window as any).onYouTubeIframeAPIReady();
    }

    return () => {
      if (player) {
        player.destroy();
      }
    };
  }, [videoId]);

  if (!videoId) {
    return (
      <div className="bg-red-50 border border-red-300 text-red-800 px-4 py-3 rounded">
        Invalid video URL. Please contact support.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="relative w-full" style={{ paddingBottom: '56.25%' }}>
        <div
          ref={playerRef}
          className="absolute top-0 left-0 w-full h-full rounded-lg overflow-hidden shadow-lg"
        />
      </div>

      {hasWatched && (
        <div className="bg-green-50 border border-green-300 text-green-800 px-4 py-3 rounded flex items-center">
          <svg
            className="w-5 h-5 mr-2"
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path
              fillRule="evenodd"
              d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
              clipRule="evenodd"
            />
          </svg>
          Video completed! You can now proceed to the quiz.
        </div>
      )}
    </div>
  );
}

// Extend window type for YouTube API
declare global {
  interface Window {
    YT: any;
    onYouTubeIframeAPIReady: () => void;
  }
}
