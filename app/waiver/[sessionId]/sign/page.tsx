'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import SignaturePad from '@/components/SignaturePad';
import type { WaiverSession, BoatType } from '@/types';

export default function SignPage() {
  const params = useParams();
  const router = useRouter();
  const sessionId = params.sessionId as string;

  const [session, setSession] = useState<WaiverSession | null>(null);
  const [boatType, setBoatType] = useState<BoatType | null>(null);
  const [currentGuestNumber, setCurrentGuestNumber] = useState(1);
  const [fullName, setFullName] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    // Fetch session and boat type
    fetch(`/api/sessions/${sessionId}`)
      .then((res) => {
        if (!res.ok) throw new Error('Session not found');
        return res.json();
      })
      .then(async (sessionData) => {
        setSession(sessionData);

        // Fetch boat type
        const boatRes = await fetch(`/api/boat-types/${sessionData.boat_type_id}`);
        if (!boatRes.ok) throw new Error('Failed to load boat type');
        const boatData = await boatRes.json();
        setBoatType(boatData);

        // Check how many signatures already exist
        const sigRes = await fetch(`/api/signatures?session_id=${sessionId}`);
        if (sigRes.ok) {
          const signatures = await sigRes.json();
          setCurrentGuestNumber(signatures.length + 1);
        }

        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, [sessionId]);

  const handleSaveSignature = async (signatureData: string) => {
    setSaving(true);

    try {
      const response = await fetch('/api/signatures', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          session_id: sessionId,
          guest_number: currentGuestNumber,
          full_name: fullName,
          signature_data: signatureData,
        }),
      });

      if (!response.ok) throw new Error('Failed to save signature');

      // Check if there are more guests
      if (session && currentGuestNumber < session.guest_count) {
        setCurrentGuestNumber(currentGuestNumber + 1);
        setFullName('');
        setSaving(false);
      } else {
        // All signatures collected, mark session as complete
        await fetch(`/api/sessions/${sessionId}/complete`, {
          method: 'POST',
        });
        router.push(`/waiver/${sessionId}/complete`);
      }
    } catch (err) {
      console.error('Error saving signature:', err);
      alert('Failed to save signature. Please try again.');
      setSaving(false);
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

  if (error || !session || !boatType) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white flex items-center justify-center">
        <div className="bg-red-50 border border-red-300 text-red-800 px-6 py-4 rounded-lg">
          <p className="font-bold">Error</p>
          <p>{error || 'Failed to load session data'}</p>
        </div>
      </div>
    );
  }

  const guestLabel = currentGuestNumber === 1 ? 'Captain' : `Guest ${currentGuestNumber}`;

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      <div className="max-w-4xl mx-auto px-4 py-16">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-blue-600 mb-2">
            Waiver Signing
          </h1>
          <p className="text-gray-600">
            Step 3 of 3: Sign the waiver
          </p>
        </div>

        {/* Guest Counter */}
        <div className="bg-blue-100 border border-blue-300 text-blue-800 px-6 py-3 rounded-lg mb-6 text-center">
          <p className="font-bold text-lg">
            Signing for: {guestLabel}
          </p>
          <p className="text-sm">
            Guest {currentGuestNumber} of {session.guest_count}
          </p>
        </div>

        {/* Waiver Card */}
        <div className="bg-white rounded-lg shadow-xl p-8 mb-6">
          {/* Waiver Text */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">
              {boatType.name} Rental Waiver
            </h2>
            <div
              className="prose max-w-none text-gray-700 bg-gray-50 p-6 rounded-lg border border-gray-200 max-h-96 overflow-y-auto"
              dangerouslySetInnerHTML={{ __html: boatType.waiver_template }}
            />
          </div>

          {/* Agreement Text */}
          <div className="bg-yellow-50 border-l-4 border-yellow-500 p-4 mb-6">
            <p className="text-gray-800">
              <strong>By signing below, I acknowledge that:</strong>
            </p>
            <ul className="list-disc list-inside mt-2 text-gray-700 space-y-1">
              <li>I am 18 years of age or older</li>
              <li>I have read and understood the waiver above</li>
              <li>I have completed the required safety training</li>
              <li>I agree to operate the vessel safely and responsibly</li>
              <li>I accept all risks associated with operating the vessel</li>
            </ul>
          </div>

          {/* Signature Pad */}
          {saving ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-4 text-gray-600">Saving signature...</p>
            </div>
          ) : (
            <SignaturePad
              fullName={fullName}
              onNameChange={setFullName}
              onSave={handleSaveSignature}
            />
          )}
        </div>

        {/* Progress Indicator */}
        <div className="flex items-center justify-center space-x-2">
          <div className="w-3 h-3 bg-blue-600 rounded-full"></div>
          <div className="w-3 h-3 bg-blue-600 rounded-full"></div>
          <div className="w-3 h-3 bg-blue-600 rounded-full"></div>
        </div>
      </div>
    </div>
  );
}
