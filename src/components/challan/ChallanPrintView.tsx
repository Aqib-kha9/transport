import React from 'react';
import { Printer, X } from 'lucide-react';
import { Challan } from '../../types/challan';
import { CompanySettings } from '../../types/master';

interface ChallanPrintViewProps {
  challan: Challan;
  settings: CompanySettings;
  onClose: () => void;
}

export const ChallanPrintView: React.FC<ChallanPrintViewProps> = ({
  challan,
  settings,
  onClose,
}) => {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 p-2 sm:p-4 print:p-0 print:bg-white flex flex-col items-center">
      {/* Top Floating Control Bar */}
      <div className="no-print bg-slate-900 border border-slate-700 text-white rounded p-3 mb-4 w-full max-w-4xl flex flex-col sm:flex-row gap-3 sm:items-center justify-between shadow-xl">
        <div className="flex items-center space-x-3">
          <div className="font-semibold text-xs tracking-wider uppercase text-slate-300">
            Print Loading Challan: <span className="text-white font-mono">{challan.challanNumber}</span>
          </div>
          <span className="text-[11px] font-mono bg-slate-800 text-slate-300 px-2 py-0.5 rounded border border-slate-700">
            Vehicle: {challan.truckNumber}
          </span>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={handlePrint}
            className="flex items-center space-x-1.5 bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded text-xs font-medium shadow-sm transition-colors"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Challan / PDF</span>
          </button>
          <button
            onClick={onClose}
            className="bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white p-1.5 rounded"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Printable Sheet */}
      <div className="w-full max-w-4xl overflow-x-auto pb-4">
        <div className="min-w-[680px] sm:min-w-0 bg-white text-slate-900 border-2 border-slate-900 p-3 sm:p-5 shadow-2xl print:shadow-none print:border-2 print:border-black" style={{ minHeight: '270mm' }}>
        {/* Top Header */}
        <div className="flex justify-between items-center text-[10px] border-b border-slate-800 pb-1 font-mono uppercase">
          <span>Truck Dispatch & Loading Memo (FTL Consignment)</span>
          <span className="font-bold underline tracking-wider">OFFICIAL CHALLAN COPY</span>
          <span>Subject to {settings.jurisdictionCity} Jurisdiction</span>
        </div>

        {/* Company Header */}
        <div className="text-center py-2 border-b-2 border-slate-900">
          <h1 className="text-2xl font-black tracking-tight text-slate-950 uppercase">{settings.companyName}</h1>
          <p className="text-xs font-semibold text-slate-800 uppercase tracking-wide">{settings.tagline}</p>
          <p className="text-[11px] text-slate-700 mt-0.5">{settings.registeredAddress}, {settings.city} - {settings.pincode}</p>
          <div className="flex justify-center items-center space-x-4 text-[11px] font-mono mt-1 text-slate-800">
            <span><strong>Phone:</strong> {settings.phone}</span>
            <span>•</span>
            <span><strong>GSTIN:</strong> {settings.gstin}</span>
            <span>•</span>
            <span><strong>PAN:</strong> {settings.pan}</span>
          </div>
        </div>

        {/* Challan Title & Route Bar */}
        <div className="grid grid-cols-3 border-b-2 border-slate-900 text-xs">
          <div className="p-2 border-r border-slate-900 space-y-1">
            <div>
              <span className="text-slate-500 text-[10px] uppercase font-bold block">Challan Number:</span>
              <span className="font-mono font-black text-lg text-slate-950">{challan.challanNumber}</span>
            </div>
            <div>
              <span className="text-slate-500 text-[10px] uppercase font-bold">Dispatch Date:</span>{' '}
              <span className="font-mono font-bold">{challan.date}</span>
            </div>
          </div>

          <div className="p-2 border-r border-slate-900 space-y-1">
            <div>
              <span className="text-slate-500 text-[10px] uppercase font-bold">From (Loading Station):</span>{' '}
              <span className="font-bold uppercase text-slate-950 text-sm">{challan.fromCity}</span>
            </div>
            <div>
              <span className="text-slate-500 text-[10px] uppercase font-bold">To (Destination Station):</span>{' '}
              <span className="font-bold uppercase text-slate-950 text-sm">{challan.toCity}</span>
            </div>
            {challan.expectedDeliveryDate && (
              <div className="text-[10px] text-slate-600 font-mono">
                <strong>Expected Arrival:</strong> {challan.expectedDeliveryDate}
              </div>
            )}
          </div>

          <div className="p-2 space-y-1 bg-slate-50">
            <div>
              <span className="text-slate-500 text-[10px] uppercase font-bold">Vehicle / Lorry No:</span>{' '}
              <span className="font-mono font-black text-base uppercase text-slate-950">{challan.truckNumber}</span>
            </div>
            <div className="text-[11px] text-slate-700">
              <strong>Type:</strong> {challan.truckType}
            </div>
            <div className="pt-0.5">
              <span className="inline-block border border-slate-900 px-2 py-0.5 text-xs font-bold uppercase tracking-wider bg-white">
                TRIP STATUS: {challan.status}
              </span>
            </div>
          </div>
        </div>

        {/* Driver and Fleet Provider Info Bar */}
        <div className="grid grid-cols-2 border-b-2 border-slate-900 text-xs">
          <div className="p-2.5 border-r border-slate-900 space-y-1">
            <span className="text-[10px] font-bold text-slate-500 uppercase block">DRIVER PARTICULARS</span>
            <div className="font-bold text-sm text-slate-900">{challan.driverName}</div>
            <div className="font-mono text-[11px] text-slate-700">
              <span><strong>Phone:</strong> {challan.driverPhone}</span>
              {challan.driverLicenseNumber && <span className="ml-3"><strong>DL:</strong> {challan.driverLicenseNumber}</span>}
            </div>
          </div>

          <div className="p-2.5 space-y-1">
            <span className="text-[10px] font-bold text-slate-500 uppercase block">FLEET OWNER & BROKER</span>
            <div className="font-bold text-sm text-slate-900">{challan.truckOwnerName}</div>
            <div className="text-[11px] text-slate-700">
              {challan.truckOwnerPhone && <span><strong>Owner Phone:</strong> {challan.truckOwnerPhone}</span>}
              {challan.brokerName && <span className="ml-3"><strong>Broker:</strong> {challan.brokerName}</span>}
            </div>
          </div>
        </div>

        {/* Attached Bilties Table (Multi-Bilty SOW feature) */}
        <div className="border-b-2 border-slate-900">
          <div className="bg-slate-100 p-1.5 text-center font-bold text-[11px] uppercase tracking-wider border-b border-slate-900 text-slate-900">
            MANIFEST OF LOADED BILTIES (CONSIGNMENT NOTES) IN TRUCK {challan.truckNumber}
          </div>
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-900 text-[10px] font-bold uppercase text-slate-800">
                <th className="p-1.5 border-r border-slate-900 text-center w-8">#</th>
                <th className="p-1.5 border-r border-slate-900 w-28">Bilty No & Date</th>
                <th className="p-1.5 border-r border-slate-900">Consignor (Sender)</th>
                <th className="p-1.5 border-r border-slate-900">Consignee (Receiver)</th>
                <th className="p-1.5 border-r border-slate-900 text-center w-20">Packages</th>
                <th className="p-1.5 border-r border-slate-900 text-right w-24">Weight (Kg)</th>
                <th className="p-1.5 border-r border-slate-900 text-center w-20">Payment</th>
                <th className="p-1.5 text-right w-28">Bilty Freight (₹)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-300">
              {challan.attachedBilties.map((b, idx) => (
                <tr key={b.biltyId} className="text-[11px]">
                  <td className="p-1.5 border-r border-slate-900 text-center font-mono">{idx + 1}</td>
                  <td className="p-1.5 border-r border-slate-900 font-mono font-bold">
                    {b.biltyNumber}
                    <div className="text-[9px] font-normal text-slate-500">{b.date}</div>
                  </td>
                  <td className="p-1.5 border-r border-slate-900 font-medium truncate max-w-[150px]">{b.consignorName}</td>
                  <td className="p-1.5 border-r border-slate-900 font-medium truncate max-w-[150px]">{b.consigneeName}</td>
                  <td className="p-1.5 border-r border-slate-900 text-center font-mono font-bold">{b.totalPackages}</td>
                  <td className="p-1.5 border-r border-slate-900 text-right font-mono font-bold">{b.totalWeightKg.toLocaleString('en-IN')}</td>
                  <td className="p-1.5 border-r border-slate-900 text-center font-mono text-[10px] font-bold">
                    {b.paymentType.replace('_', ' ')}
                  </td>
                  <td className="p-1.5 text-right font-mono font-bold">
                    ₹{b.freightAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="bg-slate-100 border-t-2 border-slate-900 font-bold text-xs">
                <td colSpan={4} className="p-1.5 border-r border-slate-900 text-right">TOTAL LOADED ON TRUCK:</td>
                <td className="p-1.5 border-r border-slate-900 text-center font-mono">{challan.totalLoadedPackages} PKGS</td>
                <td className="p-1.5 border-r border-slate-900 text-right font-mono">{challan.totalLoadedWeightKg.toLocaleString('en-IN')} KG</td>
                <td className="p-1.5 border-r border-slate-900 text-center font-mono text-[10px]">{challan.totalBiltiesCount} LRs</td>
                <td className="p-1.5 text-right font-mono">₹{challan.totalBiltyFreightSum.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
              </tr>
            </tfoot>
          </table>
        </div>

        {/* Financial Settlement & Terms Section */}
        <div className="grid grid-cols-12 border-b-2 border-slate-900 text-xs">
          {/* Left: Driver Acknowledgement & Rules */}
          <div className="col-span-6 p-2.5 border-r border-slate-900 flex flex-col justify-between text-[10px]">
            <div>
              <div className="font-bold uppercase tracking-wider text-slate-800 mb-1">
                Driver Acknowledgement & Carriage Declaration:
              </div>
              <p className="text-slate-600 leading-relaxed italic bg-slate-50 p-2 border border-slate-200 rounded">
                "I, the driver of vehicle No. <span className="font-bold font-mono text-slate-900">{challan.truckNumber}</span>, hereby acknowledge receipt of <span className="font-bold font-mono text-slate-900">{challan.totalLoadedPackages} packages</span> under <span className="font-bold font-mono text-slate-900">{challan.totalBiltiesCount} consignment notes</span> in good order and condition. I undertake to safely transport and deliver the goods to destination without tampering or transshipment."
              </p>

              <div className="mt-2 space-y-1">
                <div><strong>Payable At Destination:</strong> <span className="font-bold font-mono">{challan.financials.payableAtLocation}</span></div>
                {challan.remarks && <div><strong>Trip Notes:</strong> {challan.remarks}</div>}
              </div>
            </div>

            <div className="pt-2 text-[9px] text-slate-500">
              * Any shortage, pilferage or damage during transit will be debited to the driver/truck owner balance.
            </div>
          </div>

          {/* Right: Lorry Hire & Advance Settlement Slip */}
          <div className="col-span-6 p-2 bg-slate-50 font-mono text-xs">
            <div className="font-bold font-sans uppercase text-[11px] text-slate-800 pb-1 border-b border-slate-300 mb-1">
              Lorry Hire Account & Settlements
            </div>
            <table className="w-full text-xs">
              <tbody className="divide-y divide-slate-200">
                <tr>
                  <td className="py-1 text-slate-700 font-sans font-semibold">Agreed Truck Hire Freight:</td>
                  <td className="py-1 text-right font-bold text-sm">₹{challan.financials.truckHireFreight.toFixed(2)}</td>
                </tr>
                {challan.financials.advanceCash > 0 && (
                  <tr>
                    <td className="py-0.5 text-slate-600 font-sans text-[11px]">Less: Cash Advance to Driver:</td>
                    <td className="py-0.5 text-right text-emerald-800 text-[11px]">(-) ₹{challan.financials.advanceCash.toFixed(2)}</td>
                  </tr>
                )}
                {challan.financials.advanceBank > 0 && (
                  <tr>
                    <td className="py-0.5 text-slate-600 font-sans text-[11px]">Less: Bank / UPI Advance to Owner:</td>
                    <td className="py-0.5 text-right text-emerald-800 text-[11px]">(-) ₹{challan.financials.advanceBank.toFixed(2)}</td>
                  </tr>
                )}
                <tr className="bg-slate-100 font-semibold">
                  <td className="py-1 text-slate-700 font-sans text-[11px]">Total Advance Paid:</td>
                  <td className="py-1 text-right text-emerald-900 font-bold">₹{challan.financials.advanceTotal.toFixed(2)}</td>
                </tr>
                {challan.financials.fuelSlipAmount > 0 && (
                  <tr>
                    <td className="py-1 text-slate-600 font-sans text-[11px]">
                      Less: Diesel / Fuel Slip:
                      {challan.financials.fuelSlipPumpName && (
                        <span className="block text-[9px] text-slate-500 italic">{challan.financials.fuelSlipPumpName}</span>
                      )}
                    </td>
                    <td className="py-1 text-right text-slate-700">(-) ₹{challan.financials.fuelSlipAmount.toFixed(2)}</td>
                  </tr>
                )}
                {challan.financials.brokerageCommission > 0 && (
                  <tr>
                    <td className="py-0.5 text-slate-600 font-sans text-[11px]">Less: Brokerage / Commission:</td>
                    <td className="py-0.5 text-right text-slate-700">(-) ₹{challan.financials.brokerageCommission.toFixed(2)}</td>
                  </tr>
                )}
                {challan.financials.mamoolDeduction > 0 && (
                  <tr>
                    <td className="py-0.5 text-slate-600 font-sans text-[11px]">Less: Mamool / Unloading Charges:</td>
                    <td className="py-0.5 text-right text-slate-700">(-) ₹{challan.financials.mamoolDeduction.toFixed(2)}</td>
                  </tr>
                )}
                <tr className="border-t-2 border-slate-900 bg-slate-200 font-black text-sm">
                  <td className="py-1.5 px-1 text-slate-900 font-sans">NET BALANCE PAYABLE AT DEST:</td>
                  <td className="py-1.5 px-1 text-right text-slate-950 font-black">
                    ₹{challan.financials.balancePayableAtDest.toFixed(2)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Signature Box */}
        <div className="grid grid-cols-3 pt-6 pb-2 text-center text-xs">
          <div>
            <div className="h-10"></div>
            <div className="border-t border-slate-800 mx-4 pt-1 font-bold text-slate-800">
              Driver Signature & Thumb Impression
            </div>
          </div>

          <div>
            <div className="h-10"></div>
            <div className="border-t border-slate-800 mx-4 pt-1 font-bold text-slate-800">
              Loading Supervisor / Hamali In-charge
            </div>
          </div>

          <div>
            <div className="h-10"></div>
            <div className="border-t border-slate-800 mx-4 pt-1 font-bold text-slate-800">
              For {settings.companyName}
              <span className="block text-[10px] text-slate-500 font-normal">Dispatch Officer Signature</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
  );
};
