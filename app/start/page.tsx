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
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      <div className="max-w-2xl mx-auto px-4 py-16">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-2 uppercase" style={{ color: '#051c2c' }}>
            Getting Started
          </h1>
          <p style={{ color: '#003057' }}>
            Please provide some basic information to begin
          </p>
        </div>

        {/* Form Card */}
        <div className="bg-white shadow-xl p-8" style={{ borderRadius: '2px' }}>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Captain First Name */}
            <div>
              <label htmlFor="captain_first_name" className="block text-sm font-medium mb-2 uppercase" style={{ color: '#051c2c' }}>
                Captain First Name *
              </label>
              <input
                type="text"
                id="captain_first_name"
                name="captain_first_name"
                value={formData.captain_first_name}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border focus:ring-2 focus:border-transparent"
                style={{
                  borderColor: '#e8e8e8',
                  borderRadius: '2px',
                  color: '#051c2c',
                  backgroundColor: 'white'
                }}
                placeholder="Enter first name"
              />
            </div>

            {/* Captain Last Name */}
            <div>
              <label htmlFor="captain_last_name" className="block text-sm font-medium mb-2 uppercase" style={{ color: '#051c2c' }}>
                Captain Last Name *
              </label>
              <input
                type="text"
                id="captain_last_name"
                name="captain_last_name"
                value={formData.captain_last_name}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border focus:ring-2 focus:border-transparent"
                style={{
                  borderColor: '#e8e8e8',
                  borderRadius: '2px',
                  color: '#051c2c',
                  backgroundColor: 'white'
                }}
                placeholder="Enter last name"
              />
            </div>

            {/* Boat Type */}
            <div>
              <label htmlFor="boat_type_id" className="block text-sm font-medium mb-2 uppercase" style={{ color: '#051c2c' }}>
                Boat Type *
              </label>
              <select
                id="boat_type_id"
                name="boat_type_id"
                value={formData.boat_type_id}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border focus:ring-2 focus:border-transparent"
                style={{
                  borderColor: '#e8e8e8',
                  borderRadius: '2px',
                  color: '#051c2c',
                  backgroundColor: 'white'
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
              <label htmlFor="guest_count" className="block text-sm font-medium mb-2 uppercase" style={{ color: '#051c2c' }}>
                Total Number of Guests 18 Years and Older (including captain) *
              </label>
              <select
                id="guest_count"
                name="guest_count"
                value={formData.guest_count}
                onChange={handleChange}
                required
                disabled={!formData.boat_type_id}
                className="w-full px-4 py-3 border focus:ring-2 focus:border-transparent"
                style={{
                  borderColor: '#e8e8e8',
                  borderRadius: '2px',
                  color: '#051c2c',
                  backgroundColor: formData.boat_type_id ? 'white' : '#f3f4f6'
                }}
              >
                {Array.from({ length: selectedBoatCapacity }, (_, i) => i + 1).map((num) => (
                  <option key={num} value={num}>
                    {num} {num === 1 ? 'guest' : 'guests'}
                  </option>
                ))}
              </select>
              <p className="mt-2 text-sm" style={{ color: '#6b7280' }}>
                {formData.boat_type_id
                  ? 'Each guest 18 years and older will need to sign the waiver individually'
                  : 'Please select a boat type first'}
              </p>
            </div>

            {/* Submit Button */}
            <div className="pt-4">
              <button
                type="submit"
                disabled={!isFormValid || loading}
                className="w-full text-white font-bold text-lg px-8 py-4 shadow-lg transition-colors duration-200 uppercase"
                style={{
                  backgroundColor: !isFormValid || loading ? '#9ca3af' : '#051c2c',
                  borderRadius: '2px',
                  cursor: !isFormValid || loading ? 'not-allowed' : 'pointer'
                }}
                onMouseEnter={(e) => {
                  if (isFormValid && !loading) {
                    e.currentTarget.style.backgroundColor = '#003057';
                  }
                }}
                onMouseLeave={(e) => {
                  if (isFormValid && !loading) {
                    e.currentTarget.style.backgroundColor = '#051c2c';
                  }
                }}
              >
                {loading ? 'Creating Session...' : 'Continue to Training Video'}
              </button>
            </div>
          </form>
        </div>

        {/* Back Link */}
        <div className="mt-6 text-center">
          <a href="/" className="underline" style={{ color: '#003057' }}>
            ← Back to Home
          </a>
        </div>
      </div>
    </div>
  );
}
