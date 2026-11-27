import React from 'react';
import { X, Printer, Edit, Trash2, Building, Truck, FileText, Calendar, MapPin, IndianRupee } from 'lucide-react';
import { Bilty } from '../../types/bilty';

interface BiltyDetailsModalProps {
  bilty: Bilty | null;
  onClose: () => void;
  onEdit: (bilty: Bilty) => void;
  onPrint: (bilty: Bilty) => void;
  onCancelClick: (bilty: Bilty) => void;
}

export const BiltyDetailsModal: React.FC<BiltyDetailsModalProps> = ({
  bilty,
  onClose,
  onEdit,
  onPrint,
  onCancelClick,
}) => {
  if (!bilty) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 flex items-center justify-center p-3">
      <div className="bg-white border border-slate-300 rounded shadow-2xl max-w-4xl w-full my-6 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-5 py-3 border-b border-slate-200 flex items-center justify-between bg-slate-900 text-white">
          <div className="flex items-center space-x-3">
            <FileText className="w-5 h-5 text-indigo-400" />
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-sm font-bold tracking-wide uppercase font-mono">{bilty.biltyNumber}</h2>
                <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded border border-slate-700 bg-slate-800 text-slate-200">
                  {bilty.status}
                </span>
                <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded border border-slate-700 bg-slate-800 text-slate-200 font-mono">
                  {bilty.paymentType.replace('_', ' ')}
                </span>
              </div>
              <span className="text-[11px] text-slate-400">
                Booked on {bilty.date} • Created at {new Date(bilty.createdAt).toLocaleDateString()}
              </span>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => onPrint(bilty)}
              className="flex items-center space-x-1 bg-emerald-600 hover:bg-emerald-700 text-white px-2.5 py-1.5 rounded text-xs font-medium"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / PDF</span>
            </button>
            <button
              onClick={() => onEdit(bilty)}
              className="flex items-center space-x-1 bg-slate-800 hover:bg-slate-700 text-slate-200 px-2.5 py-1.5 rounded text-xs font-medium border border-slate-700"
            >
              <Edit className="w-3.5 h-3.5" />
              <span>Edit</span>
            </button>
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-white rounded p-1"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-5 overflow-y-auto space-y-4 text-xs">
          {/* Status Alert if Cancelled */}
          {bilty.status === 'CANCELLED' && (
            <div className="bg-rose-50 border border-rose-200 text-rose-800 p-3 rounded">
              <span className="font-bold">Cancellation Reason:</span> {bilty.cancellationReason || 'No reason provided.'}
            </div>
          )}

          {/* Route & Truck association */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-slate-50 p-3 rounded border border-slate-200">
            <div>
              <span className="text-slate-500 uppercase font-semibold text-[10px] block">Route</span>
              <div className="font-bold text-slate-900 text-sm flex items-center space-x-1">
                <span>{bilty.fromCity}</span>
                <span className="text-slate-400">→</span>
                <span>{bilty.toCity}</span>
              </div>
              {bilty.deliveryAddress && (
                <div className="text-[11px] text-slate-600 mt-0.5">
                  <strong>Delivery:</strong> {bilty.deliveryAddress}
                </div>
              )}
            </div>

            <div>
              <span className="text-slate-500 uppercase font-semibold text-[10px] block">Assigned Truck</span>
              <div className="font-mono font-bold text-slate-900 text-sm">
                {bilty.truckNumber || <span className="text-slate-400 font-normal">Unassigned (Pending)</span>}
              </div>
              {bilty.challanNumber && (
                <div className="text-[11px] text-slate-600 mt-0.5 font-mono">
                  <strong>Challan:</strong> {bilty.challanNumber}
                </div>
              )}
            </div>

            <div>
              <span className="text-slate-500 uppercase font-semibold text-[10px] block">Compliance & E-Way</span>
              <div className="font-mono text-slate-800 text-[11px]">
                <div><strong>E-Way Bill:</strong> {bilty.eWayBillNumber || 'N/A'}</div>
                {bilty.eWayBillExpiryDate && <div>Valid Upto: {bilty.eWayBillExpiryDate}</div>}
                <div>Invoice: {bilty.invoiceNumber || 'N/A'} {bilty.invoiceValue ? `(₹${bilty.invoiceValue.toLocaleString('en-IN')})` : ''}</div>
              </div>
            </div>
          </div>

          {/* Parties */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="border border-slate-200 rounded p-3">
              <span className="text-[10px] font-bold text-slate-500 uppercase block mb-1">CONSIGNOR (SENDER)</span>
              <div className="font-bold text-slate-900 text-sm uppercase">{bilty.consignor.name}</div>
              <div className="text-slate-600 mt-0.5 leading-relaxed">
                {bilty.consignor.address}, {bilty.consignor.city}, {bilty.consignor.state}
              </div>
              <div className="font-mono mt-1 text-slate-700">
                <span><strong>GSTIN:</strong> {bilty.consignor.gstin || 'Unregistered'}</span>
                {bilty.consignor.phone && <span className="ml-3"><strong>Phone:</strong> {bilty.consignor.phone}</span>}
              </div>
            </div>

            <div className="border border-slate-200 rounded p-3">
              <span className="text-[10px] font-bold text-slate-500 uppercase block mb-1">CONSIGNEE (RECEIVER)</span>
              <div className="font-bold text-slate-900 text-sm uppercase">{bilty.consignee.name}</div>
              <div className="text-slate-600 mt-0.5 leading-relaxed">
                {bilty.consignee.address}, {bilty.consignee.city}, {bilty.consignee.state}
              </div>
              <div className="font-mono mt-1 text-slate-700">
                <span><strong>GSTIN:</strong> {bilty.consignee.gstin || 'Unregistered'}</span>
                {bilty.consignee.phone && <span className="ml-3"><strong>Phone:</strong> {bilty.consignee.phone}</span>}
              </div>
            </div>
          </div>

          {/* Goods Table */}
          <div className="border border-slate-200 rounded overflow-hidden">
            <div className="bg-slate-100 px-3 py-1.5 font-bold uppercase text-[10px] text-slate-700">
              Goods & Consignment Packages
            </div>
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-bold uppercase text-slate-600">
                  <th className="p-2 w-10 text-center">#</th>
                  <th className="p-2">Packages</th>
                  <th className="p-2">Description</th>
                  <th className="p-2 text-right">Actual Wt (Kg)</th>
                  <th className="p-2 text-right">Charged Wt (Kg)</th>
                  <th className="p-2 text-right">Rate</th>
                  <th className="p-2 text-right">Freight (₹)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {bilty.items.map((it, idx) => (
                  <tr key={it.id}>
                    <td className="p-2 text-center font-mono text-slate-500">{idx + 1}</td>
                    <td className="p-2 font-mono font-bold">{it.packages} {it.packageType}</td>
                    <td className="p-2">{it.description}</td>
                    <td className="p-2 text-right font-mono">{it.actualWeightKg.toLocaleString('en-IN')}</td>
                    <td className="p-2 text-right font-mono font-bold">{it.chargedWeightKg.toLocaleString('en-IN')}</td>
                    <td className="p-2 text-right font-mono">₹{it.rate}/{it.rateType.replace('PER_', '')}</td>
                    <td className="p-2 text-right font-mono font-bold">₹{it.freightAmount.toLocaleString('en-IN')}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-slate-50 font-bold border-t border-slate-200">
                  <td colSpan={2} className="p-2 font-mono text-slate-900">{bilty.totalPackages} Total Packages</td>
                  <td className="p-2 text-right">Weight:</td>
                  <td className="p-2 text-right font-mono">{bilty.totalActualWeightKg} Kg</td>
                  <td className="p-2 text-right font-mono">{bilty.totalChargedWeightKg} Kg</td>
                  <td className="p-2 text-right">Basic Total:</td>
                  <td className="p-2 text-right font-mono text-indigo-700">₹{bilty.charges.basicFreight.toLocaleString('en-IN')}</td>
                </tr>
              </tfoot>
            </table>
          </div>

          {/* Charges & GST Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="border border-slate-200 rounded p-3 bg-slate-50/50">
              <span className="text-[10px] font-bold text-slate-500 uppercase block mb-1">GST & Compliance Info</span>
              <div className="space-y-1 font-mono text-xs">
                <div className="flex justify-between">
                  <span>SAC Code:</span>
                  <span className="font-bold">9965 (Goods Transport Agency)</span>
                </div>
                <div className="flex justify-between">
                  <span>GST Scheme:</span>
                  <span className="font-bold">{bilty.charges.taxScheme} ({bilty.charges.gstRatePercent}%)</span>
                </div>
                <div className="flex justify-between">
                  <span>GST Payable By:</span>
                  <span className="font-bold">{bilty.charges.gstPaidBy}</span>
                </div>
                <div className="flex justify-between">
                  <span>Total GST:</span>
                  <span className="font-bold">₹{bilty.charges.totalGst.toFixed(2)}</span>
                </div>
                {bilty.remarks && (
                  <div className="pt-2 text-slate-600 font-sans border-t border-slate-200">
                    <strong>Remarks:</strong> {bilty.remarks}
                  </div>
                )}
              </div>
            </div>

            <div className="border border-slate-200 rounded p-3 bg-slate-50/50">
              <span className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Financial Settlement</span>
              <table className="w-full font-mono text-xs">
                <tbody>
                  <tr>
                    <td className="py-0.5 text-slate-600">Basic Freight:</td>
                    <td className="py-0.5 text-right">₹{bilty.charges.basicFreight.toFixed(2)}</td>
                  </tr>
                  <tr>
                    <td className="py-0.5 text-slate-600">Hamali / Loading:</td>
                    <td className="py-0.5 text-right">₹{bilty.charges.hamaliCharges.toFixed(2)}</td>
                  </tr>
                  <tr>
                    <td className="py-0.5 text-slate-600">Bilty Charges:</td>
                    <td className="py-0.5 text-right">₹{bilty.charges.biltyCharges.toFixed(2)}</td>
                  </tr>
                  {bilty.charges.doorDeliveryCharges > 0 && (
                    <tr>
                      <td className="py-0.5 text-slate-600">Door Delivery:</td>
                      <td className="py-0.5 text-right">₹{bilty.charges.doorDeliveryCharges.toFixed(2)}</td>
                    </tr>
                  )}
                  {bilty.charges.otherCharges > 0 && (
                    <tr>
                      <td className="py-0.5 text-slate-600">Other Charges:</td>
                      <td className="py-0.5 text-right">₹{bilty.charges.otherCharges.toFixed(2)}</td>
                    </tr>
                  )}
                  <tr className="border-t border-slate-300 font-bold text-slate-900">
                    <td className="py-1">Grand Total:</td>
                    <td className="py-1 text-right">₹{bilty.charges.grandTotal.toFixed(2)}</td>
                  </tr>
                  {bilty.charges.advanceReceived > 0 && (
                    <tr>
                      <td className="py-0.5 text-emerald-700">Advance Received:</td>
                      <td className="py-0.5 text-right text-emerald-700">(-) ₹{bilty.charges.advanceReceived.toFixed(2)}</td>
                    </tr>
                  )}
                  <tr className="border-t border-slate-200 font-black text-rose-700">
                    <td className="py-1">Balance Payable:</td>
                    <td className="py-1 text-right">₹{bilty.charges.balancePayable.toFixed(2)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-5 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
          <div>
            {bilty.status !== 'CANCELLED' && (
              <button
                onClick={() => onCancelClick(bilty)}
                className="text-rose-600 hover:text-rose-800 font-medium text-xs flex items-center space-x-1"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Cancel / Delete Bilty</span>
              </button>
            )}
          </div>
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
