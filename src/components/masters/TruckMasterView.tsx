import React, { useState } from 'react';
import { Truck, Plus, Search, Edit, Trash2, X, ShieldCheck, Phone } from 'lucide-react';
import { TruckMaster } from '../../types/master';

interface TruckMasterViewProps {
  trucks: TruckMaster[];
  onSaveTruck: (truck: TruckMaster) => void;
  onDeleteTruck: (truckId: string) => void;
}

export const TruckMasterView: React.FC<TruckMasterViewProps> = ({
  trucks,
  onSaveTruck,
  onDeleteTruck,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [truckToEdit, setTruckToEdit] = useState<TruckMaster | null>(null);

  // Form
  const [truckNumber, setTruckNumber] = useState('');
  const [truckType, setTruckType] = useState('32ft Multi-Axle Container (15 Ton)');
  const [capacityTons, setCapacityTons] = useState<number>(15);
  const [ownerName, setOwnerName] = useState('');
  const [ownerPhone, setOwnerPhone] = useState('');
  const [defaultDriverName, setDefaultDriverName] = useState('');
  const [defaultDriverPhone, setDefaultDriverPhone] = useState('');
  const [defaultDriverLicense, setDefaultDriverLicense] = useState('');
  const [formError, setFormError] = useState('');

  const openCreateModal = () => {
    setTruckToEdit(null);
    setTruckNumber('');
    setTruckType('32ft Multi-Axle Container (15 Ton)');
    setCapacityTons(15);
    setOwnerName('');
    setOwnerPhone('');
    setDefaultDriverName('');
    setDefaultDriverPhone('');
    setDefaultDriverLicense('');
    setFormError('');
    setIsModalOpen(true);
  };

  const openEditModal = (t: TruckMaster) => {
    setTruckToEdit(t);
    setTruckNumber(t.truckNumber);
    setTruckType(t.truckType);
    setCapacityTons(t.capacityTons);
    setOwnerName(t.ownerName);
    setOwnerPhone(t.ownerPhone);
    setDefaultDriverName(t.defaultDriverName || '');
    setDefaultDriverPhone(t.defaultDriverPhone || '');
    setDefaultDriverLicense(t.defaultDriverLicense || '');
    setFormError('');
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!truckNumber.trim()) {
      setFormError('Vehicle registration number is required.');
      return;
    }

    const truckData: TruckMaster = {
      id: truckToEdit?.id || `trk-${Date.now()}`,
      truckNumber: truckNumber.trim().toUpperCase(),
      truckType: truckType.trim(),
      capacityTons: Number(capacityTons) || 15,
      ownerName: ownerName.trim() || 'Direct Fleet',
      ownerPhone: ownerPhone.trim(),
      defaultDriverName: defaultDriverName.trim() || undefined,
      defaultDriverPhone: defaultDriverPhone.trim() || undefined,
      defaultDriverLicense: defaultDriverLicense.trim().toUpperCase() || undefined,
      isActive: true,
    };

    onSaveTruck(truckData);
    setIsModalOpen(false);
  };

  const filteredTrucks = trucks.filter((t) => {
    if (!searchTerm) return true;
    const q = searchTerm.toLowerCase();
    return (
      t.truckNumber.toLowerCase().includes(q) ||
      t.ownerName.toLowerCase().includes(q) ||
      (t.defaultDriverName || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="p-4 space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900 tracking-tight flex items-center space-x-2">
            <span>Trucks & Fleet Master</span>
            <span className="text-xs font-mono font-normal bg-slate-200 text-slate-700 px-2 py-0.5 rounded">
              {filteredTrucks.length} Vehicles
            </span>
          </h2>
          <p className="text-xs text-slate-500">
            Saved fleet vehicles, truck types, capacities, fleet owners and default assigned drivers.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="flex items-center space-x-1.5 bg-slate-900 hover:bg-slate-800 text-white px-3.5 py-1.5 rounded text-xs font-medium shadow-sm transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add New Truck</span>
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
            placeholder="Search vehicle number, owner, driver..."
            className="w-full pl-8 pr-3 py-1.5 border border-slate-300 rounded text-xs outline-none"
          />
        </div>
      </div>

      {/* Trucks Table */}
      <div className="bg-white border border-slate-200 rounded shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-100 border-b border-slate-300 text-[10px] font-bold uppercase text-slate-700 select-none">
                <th className="p-2.5">Truck / Vehicle No.</th>
                <th className="p-2.5">Type & Capacity</th>
                <th className="p-2.5">Owner / Fleet Provider</th>
                <th className="p-2.5">Default Driver</th>
                <th className="p-2.5">Driver Contact & DL</th>
                <th className="p-2.5 text-center w-20">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredTrucks.map((t) => (
                <tr key={t.id} className="hover:bg-slate-50 transition-colors">
                  <td className="p-2.5 font-mono font-bold text-slate-900 whitespace-nowrap">
                    <div className="flex items-center space-x-2">
                      <Truck className="w-4 h-4 text-slate-400" />
                      <span>{t.truckNumber}</span>
                    </div>
                  </td>

                  <td className="p-2.5">
                    <div className="font-medium text-slate-800">{t.truckType}</div>
                    <div className="text-[10px] text-slate-500 font-mono">{t.capacityTons} Tons Capacity</div>
                  </td>

                  <td className="p-2.5">
                    <div className="font-semibold text-slate-900">{t.ownerName}</div>
                    <div className="text-[10px] font-mono text-slate-500">{t.ownerPhone}</div>
                  </td>

                  <td className="p-2.5 font-medium text-slate-800">
                    {t.defaultDriverName || <span className="text-slate-400 italic">Not set</span>}
                  </td>

                  <td className="p-2.5 font-mono text-[11px] text-slate-600">
                    <div>{t.defaultDriverPhone || '-'}</div>
                    {t.defaultDriverLicense && <div className="text-[10px] text-slate-500">DL: {t.defaultDriverLicense}</div>}
                  </td>

                  <td className="p-2.5 text-center whitespace-nowrap">
                    <div className="flex items-center justify-center space-x-1">
                      <button
                        onClick={() => openEditModal(t)}
                        className="p-1 text-slate-600 hover:text-indigo-700 hover:bg-slate-100 rounded"
                        title="Edit Truck"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => {
                          if (window.confirm(`Delete vehicle ${t.truckNumber}?`)) {
                            onDeleteTruck(t.id);
                          }
                        }}
                        className="p-1 text-slate-400 hover:text-rose-600 hover:bg-slate-100 rounded"
                        title="Delete Truck"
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
          <div className="bg-white border border-slate-300 rounded shadow-2xl max-w-md w-full overflow-hidden">
            <div className="px-5 py-3 border-b border-slate-200 flex items-center justify-between bg-slate-900 text-white">
              <h3 className="font-bold text-sm tracking-wide uppercase">
                {truckToEdit ? 'Edit Truck Particulars' : 'Add New Truck to Fleet'}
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

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-semibold text-slate-600 uppercase mb-1">
                    Vehicle Number <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={truckNumber}
                    onChange={(e) => setTruckNumber(e.target.value.toUpperCase())}
                    placeholder="NL-01-AF-3419"
                    className="w-full p-2 border border-slate-300 rounded font-mono font-bold text-xs uppercase"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-slate-600 uppercase mb-1">Capacity (Tons)</label>
                  <input
                    type="number"
                    value={capacityTons}
                    onChange={(e) => setCapacityTons(Number(e.target.value))}
                    className="w-full p-2 border border-slate-300 rounded font-mono text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-slate-600 uppercase mb-1">Truck Body / Container Type</label>
                <input
                  type="text"
                  value={truckType}
                  onChange={(e) => setTruckType(e.target.value)}
                  placeholder="32ft Multi-Axle Container (15 Ton)"
                  className="w-full p-1.5 border border-slate-300 rounded text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-semibold text-slate-600 uppercase mb-1">Owner Name</label>
                  <input
                    type="text"
                    value={ownerName}
                    onChange={(e) => setOwnerName(e.target.value)}
                    placeholder="Choudhary Fleet Services"
                    className="w-full p-1.5 border border-slate-300 rounded text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-slate-600 uppercase mb-1">Owner Phone</label>
                  <input
                    type="text"
                    value={ownerPhone}
                    onChange={(e) => setOwnerPhone(e.target.value)}
                    placeholder="+91 94..."
                    className="w-full p-1.5 border border-slate-300 rounded text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-semibold text-slate-600 uppercase mb-1">Default Driver Name</label>
                  <input
                    type="text"
                    value={defaultDriverName}
                    onChange={(e) => setDefaultDriverName(e.target.value)}
                    placeholder="Gurdeep Singh"
                    className="w-full p-1.5 border border-slate-300 rounded text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-slate-600 uppercase mb-1">Driver Phone</label>
                  <input
                    type="text"
                    value={defaultDriverPhone}
                    onChange={(e) => setDefaultDriverPhone(e.target.value)}
                    placeholder="+91 98..."
                    className="w-full p-1.5 border border-slate-300 rounded text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-slate-600 uppercase mb-1">Driver License (DL) Number</label>
                <input
                  type="text"
                  value={defaultDriverLicense}
                  onChange={(e) => setDefaultDriverLicense(e.target.value.toUpperCase())}
                  placeholder="PB-08-2015-004512"
                  className="w-full p-1.5 border border-slate-300 rounded font-mono text-xs uppercase"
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
                  {truckToEdit ? 'Save Changes' : 'Save Truck'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
