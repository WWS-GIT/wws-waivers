'use client';

import { useState, useEffect } from 'react';
import AdminNav from '@/components/AdminNav';
import type { BoatType } from '@/types';

export default function BoatTypesPage() {
  const [boatTypes, setBoatTypes] = useState<BoatType[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingBoat, setEditingBoat] = useState<BoatType | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    capacity: 3,
    waiver_template: '',
    active: true,
  });

  useEffect(() => {
    fetchBoatTypes();
  }, []);

  const fetchBoatTypes = async () => {
    try {
      const response = await fetch('/api/admin/boats');
      if (!response.ok) throw new Error('Failed to fetch boat types');

      const data = await response.json();
      setBoatTypes(data);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching boat types:', err);
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const url = '/api/admin/boats';
      const method = editingBoat ? 'PUT' : 'POST';
      const body = editingBoat
        ? { ...formData, id: editingBoat.id }
        : formData;

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      if (!response.ok) throw new Error('Failed to save boat type');

      resetForm();
      fetchBoatTypes();
    } catch (err) {
      console.error('Error saving boat type:', err);
      alert('Failed to save boat type. Please try again.');
    }
  };

  const handleEdit = (boat: BoatType) => {
    setEditingBoat(boat);
    setFormData({
      name: boat.name,
      capacity: boat.capacity,
      waiver_template: boat.waiver_template,
      active: boat.active,
    });
    setShowForm(true);
  };

  const resetForm = () => {
    setFormData({
      name: '',
      capacity: 3,
      waiver_template: '',
      active: true,
    });
    setEditingBoat(null);
    setShowForm(false);
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <AdminNav />

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Boat Types</h1>
            <p className="text-gray-600 mt-2">Manage boat types and waiver templates</p>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg"
          >
            {showForm ? 'Cancel' : '+ Add Boat Type'}
          </button>
        </div>

        {/* Add/Edit Form */}
        {showForm && (
          <div className="bg-white rounded-lg shadow p-6 mb-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4">
              {editingBoat ? 'Edit Boat Type' : 'Add New Boat Type'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Boat Type Name *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g., Dinghy, 22 Foot Zodiac"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Capacity (Max Guests 18+) *
                </label>
                <input
                  type="number"
                  min="1"
                  max="12"
                  value={formData.capacity || ''}
                  onChange={(e) => {
                    const val = parseInt(e.target.value);
                    setFormData({ ...formData, capacity: isNaN(val) ? 0 : val });
                  }}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g., 3"
                />
                <p className="mt-1 text-sm text-gray-500">
                  Maximum number of guests 18 years and older who can rent this boat
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Waiver Template (HTML) *
                </label>
                <textarea
                  value={formData.waiver_template}
                  onChange={(e) => setFormData({ ...formData, waiver_template: e.target.value })}
                  required
                  rows={12}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 font-mono text-sm"
                  placeholder="<h2>Waiver Title</h2><p>Waiver text...</p>"
                />
                <p className="mt-1 text-sm text-gray-500">
                  Use HTML formatting for the waiver text. Include headings, lists, and paragraphs as needed.
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Status
                </label>
                <select
                  value={formData.active ? 'active' : 'inactive'}
                  onChange={(e) => setFormData({ ...formData, active: e.target.value === 'active' })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>

              <div className="flex gap-4">
                <button
                  type="submit"
                  className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg"
                >
                  {editingBoat ? 'Update Boat Type' : 'Add Boat Type'}
                </button>
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-6 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 font-medium rounded-lg"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Boat Types List */}
        <div className="space-y-4">
          {loading ? (
            <div className="flex items-center justify-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
          ) : (
            boatTypes.map((boat) => (
              <div key={boat.id} className={`bg-white rounded-lg shadow p-6 ${!boat.active ? 'bg-gray-50' : ''}`}>
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-xl font-bold text-gray-800">{boat.name}</h3>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                        boat.active
                          ? 'bg-green-100 text-green-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {boat.active ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                    <p className="text-sm text-gray-500">
                      Capacity: {boat.capacity} guests (18+) • Created: {new Date(boat.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <button
                    onClick={() => handleEdit(boat)}
                    className="px-4 py-2 text-sm bg-blue-100 hover:bg-blue-200 text-blue-800 font-medium rounded"
                  >
                    Edit
                  </button>
                </div>

                <div className="border-t border-gray-200 pt-4">
                  <h4 className="text-sm font-medium text-gray-700 mb-2">Waiver Template Preview:</h4>
                  <div
                    className="prose max-w-none text-sm bg-gray-50 p-4 rounded border border-gray-200 max-h-64 overflow-y-auto"
                    dangerouslySetInnerHTML={{ __html: boat.waiver_template }}
                  />
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
