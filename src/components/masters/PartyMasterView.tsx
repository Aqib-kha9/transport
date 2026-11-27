import React, { useState, useMemo } from 'react';
import { 
  Users, 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  Building, 
  Phone, 
  Mail, 
  MapPin, 
  X,
  CheckCircle,
  FileText
} from 'lucide-react';
import { Party, PartyRole } from '../../types/master';

interface PartyMasterViewProps {
  parties: Party[];
  onSaveParty: (party: Party) => void;
  onDeleteParty: (partyId: string) => void;
}

export const PartyMasterView: React.FC<PartyMasterViewProps> = ({
  parties,
  onSaveParty,
  onDeleteParty,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<'ALL' | PartyRole>('ALL');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [partyToEdit, setPartyToEdit] = useState<Party | null>(null);

  // Form State inside Modal
  const [name, setName] = useState('');
  const [role, setRole] = useState<PartyRole>('CONSIGNOR');
  const [gstin, setGstin] = useState('');
  const [pan, setPan] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [stateCode, setStateCode] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [formError, setFormError] = useState('');

  const openCreateModal = () => {
    setPartyToEdit(null);
    setName('');
    setRole('CONSIGNOR');
    setGstin('');
    setPan('');
    setPhone('');
    setEmail('');
    setAddress('');
    setCity('');
    setState('');
    setStateCode('');
    setContactPerson('');
    setFormError('');
    setIsModalOpen(true);
  };

  const openEditModal = (party: Party) => {
    setPartyToEdit(party);
    setName(party.name);
    setRole(party.role);
    setGstin(party.gstin || '');
    setPan(party.pan || '');
    setPhone(party.phone);
    setEmail(party.email || '');
    setAddress(party.address);
    setCity(party.city);
    setState(party.state);
    setStateCode(party.stateCode);
    setContactPerson(party.contactPerson || '');
    setFormError('');
    setIsModalOpen(true);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setFormError('Company or Party name is required.');
      return;
    }

    const partyData: Party = {
      id: partyToEdit?.id || `pty-${Date.now()}`,
      name: name.trim(),
      role,
      gstin: gstin.trim().toUpperCase() || undefined,
      pan: pan.trim().toUpperCase() || undefined,
      phone: phone.trim(),
      email: email.trim() || undefined,
      address: address.trim(),
      city: city.trim(),
      state: state.trim(),
      stateCode: stateCode.trim(),
      contactPerson: contactPerson.trim() || undefined,
      isActive: true,
      createdAt: partyToEdit?.createdAt || new Date().toISOString().split('T')[0],
    };

    onSaveParty(partyData);
    setIsModalOpen(false);
  };

  // Filtered Parties
  const filteredParties = useMemo(() => {
    return parties.filter((p) => {
      if (roleFilter !== 'ALL' && p.role !== roleFilter && p.role !== 'BOTH') {
        return false;
      }
      if (searchTerm) {
        const q = searchTerm.toLowerCase();
        return (
          p.name.toLowerCase().includes(q) ||
          (p.gstin || '').toLowerCase().includes(q) ||
          p.city.toLowerCase().includes(q) ||
          p.phone.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [parties, roleFilter, searchTerm]);

  return (
    <div className="p-4 space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900 tracking-tight flex items-center space-x-2">
            <span>Party Directory (Consignors & Consignees)</span>
            <span className="text-xs font-mono font-normal bg-slate-200 text-slate-700 px-2 py-0.5 rounded">
              {filteredParties.length} Parties
            </span>
          </h2>
          <p className="text-xs text-slate-500">
            Maintain master records for Senders, Receivers, Truck Owners and Booking Commission Brokers.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="flex items-center space-x-1.5 bg-slate-900 hover:bg-slate-800 text-white px-3.5 py-1.5 rounded text-xs font-medium shadow-sm transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add New Party</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-3 rounded border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs">
        <div className="relative max-w-sm w-full">
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search party by name, GSTIN, phone, city..."
            className="w-full pl-8 pr-3 py-1.5 border border-slate-300 rounded text-xs outline-none"
          />
        </div>

        <div className="flex items-center space-x-2">
          <span className="text-[11px] font-semibold text-slate-500 uppercase">Role:</span>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value as any)}
            className="p-1.5 border border-slate-300 rounded text-xs bg-white"
          >
            <option value="ALL">All Roles</option>
            <option value="CONSIGNOR">Consignors (Senders)</option>
            <option value="CONSIGNEE">Consignees (Receivers)</option>
            <option value="BOTH">Both (Consignor & Consignee)</option>
            <option value="TRUCK_OWNER">Truck Owners</option>
            <option value="BROKER">Commission Brokers</option>
          </select>
        </div>
      </div>

      {/* Parties Table */}
      <div className="bg-white border border-slate-200 rounded shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-100 border-b border-slate-300 text-[10px] font-bold uppercase text-slate-700 select-none">
                <th className="p-2.5">Party Name</th>
                <th className="p-2.5 text-center">Role</th>
                <th className="p-2.5">GSTIN / PAN</th>
                <th className="p-2.5">Contact Details</th>
                <th className="p-2.5">Location / Address</th>
                <th className="p-2.5 text-center">State Code</th>
                <th className="p-2.5 text-center w-20">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredParties.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-8 text-slate-500">
                    No parties found matching criteria.
                  </td>
                </tr>
              ) : (
                filteredParties.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                    <td className="p-2.5 font-semibold text-slate-900">
                      <div className="flex items-center space-x-2">
                        <Building className="w-3.5 h-3.5 text-slate-400" />
                        <span>{p.name}</span>
                      </div>
                      {p.contactPerson && (
                        <div className="text-[10px] text-slate-500 font-normal pl-5">
                          Attn: {p.contactPerson}
                        </div>
                      )}
                    </td>

                    <td className="p-2.5 text-center whitespace-nowrap">
                      <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded border border-slate-300 bg-slate-50 text-slate-800">
                        {p.role}
                      </span>
                    </td>

                    <td className="p-2.5 font-mono whitespace-nowrap">
                      <div className="font-bold text-slate-800">
                        {p.gstin || <span className="text-slate-400 font-normal italic">Unregistered</span>}
                      </div>
                      {p.pan && <div className="text-[10px] text-slate-500">PAN: {p.pan}</div>}
                    </td>

                    <td className="p-2.5 whitespace-nowrap">
                      <div className="font-mono text-slate-800">{p.phone}</div>
                      {p.email && <div className="text-[10px] text-slate-500 truncate">{p.email}</div>}
                    </td>

                    <td className="p-2.5">
                      <div className="text-slate-700 truncate max-w-[220px]" title={p.address}>
                        {p.address}
                      </div>
                      <div className="text-[10px] text-slate-500 font-medium">
                        {p.city}, {p.state}
                      </div>
                    </td>

                    <td className="p-2.5 text-center font-mono font-bold text-slate-800">
                      {p.stateCode || '-'}
                    </td>

                    <td className="p-2.5 text-center whitespace-nowrap">
                      <div className="flex items-center justify-center space-x-1">
                        <button
                          onClick={() => openEditModal(p)}
                          className="p-1 text-slate-600 hover:text-indigo-700 hover:bg-slate-100 rounded"
                          title="Edit Party"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            if (window.confirm(`Are you sure you want to delete ${p.name}?`)) {
                              onDeleteParty(p.id);
                            }
                          }}
                          className="p-1 text-slate-400 hover:text-rose-600 hover:bg-slate-100 rounded"
                          title="Delete Party"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Party Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 flex items-center justify-center p-3">
          <div className="bg-white border border-slate-300 rounded shadow-2xl max-w-lg w-full overflow-hidden">
            <div className="px-5 py-3 border-b border-slate-200 flex items-center justify-between bg-slate-900 text-white">
              <h3 className="font-bold text-sm tracking-wide uppercase">
                {partyToEdit ? 'Edit Party Details' : 'Add New Party to Master'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="p-5 space-y-3 text-xs">
              {formError && (
                <div className="p-2 bg-rose-50 border border-rose-200 text-rose-700 rounded text-xs">
                  {formError}
                </div>
              )}

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 uppercase mb-1">
                  Party / Company Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Bajaj Auto Components Ltd"
                  className="w-full p-2 border border-slate-300 rounded font-semibold text-xs outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-semibold text-slate-600 uppercase mb-1">Role / Category</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as PartyRole)}
                    className="w-full p-1.5 border border-slate-300 rounded bg-white text-xs"
                  >
                    <option value="CONSIGNOR">Consignor (Sender)</option>
                    <option value="CONSIGNEE">Consignee (Receiver)</option>
                    <option value="BOTH">Both (Consignor/Consignee)</option>
                    <option value="TRUCK_OWNER">Truck Owner</option>
                    <option value="BROKER">Broker</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-semibold text-slate-600 uppercase mb-1">Contact Person</label>
                  <input
                    type="text"
                    value={contactPerson}
                    onChange={(e) => setContactPerson(e.target.value)}
                    placeholder="Mr. Rajendra Deshmukh"
                    className="w-full p-1.5 border border-slate-300 rounded text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-semibold text-slate-600 uppercase mb-1">GSTIN</label>
                  <input
                    type="text"
                    value={gstin}
                    onChange={(e) => setGstin(e.target.value.toUpperCase())}
                    placeholder="27AAACB1234D1Z2"
                    className="w-full p-1.5 border border-slate-300 rounded font-mono text-xs uppercase"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-semibold text-slate-600 uppercase mb-1">PAN Number</label>
                  <input
                    type="text"
                    value={pan}
                    onChange={(e) => setPan(e.target.value.toUpperCase())}
                    placeholder="AAACB1234D"
                    className="w-full p-1.5 border border-slate-300 rounded font-mono text-xs uppercase"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-semibold text-slate-600 uppercase mb-1">Phone / Mobile</label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98220 99881"
                    className="w-full p-1.5 border border-slate-300 rounded text-xs"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-semibold text-slate-600 uppercase mb-1">Email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="dispatch@example.com"
                    className="w-full p-1.5 border border-slate-300 rounded text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-slate-600 uppercase mb-1">Registered Address</label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Plot B-12, MIDC Chakan"
                  className="w-full p-1.5 border border-slate-300 rounded text-xs"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[10px] font-semibold text-slate-600 uppercase mb-1">City</label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Pune"
                    className="w-full p-1.5 border border-slate-300 rounded text-xs"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-semibold text-slate-600 uppercase mb-1">State</label>
                  <input
                    type="text"
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    placeholder="Maharashtra"
                    className="w-full p-1.5 border border-slate-300 rounded text-xs"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-semibold text-slate-600 uppercase mb-1">State Code</label>
                  <input
                    type="text"
                    value={stateCode}
                    onChange={(e) => setStateCode(e.target.value)}
                    placeholder="27"
                    className="w-full p-1.5 border border-slate-300 rounded font-mono text-xs"
                  />
                </div>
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
                  {partyToEdit ? 'Save Changes' : 'Create Party'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
