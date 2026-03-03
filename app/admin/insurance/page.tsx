'use client';

import { useState, useEffect } from 'react';
import AdminNav from '@/components/AdminNav';
import type { InsuranceOption, BoatType } from '@/types';

export default function InsurancePage() {
  const [options, setOptions] = useState<InsuranceOption[]>([]);
  const [boatTypes, setBoatTypes] = useState<BoatType[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingBoatTypeId, setEditingBoatTypeId] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    insurance_cost: 0,
    deductible: 0,
    description: '',
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [optionsRes, boatTypesRes] = await Promise.all([
        fetch('/api/admin/insurance-options'),
        fetch('/api/boat-types'),
      ]);

      if (!optionsRes.ok) throw new Error('Failed to fetch insurance options');
      if (!boatTypesRes.ok) throw new Error('Failed to fetch boat types');

      const optionsData = await optionsRes.json();
      const boatTypesData = await boatTypesRes.json();

      setOptions(optionsData);
      setBoatTypes(boatTypesData);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching data:', err);
      setLoading(false);
    }
  };

  const handleEdit = (boatTypeId: number) => {
    const option = options.find((opt) => opt.boat_type_id === boatTypeId);
    if (option) {
      setFormData({
        insurance_cost: parseFloat(option.insurance_cost.toString()),
        deductible: parseFloat(option.deductible.toString()),
        description: option.description || '',
      });
    } else {
      setFormData({
        insurance_cost: 50.0,
        deductible: 500.0,
        description: 'Covers all damage items listed above. You are responsible for the deductible amount.',
      });
    }
    setEditingBoatTypeId(boatTypeId);
  };

  const handleSave = async () => {
    if (editingBoatTypeId === null) return;

    setSaving(true);
    try {
      const response = await fetch('/api/admin/insurance-options', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          boat_type_id: editingBoatTypeId,
          insurance_cost: formData.insurance_cost,
          deductible: formData.deductible,
          description: formData.description,
        }),
      });

      if (!response.ok) throw new Error('Failed to save insurance option');

      await fetchData();
      setEditingBoatTypeId(null);
    } catch (err) {
      console.error('Error saving insurance option:', err);
      alert('Failed to save insurance option. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <AdminNav />

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800">Insurance Options</h1>
          <p className="text-gray-600 mt-2">Configure insurance cost and deductible per boat type</p>
        </div>

        {/* Insurance Options List */}
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : (
          <div className="space-y-4">
            {boatTypes.map((boatType) => {
              const option = options.find((opt) => opt.boat_type_id === boatType.id);
              const isEditing = editingBoatTypeId === boatType.id;

              return (
                <div key={boatType.id} className="bg-white rounded-lg shadow p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-xl font-bold text-gray-800">{boatType.name}</h3>
                    </div>
                    {!isEditing && (
                      <button
                        onClick={() => handleEdit(boatType.id)}
                        className="px-4 py-2 text-sm bg-blue-100 hover:bg-blue-200 text-blue-800 font-medium rounded"
                      >
                        Edit
                      </button>
                    )}
                  </div>

                  {isEditing ? (
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Insurance Cost (USD) *
                          </label>
                          <input
                            type="number"
                            step="0.01"
                            min="0"
                            value={formData.insurance_cost || ''}
                            onChange={(e) => {
                              const val = parseFloat(e.target.value);
                              setFormData({ ...formData, insurance_cost: isNaN(val) ? 0 : val });
                            }}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                            placeholder="50.00"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Deductible (USD) *
                          </label>
                          <input
                            type="number"
                            step="0.01"
                            min="0"
                            value={formData.deductible || ''}
                            onChange={(e) => {
                              const val = parseFloat(e.target.value);
                              setFormData({ ...formData, deductible: isNaN(val) ? 0 : val });
                            }}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                            placeholder="500.00"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Description
                        </label>
                        <textarea
                          value={formData.description}
                          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                          rows={3}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                          placeholder="Covers all damage items..."
                        />
                      </div>

                      <div className="flex gap-2">
                        <button
                          onClick={handleSave}
                          disabled={saving}
                          className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg disabled:bg-gray-400"
                        >
                          {saving ? 'Saving...' : 'Save'}
                        </button>
                        <button
                          onClick={() => setEditingBoatTypeId(null)}
                          className="px-6 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 font-medium rounded-lg"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {option ? (
                        <>
                          <p className="text-gray-700">
                            <strong>Insurance Cost:</strong> ${parseFloat(option.insurance_cost.toString()).toFixed(2)}
                          </p>
                          <p className="text-gray-700">
                            <strong>Deductible:</strong> ${parseFloat(option.deductible.toString()).toFixed(2)}
                          </p>
                          {option.description && (
                            <p className="text-gray-600 text-sm mt-2">{option.description}</p>
                          )}
                        </>
                      ) : (
                        <p className="text-gray-500 italic">No insurance option configured</p>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
