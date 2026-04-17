'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Trash2, RefreshCw, Loader } from 'lucide-react';
import { Depot } from '@/lib/api';

interface DepotTableProps {
  depots: Depot[];
  isLoading?: boolean;
  onAddDepot?: (name: string, latitude: number, longitude: number) => Promise<void>;
  onRemoveDepot?: (id: number) => Promise<void>;
  onRefreshDepot?: (id: number) => Promise<void>;
}

interface AddForm {
  name: string;
  latitude: string;
  longitude: string;
}

export function DepotTable({
  depots,
  isLoading = false,
  onAddDepot,
  onRemoveDepot,
  onRefreshDepot,
}: DepotTableProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [form, setForm] = useState<AddForm>({ name: '', latitude: '', longitude: '' });
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [actionId, setActionId] = useState<number | null>(null);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    const lat = parseFloat(form.latitude);
    const lon = parseFloat(form.longitude);
    if (!form.name.trim()) return setFormError('Name is required.');
    if (isNaN(lat) || lat < -90 || lat > 90) return setFormError('Latitude must be between -90 and 90.');
    if (isNaN(lon) || lon < -180 || lon > 180) return setFormError('Longitude must be between -180 and 180.');
    setSubmitting(true);
    try {
      await onAddDepot?.(form.name.trim(), lat, lon);
      setForm({ name: '', latitude: '', longitude: '' });
      setShowAddForm(false);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to add depot.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRemove = async (id: number) => {
    setActionId(id);
    try { await onRemoveDepot?.(id); } finally { setActionId(null); }
  };

  const handleRefresh = async (id: number) => {
    setActionId(id);
    try { await onRefreshDepot?.(id); } finally { setActionId(null); }
  };

  const tempDisplay = (depot: Depot) => {
    const t = depot.latest_reading?.temperature;
    return t != null ? `${Math.round(t)}°C` : '–';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h3 className="text-2xl font-bold text-foreground">Monitored Depots</h3>
          <p className="text-muted-foreground text-sm mt-1">
            Manage depot locations and track real-time weather conditions
          </p>
        </div>
        <Button
          onClick={() => setShowAddForm((v) => !v)}
          className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold py-2 h-10 rounded-lg transition-all flex items-center justify-center gap-2 w-full sm:w-auto"
        >
          <Plus className="w-4 h-4" />
          {showAddForm ? 'Cancel' : 'Add Depot'}
        </Button>
      </div>

      {/* Add depot form */}
      {showAddForm && (
        <form
          onSubmit={handleAdd}
          className="bg-white/40 backdrop-blur-md rounded-2xl border border-white/20 p-5 shadow-xl space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Input
              placeholder="Depot name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              disabled={submitting}
              className="bg-white/60 border-white/30"
            />
            <Input
              type="number"
              placeholder="Latitude (e.g. 36.8065)"
              value={form.latitude}
              onChange={(e) => setForm({ ...form, latitude: e.target.value })}
              step="0.0001"
              disabled={submitting}
              className="bg-white/60 border-white/30"
            />
            <Input
              type="number"
              placeholder="Longitude (e.g. 10.1815)"
              value={form.longitude}
              onChange={(e) => setForm({ ...form, longitude: e.target.value })}
              step="0.0001"
              disabled={submitting}
              className="bg-white/60 border-white/30"
            />
          </div>
          {formError && (
            <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {formError}
            </p>
          )}
          <Button type="submit" disabled={submitting} className="h-9 px-6">
            {submitting ? <Loader className="w-4 h-4 animate-spin mr-2" /> : null}
            Save Depot
          </Button>
        </form>
      )}

      {/* Desktop Table */}
      <div className="hidden md:block bg-white/40 backdrop-blur-md rounded-2xl border border-white/20 overflow-hidden shadow-xl">
        <table className="w-full">
          <thead>
            <tr className="border-b border-white/20 bg-white/30">
              {['Depot Name', 'Latitude', 'Longitude', 'Temperature', 'Status', 'Actions'].map((h) => (
                <th key={h} className="px-6 py-4 text-left text-sm font-semibold text-foreground">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan={6} className="px-6 py-12 text-center text-muted-foreground">
                  <Loader className="w-5 h-5 animate-spin inline mr-2" /> Loading depots…
                </td>
              </tr>
            ) : depots.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-12 text-center text-muted-foreground">
                  No depots added yet. Click &apos;Add Depot&apos; to get started.
                </td>
              </tr>
            ) : (
              depots.map((depot) => (
                <tr key={depot.id} className="border-b border-white/10 hover:bg-white/20 transition-colors">
                  <td className="px-6 py-4 font-medium text-foreground">{depot.name}</td>
                  <td className="px-6 py-4 text-muted-foreground">{depot.latitude.toFixed(4)}</td>
                  <td className="px-6 py-4 text-muted-foreground">{depot.longitude.toFixed(4)}</td>
                  <td className="px-6 py-4 font-semibold text-foreground">{tempDisplay(depot)}</td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                      depot.status === 'normal' ? 'bg-green-100 text-green-800' :
                      depot.status === 'alert'  ? 'bg-red-100 text-red-800' :
                                                  'bg-gray-100 text-gray-600'
                    }`}>
                      {depot.status === 'normal' ? '✓ Normal' : depot.status === 'alert' ? '⚠ Alert' : '? Unknown'}
                    </span>
                  </td>
                  <td className="px-6 py-4 flex items-center gap-2">
                    <button
                      onClick={() => handleRefresh(depot.id)}
                      disabled={actionId === depot.id}
                      className="text-blue-600 hover:text-blue-800 p-2 hover:bg-blue-50 rounded-lg transition-colors"
                      aria-label="Refresh weather"
                    >
                      {actionId === depot.id
                        ? <Loader className="w-4 h-4 animate-spin" />
                        : <RefreshCw className="w-4 h-4" />}
                    </button>
                    <button
                      onClick={() => handleRemove(depot.id)}
                      disabled={actionId === depot.id}
                      className="text-red-600 hover:text-red-800 p-2 hover:bg-red-50 rounded-lg transition-colors"
                      aria-label="Remove depot"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden space-y-4">
        {isLoading ? (
          <div className="text-center py-10 text-muted-foreground">
            <Loader className="w-5 h-5 animate-spin inline mr-2" /> Loading…
          </div>
        ) : depots.length === 0 ? (
          <div className="bg-white/40 backdrop-blur-md rounded-2xl border border-white/20 p-8 text-center text-muted-foreground">
            No depots added yet.
          </div>
        ) : (
          depots.map((depot) => (
            <div key={depot.id} className="bg-white/40 backdrop-blur-md rounded-2xl border border-white/20 p-4 shadow-lg">
              <div className="flex items-start justify-between gap-2 mb-3">
                <h4 className="font-semibold text-foreground text-lg">{depot.name}</h4>
                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium whitespace-nowrap ${
                  depot.status === 'normal' ? 'bg-green-100 text-green-800' :
                  depot.status === 'alert'  ? 'bg-red-100 text-red-800' :
                                              'bg-gray-100 text-gray-600'
                }`}>
                  {depot.status === 'normal' ? '✓' : depot.status === 'alert' ? '⚠' : '?'}
                </span>
              </div>
              <div className="space-y-1 text-sm mb-4">
                <p className="text-muted-foreground">Lat: <span className="text-foreground font-medium">{depot.latitude.toFixed(4)}</span></p>
                <p className="text-muted-foreground">Lon: <span className="text-foreground font-medium">{depot.longitude.toFixed(4)}</span></p>
                <p className="text-muted-foreground">Temp: <span className="text-foreground font-medium">{tempDisplay(depot)}</span></p>
                {depot.latest_reading && (
                  <p className="text-muted-foreground">Condition: <span className="text-foreground font-medium">{depot.latest_reading.description}</span></p>
                )}
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => handleRefresh(depot.id)}
                  disabled={actionId === depot.id}
                  className="flex-1 text-blue-600 hover:text-blue-800 hover:bg-blue-50 p-2 rounded-lg transition-colors text-sm font-medium flex items-center justify-center gap-1"
                >
                  {actionId === depot.id ? <Loader className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
                  Refresh
                </button>
                <button
                  onClick={() => handleRemove(depot.id)}
                  disabled={actionId === depot.id}
                  className="flex-1 text-red-600 hover:text-red-800 hover:bg-red-50 p-2 rounded-lg transition-colors text-sm font-medium flex items-center justify-center gap-1"
                >
                  <Trash2 className="w-4 h-4" />
                  Remove
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
