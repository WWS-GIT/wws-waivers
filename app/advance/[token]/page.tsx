'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import type { WaiverSession } from '@/types';

export default function AdvanceLinkPage() {
  const params = useParams();
  const router = useRouter();
  const token = params.token as string;

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [session, setSession] = useState<WaiverSession | null>(null);

  useEffect(() => {
    // Validate token and get session
    fetch(`/api/advance/${token}`)
      .then(async (res) => {
        if (!res.ok) {
          throw new Error('Invalid or expired link');
        }
        return res.json();
      })
      .then((data) => {
        setSession(data);
        setLoading(false);

        // Redirect based on session status
        setTimeout(() => {
          if (data.status === 'started') {
            router.push(`/waiver/${data.id}/video`);
          } else if (data.status === 'video_complete') {
            router.push(`/waiver/${data.id}/quiz`);
          } else if (data.status === 'quiz_passed') {
            router.push(`/waiver/${data.id}/sign`);
          } else if (data.status === 'waivers_complete') {
            router.push(`/waiver/${data.id}/complete`);
          }
        }, 2000);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, [token, router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white flex items-center justify-center">
        <div className="max-w-md w-full mx-4">
          <div className="bg-white rounded-lg shadow-xl p-8 text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">
              Loading Your Waiver
            </h2>
            <p className="text-gray-600">
              Please wait while we retrieve your information...
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white flex items-center justify-center">
        <div className="max-w-md w-full mx-4">
          <div className="bg-white rounded-lg shadow-xl p-8">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-10 h-10 text-red-600" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-4 text-center">
              Link Invalid or Expired
            </h2>
            <p className="text-gray-600 text-center mb-6">
              {error}
            </p>
            <div className="text-center">
              <p className="text-sm text-gray-600 mb-4">
                This link may have expired after 72 hours or has already been used.
              </p>
              <a
                href="/start"
                className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-bold px-8 py-3 rounded-lg"
              >
                Start New Waiver
              </a>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (session) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white flex items-center justify-center">
        <div className="max-w-md w-full mx-4">
          <div className="bg-white rounded-lg shadow-xl p-8 text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-10 h-10 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">
              Welcome, {session.captain_first_name}!
            </h2>
            <p className="text-gray-600 mb-6">
              Redirecting you to your waiver...
            </p>
            <div className="animate-pulse text-blue-600">
              Please wait...
            </div>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
