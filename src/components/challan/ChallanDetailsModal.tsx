import React from 'react';
import { X, Printer, Edit, Trash2, Truck, CheckCircle2, ArrowRight } from 'lucide-react';
import { Challan } from '../../types/challan';

interface ChallanDetailsModalProps {
  challan: Challan | null;
  onClose: () => void;
  onEdit: (challan: Challan) => void;
  onPrint: (challan: Challan) => void;
  onDelete: (challan: Challan) => void;
  onStatusChange: (challan: Challan, status: any) => void;
}

export const ChallanDetailsModal: React.FC<ChallanDetailsModalProps> = ({
  challan,
  onClose,
  onEdit,
  onPrint,
  onDelete,
  onStatusChange,
}) => {
  if (!challan) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 flex items-center justify-center p-3">
      <div className="bg-white border border-slate-300 rounded shadow-2xl max-w-4xl w-full my-6 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-5 py-3 border-b border-slate-200 flex items-center justify-between bg-slate-900 text-white">
          <div className="flex items-center space-x-3">
            <Truck className="w-5 h-5 text-emerald-400" />
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-sm font-bold tracking-wide uppercase font-mono">{challan.challanNumber}</h2>
                <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded border border-slate-700 bg-slate-800 text-slate-200">
                  {challan.status}
                </span>
                <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded border border-slate-700 bg-slate-800 text-emerald-300 font-mono">
                  {challan.truckNumber}
                </span>
              </div>
              <span className="text-[11px] text-slate-400">
                Dispatched on {challan.date} • Created at {new Date(challan.createdAt).toLocaleDateString()}
              </span>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => onPrint(challan)}
              className="flex items-center space-x-1 bg-emerald-600 hover:bg-emerald-700 text-white px-2.5 py-1.5 rounded text-xs font-medium"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Challan</span>
            </button>
            <button
              onClick={() => onEdit(challan)}
              className="flex items-center space-x-1 bg-slate-800 hover:bg-slate-700 text-slate-200 px-2.5 py-1.5 rounded text-xs font-medium border border-slate-700"
            >
              <Edit className="w-3.5 h-3.5" />
              <span>Edit</span>
            </button>
            <button onClick={onClose} className="text-slate-400 hover:text-white rounded p-1">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-5 overflow-y-auto space-y-4 text-xs">
          {/* Top Info Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-slate-50 p-3 rounded border border-slate-200">
            <div>
              <span className="text-slate-500 uppercase font-semibold text-[10px] block">Transit Route</span>
              <div className="font-bold text-slate-900 text-sm flex items-center space-x-1">
                <span>{challan.fromCity}</span>
                <span className="text-slate-400">→</span>
                <span>{challan.toCity}</span>
              </div>
              {challan.expectedDeliveryDate && (
                <div className="text-[11px] text-slate-600 mt-0.5">
                  <strong>Expected Arrival:</strong> {challan.expectedDeliveryDate}
                </div>
              )}
            </div>

            <div>
              <span className="text-slate-500 uppercase font-semibold text-[10px] block">Driver Particulars</span>
              <div className="font-bold text-slate-900 text-sm">{challan.driverName}</div>
              <div className="text-[11px] text-slate-600 mt-0.5 font-mono">
                <span>Phone: {challan.driverPhone}</span>
                {challan.driverLicenseNumber && <div>DL: {challan.driverLicenseNumber}</div>}
              </div>
            </div>

            <div>
              <span className="text-slate-500 uppercase font-semibold text-[10px] block">Fleet & Broker</span>
              <div className="font-bold text-slate-900 text-sm">{challan.truckOwnerName}</div>
              <div className="text-[11px] text-slate-600 mt-0.5">
                <div>Type: {challan.truckType}</div>
                {challan.brokerName && <div>Broker: {challan.brokerName}</div>}
              </div>
            </div>
          </div>

          {/* Attached Bilties Table (Multi-Bilty Manifest) */}
          <div className="border border-slate-200 rounded overflow-hidden">
            <div className="bg-slate-100 px-3 py-1.5 font-bold uppercase text-[10px] text-slate-700 flex justify-between">
              <span>Attached Consignments ({challan.attachedBilties.length} Bilties Loaded)</span>
              <span className="font-mono">{challan.totalLoadedPackages} Pkgs • {challan.totalLoadedWeightKg} Kg</span>
            </div>
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-bold uppercase text-slate-600">
                  <th className="p-2 w-8 text-center">#</th>
                  <th className="p-2">Bilty No.</th>
                  <th className="p-2">Date</th>
                  <th className="p-2">Consignor</th>
                  <th className="p-2">Consignee</th>
                  <th className="p-2 text-center">Packages</th>
                  <th className="p-2 text-right">Weight (Kg)</th>
                  <th className="p-2 text-center">Payment</th>
                  <th className="p-2 text-right">Freight (₹)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono">
                {challan.attachedBilties.map((b, idx) => (
                  <tr key={b.biltyId} className="text-[11px]">
                    <td className="p-2 text-center text-slate-400">{idx + 1}</td>
                    <td className="p-2 font-bold text-slate-900">{b.biltyNumber}</td>
                    <td className="p-2 text-slate-600">{b.date}</td>
                    <td className="p-2 font-sans font-medium">{b.consignorName}</td>
                    <td className="p-2 font-sans font-medium">{b.consigneeName}</td>
                    <td className="p-2 text-center">{b.totalPackages}</td>
                    <td className="p-2 text-right">{b.totalWeightKg.toLocaleString('en-IN')}</td>
                    <td className="p-2 text-center font-bold text-[10px]">{b.paymentType}</td>
                    <td className="p-2 text-right font-bold text-slate-900">₹{b.freightAmount.toLocaleString('en-IN')}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-slate-50 font-bold border-t border-slate-200 text-xs">
                  <td colSpan={5} className="p-2 text-right font-sans">TOTAL CARGO LOADED:</td>
                  <td className="p-2 text-center font-mono">{challan.totalLoadedPackages} Pkgs</td>
                  <td className="p-2 text-right font-mono">{challan.totalLoadedWeightKg} Kg</td>
                  <td></td>
                  <td className="p-2 text-right font-mono text-indigo-700 font-bold">
                    ₹{challan.totalBiltyFreightSum.toLocaleString('en-IN')}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>

          {/* Financials & Settlement */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="border border-slate-200 rounded p-3 bg-slate-50/50 space-y-2">
              <span className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                Trip Operations & Location
              </span>
              <div className="space-y-1.5 text-xs">
                <div>
                  <span className="text-slate-500">Payable At:</span>{' '}
                  <strong className="text-slate-900">{challan.financials.payableAtLocation}</strong>
                </div>
                {challan.financials.fuelSlipPumpName && (
                  <div>
                    <span className="text-slate-500">Fuel Slip Pump:</span>{' '}
                    <strong className="text-slate-900">{challan.financials.fuelSlipPumpName}</strong>
                  </div>
                )}
                {challan.remarks && (
                  <div className="pt-2 text-slate-600 border-t border-slate-200">
                    <strong>Trip Remarks:</strong> {challan.remarks}
                  </div>
                )}

                {/* Quick Status Updater */}
                <div className="pt-3 border-t border-slate-200">
                  <span className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                    Update Trip Status
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {(['PREPARED', 'DISPATCHED', 'IN_TRANSIT', 'ARRIVED', 'SETTLED'] as any[]).map((st) => (
                      <button
                        key={st}
                        onClick={() => onStatusChange(challan, st)}
                        className={`px-2 py-1 rounded text-[10px] font-bold ${
                          challan.status === st
                            ? 'bg-slate-900 text-white'
                            : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="border border-slate-200 rounded p-3 bg-slate-50/50 font-mono text-xs">
              <span className="text-[10px] font-bold text-slate-500 uppercase font-sans block mb-1">
                Truck Hire Freight Settlement
              </span>
              <table className="w-full text-xs">
                <tbody className="divide-y divide-slate-200">
                  <tr>
                    <td className="py-1 text-slate-700 font-sans">Agreed Truck Hire:</td>
                    <td className="py-1 text-right font-bold text-slate-900">₹{challan.financials.truckHireFreight.toFixed(2)}</td>
                  </tr>
                  <tr>
                    <td className="py-0.5 text-slate-600 font-sans text-[11px]">Advance Cash Paid:</td>
                    <td className="py-0.5 text-right text-emerald-700">(-) ₹{challan.financials.advanceCash.toFixed(2)}</td>
                  </tr>
                  <tr>
                    <td className="py-0.5 text-slate-600 font-sans text-[11px]">Advance Bank / UPI:</td>
                    <td className="py-0.5 text-right text-emerald-700">(-) ₹{challan.financials.advanceBank.toFixed(2)}</td>
                  </tr>
                  <tr className="bg-slate-100 font-semibold">
                    <td className="py-0.5 text-slate-700 font-sans text-[11px]">Total Advance Given:</td>
                    <td className="py-0.5 text-right text-emerald-900 font-bold">₹{challan.financials.advanceTotal.toFixed(2)}</td>
                  </tr>
                  {challan.financials.fuelSlipAmount > 0 && (
                    <tr>
                      <td className="py-0.5 text-slate-600 font-sans text-[11px]">Diesel / Fuel Slip:</td>
                      <td className="py-0.5 text-right">(-) ₹{challan.financials.fuelSlipAmount.toFixed(2)}</td>
                    </tr>
                  )}
                  {challan.financials.brokerageCommission > 0 && (
                    <tr>
                      <td className="py-0.5 text-slate-600 font-sans text-[11px]">Brokerage / Commission:</td>
                      <td className="py-0.5 text-right">(-) ₹{challan.financials.brokerageCommission.toFixed(2)}</td>
                    </tr>
                  )}
                  {challan.financials.mamoolDeduction > 0 && (
                    <tr>
                      <td className="py-0.5 text-slate-600 font-sans text-[11px]">Mamool Deductions:</td>
                      <td className="py-0.5 text-right">(-) ₹{challan.financials.mamoolDeduction.toFixed(2)}</td>
                    </tr>
                  )}
                  <tr className="border-t-2 border-slate-900 bg-slate-200 font-black text-sm">
                    <td className="py-1 px-1 text-slate-900 font-sans">NET BALANCE PAYABLE:</td>
                    <td className="py-1 px-1 text-right text-slate-950 font-black">
                      ₹{challan.financials.balancePayableAtDest.toFixed(2)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
          <button
            onClick={() => onDelete(challan)}
            className="text-rose-600 hover:text-rose-800 font-medium text-xs flex items-center space-x-1"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Cancel / Delete Challan</span>
          </button>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded text-xs font-medium"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
