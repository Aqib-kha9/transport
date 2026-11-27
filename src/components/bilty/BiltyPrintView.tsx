import React, { useState } from 'react';
import { Printer, X, Download, Copy, Check } from 'lucide-react';
import { Bilty } from '../../types/bilty';
import { CompanySettings } from '../../types/master';

interface BiltyPrintViewProps {
  bilty: Bilty;
  settings: CompanySettings;
  onClose: () => void;
}

type CopyType = 'CONSIGNOR' | 'CONSIGNEE' | 'DRIVER' | 'OFFICE' | 'ALL';

export const BiltyPrintView: React.FC<BiltyPrintViewProps> = ({
  bilty,
  settings,
  onClose,
}) => {
  const [selectedCopy, setSelectedCopy] = useState<CopyType>('ALL');

  const handlePrint = () => {
    window.print();
  };

  const copyTitles: Record<'CONSIGNOR' | 'CONSIGNEE' | 'DRIVER' | 'OFFICE', string> = {
    CONSIGNOR: "CONSIGNOR'S COPY",
    CONSIGNEE: "CONSIGNEE'S COPY",
    DRIVER: "DRIVER / TRANSPORTER COPY",
    OFFICE: "HEAD OFFICE / BILLING COPY",
  };

  const copiesToRender: ('CONSIGNOR' | 'CONSIGNEE' | 'DRIVER' | 'OFFICE')[] =
    selectedCopy === 'ALL'
      ? ['CONSIGNOR', 'CONSIGNEE', 'DRIVER', 'OFFICE']
      : [selectedCopy];

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 p-2 sm:p-4 print:p-0 print:bg-white flex flex-col items-center">
      {/* Top Floating Control Bar (Hidden on print) */}
      <div className="no-print bg-slate-900 border border-slate-700 text-white rounded p-3 mb-4 w-full max-w-4xl flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:space-x-3">
          <div className="font-semibold text-xs tracking-wider uppercase text-slate-300">
            Print / PDF Preview: <span className="text-white font-mono">{bilty.biltyNumber}</span>
          </div>
          <div className="flex flex-wrap items-center gap-1 bg-slate-800 p-1 rounded border border-slate-700 text-xs">
            <span className="text-slate-400 text-[11px] px-1">Copy:</span>
            {(['ALL', 'CONSIGNOR', 'CONSIGNEE', 'DRIVER', 'OFFICE'] as CopyType[]).map((c) => (
              <button
                key={c}
                onClick={() => setSelectedCopy(c)}
                className={`px-2 py-0.5 rounded text-[11px] font-medium transition-colors ${
                  selectedCopy === c
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-300 hover:bg-slate-700'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={handlePrint}
            className="flex items-center space-x-1.5 bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded text-xs font-medium shadow-sm transition-colors"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print / Save as PDF</span>
          </button>
          <button
            onClick={onClose}
            className="bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white p-1.5 rounded"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Printable Document Sheets */}
      <div className="w-full max-w-4xl space-y-6 print:space-y-0 overflow-x-auto pb-4">
        {copiesToRender.map((copyKey, index) => (
          <div
            key={copyKey}
            className={`min-w-[680px] sm:min-w-0 bg-white text-slate-900 border-2 border-slate-900 p-3 sm:p-5 shadow-2xl print:shadow-none print:border-2 print:border-black print:mb-0 ${
              index > 0 ? 'print:break-before-page' : ''
            }`}
            style={{ minHeight: '270mm' }}
          >
            {/* Top Micro Header */}
            <div className="flex justify-between items-center text-[10px] border-b border-slate-800 pb-1 font-mono uppercase">
              <span>Carriage By Road Act, 2007 Compliant</span>
              <span className="font-bold underline tracking-wider">{copyTitles[copyKey]}</span>
              <span>Subject to {settings.jurisdictionCity} Jurisdiction</span>
            </div>

            {/* Main Company Header */}
            <div className="text-center py-2 border-b-2 border-slate-900">
              <h1 className="text-2xl font-black tracking-tight text-slate-950 uppercase">{settings.companyName}</h1>
              <p className="text-xs font-semibold text-slate-800 uppercase tracking-wide">{settings.tagline}</p>
              <p className="text-[11px] text-slate-700 mt-0.5">{settings.registeredAddress}, {settings.city} - {settings.pincode} ({settings.state})</p>
              <div className="flex justify-center items-center space-x-4 text-[11px] font-mono mt-1 text-slate-800">
                <span><strong>Phone:</strong> {settings.phone}</span>
                <span>•</span>
                <span><strong>GSTIN:</strong> {settings.gstin}</span>
                <span>•</span>
                <span><strong>PAN:</strong> {settings.pan}</span>
                <span>•</span>
                <span><strong>SAC:</strong> {settings.sacCode}</span>
              </div>
            </div>

            {/* Document Title & Key Meta Grid */}
            <div className="grid grid-cols-3 border-b-2 border-slate-900 text-xs">
              <div className="p-2 border-r border-slate-900 space-y-1">
                <div>
                  <span className="text-slate-500 text-[10px] uppercase font-bold block">Consignment Note / Bilty No:</span>
                  <span className="font-mono font-black text-base text-slate-950">{bilty.biltyNumber}</span>
                  {bilty.manualLrNumber && (
                    <span className="text-[11px] font-mono block text-slate-600">Ref: {bilty.manualLrNumber}</span>
                  )}
                </div>
                <div>
                  <span className="text-slate-500 text-[10px] uppercase font-bold">Booking Date:</span>{' '}
                  <span className="font-mono font-bold">{bilty.date}</span>
                </div>
              </div>

              <div className="p-2 border-r border-slate-900 space-y-1">
                <div>
                  <span className="text-slate-500 text-[10px] uppercase font-bold">From (Origin):</span>{' '}
                  <span className="font-bold uppercase text-slate-950">{bilty.fromCity}</span>
                </div>
                <div>
                  <span className="text-slate-500 text-[10px] uppercase font-bold">To (Destination):</span>{' '}
                  <span className="font-bold uppercase text-slate-950">{bilty.toCity}</span>
                </div>
                {bilty.deliveryAddress && (
                  <div className="text-[10px] text-slate-600 truncate" title={bilty.deliveryAddress}>
                    <strong>Delivery:</strong> {bilty.deliveryAddress}
                  </div>
                )}
              </div>

              <div className="p-2 space-y-1 bg-slate-50">
                <div>
                  <span className="text-slate-500 text-[10px] uppercase font-bold">Truck / Vehicle No:</span>{' '}
                  <span className="font-mono font-black text-sm uppercase text-slate-950">{bilty.truckNumber || 'UNASSIGNED (FTL)'}</span>
                </div>
                <div>
                  <span className="text-slate-500 text-[10px] uppercase font-bold">Loading Challan No:</span>{' '}
                  <span className="font-mono font-bold text-slate-800">{bilty.challanNumber || 'Pending Dispatch'}</span>
                </div>
                <div className="pt-0.5">
                  <span className="inline-block border border-slate-900 px-2 py-0.5 text-xs font-black uppercase tracking-wider bg-white">
                    PAYMENT: {bilty.paymentType.replace('_', ' ')}
                  </span>
                </div>
              </div>
            </div>

            {/* Sender (Consignor) and Receiver (Consignee) 2-Column Box */}
            <div className="grid grid-cols-2 border-b-2 border-slate-900 text-xs">
              {/* Consignor */}
              <div className="p-2.5 border-r border-slate-900">
                <div className="text-[10px] font-black uppercase text-slate-500 tracking-wider mb-1 flex justify-between">
                  <span>CONSIGNOR (SENDER / DISPATCHER)</span>
                  <span className="font-mono text-slate-600">ST: {bilty.consignor.stateCode || '-'}</span>
                </div>
                <div className="font-black text-sm text-slate-950 uppercase">{bilty.consignor.name}</div>
                <div className="text-[11px] text-slate-700 leading-tight mt-0.5">
                  {bilty.consignor.address}, {bilty.consignor.city}, {bilty.consignor.state}
                </div>
                <div className="font-mono text-[11px] mt-1 text-slate-800">
                  <strong>GSTIN:</strong> {bilty.consignor.gstin || 'UNREGISTERED'}
                </div>
                {bilty.consignor.phone && (
                  <div className="font-mono text-[11px] text-slate-700">
                    <strong>Phone:</strong> {bilty.consignor.phone}
                  </div>
                )}
              </div>

              {/* Consignee */}
              <div className="p-2.5">
                <div className="text-[10px] font-black uppercase text-slate-500 tracking-wider mb-1 flex justify-between">
                  <span>CONSIGNEE (RECEIVER / RECIPIENT)</span>
                  <span className="font-mono text-slate-600">ST: {bilty.consignee.stateCode || '-'}</span>
                </div>
                <div className="font-black text-sm text-slate-950 uppercase">{bilty.consignee.name}</div>
                <div className="text-[11px] text-slate-700 leading-tight mt-0.5">
                  {bilty.consignee.address}, {bilty.consignee.city}, {bilty.consignee.state}
                </div>
                <div className="font-mono text-[11px] mt-1 text-slate-800">
                  <strong>GSTIN:</strong> {bilty.consignee.gstin || 'UNREGISTERED'}
                </div>
                {bilty.consignee.phone && (
                  <div className="font-mono text-[11px] text-slate-700">
                    <strong>Phone:</strong> {bilty.consignee.phone}
                  </div>
                )}
              </div>
            </div>

            {/* Compliance / Invoice Bar */}
            <div className="grid grid-cols-4 border-b-2 border-slate-900 text-[11px] p-2 bg-slate-50 font-mono">
              <div>
                <span className="text-slate-500 font-sans text-[10px] block">CONSIGNOR INVOICE NO:</span>
                <span className="font-bold text-slate-900">{bilty.invoiceNumber || 'N/A'}</span>
              </div>
              <div>
                <span className="text-slate-500 font-sans text-[10px] block">DECLARED VALUE (₹):</span>
                <span className="font-bold text-slate-900">{bilty.invoiceValue ? `₹${bilty.invoiceValue.toLocaleString('en-IN')}` : 'As per invoice'}</span>
              </div>
              <div>
                <span className="text-slate-500 font-sans text-[10px] block">E-WAY BILL NO:</span>
                <span className="font-bold text-slate-900">{bilty.eWayBillNumber || 'N/A'}</span>
              </div>
              <div>
                <span className="text-slate-500 font-sans text-[10px] block">E-WAY VALID UPTO:</span>
                <span className="font-bold text-slate-900">{bilty.eWayBillExpiryDate || 'N/A'}</span>
              </div>
            </div>

            {/* Goods Details Table */}
            <div className="border-b-2 border-slate-900">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-100 border-b border-slate-900 text-[10px] font-bold uppercase tracking-wider text-slate-800">
                    <th className="p-1.5 border-r border-slate-900 text-center w-10">Sr</th>
                    <th className="p-1.5 border-r border-slate-900 text-center w-24">Packages</th>
                    <th className="p-1.5 border-r border-slate-900">Description of Goods / Packaging</th>
                    <th className="p-1.5 border-r border-slate-900 text-right w-24">Actual Wt (Kg)</th>
                    <th className="p-1.5 border-r border-slate-900 text-right w-24">Charged Wt (Kg)</th>
                    <th className="p-1.5 border-r border-slate-900 text-right w-28">Rate / Type</th>
                    <th className="p-1.5 text-right w-28">Freight (₹)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-300">
                  {bilty.items.map((item, idx) => (
                    <tr key={item.id} className="text-[11px]">
                      <td className="p-1.5 border-r border-slate-900 text-center font-mono">{idx + 1}</td>
                      <td className="p-1.5 border-r border-slate-900 text-center font-mono font-bold">
                        {item.packages} {item.packageType}
                      </td>
                      <td className="p-1.5 border-r border-slate-900 font-medium">{item.description}</td>
                      <td className="p-1.5 border-r border-slate-900 text-right font-mono">{item.actualWeightKg.toLocaleString('en-IN')}</td>
                      <td className="p-1.5 border-r border-slate-900 text-right font-mono font-bold">{item.chargedWeightKg.toLocaleString('en-IN')}</td>
                      <td className="p-1.5 border-r border-slate-900 text-right font-mono">
                        ₹{item.rate} / {item.rateType.replace('PER_', '')}
                      </td>
                      <td className="p-1.5 text-right font-mono font-bold">
                        ₹{item.freightAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                    </tr>
                  ))}
                  {/* Empty rows filler for formal look if few items */}
                  {bilty.items.length < 2 && (
                    <tr className="text-[11px] h-6 text-transparent">
                      <td className="border-r border-slate-900">-</td>
                      <td className="border-r border-slate-900">-</td>
                      <td className="border-r border-slate-900">-</td>
                      <td className="border-r border-slate-900">-</td>
                      <td className="border-r border-slate-900">-</td>
                      <td className="border-r border-slate-900">-</td>
                      <td>-</td>
                    </tr>
                  )}
                </tbody>
                <tfoot>
                  <tr className="bg-slate-100 border-t-2 border-slate-900 font-bold text-xs">
                    <td className="p-1.5 border-r border-slate-900 text-center">TOTAL</td>
                    <td className="p-1.5 border-r border-slate-900 text-center font-mono">{bilty.totalPackages} PKGS</td>
                    <td className="p-1.5 border-r border-slate-900">Total Consignment Weight</td>
                    <td className="p-1.5 border-r border-slate-900 text-right font-mono">{bilty.totalActualWeightKg} Kg</td>
                    <td className="p-1.5 border-r border-slate-900 text-right font-mono">{bilty.totalChargedWeightKg} Kg</td>
                    <td className="p-1.5 border-r border-slate-900 text-right">Subtotal:</td>
                    <td className="p-1.5 text-right font-mono">₹{bilty.charges.basicFreight.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                  </tr>
                </tfoot>
              </table>
            </div>

            {/* Bottom Section: Terms & Conditions (Left) and Charges Calculation (Right) */}
            <div className="grid grid-cols-12 border-b-2 border-slate-900 text-xs">
              {/* Left Column: Terms, GST note, Remarks */}
              <div className="col-span-7 p-2.5 border-r border-slate-900 flex flex-col justify-between text-[10px]">
                <div>
                  <div className="font-bold uppercase tracking-wider text-slate-800 mb-1">
                    GST & Statutory Declarations:
                  </div>
                  <div className="bg-slate-50 p-2 border border-slate-200 rounded space-y-1 mb-2 font-mono">
                    <div className="flex justify-between">
                      <span>GST Scheme:</span>
                      <strong className="text-slate-900">{bilty.charges.taxScheme} ({bilty.charges.gstRatePercent}%)</strong>
                    </div>
                    <div className="flex justify-between">
                      <span>GST Payable By:</span>
                      <strong className="text-slate-900">{bilty.charges.gstPaidBy}</strong>
                    </div>
                    {bilty.charges.taxScheme === 'RCM' && (
                      <div className="text-[9px] text-slate-600 font-sans italic border-t border-slate-200 pt-1">
                        * Under GST Notification No. 13/2017-CT(R), tax on GTA services is payable under Reverse Charge Mechanism (RCM) by the recipient.
                      </div>
                    )}
                  </div>

                  <div className="font-bold uppercase tracking-wider text-slate-800 mb-0.5">
                    Terms of Carriage:
                  </div>
                  <ol className="list-decimal pl-3 space-y-0.5 text-slate-600 leading-tight">
                    {settings.termsAndConditions.slice(0, 3).map((term, i) => (
                      <li key={i}>{term}</li>
                    ))}
                  </ol>
                </div>

                {bilty.remarks && (
                  <div className="mt-2 pt-1 border-t border-slate-300">
                    <strong>Special Instructions:</strong> <span className="font-mono">{bilty.remarks}</span>
                  </div>
                )}
              </div>

              {/* Right Column: Charges & Totals Breakdown */}
              <div className="col-span-5 p-2 bg-slate-50 font-mono text-xs flex flex-col justify-between">
                <table className="w-full text-xs">
                  <tbody className="divide-y divide-slate-200">
                    <tr>
                      <td className="py-1 text-slate-600 font-sans">Basic Freight:</td>
                      <td className="py-1 text-right font-bold">₹{bilty.charges.basicFreight.toFixed(2)}</td>
                    </tr>
                    <tr>
                      <td className="py-1 text-slate-600 font-sans">Hamali / Loading:</td>
                      <td className="py-1 text-right">₹{bilty.charges.hamaliCharges.toFixed(2)}</td>
                    </tr>
                    <tr>
                      <td className="py-1 text-slate-600 font-sans">Bilty / Stat Charges:</td>
                      <td className="py-1 text-right">₹{bilty.charges.biltyCharges.toFixed(2)}</td>
                    </tr>
                    {bilty.charges.doorDeliveryCharges > 0 && (
                      <tr>
                        <td className="py-1 text-slate-600 font-sans">Door Delivery:</td>
                        <td className="py-1 text-right">₹{bilty.charges.doorDeliveryCharges.toFixed(2)}</td>
                      </tr>
                    )}
                    {bilty.charges.otherCharges > 0 && (
                      <tr>
                        <td className="py-1 text-slate-600 font-sans">Other Charges:</td>
                        <td className="py-1 text-right">₹{bilty.charges.otherCharges.toFixed(2)}</td>
                      </tr>
                    )}
                    <tr className="border-t border-slate-400 font-bold">
                      <td className="py-1 text-slate-800 font-sans">Subtotal:</td>
                      <td className="py-1 text-right">₹{bilty.charges.subtotal.toFixed(2)}</td>
                    </tr>

                    {/* GST Lines */}
                    {bilty.charges.taxScheme === 'FORWARD_CHARGE' ? (
                      <>
                        {bilty.charges.cgstAmount > 0 && (
                          <tr>
                            <td className="py-0.5 text-slate-600 font-sans text-[11px]">CGST ({bilty.charges.gstRatePercent / 2}%):</td>
                            <td className="py-0.5 text-right text-[11px]">₹{bilty.charges.cgstAmount.toFixed(2)}</td>
                          </tr>
                        )}
                        {bilty.charges.sgstAmount > 0 && (
                          <tr>
                            <td className="py-0.5 text-slate-600 font-sans text-[11px]">SGST ({bilty.charges.gstRatePercent / 2}%):</td>
                            <td className="py-0.5 text-right text-[11px]">₹{bilty.charges.sgstAmount.toFixed(2)}</td>
                          </tr>
                        )}
                        {bilty.charges.igstAmount > 0 && (
                          <tr>
                            <td className="py-0.5 text-slate-600 font-sans text-[11px]">IGST ({bilty.charges.gstRatePercent}%):</td>
                            <td className="py-0.5 text-right text-[11px]">₹{bilty.charges.igstAmount.toFixed(2)}</td>
                          </tr>
                        )}
                      </>
                    ) : (
                      <tr>
                        <td className="py-1 text-slate-600 font-sans text-[11px]">GST ({bilty.charges.taxScheme}):</td>
                        <td className="py-1 text-right text-[11px] text-slate-500">Payable under RCM</td>
                      </tr>
                    )}

                    <tr className="border-t-2 border-slate-900 bg-slate-200 font-black text-sm">
                      <td className="py-1.5 px-1 text-slate-900 font-sans">GRAND TOTAL:</td>
                      <td className="py-1.5 px-1 text-right text-slate-950">
                        ₹{bilty.charges.grandTotal.toFixed(2)}
                      </td>
                    </tr>

                    {bilty.charges.advanceReceived > 0 && (
                      <tr>
                        <td className="py-1 text-slate-600 font-sans">Advance Received:</td>
                        <td className="py-1 text-right text-emerald-700">(-) ₹{bilty.charges.advanceReceived.toFixed(2)}</td>
                      </tr>
                    )}
                    <tr>
                      <td className="py-1 text-slate-800 font-sans font-bold">Balance Payable:</td>
                      <td className="py-1 text-right font-black">₹{bilty.charges.balancePayable.toFixed(2)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Signature Block */}
            <div className="grid grid-cols-3 pt-6 pb-2 text-center text-xs">
              <div>
                <div className="h-10"></div>
                <div className="border-t border-slate-800 mx-4 pt-1 font-bold text-slate-800">
                  Consignor's Signature & Stamp
                </div>
              </div>

              <div>
                <div className="h-10"></div>
                <div className="border-t border-slate-800 mx-4 pt-1 font-bold text-slate-800">
                  Driver's Signature (Goods Received)
                </div>
              </div>

              <div>
                <div className="h-10"></div>
                <div className="border-t border-slate-800 mx-4 pt-1 font-bold text-slate-800">
                  For {settings.companyName}
                  <span className="block text-[10px] text-slate-500 font-normal">Authorised Signatory</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
