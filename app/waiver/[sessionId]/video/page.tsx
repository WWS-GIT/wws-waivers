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
    // Scroll to top on page load
    window.scrollTo(0, 0);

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
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#fcf8f5' }}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 mx-auto" style={{
            border: '3px solid #e8e8e8',
            borderTopColor: '#051c2c'
          }}></div>
          <p className="mt-4" style={{ color: '#141414', fontSize: '14px' }}>Loading...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#fcf8f5' }}>
        <div className="px-6 py-4" style={{
          backgroundColor: '#fff',
          border: '3px solid #dc2626',
          color: '#dc2626'
        }}>
          <p className="font-bold uppercase" style={{ letterSpacing: '0.5px' }}>Error</p>
          <p style={{ fontSize: '14px' }}>{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#fcf8f5' }}>
      <div className="max-w-5xl mx-auto px-4 py-16">
        {/* Header */}
        <div className="text-center mb-8" style={{ padding: '30px 0' }}>
          <div className="mb-8 flex justify-center">
            <div className="inline-block px-12 py-6" style={{
              backgroundColor: '#051c2c',
              borderRadius: '0'
            }}>
              <img
                src="/wharfside-logo.png"
                alt="Wharfside Watersports"
                style={{
                  height: '80px',
                  width: 'auto'
                }}
              />
            </div>
          </div>
          <h1 className="font-bold mb-3 uppercase" style={{
            color: '#051c2c',
            fontSize: '45px',
            fontWeight: 700,
            letterSpacing: '1px'
          }}>
            Training Video
          </h1>
          <p style={{
            color: '#141414',
            fontSize: '16px'
          }}>
            Step 1 of 5: Watch the complete safety training video
          </p>
        </div>

        {/* Video Card */}
        <div className="bg-white mb-6" style={{ padding: '40px' }}>
          <div className="mb-6">
            <div className="p-5 mb-6" style={{
              backgroundColor: '#051c2c',
              borderLeft: '4px solid #f3d54e'
            }}>
              <p style={{ color: '#ffffff', fontSize: '15px' }}>
                <strong style={{ color: '#f3d54e' }}>IMPORTANT:</strong> You must watch the entire video before proceeding to the quiz. The video contains essential safety information for operating your vessel.
              </p>
            </div>

            <VideoPlayer videoUrl={videoUrl} onComplete={handleVideoComplete} />
          </div>

          {/* Continue Button */}
          <div className="text-center" style={{ paddingTop: '30px' }}>
            <button
              onClick={handleContinue}
              disabled={!videoCompleted}
              className="font-bold uppercase transition-all duration-200"
              style={{
                backgroundColor: videoCompleted ? '#051c2c' : '#9ca3af',
                color: '#ffffff',
                border: videoCompleted ? '2px solid #051c2c' : '2px solid #9ca3af',
                borderRadius: '0',
                padding: '16px 48px',
                fontSize: '15px',
                fontWeight: 700,
                letterSpacing: '1px',
                cursor: videoCompleted ? 'pointer' : 'not-allowed'
              }}
              onMouseEnter={(e) => {
                if (videoCompleted) {
                  e.currentTarget.style.backgroundColor = '#f3d54e';
                  e.currentTarget.style.borderColor = '#f3d54e';
                }
              }}
              onMouseLeave={(e) => {
                if (videoCompleted) {
                  e.currentTarget.style.backgroundColor = '#051c2c';
                  e.currentTarget.style.borderColor = '#051c2c';
                }
              }}
            >
              {videoCompleted ? 'Continue to Quiz →' : 'Complete Video to Continue'}
            </button>
            {!videoCompleted && (
              <p className="mt-3" style={{
                fontSize: '13px',
                color: '#141414',
                fontStyle: 'italic'
              }}>
                The button will activate once you finish the video
              </p>
            )}
          </div>
        </div>

        {/* Progress Indicator */}
        <div className="flex items-center justify-center space-x-3">
          <div style={{
            width: '12px',
            height: '12px',
            backgroundColor: '#f3d54e',
            borderRadius: '0'
          }}></div>
          <div style={{
            width: '12px',
            height: '12px',
            backgroundColor: '#e8e8e8',
            borderRadius: '0'
          }}></div>
          <div style={{
            width: '12px',
            height: '12px',
            backgroundColor: '#e8e8e8',
            borderRadius: '0'
          }}></div>
        </div>
      </div>
    </div>
  );
}
