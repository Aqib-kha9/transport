import React, { useState, useMemo } from 'react';
import { X, Truck, Plus, Trash2, CheckSquare, Square, Search, ArrowRight, IndianRupee } from 'lucide-react';
import { Challan, AttachedBiltySummary, ChallanStatus } from '../../types/challan';
import { Bilty } from '../../types/bilty';
import { TruckMaster, StationRoute, CompanySettings } from '../../types/master';
import { StorageService } from '../../services/storage';

interface ChallanFormModalProps {
  isOpen: boolean;
  challanToEdit?: Challan | null;
  availableBilties: Bilty[];
  trucks: TruckMaster[];
  routes: StationRoute[];
  settings: CompanySettings;
  onSave: (challan: Challan) => void;
  onClose: () => void;
}

export const ChallanFormModal: React.FC<ChallanFormModalProps> = ({
  isOpen,
  challanToEdit,
  availableBilties,
  trucks,
  routes,
  settings,
  onSave,
  onClose,
}) => {
  if (!isOpen) return null;

  const isEditing = Boolean(challanToEdit);

  // Core Form State
  const [challanNumber, setChallanNumber] = useState(
    challanToEdit?.challanNumber || StorageService.getNextChallanNumber()
  );
  const [date, setDate] = useState(
    challanToEdit?.date || new Date().toISOString().split('T')[0]
  );

  // Vehicle & Driver Details
  const [selectedTruckId, setSelectedTruckId] = useState('');
  const [truckNumber, setTruckNumber] = useState(challanToEdit?.truckNumber || '');
  const [truckType, setTruckType] = useState(
    challanToEdit?.truckType || '32ft Multi-Axle Container (15 Ton)'
  );
  const [truckOwnerName, setTruckOwnerName] = useState(challanToEdit?.truckOwnerName || '');
  const [truckOwnerPhone, setTruckOwnerPhone] = useState(challanToEdit?.truckOwnerPhone || '');
  const [driverName, setDriverName] = useState(challanToEdit?.driverName || '');
  const [driverPhone, setDriverPhone] = useState(challanToEdit?.driverPhone || '');
  const [driverLicenseNumber, setDriverLicenseNumber] = useState(
    challanToEdit?.driverLicenseNumber || ''
  );
  const [brokerName, setBrokerName] = useState(challanToEdit?.brokerName || '');

  // Journey
  const [fromCity, setFromCity] = useState(challanToEdit?.fromCity || settings.city || 'Navi Mumbai');
  const [toCity, setToCity] = useState(challanToEdit?.toCity || '');
  const [expectedDeliveryDate, setExpectedDeliveryDate] = useState(
    challanToEdit?.expectedDeliveryDate || ''
  );

  // Multi-Bilty Selection (Core SOW feature: Ek truck booking ke andar multiple bilty manage karna)
  // Attached bilties state
  const [attachedBilties, setAttachedBilties] = useState<AttachedBiltySummary[]>(
    challanToEdit?.attachedBilties || []
  );

  // Search in unassigned bilties
  const [biltySearch, setBiltySearch] = useState('');

  // Financials State
  const [truckHireFreight, setTruckHireFreight] = useState<number>(
    challanToEdit?.financials.truckHireFreight || 45000
  );
  const [advanceCash, setAdvanceCash] = useState<number>(
    challanToEdit?.financials.advanceCash || 15000
  );
  const [advanceBank, setAdvanceBank] = useState<number>(
    challanToEdit?.financials.advanceBank || 10000
  );
  const [fuelSlipAmount, setFuelSlipAmount] = useState<number>(
    challanToEdit?.financials.fuelSlipAmount || 12000
  );
  const [fuelSlipPumpName, setFuelSlipPumpName] = useState(
    challanToEdit?.financials.fuelSlipPumpName || ''
  );
  const [brokerageCommission, setBrokerageCommission] = useState<number>(
    challanToEdit?.financials.brokerageCommission || 1000
  );
  const [mamoolDeduction, setMamoolDeduction] = useState<number>(
    challanToEdit?.financials.mamoolDeduction || 0
  );
  const [payableAtLocation, setPayableAtLocation] = useState(
    challanToEdit?.financials.payableAtLocation || 'Destination Office / Consignee'
  );

  const [status, setStatus] = useState<ChallanStatus>(
    challanToEdit?.status || 'PREPARED'
  );
  const [remarks, setRemarks] = useState(challanToEdit?.remarks || '');
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Auto-fill vehicle from Truck Master
  const handleTruckSelect = (truckId: string) => {
    setSelectedTruckId(truckId);
    const trk = trucks.find((t) => t.id === truckId);
    if (trk) {
      setTruckNumber(trk.truckNumber);
      setTruckType(trk.truckType);
      setTruckOwnerName(trk.ownerName);
      setTruckOwnerPhone(trk.ownerPhone || '');
      if (trk.defaultDriverName) setDriverName(trk.defaultDriverName);
      if (trk.defaultDriverPhone) setDriverPhone(trk.defaultDriverPhone);
      if (trk.defaultDriverLicense) setDriverLicenseNumber(trk.defaultDriverLicense);
    }
  };

  // Toggle bilty attachment
  const toggleBiltyAttachment = (b: Bilty) => {
    const isAttached = attachedBilties.some((ab) => ab.biltyId === b.id);
    if (isAttached) {
      setAttachedBilties(attachedBilties.filter((ab) => ab.biltyId !== b.id));
    } else {
      const summary: AttachedBiltySummary = {
        biltyId: b.id,
        biltyNumber: b.biltyNumber,
        date: b.date,
        consignorName: b.consignor.name,
        consigneeName: b.consignee.name,
        totalPackages: b.totalPackages,
        totalWeightKg: b.totalChargedWeightKg,
        freightAmount: b.charges.grandTotal,
        paymentType: b.paymentType,
      };
      setAttachedBilties([...attachedBilties, summary]);

      // If toCity not yet set, set it from this bilty
      if (!toCity && b.toCity) {
        setToCity(b.toCity);
      }
      if (!fromCity && b.fromCity) {
        setFromCity(b.fromCity);
      }
    }
  };

  // Bilties available for attachment:
  // All unassigned bilties + bilties currently attached to this challan
  const candidateBilties = useMemo(() => {
    const attachedIds = new Set(attachedBilties.map((a) => a.biltyId));
    return availableBilties.filter((b) => {
      if (b.status === 'CANCELLED') return false;
      // If it's already attached to another challan, ignore
      if (b.challanId && (!challanToEdit || b.challanId !== challanToEdit.id) && !attachedIds.has(b.id)) {
        return false;
      }
      if (biltySearch) {
        const q = biltySearch.toLowerCase();
        return (
          b.biltyNumber.toLowerCase().includes(q) ||
          b.consignor.name.toLowerCase().includes(q) ||
          b.consignee.name.toLowerCase().includes(q) ||
          b.fromCity.toLowerCase().includes(q) ||
          b.toCity.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [availableBilties, attachedBilties, challanToEdit, biltySearch]);

  // Aggregate multi-bilty calculations
  const totalLoadedPackages = attachedBilties.reduce((sum, b) => sum + b.totalPackages, 0);
  const totalLoadedWeightKg = attachedBilties.reduce((sum, b) => sum + b.totalWeightKg, 0);
  const totalBiltyFreightSum = attachedBilties.reduce((sum, b) => sum + b.freightAmount, 0);

  // Financial calculations
  const advanceTotal = (Number(advanceCash) || 0) + (Number(advanceBank) || 0);
  const balancePayableAtDest = Math.max(
    0,
    (Number(truckHireFreight) || 0) -
      advanceTotal -
      (Number(fuelSlipAmount) || 0) -
      (Number(brokerageCommission) || 0) -
      (Number(mamoolDeduction) || 0)
  );

  // Profit margin calculation (Customer freight - Truck hire paid)
  const grossProfitMargin = totalBiltyFreightSum - (Number(truckHireFreight) || 0);

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!challanNumber.trim()) errs.challanNumber = 'Challan number is required';
    if (!date) errs.date = 'Date is required';
    if (!truckNumber.trim()) errs.truckNumber = 'Truck number is required';
    if (!driverName.trim()) errs.driverName = 'Driver name is required';
    if (!fromCity.trim()) errs.fromCity = 'From station is required';
    if (!toCity.trim()) errs.toCity = 'To station is required';
    if (attachedBilties.length === 0) errs.attachedBilties = 'Please attach at least one Bilty to this truck load';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const challanData: Challan = {
      id: challanToEdit?.id || `ch-${Date.now()}`,
      challanNumber: challanNumber.trim(),
      date,
      truckNumber: truckNumber.trim().toUpperCase(),
      truckType,
      truckOwnerName: truckOwnerName.trim() || 'Direct Fleet Owner',
      truckOwnerPhone: truckOwnerPhone.trim() || undefined,
      driverName: driverName.trim(),
      driverPhone: driverPhone.trim(),
      driverLicenseNumber: driverLicenseNumber.trim() || undefined,
      brokerName: brokerName.trim() || undefined,
      fromCity: fromCity.trim(),
      toCity: toCity.trim(),
      expectedDeliveryDate: expectedDeliveryDate || undefined,
      attachedBilties,
      totalBiltiesCount: attachedBilties.length,
      totalLoadedPackages,
      totalLoadedWeightKg,
      totalBiltyFreightSum,
      financials: {
        truckHireFreight: Number(truckHireFreight) || 0,
        advanceCash: Number(advanceCash) || 0,
        advanceBank: Number(advanceBank) || 0,
        advanceTotal,
        fuelSlipAmount: Number(fuelSlipAmount) || 0,
        fuelSlipPumpName: fuelSlipPumpName.trim() || undefined,
        brokerageCommission: Number(brokerageCommission) || 0,
        mamoolDeduction: Number(mamoolDeduction) || 0,
        balancePayableAtDest,
        payableAtLocation: payableAtLocation.trim(),
      },
      status,
      remarks: remarks.trim() || undefined,
      createdAt: challanToEdit?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    onSave(challanData);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 flex items-center justify-center p-3">
      <div className="bg-white border border-slate-300 rounded shadow-2xl max-w-5xl w-full my-6 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Modal Top Header */}
        <div className="px-5 py-3 border-b border-slate-200 flex items-center justify-between bg-slate-900 text-white">
          <div className="flex items-center space-x-2">
            <Truck className="w-5 h-5 text-emerald-400" />
            <div>
              <h2 className="text-sm font-bold tracking-wide uppercase">
                {isEditing ? `Edit Challan: ${challanToEdit?.challanNumber}` : 'Create Truck Dispatch Challan'}
              </h2>
              <span className="text-[11px] text-slate-400 font-normal">
                Multi-Bilty Truck Loading & Freight Settlement Memo
              </span>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white rounded p-1">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="overflow-y-auto p-5 space-y-5 text-xs flex-1">
          {/* Section 1: Header Meta & Route */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 bg-slate-50 p-3 rounded border border-slate-200">
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 uppercase mb-1">
                Challan Number <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={challanNumber}
                onChange={(e) => setChallanNumber(e.target.value)}
                placeholder="CH-2026-0001"
                className="w-full p-2 border border-slate-300 rounded font-mono font-bold bg-white outline-none focus:ring-1 focus:ring-slate-900"
              />
              {errors.challanNumber && <p className="text-rose-600 text-[10px] mt-0.5">{errors.challanNumber}</p>}
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-700 uppercase mb-1">
                Dispatch Date <span className="text-rose-500">*</span>
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full p-2 border border-slate-300 rounded font-mono bg-white outline-none focus:ring-1 focus:ring-slate-900"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-700 uppercase mb-1">
                From Station <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={fromCity}
                onChange={(e) => setFromCity(e.target.value)}
                placeholder="Navi Mumbai"
                className="w-full p-2 border border-slate-300 rounded bg-white outline-none focus:ring-1 focus:ring-slate-900"
              />
              {errors.fromCity && <p className="text-rose-600 text-[10px] mt-0.5">{errors.fromCity}</p>}
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-700 uppercase mb-1">
                To Station <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={toCity}
                onChange={(e) => setToCity(e.target.value)}
                placeholder="Gurugram / Delhi"
                className="w-full p-2 border border-slate-300 rounded bg-white outline-none focus:ring-1 focus:ring-slate-900"
              />
              {errors.toCity && <p className="text-rose-600 text-[10px] mt-0.5">{errors.toCity}</p>}
            </div>
          </div>

          {/* Section 2: Truck, Owner & Driver Info */}
          <div className="border border-slate-300 rounded p-3 bg-slate-50/50">
            <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-200">
              <span className="font-bold text-slate-900 uppercase text-[11px] flex items-center space-x-1">
                <Truck className="w-3.5 h-3.5 text-slate-600 mr-1" />
                Vehicle & Driver Particulars
              </span>
              <select
                value={selectedTruckId}
                onChange={(e) => handleTruckSelect(e.target.value)}
                className="text-[11px] p-1 border border-slate-300 rounded bg-white max-w-[220px]"
              >
                <option value="">-- Pick From Saved Fleet --</option>
                {trucks.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.truckNumber} ({t.truckType})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-[10px] font-semibold text-slate-600 uppercase">
                  Truck / Vehicle No. <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={truckNumber}
                  onChange={(e) => setTruckNumber(e.target.value.toUpperCase())}
                  placeholder="NL-01-AF-3419"
                  className="w-full p-1.5 border border-slate-300 rounded bg-white font-mono uppercase font-bold text-xs"
                />
                {errors.truckNumber && <p className="text-rose-600 text-[10px]">{errors.truckNumber}</p>}
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-slate-600 uppercase">Truck Body / Type</label>
                <input
                  type="text"
                  value={truckType}
                  onChange={(e) => setTruckType(e.target.value)}
                  placeholder="32ft MXL / 14-Wheeler"
                  className="w-full p-1.5 border border-slate-300 rounded bg-white text-xs"
                />
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-slate-600 uppercase">
                  Driver Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={driverName}
                  onChange={(e) => setDriverName(e.target.value)}
                  placeholder="Gurdeep Singh"
                  className="w-full p-1.5 border border-slate-300 rounded bg-white text-xs"
                />
                {errors.driverName && <p className="text-rose-600 text-[10px]">{errors.driverName}</p>}
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-slate-600 uppercase">Driver Mobile</label>
                <input
                  type="text"
                  value={driverPhone}
                  onChange={(e) => setDriverPhone(e.target.value)}
                  placeholder="+91 98..."
                  className="w-full p-1.5 border border-slate-300 rounded bg-white text-xs"
                />
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-slate-600 uppercase">Driving License (DL) No.</label>
                <input
                  type="text"
                  value={driverLicenseNumber}
                  onChange={(e) => setDriverLicenseNumber(e.target.value.toUpperCase())}
                  placeholder="PB-08-2015-..."
                  className="w-full p-1.5 border border-slate-300 rounded bg-white font-mono text-xs uppercase"
                />
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-slate-600 uppercase">Truck Owner / Provider</label>
                <input
                  type="text"
                  value={truckOwnerName}
                  onChange={(e) => setTruckOwnerName(e.target.value)}
                  placeholder="Choudhary Fleet Services"
                  className="w-full p-1.5 border border-slate-300 rounded bg-white text-xs"
                />
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-slate-600 uppercase">Owner Phone</label>
                <input
                  type="text"
                  value={truckOwnerPhone}
                  onChange={(e) => setTruckOwnerPhone(e.target.value)}
                  placeholder="+91 94..."
                  className="w-full p-1.5 border border-slate-300 rounded bg-white text-xs"
                />
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-slate-600 uppercase">Truck Broker (if any)</label>
                <input
                  type="text"
                  value={brokerName}
                  onChange={(e) => setBrokerName(e.target.value)}
                  placeholder="Broker Name / Direct"
                  className="w-full p-1.5 border border-slate-300 rounded bg-white text-xs"
                />
              </div>
            </div>
          </div>

          {/* Section 3: Multi-Bilty Management (Crucial SOW Requirement) */}
          <div className="border border-slate-300 rounded overflow-hidden">
            <div className="px-3 py-2 bg-slate-100 border-b border-slate-300 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div>
                <span className="font-bold text-slate-900 uppercase text-[11px] block">
                  Multi-Bilty Allocation ({attachedBilties.length} Bilties Attached to Truck)
                </span>
                <span className="text-[10px] text-slate-500">
                  Select and link one or multiple Bilties loaded onto this vehicle.
                </span>
              </div>
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-2 top-2 text-slate-400" />
                <input
                  type="text"
                  value={biltySearch}
                  onChange={(e) => setBiltySearch(e.target.value)}
                  placeholder="Search available bilties..."
                  className="pl-7 pr-3 py-1 text-xs border border-slate-300 rounded bg-white w-48 sm:w-64"
                />
              </div>
            </div>

            {errors.attachedBilties && (
              <div className="bg-rose-50 border-b border-rose-200 text-rose-700 p-2 text-xs font-semibold">
                {errors.attachedBilties}
              </div>
            )}

            {/* List of Bilties to toggle */}
            <div className="max-h-60 overflow-y-auto divide-y divide-slate-200">
              {candidateBilties.length === 0 ? (
                <div className="p-4 text-center text-slate-500">
                  No available bilties found. Create new bilties first to allocate them to this truck.
                </div>
              ) : (
                candidateBilties.map((b) => {
                  const isAttached = attachedBilties.some((ab) => ab.biltyId === b.id);
                  return (
                    <div
                      key={b.id}
                      onClick={() => toggleBiltyAttachment(b)}
                      className={`p-2.5 flex items-center justify-between cursor-pointer hover:bg-slate-50 transition-colors ${
                        isAttached ? 'bg-indigo-50/50' : ''
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <div className="text-slate-600">
                          {isAttached ? (
                            <CheckSquare className="w-4 h-4 text-indigo-600" />
                          ) : (
                            <Square className="w-4 h-4 text-slate-400" />
                          )}
                        </div>
                        <div>
                          <div className="flex items-center space-x-2">
                            <span className="font-mono font-bold text-slate-900">{b.biltyNumber}</span>
                            <span className="text-[10px] text-slate-500 font-mono">({b.date})</span>
                            <span className="text-[10px] font-mono px-1 rounded bg-slate-200 text-slate-700">
                              {b.paymentType}
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-600">
                            <strong>{b.consignor.name}</strong> → <strong>{b.consignee.name}</strong>
                          </div>
                          <div className="text-[10px] text-slate-500">
                            Route: {b.fromCity} → {b.toCity}
                          </div>
                        </div>
                      </div>

                      <div className="text-right font-mono">
                        <div className="font-bold text-slate-900">
                          {b.totalPackages} Pkgs • {b.totalChargedWeightKg} Kg
                        </div>
                        <div className="text-indigo-700 font-semibold text-xs">
                          ₹{b.charges.grandTotal.toLocaleString('en-IN')}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Attached Summary Footer */}
            <div className="bg-slate-100 p-2.5 border-t border-slate-300 flex items-center justify-between font-bold text-xs">
              <span className="text-slate-700">
                TOTAL ATTACHED: {attachedBilties.length} Bilties
              </span>
              <div className="flex items-center space-x-4 font-mono">
                <span>{totalLoadedPackages} Pkgs</span>
                <span>{totalLoadedWeightKg} Kg ({(totalLoadedWeightKg / 1000).toFixed(2)} Tons)</span>
                <span className="text-indigo-700">Customer Freight: ₹{totalBiltyFreightSum.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>

          {/* Section 4: Lorry Hire & Accounts Settlement */}
          <div className="border border-slate-300 rounded p-3 bg-slate-50/50 space-y-3">
            <span className="font-bold text-slate-900 uppercase text-[11px] block border-b border-slate-200 pb-1">
              Truck Hire Charges & Driver Advances (Brokerage Accounts)
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-[10px] font-semibold text-slate-600 uppercase">
                  Agreed Truck Hire Freight (₹) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="number"
                  value={truckHireFreight}
                  onChange={(e) => setTruckHireFreight(Number(e.target.value))}
                  placeholder="45000"
                  className="w-full p-1.5 border border-slate-300 rounded bg-white font-mono font-bold text-xs"
                />
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-slate-600 uppercase">Advance Cash (₹)</label>
                <input
                  type="number"
                  value={advanceCash}
                  onChange={(e) => setAdvanceCash(Number(e.target.value))}
                  placeholder="15000"
                  className="w-full p-1.5 border border-slate-300 rounded bg-white font-mono text-xs"
                />
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-slate-600 uppercase">Advance Bank / UPI (₹)</label>
                <input
                  type="number"
                  value={advanceBank}
                  onChange={(e) => setAdvanceBank(Number(e.target.value))}
                  placeholder="10000"
                  className="w-full p-1.5 border border-slate-300 rounded bg-white font-mono text-xs"
                />
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-slate-600 uppercase">Total Advance (₹)</label>
                <div className="p-1.5 font-bold font-mono text-xs text-emerald-700 bg-white border border-slate-300 rounded">
                  ₹{advanceTotal.toLocaleString('en-IN')}
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-slate-600 uppercase">Diesel / Fuel Slip (₹)</label>
                <input
                  type="number"
                  value={fuelSlipAmount}
                  onChange={(e) => setFuelSlipAmount(Number(e.target.value))}
                  placeholder="12000"
                  className="w-full p-1.5 border border-slate-300 rounded bg-white font-mono text-xs"
                />
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-slate-600 uppercase">Petrol Pump Name</label>
                <input
                  type="text"
                  value={fuelSlipPumpName}
                  onChange={(e) => setFuelSlipPumpName(e.target.value)}
                  placeholder="IOCL Swagat Pump"
                  className="w-full p-1.5 border border-slate-300 rounded bg-white text-xs"
                />
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-slate-600 uppercase">Commission / Brokerage (₹)</label>
                <input
                  type="number"
                  value={brokerageCommission}
                  onChange={(e) => setBrokerageCommission(Number(e.target.value))}
                  placeholder="1000"
                  className="w-full p-1.5 border border-slate-300 rounded bg-white font-mono text-xs"
                />
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-slate-600 uppercase">Mamool / Other Ded (₹)</label>
                <input
                  type="number"
                  value={mamoolDeduction}
                  onChange={(e) => setMamoolDeduction(Number(e.target.value))}
                  placeholder="0"
                  className="w-full p-1.5 border border-slate-300 rounded bg-white font-mono text-xs"
                />
              </div>
            </div>

            {/* Financial Summary Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-200">
              <div className="bg-white p-2.5 rounded border border-slate-200">
                <span className="text-[10px] font-semibold text-slate-500 uppercase block">Balance Payable at Destination</span>
                <div className="text-base font-black font-mono text-rose-700 mt-0.5">
                  ₹{balancePayableAtDest.toLocaleString('en-IN')}
                </div>
                <input
                  type="text"
                  value={payableAtLocation}
                  onChange={(e) => setPayableAtLocation(e.target.value)}
                  placeholder="Where driver will collect balance"
                  className="w-full mt-1 p-1 text-[11px] border border-slate-300 rounded"
                />
              </div>

              <div className="bg-white p-2.5 rounded border border-slate-200">
                <span className="text-[10px] font-semibold text-slate-500 uppercase block">Total Freight Revenue (Customer)</span>
                <div className="text-base font-bold font-mono text-slate-900 mt-0.5">
                  ₹{totalBiltyFreightSum.toLocaleString('en-IN')}
                </div>
                <span className="text-[10px] text-slate-500">From {attachedBilties.length} attached bilties</span>
              </div>

              <div className="bg-white p-2.5 rounded border border-slate-200">
                <span className="text-[10px] font-semibold text-slate-500 uppercase block">Estimated Gross Broker Margin</span>
                <div className={`text-base font-black font-mono mt-0.5 ${grossProfitMargin >= 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
                  {grossProfitMargin >= 0 ? '+' : ''}₹{grossProfitMargin.toLocaleString('en-IN')}
                </div>
                <span className="text-[10px] text-slate-500">Revenue minus Truck Hire</span>
              </div>
            </div>
          </div>

          {/* Section 5: Status and Remarks */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[10px] font-semibold text-slate-600 uppercase mb-1">Trip Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as ChallanStatus)}
                className="w-full p-2 border border-slate-300 rounded bg-white text-xs font-semibold"
              >
                <option value="PREPARED">Prepared (Ready for Loading)</option>
                <option value="DISPATCHED">Dispatched</option>
                <option value="IN_TRANSIT">In Transit</option>
                <option value="ARRIVED">Arrived at Destination</option>
                <option value="SETTLED">Settled (Driver Paid in Full)</option>
                <option value="CANCELLED">Cancelled</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-semibold text-slate-600 uppercase mb-1">Expected Delivery Date</label>
              <input
                type="date"
                value={expectedDeliveryDate}
                onChange={(e) => setExpectedDeliveryDate(e.target.value)}
                className="w-full p-2 border border-slate-300 rounded bg-white text-xs font-mono"
              />
            </div>

            <div>
              <label className="block text-[10px] font-semibold text-slate-600 uppercase mb-1">Trip Remarks / Notes</label>
              <input
                type="text"
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder="e.g. Driver handed original copies"
                className="w-full p-2 border border-slate-300 rounded bg-white text-xs"
              />
            </div>
          </div>

          {/* Form Action Buttons */}
          <div className="px-5 py-3 -mx-5 -mb-5 bg-slate-100 border-t border-slate-200 flex items-center justify-end space-x-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-slate-300 text-slate-700 hover:bg-slate-200 rounded font-medium text-xs"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded font-medium text-xs shadow-sm flex items-center space-x-1"
            >
              <Truck className="w-3.5 h-3.5 text-emerald-400" />
              <span>{isEditing ? 'Save Challan Changes' : 'Generate Challan'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
