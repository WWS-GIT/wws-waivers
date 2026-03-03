'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import type { BoatType } from '@/types';

export default function StartPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [boatTypes, setBoatTypes] = useState<BoatType[]>([]);
  const [selectedBoatCapacity, setSelectedBoatCapacity] = useState<number>(3);
  const [formData, setFormData] = useState({
    captain_first_name: '',
    captain_last_name: '',
    guest_count: '1',
    boat_type_id: '',
  });

  useEffect(() => {
    // Scroll to top on page load
    window.scrollTo(0, 0);

    // Fetch boat types
    fetch('/api/boat-types')
      .then((res) => res.json())
      .then((data) => setBoatTypes(data))
      .catch((err) => console.error('Failed to fetch boat types:', err));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch('/api/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          captain_first_name: formData.captain_first_name,
          captain_last_name: formData.captain_last_name,
          guest_count: parseInt(formData.guest_count),
          boat_type_id: parseInt(formData.boat_type_id),
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to create session');
      }

      const data = await response.json();
      router.push(`/waiver/${data.session_id}/video`);
    } catch (error) {
      console.error('Error creating session:', error);
      alert('Failed to start waiver process. Please try again.');
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;

    // If boat type changed, update capacity and reset guest count
    if (name === 'boat_type_id') {
      const selectedBoat = boatTypes.find(boat => boat.id === parseInt(value));
      if (selectedBoat) {
        setSelectedBoatCapacity(selectedBoat.capacity);
        setFormData({
          ...formData,
          boat_type_id: value,
          guest_count: '1', // Reset to 1 when boat type changes
        });
        return;
      }
    }

    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const isFormValid =
    formData.captain_first_name.trim() !== '' &&
    formData.captain_last_name.trim() !== '' &&
    formData.boat_type_id !== '';

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#fcf8f5' }}>
      <div className="max-w-3xl mx-auto px-4 py-16">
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
            Getting Started
          </h1>
          <p style={{
            color: '#141414',
            fontSize: '16px'
          }}>
            Please provide some basic information to begin
          </p>
        </div>

        {/* Form Card */}
        <div className="bg-white p-8" style={{
          borderRadius: '0',
          padding: '50px 40px'
        }}>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Captain First Name */}
            <div>
              <label htmlFor="captain_first_name" className="block mb-3 uppercase" style={{
                color: '#051c2c',
                fontSize: '14px',
                fontWeight: 700,
                letterSpacing: '0.5px'
              }}>
                Captain First Name *
              </label>
              <input
                type="text"
                id="captain_first_name"
                name="captain_first_name"
                value={formData.captain_first_name}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border transition-colors"
                style={{
                  borderColor: '#e8e8e8',
                  borderRadius: '0',
                  borderWidth: '2px',
                  color: '#141414',
                  backgroundColor: 'white',
                  fontSize: '14px'
                }}
                placeholder="Enter first name"
              />
            </div>

            {/* Captain Last Name */}
            <div>
              <label htmlFor="captain_last_name" className="block mb-3 uppercase" style={{
                color: '#051c2c',
                fontSize: '14px',
                fontWeight: 700,
                letterSpacing: '0.5px'
              }}>
                Captain Last Name *
              </label>
              <input
                type="text"
                id="captain_last_name"
                name="captain_last_name"
                value={formData.captain_last_name}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border transition-colors"
                style={{
                  borderColor: '#e8e8e8',
                  borderRadius: '0',
                  borderWidth: '2px',
                  color: '#141414',
                  backgroundColor: 'white',
                  fontSize: '14px'
                }}
                placeholder="Enter last name"
              />
            </div>

            {/* Boat Type */}
            <div>
              <label htmlFor="boat_type_id" className="block mb-3 uppercase" style={{
                color: '#051c2c',
                fontSize: '14px',
                fontWeight: 700,
                letterSpacing: '0.5px'
              }}>
                Boat Type *
              </label>
              <select
                id="boat_type_id"
                name="boat_type_id"
                value={formData.boat_type_id}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border transition-colors"
                style={{
                  borderColor: '#e8e8e8',
                  borderRadius: '0',
                  borderWidth: '2px',
                  color: '#141414',
                  backgroundColor: 'white',
                  fontSize: '14px'
                }}
              >
                <option value="">Select a boat type</option>
                {boatTypes.map((boat) => (
                  <option key={boat.id} value={boat.id}>
                    {boat.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Guest Count */}
            <div>
              <label htmlFor="guest_count" className="block mb-3 uppercase" style={{
                color: '#051c2c',
                fontSize: '14px',
                fontWeight: 700,
                letterSpacing: '0.5px'
              }}>
                Total Number of Guests 18 Years and Older (including captain) *
              </label>
              <select
                id="guest_count"
                name="guest_count"
                value={formData.guest_count}
                onChange={handleChange}
                required
                disabled={!formData.boat_type_id}
                className="w-full px-4 py-3 border transition-colors"
                style={{
                  borderColor: '#e8e8e8',
                  borderRadius: '0',
                  borderWidth: '2px',
                  color: '#141414',
                  backgroundColor: formData.boat_type_id ? 'white' : '#fcf8f5',
                  fontSize: '14px'
                }}
              >
                {Array.from({ length: selectedBoatCapacity }, (_, i) => i + 1).map((num) => (
                  <option key={num} value={num}>
                    {num} {num === 1 ? 'guest' : 'guests'}
                  </option>
                ))}
              </select>
              <p className="mt-3" style={{
                color: '#141414',
                fontSize: '13px',
                fontStyle: 'italic'
              }}>
                {formData.boat_type_id
                  ? 'Each guest 18 years and older will need to sign the waiver individually'
                  : 'Please select a boat type first'}
              </p>
            </div>

            {/* Submit Button */}
            <div style={{ paddingTop: '30px' }}>
              <button
                type="submit"
                disabled={!isFormValid || loading}
                className="w-full font-bold uppercase transition-all duration-200"
                style={{
                  backgroundColor: !isFormValid || loading ? '#9ca3af' : '#051c2c',
                  color: '#ffffff',
                  border: !isFormValid || loading ? '2px solid #9ca3af' : '2px solid #051c2c',
                  borderRadius: '0',
                  padding: '16px 32px',
                  fontSize: '15px',
                  fontWeight: 700,
                  letterSpacing: '1px',
                  cursor: !isFormValid || loading ? 'not-allowed' : 'pointer'
                }}
                onMouseEnter={(e) => {
                  if (isFormValid && !loading) {
                    e.currentTarget.style.backgroundColor = '#f3d54e';
                    e.currentTarget.style.borderColor = '#f3d54e';
                  }
                }}
                onMouseLeave={(e) => {
                  if (isFormValid && !loading) {
                    e.currentTarget.style.backgroundColor = '#051c2c';
                    e.currentTarget.style.borderColor = '#051c2c';
                  }
                }}
              >
                {loading ? 'Creating Session...' : 'Continue to Training Video'}
              </button>
            </div>
          </form>
        </div>

        {/* Back Link */}
        <div className="text-center" style={{ marginTop: '30px' }}>
          <a href="/" className="uppercase transition-colors" style={{
            color: '#003057',
            fontSize: '14px',
            fontWeight: 700,
            textDecoration: 'none',
            letterSpacing: '0.5px'
          }}>
            ← Back to Home
          </a>
        </div>
      </div>
    </div>
  );
}
