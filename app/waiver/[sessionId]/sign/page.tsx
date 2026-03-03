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
    // Scroll to top on page load
    window.scrollTo(0, 0);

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
        // Scroll to top for next guest
        window.scrollTo(0, 0);
      } else {
        // All signatures collected, go to review page
        router.push(`/waiver/${sessionId}/review`);
      }
    } catch (err) {
      console.error('Error saving signature:', err);
      alert('Failed to save signature. Please try again.');
      setSaving(false);
    }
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

  if (error || !session || !boatType) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#fcf8f5' }}>
        <div className="px-6 py-4" style={{
          backgroundColor: '#fff',
          border: '3px solid #dc2626',
          color: '#dc2626'
        }}>
          <p className="font-bold uppercase" style={{ letterSpacing: '0.5px' }}>Error</p>
          <p style={{ fontSize: '14px' }}>{error || 'Failed to load session data'}</p>
        </div>
      </div>
    );
  }

  const guestLabel = currentGuestNumber === 1 ? 'Captain' : `Guest ${currentGuestNumber}`;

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
            Waiver Signing
          </h1>
          <p style={{
            color: '#141414',
            fontSize: '16px'
          }}>
            Step 5 of 5: Sign the waiver
          </p>
        </div>

        {/* Guest Counter */}
        <div className="px-6 py-4 mb-6 text-center" style={{
          backgroundColor: '#051c2c',
          border: '3px solid #f3d54e',
          borderRadius: '0'
        }}>
          <p className="font-bold uppercase" style={{
            fontSize: '18px',
            color: '#f3d54e',
            letterSpacing: '0.5px'
          }}>
            Signing for: {guestLabel}
          </p>
          <p style={{
            fontSize: '14px',
            color: '#ffffff',
            marginTop: '5px'
          }}>
            Guest {currentGuestNumber} of {session.guest_count}
          </p>
        </div>

        {/* Waiver Card */}
        <div className="bg-white mb-6" style={{ padding: '40px' }}>
          {/* Waiver Text */}
          <div className="mb-8">
            <h2 className="font-bold mb-4 uppercase" style={{
              fontSize: '28px',
              color: '#051c2c',
              fontWeight: 700,
              letterSpacing: '0.5px'
            }}>
              {boatType.name} Rental Waiver
            </h2>
            <div
              className="prose max-w-none p-6 max-h-96 overflow-y-auto"
              style={{
                backgroundColor: '#fcf8f5',
                border: '2px solid #e8e8e8',
                borderRadius: '0',
                color: '#141414',
                fontSize: '14px',
                lineHeight: 1.7
              }}
              dangerouslySetInnerHTML={{ __html: boatType.waiver_template }}
            />
          </div>

          {/* Agreement Text */}
          <div className="p-5 mb-6" style={{
            backgroundColor: '#051c2c',
            borderLeft: '4px solid #f3d54e'
          }}>
            <p style={{
              color: '#f3d54e',
              fontSize: '15px',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.5px'
            }}>
              By signing below, I acknowledge that:
            </p>
            <ul className="list-disc list-inside mt-3 space-y-2" style={{
              color: '#ffffff',
              fontSize: '14px'
            }}>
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
              <div className="animate-spin rounded-full h-12 w-12 mx-auto" style={{
                border: '3px solid #e8e8e8',
                borderTopColor: '#051c2c'
              }}></div>
              <p className="mt-4" style={{ color: '#141414', fontSize: '14px' }}>Saving signature...</p>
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
            backgroundColor: '#f3d54e',
            borderRadius: '0'
          }}></div>
          <div style={{
            width: '12px',
            height: '12px',
            backgroundColor: '#f3d54e',
            borderRadius: '0'
          }}></div>
          <div style={{
            width: '12px',
            height: '12px',
            backgroundColor: '#f3d54e',
            borderRadius: '0'
          }}></div>
          <div style={{
            width: '12px',
            height: '12px',
            backgroundColor: '#f3d54e',
            borderRadius: '0'
          }}></div>
        </div>
      </div>
    </div>
  );
}
