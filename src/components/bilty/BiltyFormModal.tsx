import React, { useState, useEffect } from 'react';
import { X, Plus, Trash2, Calculator, Building, Truck, FileText } from 'lucide-react';
import { Bilty, GoodsItem, PaymentType, TaxScheme, GstPayer } from '../../types/bilty';
import { Party, TruckMaster, StationRoute, CompanySettings } from '../../types/master';
import { StorageService } from '../../services/storage';

interface BiltyFormModalProps {
  isOpen: boolean;
  biltyToEdit?: Bilty | null;
  parties: Party[];
  trucks: TruckMaster[];
  routes: StationRoute[];
  settings: CompanySettings;
  onSave: (bilty: Bilty) => void;
  onClose: () => void;
}

export const BiltyFormModal: React.FC<BiltyFormModalProps> = ({
  isOpen,
  biltyToEdit,
  parties,
  trucks,
  routes,
  settings,
  onSave,
  onClose,
}) => {
  if (!isOpen) return null;

  const isEditing = Boolean(biltyToEdit);

  // Core Form State
  const [biltyNumber, setBiltyNumber] = useState(
    biltyToEdit?.biltyNumber || StorageService.getNextBiltyNumber()
  );
  const [manualLrNumber, setManualLrNumber] = useState(biltyToEdit?.manualLrNumber || '');
  const [date, setDate] = useState(
    biltyToEdit?.date || new Date().toISOString().split('T')[0]
  );

  // Consignor State
  const [consignorPartyId, setConsignorPartyId] = useState('');
  const [consignorName, setConsignorName] = useState(biltyToEdit?.consignor.name || '');
  const [consignorGstin, setConsignorGstin] = useState(biltyToEdit?.consignor.gstin || '');
  const [consignorPhone, setConsignorPhone] = useState(biltyToEdit?.consignor.phone || '');
  const [consignorAddress, setConsignorAddress] = useState(biltyToEdit?.consignor.address || '');
  const [consignorCity, setConsignorCity] = useState(biltyToEdit?.consignor.city || '');
  const [consignorState, setConsignorState] = useState(biltyToEdit?.consignor.state || '');
  const [consignorStateCode, setConsignorStateCode] = useState(biltyToEdit?.consignor.stateCode || '');

  // Consignee State
  const [consigneePartyId, setConsigneePartyId] = useState('');
  const [consigneeName, setConsigneeName] = useState(biltyToEdit?.consignee.name || '');
  const [consigneeGstin, setConsigneeGstin] = useState(biltyToEdit?.consignee.gstin || '');
  const [consigneePhone, setConsigneePhone] = useState(biltyToEdit?.consignee.phone || '');
  const [consigneeAddress, setConsigneeAddress] = useState(biltyToEdit?.consignee.address || '');
  const [consigneeCity, setConsigneeCity] = useState(biltyToEdit?.consignee.city || '');
  const [consigneeState, setConsigneeState] = useState(biltyToEdit?.consignee.state || '');
  const [consigneeStateCode, setConsigneeStateCode] = useState(biltyToEdit?.consignee.stateCode || '');

  // Route & Vehicle
  const [fromCity, setFromCity] = useState(biltyToEdit?.fromCity || settings.city || 'Navi Mumbai');
  const [toCity, setToCity] = useState(biltyToEdit?.toCity || '');
  const [deliveryAddress, setDeliveryAddress] = useState(biltyToEdit?.deliveryAddress || '');
  const [truckNumber, setTruckNumber] = useState(biltyToEdit?.truckNumber || '');

  // Goods Items
  const [items, setItems] = useState<GoodsItem[]>(
    biltyToEdit?.items || [
      {
        id: '1',
        packages: 100,
        packageType: 'Boxes',
        description: 'General Merchandise Goods',
        actualWeightKg: 2000,
        chargedWeightKg: 2000,
        rateType: 'PER_KG',
        rate: 5.0,
        freightAmount: 10000,
      },
    ]
  );

  // Financials & Charges
  const [hamaliCharges, setHamaliCharges] = useState<number>(biltyToEdit?.charges.hamaliCharges || 500);
  const [biltyCharges, setBiltyCharges] = useState<number>(biltyToEdit?.charges.biltyCharges || 100);
  const [doorDeliveryCharges, setDoorDeliveryCharges] = useState<number>(
    biltyToEdit?.charges.doorDeliveryCharges || 0
  );
  const [otherCharges, setOtherCharges] = useState<number>(biltyToEdit?.charges.otherCharges || 0);

  // GST & Compliance
  const [gstRatePercent, setGstRatePercent] = useState<number>(
    biltyToEdit?.charges.gstRatePercent ?? 5
  );
  const [taxScheme, setTaxScheme] = useState<TaxScheme>(
    biltyToEdit?.charges.taxScheme || 'RCM'
  );
  const [gstPaidBy, setGstPaidBy] = useState<GstPayer>(
    biltyToEdit?.charges.gstPaidBy || 'CONSIGNEE'
  );

  const [paymentType, setPaymentType] = useState<PaymentType>(
    biltyToEdit?.paymentType || 'TO_PAY'
  );
  const [advanceReceived, setAdvanceReceived] = useState<number>(
    biltyToEdit?.charges.advanceReceived || 0
  );

  // Compliance fields
  const [invoiceNumber, setInvoiceNumber] = useState(biltyToEdit?.invoiceNumber || '');
  const [invoiceValue, setInvoiceValue] = useState<number | undefined>(biltyToEdit?.invoiceValue);
  const [eWayBillNumber, setEWayBillNumber] = useState(biltyToEdit?.eWayBillNumber || '');
  const [eWayBillExpiryDate, setEWayBillExpiryDate] = useState(
    biltyToEdit?.eWayBillExpiryDate || ''
  );
  const [remarks, setRemarks] = useState(biltyToEdit?.remarks || '');

  const [errors, setErrors] = useState<Record<string, string>>({});

  // Auto-fill party details on dropdown select
  const handleConsignorSelect = (partyId: string) => {
    setConsignorPartyId(partyId);
    const p = parties.find((it) => it.id === partyId);
    if (p) {
      setConsignorName(p.name);
      setConsignorGstin(p.gstin || '');
      setConsignorPhone(p.phone || '');
      setConsignorAddress(p.address || '');
      setConsignorCity(p.city || '');
      setConsignorState(p.state || '');
      setConsignorStateCode(p.stateCode || '');
      if (!fromCity) setFromCity(p.city);
    }
  };

  const handleConsigneeSelect = (partyId: string) => {
    setConsigneePartyId(partyId);
    const p = parties.find((it) => it.id === partyId);
    if (p) {
      setConsigneeName(p.name);
      setConsigneeGstin(p.gstin || '');
      setConsigneePhone(p.phone || '');
      setConsigneeAddress(p.address || '');
      setConsigneeCity(p.city || '');
      setConsigneeState(p.state || '');
      setConsigneeStateCode(p.stateCode || '');
      if (!toCity) setToCity(p.city);
    }
  };

  // Add Item
  const handleAddItem = () => {
    const newItem: GoodsItem = {
      id: Math.random().toString(36).substring(2, 9),
      packages: 50,
      packageType: 'Boxes',
      description: '',
      actualWeightKg: 1000,
      chargedWeightKg: 1000,
      rateType: 'PER_KG',
      rate: 5.0,
      freightAmount: 5000,
    };
    setItems([...items, newItem]);
  };

  const handleRemoveItem = (id: string) => {
    if (items.length <= 1) return;
    setItems(items.filter((item) => item.id !== id));
  };

  const updateItemField = (
    id: string,
    field: keyof GoodsItem,
    value: any
  ) => {
    setItems(
      items.map((it) => {
        if (it.id !== id) return it;
        const updated = { ...it, [field]: value };

        // Recalculate line freight
        let freight = 0;
        if (updated.rateType === 'PER_KG') {
          freight = Number(updated.chargedWeightKg || 0) * Number(updated.rate || 0);
        } else if (updated.rateType === 'PER_TON') {
          freight = (Number(updated.chargedWeightKg || 0) / 1000) * Number(updated.rate || 0);
        } else if (updated.rateType === 'PER_PACKAGE') {
          freight = Number(updated.packages || 0) * Number(updated.rate || 0);
        } else {
          // FIXED
          freight = Number(updated.rate || 0);
        }
        updated.freightAmount = Math.round(freight);
        return updated;
      })
    );
  };

  // Aggregate calculations
  const totalPackages = items.reduce((acc, it) => acc + (Number(it.packages) || 0), 0);
  const totalActualWeightKg = items.reduce((acc, it) => acc + (Number(it.actualWeightKg) || 0), 0);
  const totalChargedWeightKg = items.reduce((acc, it) => acc + (Number(it.chargedWeightKg) || 0), 0);
  const basicFreight = items.reduce((acc, it) => acc + (Number(it.freightAmount) || 0), 0);

  const subtotal =
    basicFreight +
    (Number(hamaliCharges) || 0) +
    (Number(biltyCharges) || 0) +
    (Number(doorDeliveryCharges) || 0) +
    (Number(otherCharges) || 0);

  // Check interstate
  const isInterState =
    consignorStateCode && consigneeStateCode
      ? consignorStateCode !== consigneeStateCode
      : fromCity.toLowerCase() !== toCity.toLowerCase();

  let cgstAmount = 0;
  let sgstAmount = 0;
  let igstAmount = 0;
  let totalGst = 0;

  if (taxScheme !== 'EXEMPT') {
    totalGst = (subtotal * (Number(gstRatePercent) || 0)) / 100;
    if (isInterState) {
      igstAmount = totalGst;
    } else {
      cgstAmount = totalGst / 2;
      sgstAmount = totalGst / 2;
    }
  }

  // If RCM, transporter does not bill GST to client directly, recipient pays govt
  const grandTotal =
    taxScheme === 'FORWARD_CHARGE' ? subtotal + totalGst : subtotal;

  const balancePayable = Math.max(0, grandTotal - (Number(advanceReceived) || 0));

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!biltyNumber.trim()) errs.biltyNumber = 'Bilty number is required';
    if (!date) errs.date = 'Date is required';
    if (!consignorName.trim()) errs.consignorName = 'Consignor (Sender) name is required';
    if (!consigneeName.trim()) errs.consigneeName = 'Consignee (Receiver) name is required';
    if (!fromCity.trim()) errs.fromCity = 'Origin city is required';
    if (!toCity.trim()) errs.toCity = 'Destination city is required';
    if (items.length === 0) errs.items = 'At least one goods item is required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const biltyData: Bilty = {
      id: biltyToEdit?.id || `lr-${Date.now()}`,
      biltyNumber: biltyNumber.trim(),
      manualLrNumber: manualLrNumber.trim() || undefined,
      date,
      consignor: {
        name: consignorName.trim(),
        gstin: consignorGstin.trim().toUpperCase() || undefined,
        phone: consignorPhone.trim() || undefined,
        address: consignorAddress.trim() || undefined,
        city: consignorCity.trim() || undefined,
        state: consignorState.trim() || undefined,
        stateCode: consignorStateCode.trim() || undefined,
      },
      consignee: {
        name: consigneeName.trim(),
        gstin: consigneeGstin.trim().toUpperCase() || undefined,
        phone: consigneePhone.trim() || undefined,
        address: consigneeAddress.trim() || undefined,
        city: consigneeCity.trim() || undefined,
        state: consigneeState.trim() || undefined,
        stateCode: consigneeStateCode.trim() || undefined,
      },
      fromCity: fromCity.trim(),
      toCity: toCity.trim(),
      deliveryAddress: deliveryAddress.trim() || undefined,
      truckNumber: truckNumber.trim() || undefined,
      challanId: biltyToEdit?.challanId,
      challanNumber: biltyToEdit?.challanNumber,
      items,
      totalPackages,
      totalActualWeightKg,
      totalChargedWeightKg,
      paymentType,
      charges: {
        basicFreight,
        hamaliCharges: Number(hamaliCharges) || 0,
        biltyCharges: Number(biltyCharges) || 0,
        doorDeliveryCharges: Number(doorDeliveryCharges) || 0,
        otherCharges: Number(otherCharges) || 0,
        subtotal,
        gstRatePercent: Number(gstRatePercent) || 0,
        taxScheme,
        gstPaidBy,
        cgstAmount,
        sgstAmount,
        igstAmount,
        totalGst,
        grandTotal,
        advanceReceived: Number(advanceReceived) || 0,
        balancePayable,
      },
      invoiceNumber: invoiceNumber.trim() || undefined,
      invoiceValue: invoiceValue ? Number(invoiceValue) : undefined,
      eWayBillNumber: eWayBillNumber.trim() || undefined,
      eWayBillExpiryDate: eWayBillExpiryDate || undefined,
      remarks: remarks.trim() || undefined,
      status: biltyToEdit?.status || 'BOOKED',
      createdAt: biltyToEdit?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    onSave(biltyData);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 flex items-center justify-center p-3">
      <div className="bg-white border border-slate-300 rounded shadow-2xl max-w-5xl w-full my-6 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Modal Top Header */}
        <div className="px-5 py-3 border-b border-slate-200 flex items-center justify-between bg-slate-900 text-white">
          <div className="flex items-center space-x-2">
            <FileText className="w-5 h-5 text-indigo-400" />
            <div>
              <h2 className="text-sm font-bold tracking-wide uppercase">
                {isEditing ? `Edit Bilty: ${biltyToEdit?.biltyNumber}` : 'Create New Bilty (Lorry Receipt / LR)'}
              </h2>
              <span className="text-[11px] text-slate-400 font-normal">
                Full Truck Load (FTL) Consignment Note
              </span>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white rounded p-1">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="overflow-y-auto p-5 space-y-5 text-xs flex-1">
          {/* Section 1: Document & Date Meta */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 bg-slate-50 p-3 rounded border border-slate-200">
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 uppercase mb-1">
                Bilty Number <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={biltyNumber}
                onChange={(e) => setBiltyNumber(e.target.value)}
                placeholder="LR-2026-0001"
                className="w-full p-2 border border-slate-300 rounded font-mono font-bold bg-white focus:ring-1 focus:ring-slate-900 focus:border-slate-900 outline-none"
              />
              {errors.biltyNumber && <p className="text-rose-600 text-[10px] mt-0.5">{errors.biltyNumber}</p>}
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-700 uppercase mb-1">
                Manual LR / Book Ref
              </label>
              <input
                type="text"
                value={manualLrNumber}
                onChange={(e) => setManualLrNumber(e.target.value)}
                placeholder="Book No. / Slip #"
                className="w-full p-2 border border-slate-300 rounded font-mono bg-white focus:ring-1 focus:ring-slate-900 outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-700 uppercase mb-1">
                Booking Date <span className="text-rose-500">*</span>
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full p-2 border border-slate-300 rounded font-mono bg-white focus:ring-1 focus:ring-slate-900 outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-700 uppercase mb-1">
                Payment Type <span className="text-rose-500">*</span>
              </label>
              <select
                value={paymentType}
                onChange={(e) => setPaymentType(e.target.value as PaymentType)}
                className="w-full p-2 border border-slate-300 rounded font-semibold bg-white focus:ring-1 focus:ring-slate-900 outline-none"
              >
                <option value="TO_PAY">TO PAY (Consignee Pays at Dest)</option>
                <option value="PAID">PAID (Consignor Paid Advance)</option>
                <option value="TBB">TBB (To Be Billed / Account)</option>
              </select>
            </div>
          </div>

          {/* Section 2: Consignor & Consignee Parties */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Consignor (Sender) */}
            <div className="border border-slate-300 rounded p-3 bg-slate-50/50">
              <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-200">
                <span className="font-bold text-slate-900 uppercase text-[11px] flex items-center space-x-1">
                  <Building className="w-3.5 h-3.5 text-slate-600 mr-1" />
                  Consignor (Sender)
                </span>
                <select
                  value={consignorPartyId}
                  onChange={(e) => handleConsignorSelect(e.target.value)}
                  className="text-[11px] p-1 border border-slate-300 rounded bg-white max-w-[200px]"
                >
                  <option value="">-- Choose From Master --</option>
                  {parties.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.city})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <div>
                  <label className="block text-[10px] font-semibold text-slate-600 uppercase">
                    Company / Sender Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={consignorName}
                    onChange={(e) => setConsignorName(e.target.value)}
                    placeholder="Enter Sender Company Name"
                    className="w-full p-1.5 border border-slate-300 rounded bg-white text-xs"
                  />
                  {errors.consignorName && <p className="text-rose-600 text-[10px]">{errors.consignorName}</p>}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-600 uppercase">GSTIN</label>
                    <input
                      type="text"
                      value={consignorGstin}
                      onChange={(e) => setConsignorGstin(e.target.value.toUpperCase())}
                      placeholder="27AAACB1234D1Z2"
                      className="w-full p-1.5 border border-slate-300 rounded bg-white font-mono text-xs uppercase"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-600 uppercase">Phone / Contact</label>
                    <input
                      type="text"
                      value={consignorPhone}
                      onChange={(e) => setConsignorPhone(e.target.value)}
                      placeholder="+91 98..."
                      className="w-full p-1.5 border border-slate-300 rounded bg-white text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-semibold text-slate-600 uppercase">Address</label>
                  <input
                    type="text"
                    value={consignorAddress}
                    onChange={(e) => setConsignorAddress(e.target.value)}
                    placeholder="Street, Industrial Area"
                    className="w-full p-1.5 border border-slate-300 rounded bg-white text-xs"
                  />
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-600 uppercase">City</label>
                    <input
                      type="text"
                      value={consignorCity}
                      onChange={(e) => setConsignorCity(e.target.value)}
                      placeholder="Pune"
                      className="w-full p-1.5 border border-slate-300 rounded bg-white text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-600 uppercase">State</label>
                    <input
                      type="text"
                      value={consignorState}
                      onChange={(e) => setConsignorState(e.target.value)}
                      placeholder="Maharashtra"
                      className="w-full p-1.5 border border-slate-300 rounded bg-white text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-600 uppercase">State Code</label>
                    <input
                      type="text"
                      value={consignorStateCode}
                      onChange={(e) => setConsignorStateCode(e.target.value)}
                      placeholder="27"
                      className="w-full p-1.5 border border-slate-300 rounded bg-white font-mono text-xs"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Consignee (Receiver) */}
            <div className="border border-slate-300 rounded p-3 bg-slate-50/50">
              <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-200">
                <span className="font-bold text-slate-900 uppercase text-[11px] flex items-center space-x-1">
                  <Building className="w-3.5 h-3.5 text-slate-600 mr-1" />
                  Consignee (Receiver)
                </span>
                <select
                  value={consigneePartyId}
                  onChange={(e) => handleConsigneeSelect(e.target.value)}
                  className="text-[11px] p-1 border border-slate-300 rounded bg-white max-w-[200px]"
                >
                  <option value="">-- Choose From Master --</option>
                  {parties.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.city})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <div>
                  <label className="block text-[10px] font-semibold text-slate-600 uppercase">
                    Company / Receiver Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={consigneeName}
                    onChange={(e) => setConsigneeName(e.target.value)}
                    placeholder="Enter Receiver Company Name"
                    className="w-full p-1.5 border border-slate-300 rounded bg-white text-xs"
                  />
                  {errors.consigneeName && <p className="text-rose-600 text-[10px]">{errors.consigneeName}</p>}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-600 uppercase">GSTIN</label>
                    <input
                      type="text"
                      value={consigneeGstin}
                      onChange={(e) => setConsigneeGstin(e.target.value.toUpperCase())}
                      placeholder="06AAACJ8899N1Z0"
                      className="w-full p-1.5 border border-slate-300 rounded bg-white font-mono text-xs uppercase"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-600 uppercase">Phone / Contact</label>
                    <input
                      type="text"
                      value={consigneePhone}
                      onChange={(e) => setConsigneePhone(e.target.value)}
                      placeholder="+91 98..."
                      className="w-full p-1.5 border border-slate-300 rounded bg-white text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-semibold text-slate-600 uppercase">Address</label>
                  <input
                    type="text"
                    value={consigneeAddress}
                    onChange={(e) => setConsigneeAddress(e.target.value)}
                    placeholder="Godown / Factory Address"
                    className="w-full p-1.5 border border-slate-300 rounded bg-white text-xs"
                  />
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-600 uppercase">City</label>
                    <input
                      type="text"
                      value={consigneeCity}
                      onChange={(e) => setConsigneeCity(e.target.value)}
                      placeholder="Gurugram"
                      className="w-full p-1.5 border border-slate-300 rounded bg-white text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-600 uppercase">State</label>
                    <input
                      type="text"
                      value={consigneeState}
                      onChange={(e) => setConsigneeState(e.target.value)}
                      placeholder="Haryana"
                      className="w-full p-1.5 border border-slate-300 rounded bg-white text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-600 uppercase">State Code</label>
                    <input
                      type="text"
                      value={consigneeStateCode}
                      onChange={(e) => setConsigneeStateCode(e.target.value)}
                      placeholder="06"
                      className="w-full p-1.5 border border-slate-300 rounded bg-white font-mono text-xs"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Section 3: Transit Route & Truck Selection */}
          <div className="border border-slate-300 rounded p-3 bg-slate-50/50">
            <span className="font-bold text-slate-900 uppercase text-[11px] block mb-2">
              Route & Transit Details
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-[10px] font-semibold text-slate-600 uppercase">
                  From (Origin) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={fromCity}
                  onChange={(e) => setFromCity(e.target.value)}
                  placeholder="Navi Mumbai"
                  className="w-full p-1.5 border border-slate-300 rounded bg-white text-xs"
                />
                {errors.fromCity && <p className="text-rose-600 text-[10px]">{errors.fromCity}</p>}
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-slate-600 uppercase">
                  To (Destination) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={toCity}
                  onChange={(e) => setToCity(e.target.value)}
                  placeholder="Gurugram"
                  className="w-full p-1.5 border border-slate-300 rounded bg-white text-xs"
                />
                {errors.toCity && <p className="text-rose-600 text-[10px]">{errors.toCity}</p>}
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-slate-600 uppercase">
                  Door Delivery Address
                </label>
                <input
                  type="text"
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder="Exact Godown / Unloading point"
                  className="w-full p-1.5 border border-slate-300 rounded bg-white text-xs"
                />
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-slate-600 uppercase">
                  Assigned Truck / Vehicle No.
                </label>
                <div className="flex space-x-1">
                  <input
                    type="text"
                    value={truckNumber}
                    onChange={(e) => setTruckNumber(e.target.value.toUpperCase())}
                    placeholder="NL-01-AF-3419"
                    className="w-full p-1.5 border border-slate-300 rounded bg-white font-mono uppercase text-xs"
                  />
                  <select
                    onChange={(e) => {
                      if (e.target.value) setTruckNumber(e.target.value);
                    }}
                    className="text-[10px] p-1 border border-slate-300 rounded bg-white max-w-[70px]"
                    title="Pick from saved trucks"
                  >
                    <option value="">Fleet</option>
                    {trucks.map((t) => (
                      <option key={t.id} value={t.truckNumber}>
                        {t.truckNumber}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Section 4: Goods & Packages Table */}
          <div className="border border-slate-300 rounded overflow-hidden">
            <div className="px-3 py-2 bg-slate-100 border-b border-slate-300 flex items-center justify-between">
              <span className="font-bold text-slate-900 uppercase text-[11px]">
                Consignment Goods Details ({items.length} items)
              </span>
              <button
                type="button"
                onClick={handleAddItem}
                className="flex items-center space-x-1 bg-slate-900 hover:bg-slate-800 text-white px-2.5 py-1 rounded text-[11px] font-medium"
              >
                <Plus className="w-3 h-3" />
                <span>Add Item Row</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-300 text-[10px] font-bold uppercase text-slate-700">
                    <th className="p-2 w-10 text-center">#</th>
                    <th className="p-2 w-24">Packages</th>
                    <th className="p-2 w-28">Type</th>
                    <th className="p-2">Description of Goods</th>
                    <th className="p-2 w-24 text-right">Actual Wt (Kg)</th>
                    <th className="p-2 w-24 text-right">Charged Wt (Kg)</th>
                    <th className="p-2 w-28">Rate Type</th>
                    <th className="p-2 w-20 text-right">Rate (₹)</th>
                    <th className="p-2 w-24 text-right">Freight (₹)</th>
                    <th className="p-2 w-10 text-center"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {items.map((item, idx) => (
                    <tr key={item.id} className="hover:bg-slate-50">
                      <td className="p-2 text-center font-mono text-slate-500">{idx + 1}</td>
                      <td className="p-2">
                        <input
                          type="number"
                          value={item.packages}
                          onChange={(e) => updateItemField(item.id, 'packages', Number(e.target.value))}
                          className="w-full p-1 border border-slate-300 rounded font-mono text-xs"
                          min="1"
                        />
                      </td>
                      <td className="p-2">
                        <select
                          value={item.packageType}
                          onChange={(e) => updateItemField(item.id, 'packageType', e.target.value)}
                          className="w-full p-1 border border-slate-300 rounded text-xs"
                        >
                          <option value="Boxes">Boxes</option>
                          <option value="Bags">Bags</option>
                          <option value="Bundles">Bundles</option>
                          <option value="Drums">Drums</option>
                          <option value="Rolls">Rolls</option>
                          <option value="Cartons">Cartons</option>
                          <option value="Wooden Crates">Crates</option>
                          <option value="Pallets">Pallets</option>
                          <option value="Pieces">Pieces</option>
                        </select>
                      </td>
                      <td className="p-2">
                        <input
                          type="text"
                          value={item.description}
                          onChange={(e) => updateItemField(item.id, 'description', e.target.value)}
                          placeholder="e.g. Cotton Yarn / Auto Parts"
                          className="w-full p-1 border border-slate-300 rounded text-xs"
                        />
                      </td>
                      <td className="p-2 text-right">
                        <input
                          type="number"
                          value={item.actualWeightKg}
                          onChange={(e) => updateItemField(item.id, 'actualWeightKg', Number(e.target.value))}
                          className="w-full p-1 border border-slate-300 rounded font-mono text-xs text-right"
                          min="0"
                        />
                      </td>
                      <td className="p-2 text-right">
                        <input
                          type="number"
                          value={item.chargedWeightKg}
                          onChange={(e) => updateItemField(item.id, 'chargedWeightKg', Number(e.target.value))}
                          className="w-full p-1 border border-slate-300 rounded font-mono text-xs text-right font-bold"
                          min="0"
                        />
                      </td>
                      <td className="p-2">
                        <select
                          value={item.rateType}
                          onChange={(e) => updateItemField(item.id, 'rateType', e.target.value)}
                          className="w-full p-1 border border-slate-300 rounded text-xs font-mono"
                        >
                          <option value="PER_KG">Per Kg</option>
                          <option value="PER_TON">Per Ton</option>
                          <option value="PER_PACKAGE">Per Pkg</option>
                          <option value="FIXED">Fixed Lumpsum</option>
                        </select>
                      </td>
                      <td className="p-2 text-right">
                        <input
                          type="number"
                          step="0.1"
                          value={item.rate}
                          onChange={(e) => updateItemField(item.id, 'rate', Number(e.target.value))}
                          className="w-full p-1 border border-slate-300 rounded font-mono text-xs text-right"
                        />
                      </td>
                      <td className="p-2 text-right font-mono font-bold text-slate-900">
                        ₹{item.freightAmount.toLocaleString('en-IN')}
                      </td>
                      <td className="p-2 text-center">
                        <button
                          type="button"
                          onClick={() => handleRemoveItem(item.id)}
                          disabled={items.length <= 1}
                          className="text-slate-400 hover:text-rose-600 disabled:opacity-30"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="bg-slate-100 font-bold border-t border-slate-300 text-xs">
                    <td colSpan={3} className="p-2 text-right">TOTAL:</td>
                    <td className="p-2 font-mono text-slate-800">{totalPackages} Packages</td>
                    <td className="p-2 text-right font-mono">{totalActualWeightKg} Kg</td>
                    <td className="p-2 text-right font-mono text-slate-900">{totalChargedWeightKg} Kg</td>
                    <td colSpan={2} className="p-2 text-right">Basic Freight:</td>
                    <td className="p-2 text-right font-mono text-indigo-700 font-bold">
                      ₹{basicFreight.toLocaleString('en-IN')}
                    </td>
                    <td></td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>

          {/* Section 5: Charges Breakdown & GST Settings */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Additional Charges */}
            <div className="border border-slate-300 rounded p-3 bg-slate-50/50 space-y-2">
              <span className="font-bold text-slate-900 uppercase text-[11px] block border-b border-slate-200 pb-1">
                Other Charges & Deductions
              </span>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-semibold text-slate-600 uppercase">Hamali / Loading (₹)</label>
                  <input
                    type="number"
                    value={hamaliCharges}
                    onChange={(e) => setHamaliCharges(Number(e.target.value))}
                    className="w-full p-1.5 border border-slate-300 rounded bg-white font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-slate-600 uppercase">Bilty / Statistical (₹)</label>
                  <input
                    type="number"
                    value={biltyCharges}
                    onChange={(e) => setBiltyCharges(Number(e.target.value))}
                    className="w-full p-1.5 border border-slate-300 rounded bg-white font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-slate-600 uppercase">Door Delivery (₹)</label>
                  <input
                    type="number"
                    value={doorDeliveryCharges}
                    onChange={(e) => setDoorDeliveryCharges(Number(e.target.value))}
                    className="w-full p-1.5 border border-slate-300 rounded bg-white font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-slate-600 uppercase">Other Charges (₹)</label>
                  <input
                    type="number"
                    value={otherCharges}
                    onChange={(e) => setOtherCharges(Number(e.target.value))}
                    className="w-full p-1.5 border border-slate-300 rounded bg-white font-mono text-xs"
                  />
                </div>
              </div>

              <div className="pt-2 border-t border-slate-200">
                <span className="font-bold text-slate-900 uppercase text-[11px] block mb-1">
                  E-Way Bill & Invoicing
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-600 uppercase">Consignor Invoice No.</label>
                    <input
                      type="text"
                      value={invoiceNumber}
                      onChange={(e) => setInvoiceNumber(e.target.value)}
                      placeholder="INV/2026/..."
                      className="w-full p-1.5 border border-slate-300 rounded bg-white text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-600 uppercase">Declared Value (₹)</label>
                    <input
                      type="number"
                      value={invoiceValue || ''}
                      onChange={(e) => setInvoiceValue(e.target.value ? Number(e.target.value) : undefined)}
                      placeholder="Invoice Amount"
                      className="w-full p-1.5 border border-slate-300 rounded bg-white text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-600 uppercase">E-Way Bill Number</label>
                    <input
                      type="text"
                      value={eWayBillNumber}
                      onChange={(e) => setEWayBillNumber(e.target.value)}
                      placeholder="12-digit number"
                      className="w-full p-1.5 border border-slate-300 rounded bg-white text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-600 uppercase">E-Way Expiry Date</label>
                    <input
                      type="date"
                      value={eWayBillExpiryDate}
                      onChange={(e) => setEWayBillExpiryDate(e.target.value)}
                      className="w-full p-1.5 border border-slate-300 rounded bg-white text-xs font-mono"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* GST Scheme & Financial Summary Box */}
            <div className="border border-slate-300 rounded p-3 bg-slate-50/50 space-y-2">
              <span className="font-bold text-slate-900 uppercase text-[11px] block border-b border-slate-200 pb-1">
                GST Settings (SAC: 9965 GTA Roadways)
              </span>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[10px] font-semibold text-slate-600 uppercase">GST Rate</label>
                  <select
                    value={gstRatePercent}
                    onChange={(e) => setGstRatePercent(Number(e.target.value))}
                    className="w-full p-1.5 border border-slate-300 rounded bg-white font-mono text-xs"
                  >
                    <option value={5}>5% (Standard GTA)</option>
                    <option value={12}>12% (Forward Charge with ITC)</option>
                    <option value={0}>0% (Exempt Consignment)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-slate-600 uppercase">Tax Scheme</label>
                  <select
                    value={taxScheme}
                    onChange={(e) => setTaxScheme(e.target.value as TaxScheme)}
                    className="w-full p-1.5 border border-slate-300 rounded bg-white text-xs font-semibold"
                  >
                    <option value="RCM">RCM (Reverse Charge)</option>
                    <option value="FORWARD_CHARGE">Forward Charge (FCM)</option>
                    <option value="EXEMPT">Exempt</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-slate-600 uppercase">GST Paid By</label>
                  <select
                    value={gstPaidBy}
                    onChange={(e) => setGstPaidBy(e.target.value as GstPayer)}
                    className="w-full p-1.5 border border-slate-300 rounded bg-white text-xs"
                  >
                    <option value="CONSIGNEE">Consignee (Recipient)</option>
                    <option value="CONSIGNOR">Consignor (Sender)</option>
                    <option value="TRANSPORTER">Transporter (FCM)</option>
                    <option value="EXEMPT">Exempt</option>
                  </select>
                </div>
              </div>

              {/* Financial Summary Calculation Table */}
              <div className="bg-white p-2.5 rounded border border-slate-200 mt-2 font-mono text-xs space-y-1">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal Freight:</span>
                  <span>₹{subtotal.toFixed(2)}</span>
                </div>

                {taxScheme === 'FORWARD_CHARGE' ? (
                  <>
                    {cgstAmount > 0 && (
                      <div className="flex justify-between text-slate-600 text-[11px]">
                        <span>CGST ({gstRatePercent / 2}%):</span>
                        <span>₹{cgstAmount.toFixed(2)}</span>
                      </div>
                    )}
                    {sgstAmount > 0 && (
                      <div className="flex justify-between text-slate-600 text-[11px]">
                        <span>SGST ({gstRatePercent / 2}%):</span>
                        <span>₹{sgstAmount.toFixed(2)}</span>
                      </div>
                    )}
                    {igstAmount > 0 && (
                      <div className="flex justify-between text-slate-600 text-[11px]">
                        <span>IGST ({gstRatePercent}%):</span>
                        <span>₹{igstAmount.toFixed(2)}</span>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="flex justify-between text-amber-700 text-[11px] bg-amber-50 p-1 rounded">
                    <span>GST (RCM Applicable):</span>
                    <span>₹{totalGst.toFixed(2)} (Paid by {gstPaidBy})</span>
                  </div>
                )}

                <div className="flex justify-between font-bold text-sm text-slate-900 border-t border-slate-300 pt-1">
                  <span>Grand Total:</span>
                  <span>₹{grandTotal.toFixed(2)}</span>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200">
                  <div>
                    <label className="block text-[10px] font-sans font-semibold text-slate-600 uppercase">Advance Received (₹)</label>
                    <input
                      type="number"
                      value={advanceReceived}
                      onChange={(e) => setAdvanceReceived(Number(e.target.value))}
                      className="w-full p-1 border border-slate-300 rounded font-mono text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-sans font-semibold text-slate-600 uppercase">Balance Payable (₹)</label>
                    <div className="p-1 font-bold font-mono text-sm text-rose-700">
                      ₹{balancePayable.toFixed(2)}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Remarks */}
          <div>
            <label className="block text-[10px] font-semibold text-slate-600 uppercase mb-1">
              Instructions / Driver Remarks
            </label>
            <input
              type="text"
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="e.g. Fragile items, deliver during daylight hours only"
              className="w-full p-2 border border-slate-300 rounded bg-white text-xs"
            />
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
              className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded font-medium text-xs shadow-sm flex items-center space-x-1"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>{isEditing ? 'Save Bilty Changes' : 'Generate Bilty'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
