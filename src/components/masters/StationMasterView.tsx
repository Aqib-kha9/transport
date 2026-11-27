import React, { useState } from 'react';
import { MapPin, Plus, Search, Edit, Trash2, X, ArrowRight } from 'lucide-react';
import { StationRoute } from '../../types/master';

interface StationMasterViewProps {
  routes: StationRoute[];
  onSaveRoute: (route: StationRoute) => void;
  onDeleteRoute: (routeId: string) => void;
}

export const StationMasterView: React.FC<StationMasterViewProps> = ({
  routes,
  onSaveRoute,
  onDeleteRoute,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [routeToEdit, setRouteToEdit] = useState<StationRoute | null>(null);

  const [fromCity, setFromCity] = useState('');
  const [toCity, setToCity] = useState('');
  const [approxDistanceKm, setApproxDistanceKm] = useState<number>(0);
  const [transitDays, setTransitDays] = useState<number>(2);
  const [defaultFreightPerTon, setDefaultFreightPerTon] = useState<number>(3000);
  const [formError, setFormError] = useState('');

  const openCreateModal = () => {
    setRouteToEdit(null);
    setFromCity('');
    setToCity('');
    setApproxDistanceKm(1000);
    setTransitDays(3);
    setDefaultFreightPerTon(3200);
    setFormError('');
    setIsModalOpen(true);
  };

  const openEditModal = (r: StationRoute) => {
    setRouteToEdit(r);
    setFromCity(r.fromCity);
    setToCity(r.toCity);
    setApproxDistanceKm(r.approxDistanceKm || 0);
    setTransitDays(r.transitDays || 2);
    setDefaultFreightPerTon(r.defaultFreightPerTon || 0);
    setFormError('');
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fromCity.trim() || !toCity.trim()) {
      setFormError('Both origin and destination stations are required.');
      return;
    }

    const routeData: StationRoute = {
      id: routeToEdit?.id || `rt-${Date.now()}`,
      fromCity: fromCity.trim(),
      toCity: toCity.trim(),
      approxDistanceKm: Number(approxDistanceKm) || undefined,
      transitDays: Number(transitDays) || undefined,
      defaultFreightPerTon: Number(defaultFreightPerTon) || undefined,
      isActive: true,
    };

    onSaveRoute(routeData);
    setIsModalOpen(false);
  };

  const filteredRoutes = routes.filter((r) => {
    if (!searchTerm) return true;
    const q = searchTerm.toLowerCase();
    return r.fromCity.toLowerCase().includes(q) || r.toCity.toLowerCase().includes(q);
  });

  return (
    <div className="p-4 space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900 tracking-tight flex items-center space-x-2">
            <span>Stations & Transit Routes Master</span>
            <span className="text-xs font-mono font-normal bg-slate-200 text-slate-700 px-2 py-0.5 rounded">
              {filteredRoutes.length} Routes
            </span>
          </h2>
          <p className="text-xs text-slate-500">
            Define standard booking origin/destination corridors, road transit distances and benchmark freight rates.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="flex items-center space-x-1.5 bg-slate-900 hover:bg-slate-800 text-white px-3.5 py-1.5 rounded text-xs font-medium shadow-sm transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add New Route</span>
        </button>
      </div>

      {/* Search */}
      <div className="bg-white p-3 rounded border border-slate-200 shadow-sm text-xs">
        <div className="relative max-w-sm w-full">
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search stations or cities..."
            className="w-full pl-8 pr-3 py-1.5 border border-slate-300 rounded text-xs outline-none"
          />
        </div>
      </div>

      {/* Routes Table */}
      <div className="bg-white border border-slate-200 rounded shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-100 border-b border-slate-300 text-[10px] font-bold uppercase text-slate-700 select-none">
                <th className="p-2.5">Corridor / Route</th>
                <th className="p-2.5 text-right">Approx Distance</th>
                <th className="p-2.5 text-center">Avg Transit Days</th>
                <th className="p-2.5 text-right">Standard Freight / Ton</th>
                <th className="p-2.5 text-center w-20">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredRoutes.map((r) => (
                <tr key={r.id} className="hover:bg-slate-50 transition-colors">
                  <td className="p-2.5 font-semibold text-slate-900">
                    <div className="flex items-center space-x-2">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      <span>{r.fromCity}</span>
                      <ArrowRight className="w-3 h-3 text-slate-400" />
                      <span>{r.toCity}</span>
                    </div>
                  </td>

                  <td className="p-2.5 text-right font-mono text-slate-800">
                    {r.approxDistanceKm ? `${r.approxDistanceKm} Km` : '-'}
                  </td>

                  <td className="p-2.5 text-center font-mono text-slate-800">
                    {r.transitDays ? `${r.transitDays} Days` : '-'}
                  </td>

                  <td className="p-2.5 text-right font-mono font-bold text-slate-900">
                    {r.defaultFreightPerTon ? `₹${r.defaultFreightPerTon.toLocaleString('en-IN')}` : '-'}
                  </td>

                  <td className="p-2.5 text-center whitespace-nowrap">
                    <div className="flex items-center justify-center space-x-1">
                      <button
                        onClick={() => openEditModal(r)}
                        className="p-1 text-slate-600 hover:text-indigo-700 hover:bg-slate-100 rounded"
                        title="Edit Route"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => {
                          if (window.confirm(`Delete route ${r.fromCity} to ${r.toCity}?`)) {
                            onDeleteRoute(r.id);
                          }
                        }}
                        className="p-1 text-slate-400 hover:text-rose-600 hover:bg-slate-100 rounded"
                        title="Delete Route"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 flex items-center justify-center p-3">
          <div className="bg-white border border-slate-300 rounded shadow-2xl max-w-sm w-full overflow-hidden">
            <div className="px-5 py-3 border-b border-slate-200 flex items-center justify-between bg-slate-900 text-white">
              <h3 className="font-bold text-sm tracking-wide uppercase">
                {routeToEdit ? 'Edit Route' : 'Add New Corridor Route'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-3 text-xs">
              {formError && (
                <div className="p-2 bg-rose-50 border border-rose-200 text-rose-700 rounded text-xs">
                  {formError}
                </div>
              )}

              <div>
                <label className="block text-[10px] font-semibold text-slate-600 uppercase mb-1">
                  Origin Station (From) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={fromCity}
                  onChange={(e) => setFromCity(e.target.value)}
                  placeholder="Navi Mumbai"
                  className="w-full p-2 border border-slate-300 rounded text-xs font-semibold"
                />
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-slate-600 uppercase mb-1">
                  Destination Station (To) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={toCity}
                  onChange={(e) => setToCity(e.target.value)}
                  placeholder="Gurugram"
                  className="w-full p-2 border border-slate-300 rounded text-xs font-semibold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-semibold text-slate-600 uppercase mb-1">Distance (Km)</label>
                  <input
                    type="number"
                    value={approxDistanceKm}
                    onChange={(e) => setApproxDistanceKm(Number(e.target.value))}
                    className="w-full p-1.5 border border-slate-300 rounded font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-slate-600 uppercase mb-1">Avg Days</label>
                  <input
                    type="number"
                    value={transitDays}
                    onChange={(e) => setTransitDays(Number(e.target.value))}
                    className="w-full p-1.5 border border-slate-300 rounded font-mono text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-slate-600 uppercase mb-1">Default Rate (₹ / Ton)</label>
                <input
                  type="number"
                  value={defaultFreightPerTon}
                  onChange={(e) => setDefaultFreightPerTon(Number(e.target.value))}
                  className="w-full p-1.5 border border-slate-300 rounded font-mono text-xs"
                />
              </div>

              <div className="pt-3 border-t border-slate-200 flex items-center justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-3 py-1.5 border border-slate-300 text-slate-700 hover:bg-slate-100 rounded text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded text-xs font-medium"
                >
                  Save Route
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
