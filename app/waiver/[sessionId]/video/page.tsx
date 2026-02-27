'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import VideoPlayer from '@/components/VideoPlayer';

export default function VideoPage() {
  const params = useParams();
  const router = useRouter();
  const sessionId = params.sessionId as string;

  const [videoUrl, setVideoUrl] = useState('');
  const [videoCompleted, setVideoCompleted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    // Fetch session and video URL
    Promise.all([
      fetch(`/api/sessions/${sessionId}`),
      fetch('/api/config/youtube_video_url'),
    ])
      .then(async ([sessionRes, configRes]) => {
        if (!sessionRes.ok) throw new Error('Session not found');
        if (!configRes.ok) throw new Error('Failed to load video');

        const session = await sessionRes.json();
        const config = await configRes.json();

        setVideoUrl(config.value);
        setVideoCompleted(session.video_completed);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, [sessionId]);

  const handleVideoComplete = async () => {
    try {
      const response = await fetch('/api/video/complete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ session_id: sessionId }),
      });

      if (response.ok) {
        setVideoCompleted(true);
      }
    } catch (err) {
      console.error('Failed to mark video as complete:', err);
    }
  };

  const handleContinue = () => {
    router.push(`/waiver/${sessionId}/quiz`);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white flex items-center justify-center">
        <div className="bg-red-50 border border-red-300 text-red-800 px-6 py-4 rounded-lg">
          <p className="font-bold">Error</p>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      <div className="max-w-4xl mx-auto px-4 py-16">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-blue-600 mb-2">
            Training Video
          </h1>
          <p className="text-gray-600">
            Step 1 of 3: Watch the complete safety training video
          </p>
        </div>

        {/* Video Card */}
        <div className="bg-white rounded-lg shadow-xl p-8 mb-6">
          <div className="mb-6">
            <div className="bg-blue-50 border-l-4 border-blue-500 p-4 mb-6">
              <p className="text-blue-800">
                <strong>Important:</strong> You must watch the entire video before proceeding to the quiz. The video contains essential safety information for operating your vessel.
              </p>
            </div>

            <VideoPlayer videoUrl={videoUrl} onComplete={handleVideoComplete} />
          </div>

          {/* Continue Button */}
          <div className="text-center pt-6">
            <button
              onClick={handleContinue}
              disabled={!videoCompleted}
              className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white font-bold text-lg px-12 py-4 rounded-lg shadow-lg transition-colors duration-200"
            >
              {videoCompleted ? 'Continue to Quiz →' : 'Complete Video to Continue'}
            </button>
            {!videoCompleted && (
              <p className="text-sm text-gray-500 mt-2">
                The button will activate once you finish the video
              </p>
            )}
          </div>
        </div>

        {/* Progress Indicator */}
        <div className="flex items-center justify-center space-x-2">
          <div className="w-3 h-3 bg-blue-600 rounded-full"></div>
          <div className="w-3 h-3 bg-gray-300 rounded-full"></div>
          <div className="w-3 h-3 bg-gray-300 rounded-full"></div>
        </div>
      </div>
    </div>
  );
}
