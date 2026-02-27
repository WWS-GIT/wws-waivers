'use client';

import { useState, useEffect } from 'react';
import type { BoatType } from '@/types';

export default function SendAdvanceLinkForm() {
  const [boatTypes, setBoatTypes] = useState<BoatType[]>([]);
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState('');
  const [formData, setFormData] = useState({
    captain_first_name: '',
    captain_last_name: '',
    guest_count: '1',
    boat_type_id: '',
    email: '',
    phone: '',
  });

  useEffect(() => {
    fetch('/api/boat-types')
      .then((res) => res.json())
      .then((data) => setBoatTypes(data))
      .catch((err) => console.error('Failed to fetch boat types:', err));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    setMessage('');

    try {
      const response = await fetch('/api/send-link', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          captain_first_name: formData.captain_first_name,
          captain_last_name: formData.captain_last_name,
          guest_count: parseInt(formData.guest_count),
          boat_type_id: parseInt(formData.boat_type_id),
          email: formData.email || undefined,
          phone: formData.phone || undefined,
        }),
      });

      if (!response.ok) throw new Error('Failed to send link');

      const result = await response.json();
      setMessage(`Link sent successfully! ${result.email === 'sent' ? '✓ Email' : ''} ${result.sms === 'sent' ? '✓ SMS' : ''}`);

      // Reset form
      setFormData({
        captain_first_name: '',
        captain_last_name: '',
        guest_count: '1',
        boat_type_id: '',
        email: '',
        phone: '',
      });

      setTimeout(() => setMessage(''), 5000);
    } catch (err) {
      setMessage('Failed to send link. Please try again.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h3 className="text-lg font-bold text-gray-800 mb-4">
        Send Advance Waiver Link
      </h3>

      {message && (
        <div className={`mb-4 p-3 rounded ${
          message.includes('success')
            ? 'bg-green-50 text-green-800 border border-green-200'
            : 'bg-red-50 text-red-800 border border-red-200'
        }`}>
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              First Name *
            </label>
            <input
              type="text"
              value={formData.captain_first_name}
              onChange={(e) => setFormData({ ...formData, captain_first_name: e.target.value })}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Last Name *
            </label>
            <input
              type="text"
              value={formData.captain_last_name}
              onChange={(e) => setFormData({ ...formData, captain_last_name: e.target.value })}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Boat Type *
            </label>
            <select
              value={formData.boat_type_id}
              onChange={(e) => setFormData({ ...formData, boat_type_id: e.target.value })}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select boat type</option>
              {boatTypes.map((boat) => (
                <option key={boat.id} value={boat.id}>
                  {boat.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Number of Guests *
            </label>
            <select
              value={formData.guest_count}
              onChange={(e) => setFormData({ ...formData, guest_count: e.target.value })}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
            >
              {Array.from({ length: 12 }, (_, i) => i + 1).map((num) => (
                <option key={num} value={num}>
                  {num}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email Address
            </label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
              placeholder="email@example.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Phone Number
            </label>
            <input
              type="tel"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
              placeholder="+1234567890"
            />
          </div>
        </div>

        <p className="text-sm text-gray-600">
          * At least one contact method (email or phone) is required
        </p>

        <button
          type="submit"
          disabled={sending || (!formData.email && !formData.phone)}
          className="w-full px-6 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-medium rounded-lg"
        >
          {sending ? 'Sending...' : 'Send Link'}
        </button>
      </form>
    </div>
  );
}
