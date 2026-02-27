'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import type { WaiverSession } from '@/types';

export default function CompletePage() {
  const params = useParams();
  const sessionId = params.sessionId as string;

  const [session, setSession] = useState<WaiverSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    fetch(`/api/sessions/${sessionId}`)
      .then((res) => res.json())
      .then((data) => {
        setSession(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Failed to load session:', err);
        setLoading(false);
      });
  }, [sessionId]);

  const handleDownloadPDF = async () => {
    setDownloading(true);
    try {
      const response = await fetch(`/api/pdf/${sessionId}`);
      if (!response.ok) throw new Error('Failed to generate PDF');

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `waiver-${sessionId}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err) {
      console.error('Error downloading PDF:', err);
      alert('Failed to download PDF. Please try again.');
    } finally {
      setDownloading(false);
    }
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

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      <div className="max-w-3xl mx-auto px-4 py-16">
        {/* Success Icon */}
        <div className="text-center mb-8">
          <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-green-100 flex items-center justify-center">
            <svg className="w-16 h-16 text-green-600" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                clipRule="evenodd"
              />
            </svg>
          </div>
          <h1 className="text-5xl font-bold text-green-600 mb-4">
            All Set!
          </h1>
          <p className="text-xl text-gray-600">
            Your waiver has been completed successfully
          </p>
        </div>

        {/* Completion Card */}
        <div className="bg-white rounded-lg shadow-xl p-8 mb-6">
          <div className="border-b border-gray-200 pb-6 mb-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">
              Summary
            </h2>
            {session && (
              <div className="space-y-3 text-gray-700">
                <div className="flex justify-between">
                  <span className="font-medium">Captain:</span>
                  <span>
                    {session.captain_first_name} {session.captain_last_name}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium">Session ID:</span>
                  <span className="font-mono text-sm">{session.id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium">Quiz Score:</span>
                  <span className="text-green-600 font-bold">{session.quiz_score}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium">Total Guests:</span>
                  <span>{session.guest_count}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium">Completed:</span>
                  <span>{new Date(session.created_at).toLocaleString()}</span>
                </div>
              </div>
            )}
          </div>

          <div className="space-y-4">
            <div className="bg-green-50 border-l-4 border-green-500 p-4">
              <h3 className="font-bold text-green-800 mb-2">What's Next?</h3>
              <ul className="list-disc list-inside text-green-700 space-y-1">
                <li>Download your waiver PDF for your records</li>
                <li>Show your confirmation at the rental desk</li>
                <li>Enjoy your boating adventure safely!</li>
              </ul>
            </div>

            <button
              onClick={handleDownloadPDF}
              disabled={downloading}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-bold text-lg px-8 py-4 rounded-lg shadow-lg transition-colors duration-200 flex items-center justify-center"
            >
              {downloading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
                  Generating PDF...
                </>
              ) : (
                <>
                  <svg className="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  Download Waiver PDF
                </>
              )}
            </button>
          </div>
        </div>

        {/* Important Info */}
        <div className="bg-yellow-50 border border-yellow-300 text-yellow-800 px-6 py-4 rounded-lg mb-6">
          <p className="font-bold mb-2">Important</p>
          <p className="text-sm">
            Please bring a printed or digital copy of your waiver PDF to the rental desk. Your session ID is: <span className="font-mono font-bold">{sessionId}</span>
          </p>
        </div>

        {/* Footer */}
        <div className="text-center text-gray-600">
          <p className="mb-2">Thank you for choosing Wharfside Watersports!</p>
          <p className="text-sm">Have a safe and enjoyable time on the water.</p>
          <div className="mt-6">
            <a href="/" className="text-blue-600 hover:text-blue-800 underline">
              ← Return to Home
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
