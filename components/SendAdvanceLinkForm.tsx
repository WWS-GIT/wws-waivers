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

  const isFormValid = !sending && (formData.email || formData.phone);

  return (
    <div className="bg-white p-6" style={{
      border: '2px solid #e8e8e8',
      borderRadius: '0'
    }}>
      <h3 className="mb-4 uppercase" style={{
        fontSize: '18px',
        fontWeight: 700,
        color: '#051c2c',
        letterSpacing: '0.5px'
      }}>
        Send Advance Waiver Link
      </h3>

      {message && (
        <div className="mb-4 p-3" style={{
          backgroundColor: message.includes('success') ? '#fff' : '#fff',
          border: message.includes('success') ? '2px solid #f3d54e' : '2px solid #dc2626',
          borderRadius: '0',
          color: message.includes('success') ? '#051c2c' : '#dc2626',
          fontSize: '13px'
        }}>
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block mb-2 uppercase" style={{
              fontSize: '12px',
              fontWeight: 700,
              color: '#051c2c',
              letterSpacing: '0.5px'
            }}>
              First Name *
            </label>
            <input
              type="text"
              value={formData.captain_first_name}
              onChange={(e) => setFormData({ ...formData, captain_first_name: e.target.value })}
              required
              className="w-full px-3 py-2 border transition-colors"
              style={{
                borderColor: '#e8e8e8',
                borderRadius: '0',
                borderWidth: '2px',
                fontSize: '13px'
              }}
            />
          </div>

          <div>
            <label className="block mb-2 uppercase" style={{
              fontSize: '12px',
              fontWeight: 700,
              color: '#051c2c',
              letterSpacing: '0.5px'
            }}>
              Last Name *
            </label>
            <input
              type="text"
              value={formData.captain_last_name}
              onChange={(e) => setFormData({ ...formData, captain_last_name: e.target.value })}
              required
              className="w-full px-3 py-2 border transition-colors"
              style={{
                borderColor: '#e8e8e8',
                borderRadius: '0',
                borderWidth: '2px',
                fontSize: '13px'
              }}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block mb-2 uppercase" style={{
              fontSize: '12px',
              fontWeight: 700,
              color: '#051c2c',
              letterSpacing: '0.5px'
            }}>
              Boat Type *
            </label>
            <select
              value={formData.boat_type_id}
              onChange={(e) => setFormData({ ...formData, boat_type_id: e.target.value })}
              required
              className="w-full px-3 py-2 border transition-colors"
              style={{
                borderColor: '#e8e8e8',
                borderRadius: '0',
                borderWidth: '2px',
                fontSize: '13px'
              }}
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
            <label className="block mb-2 uppercase" style={{
              fontSize: '12px',
              fontWeight: 700,
              color: '#051c2c',
              letterSpacing: '0.5px'
            }}>
              Number of Guests *
            </label>
            <select
              value={formData.guest_count}
              onChange={(e) => setFormData({ ...formData, guest_count: e.target.value })}
              required
              className="w-full px-3 py-2 border transition-colors"
              style={{
                borderColor: '#e8e8e8',
                borderRadius: '0',
                borderWidth: '2px',
                fontSize: '13px'
              }}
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
            <label className="block mb-2 uppercase" style={{
              fontSize: '12px',
              fontWeight: 700,
              color: '#051c2c',
              letterSpacing: '0.5px'
            }}>
              Email Address
            </label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full px-3 py-2 border transition-colors"
              style={{
                borderColor: '#e8e8e8',
                borderRadius: '0',
                borderWidth: '2px',
                fontSize: '13px'
              }}
              placeholder="email@example.com"
            />
          </div>

          <div>
            <label className="block mb-2 uppercase" style={{
              fontSize: '12px',
              fontWeight: 700,
              color: '#051c2c',
              letterSpacing: '0.5px'
            }}>
              Phone Number
            </label>
            <input
              type="tel"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              className="w-full px-3 py-2 border transition-colors"
              style={{
                borderColor: '#e8e8e8',
                borderRadius: '0',
                borderWidth: '2px',
                fontSize: '13px'
              }}
              placeholder="+1234567890"
            />
          </div>
        </div>

        <p style={{
          fontSize: '12px',
          color: '#141414',
          fontStyle: 'italic'
        }}>
          * At least one contact method (email or phone) is required
        </p>

        <button
          type="submit"
          disabled={!isFormValid}
          className="w-full font-bold uppercase transition-all duration-200"
          style={{
            backgroundColor: isFormValid ? '#051c2c' : '#9ca3af',
            color: '#ffffff',
            border: isFormValid ? '2px solid #051c2c' : '2px solid #9ca3af',
            borderRadius: '0',
            padding: '12px 24px',
            fontSize: '14px',
            fontWeight: 700,
            letterSpacing: '0.5px',
            cursor: isFormValid ? 'pointer' : 'not-allowed'
          }}
          onMouseEnter={(e) => {
            if (isFormValid) {
              e.currentTarget.style.backgroundColor = '#f3d54e';
              e.currentTarget.style.borderColor = '#f3d54e';
            }
          }}
          onMouseLeave={(e) => {
            if (isFormValid) {
              e.currentTarget.style.backgroundColor = '#051c2c';
              e.currentTarget.style.borderColor = '#051c2c';
            }
          }}
        >
          {sending ? 'Sending...' : 'Send Link'}
        </button>
      </form>
    </div>
  );
}
