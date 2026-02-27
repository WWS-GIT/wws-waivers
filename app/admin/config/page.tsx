'use client';

import { useState, useEffect } from 'react';
import AdminNav from '@/components/AdminNav';
import type { Config } from '@/types';

export default function ConfigPage() {
  const [config, setConfig] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchConfig();
  }, []);

  const fetchConfig = async () => {
    try {
      const response = await fetch('/api/admin/config');
      if (!response.ok) throw new Error('Failed to fetch config');

      const data: Config[] = await response.json();
      const configMap: Record<string, string> = {};
      data.forEach((item) => {
        configMap[item.key] = item.value;
      });
      setConfig(configMap);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching config:', err);
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');

    try {
      const response = await fetch('/api/admin/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config),
      });

      if (!response.ok) throw new Error('Failed to update config');

      setMessage('Configuration updated successfully!');
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      setMessage('Failed to update configuration. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (key: string, value: string) => {
    setConfig({
      ...config,
      [key]: value,
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100">
        <AdminNav />
        <div className="flex items-center justify-center h-96">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <AdminNav />

      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800">Configuration</h1>
          <p className="text-gray-600 mt-2">Manage system settings</p>
        </div>

        {/* Success/Error Message */}
        {message && (
          <div className={`mb-6 p-4 rounded-lg ${
            message.includes('success')
              ? 'bg-green-50 border border-green-300 text-green-800'
              : 'bg-red-50 border border-red-300 text-red-800'
          }`}>
            {message}
          </div>
        )}

        {/* Configuration Form */}
        <div className="bg-white rounded-lg shadow">
          <form onSubmit={handleSubmit}>
            <div className="p-6 space-y-6">
              {/* YouTube Video URL */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  YouTube Video URL
                </label>
                <input
                  type="url"
                  value={config.youtube_video_url || ''}
                  onChange={(e) => handleChange('youtube_video_url', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="https://www.youtube.com/watch?v=..."
                />
                <p className="mt-1 text-sm text-gray-500">
                  The training video that captains must watch
                </p>
              </div>

              {/* Passing Score */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Passing Score (%)
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={config.passing_score || '80'}
                  onChange={(e) => handleChange('passing_score', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
                <p className="mt-1 text-sm text-gray-500">
                  Minimum percentage required to pass the quiz (default: 80%)
                </p>
              </div>

              {/* Questions Per Quiz */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Questions Per Quiz
                </label>
                <input
                  type="number"
                  min="1"
                  max="50"
                  value={config.questions_per_quiz || '5'}
                  onChange={(e) => handleChange('questions_per_quiz', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
                <p className="mt-1 text-sm text-gray-500">
                  Number of questions shown in each quiz attempt (default: 5)
                </p>
              </div>

              {/* Admin Password Warning */}
              <div className="bg-yellow-50 border border-yellow-300 p-4 rounded-lg">
                <h3 className="font-medium text-yellow-800 mb-2">Admin Password</h3>
                <p className="text-sm text-yellow-700">
                  To change the admin password, update the <code className="bg-yellow-100 px-2 py-1 rounded">ADMIN_PASSWORD</code> environment variable in your <code className="bg-yellow-100 px-2 py-1 rounded">.env.local</code> file and restart the server.
                </p>
              </div>
            </div>

            {/* Submit Button */}
            <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-medium rounded-lg"
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
