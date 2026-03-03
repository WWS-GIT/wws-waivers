'use client';

import { useState, useEffect } from 'react';
import AdminNav from '@/components/AdminNav';
import type { DamageItem, BoatType } from '@/types';

export default function DamageItemsPage() {
  const [items, setItems] = useState<DamageItem[]>([]);
  const [boatTypes, setBoatTypes] = useState<BoatType[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState<DamageItem | null>(null);
  const [formData, setFormData] = useState({
    boat_type_id: 0,
    item_name: '',
    price: 0,
    display_order: 0,
    active: true,
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [itemsRes, boatTypesRes] = await Promise.all([
        fetch('/api/admin/damage-items'),
        fetch('/api/boat-types'),
      ]);

      if (!itemsRes.ok) throw new Error('Failed to fetch damage items');
      if (!boatTypesRes.ok) throw new Error('Failed to fetch boat types');

      const itemsData = await itemsRes.json();
      const boatTypesData = await boatTypesRes.json();

      setItems(itemsData);
      setBoatTypes(boatTypesData);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching data:', err);
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (formData.boat_type_id === 0) {
      alert('Please select a boat type');
      return;
    }

    try {
      const url = '/api/admin/damage-items';
      const method = editingItem ? 'PUT' : 'POST';
      const body = editingItem
        ? { ...formData, id: editingItem.id }
        : formData;

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      if (!response.ok) throw new Error('Failed to save damage item');

      // Reset form and refresh
      resetForm();
      fetchData();
    } catch (err) {
      console.error('Error saving damage item:', err);
      alert('Failed to save damage item. Please try again.');
    }
  };

  const handleEdit = (item: DamageItem) => {
    setEditingItem(item);
    setFormData({
      boat_type_id: item.boat_type_id,
      item_name: item.item_name,
      price: typeof item.price === 'string' ? parseFloat(item.price) : item.price,
      display_order: item.display_order,
      active: item.active,
    });
    setShowForm(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to deactivate this damage item?')) return;

    try {
      const response = await fetch(`/api/admin/damage-items?id=${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) throw new Error('Failed to delete damage item');

      fetchData();
    } catch (err) {
      console.error('Error deleting damage item:', err);
      alert('Failed to delete damage item. Please try again.');
    }
  };

  const resetForm = () => {
    setFormData({
      boat_type_id: 0,
      item_name: '',
      price: 0,
      display_order: 0,
      active: true,
    });
    setEditingItem(null);
    setShowForm(false);
  };

  const activeCount = items.filter((item) => item.active).length;

  // Group items by boat type
  const itemsByBoatType = boatTypes.map((boatType) => ({
    boatType,
    items: items.filter((item) => item.boat_type_id === boatType.id),
  }));

  return (
    <div className="min-h-screen bg-gray-100">
      <AdminNav />

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Damage Items</h1>
            <p className="text-gray-600 mt-2">
              {activeCount} active items • {items.length} total
            </p>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg"
          >
            {showForm ? 'Cancel' : '+ Add Item'}
          </button>
        </div>

        {/* Add/Edit Form */}
        {showForm && (
          <div className="bg-white rounded-lg shadow p-6 mb-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4">
              {editingItem ? 'Edit Damage Item' : 'Add New Damage Item'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Boat Type *
                </label>
                <select
                  value={formData.boat_type_id}
                  onChange={(e) => setFormData({ ...formData, boat_type_id: parseInt(e.target.value) })}
                  required
                  disabled={!!editingItem}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value={0}>Select a boat type...</option>
                  {boatTypes.map((boatType) => (
                    <option key={boatType.id} value={boatType.id}>
                      {boatType.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Item Name *
                  </label>
                  <input
                    type="text"
                    value={formData.item_name}
                    onChange={(e) => setFormData({ ...formData, item_name: e.target.value })}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g., Propeller, Hull Damage"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Price (USD) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.price || ''}
                    onChange={(e) => {
                      const val = parseFloat(e.target.value);
                      setFormData({ ...formData, price: isNaN(val) ? 0 : val });
                    }}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="0.00"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Display Order
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={formData.display_order || ''}
                    onChange={(e) => {
                      const val = parseInt(e.target.value);
                      setFormData({ ...formData, display_order: isNaN(val) ? 0 : val });
                    }}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="0"
                  />
                  <p className="text-xs text-gray-500 mt-1">Lower numbers appear first</p>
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
              </div>

              <div className="flex gap-4">
                <button
                  type="submit"
                  className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg"
                >
                  {editingItem ? 'Update Item' : 'Add Item'}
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

        {/* Items List */}
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : (
          <div className="space-y-6">
            {itemsByBoatType.map(({ boatType, items: boatItems }) => (
              <div key={boatType.id} className="bg-white rounded-lg shadow">
                <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
                  <h3 className="text-lg font-bold text-gray-800">{boatType.name}</h3>
                  <p className="text-sm text-gray-600 mt-1">
                    {boatItems.filter((item) => item.active).length} active items
                  </p>
                </div>

                <div className="divide-y divide-gray-200">
                  {boatItems.length === 0 ? (
                    <div className="px-6 py-8 text-center text-gray-500">
                      No damage items configured for this boat type
                    </div>
                  ) : (
                    boatItems.map((item) => (
                      <div
                        key={item.id}
                        className={`p-4 flex justify-between items-center ${
                          !item.active ? 'bg-gray-50' : ''
                        }`}
                      >
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="text-base font-medium text-gray-800">
                              {item.item_name}
                            </h4>
                            <span
                              className={`px-2 py-1 text-xs font-medium rounded-full ${
                                item.active
                                  ? 'bg-green-100 text-green-800'
                                  : 'bg-gray-100 text-gray-800'
                              }`}
                            >
                              {item.active ? 'Active' : 'Inactive'}
                            </span>
                          </div>
                          <p className="text-sm text-gray-600">
                            Price: ${parseFloat(item.price.toString()).toFixed(2)} • Order: {item.display_order}
                          </p>
                        </div>
                        <div className="flex gap-2 ml-4">
                          <button
                            onClick={() => handleEdit(item)}
                            className="px-4 py-2 text-sm bg-blue-100 hover:bg-blue-200 text-blue-800 font-medium rounded"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDelete(item.id)}
                            className="px-4 py-2 text-sm bg-red-100 hover:bg-red-200 text-red-800 font-medium rounded"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
