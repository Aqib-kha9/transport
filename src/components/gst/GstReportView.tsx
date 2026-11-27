import React, { useState, useMemo } from 'react';
import { 
  FileSpreadsheet, 
  Download, 
  Printer, 
  Filter, 
  Calendar, 
  Search, 
  FileText,
  IndianRupee,
  Building,
  CheckCircle,
  HelpCircle,
  ArrowUpDown
} from 'lucide-react';
import { Bilty, TaxScheme } from '../../types/bilty';
import { CompanySettings } from '../../types/master';
import { GstTransactionRow } from '../../types/gst';
import { exportGstToCsv } from '../../services/exportService';

interface GstReportViewProps {
  bilties: Bilty[];
  settings: CompanySettings;
}

export const GstReportView: React.FC<GstReportViewProps> = ({
  bilties,
  settings,
}) => {
  // Date Presets
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = String(now.getMonth() + 1).padStart(2, '0');
  const firstDayThisMonth = `${currentYear}-${currentMonth}-01`;
  const today = now.toISOString().split('T')[0];

  const [startDate, setStartDate] = useState(firstDayThisMonth);
  const [endDate, setEndDate] = useState(today);
  const [taxSchemeFilter, setTaxSchemeFilter] = useState<'ALL' | TaxScheme>('ALL');
  const [rcmFilter, setRcmFilter] = useState<'ALL' | 'Y' | 'N'>('ALL');
  const [paymentFilter, setPaymentFilter] = useState<string>('ALL');
  const [searchGstin, setSearchGstin] = useState('');
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);

  // Apply quick date ranges
  const handleRangePreset = (preset: 'THIS_MONTH' | 'LAST_MONTH' | 'QUARTER' | 'ALL_TIME') => {
    if (preset === 'THIS_MONTH') {
      setStartDate(firstDayThisMonth);
      setEndDate(today);
    } else if (preset === 'LAST_MONTH') {
      const prevMonth = now.getMonth() === 0 ? 12 : now.getMonth();
      const prevYear = now.getMonth() === 0 ? currentYear - 1 : currentYear;
      const mm = String(prevMonth).padStart(2, '0');
      setStartDate(`${prevYear}-${mm}-01`);
      setEndDate(`${prevYear}-${mm}-28`);
    } else if (preset === 'QUARTER') {
      setStartDate(`${currentYear}-10-01`);
      setEndDate(`${currentYear}-12-31`);
    } else {
      setStartDate('2026-01-01');
      setEndDate(today);
    }
  };

  // Build GST transaction rows from bilties
  const gstRows: GstTransactionRow[] = useMemo(() => {
    return bilties
      .filter((b) => b.status !== 'CANCELLED')
      .map((b) => {
        const taxable = b.charges.subtotal;
        const rate = b.charges.gstRatePercent;
        const isInter =
          b.consignor.stateCode && b.consignee.stateCode
            ? b.consignor.stateCode !== b.consignee.stateCode
            : b.fromCity.toLowerCase() !== b.toCity.toLowerCase();

        const isRcm = b.charges.taxScheme === 'RCM';

        return {
          biltyId: b.id,
          biltyNumber: b.biltyNumber,
          date: b.date,
          consignorName: b.consignor.name,
          consignorGstin: b.consignor.gstin || '',
          consigneeName: b.consignee.name,
          consigneeGstin: b.consignee.gstin || '',
          placeOfSupply: `${b.consignee.state || b.toCity} (${b.consignee.stateCode || '-'})`,
          isInterState: isInter,
          sacCode: settings.sacCode || '9965',
          taxableValue: taxable,
          gstRate: rate,
          cgst: isRcm ? 0 : b.charges.cgstAmount,
          sgst: isRcm ? 0 : b.charges.sgstAmount,
          igst: isRcm ? 0 : b.charges.igstAmount,
          totalTax: isRcm ? 0 : b.charges.totalGst,
          invoiceTotal: b.charges.grandTotal,
          taxScheme: b.charges.taxScheme,
          reverseCharge: isRcm ? 'Y' : 'N',
          paymentType: b.paymentType,
          challanNumber: b.challanNumber,
          truckNumber: b.truckNumber,
        };
      });
  }, [bilties, settings]);

  // Filtered rows
  const filteredRows = useMemo(() => {
    return gstRows.filter((r) => {
      // Date range check
      if (startDate && r.date < startDate) return false;
      if (endDate && r.date > endDate) return false;

      // Tax scheme
      if (taxSchemeFilter !== 'ALL' && r.taxScheme !== taxSchemeFilter) return false;

      // RCM
      if (rcmFilter !== 'ALL' && r.reverseCharge !== rcmFilter) return false;

      // Payment
      if (paymentFilter !== 'ALL' && r.paymentType !== paymentFilter) return false;

      // GSTIN / Party Search
      if (searchGstin) {
        const q = searchGstin.toLowerCase();
        const matchGstin =
          r.consignorGstin.toLowerCase().includes(q) ||
          r.consigneeGstin.toLowerCase().includes(q);
        const matchName =
          r.consignorName.toLowerCase().includes(q) ||
          r.consigneeName.toLowerCase().includes(q) ||
          r.biltyNumber.toLowerCase().includes(q);
        if (!matchGstin && !matchName) return false;
      }

      return true;
    });
  }, [gstRows, startDate, endDate, taxSchemeFilter, rcmFilter, paymentFilter, searchGstin]);

  // Aggregate Metrics
  const totalTaxable = filteredRows.reduce((sum, r) => sum + r.taxableValue, 0);
  const totalTaxCollected = filteredRows.reduce((sum, r) => sum + r.totalTax, 0);
  const totalCgst = filteredRows.reduce((sum, r) => sum + r.cgst, 0);
  const totalSgst = filteredRows.reduce((sum, r) => sum + r.sgst, 0);
  const totalIgst = filteredRows.reduce((sum, r) => sum + r.igst, 0);

  const totalRcmValue = filteredRows
    .filter((r) => r.reverseCharge === 'Y')
    .reduce((sum, r) => sum + r.taxableValue, 0);

  const totalFcmValue = filteredRows
    .filter((r) => r.taxScheme === 'FORWARD_CHARGE')
    .reduce((sum, r) => sum + r.taxableValue, 0);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="p-4 space-y-4">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900 tracking-tight flex items-center space-x-2">
            <span>GST Compliance & GTA Reports (SAC: 9965)</span>
            <span className="text-xs font-mono font-normal bg-slate-200 text-slate-700 px-2 py-0.5 rounded">
              {filteredRows.length} Consignments
            </span>
          </h2>
          <p className="text-xs text-slate-500">
            Goods Transport Agency (GTA) tax compliance register, RCM vs Forward Charge breakdown and GSTR-1 audit export.
          </p>
        </div>

        <div className="flex items-center space-x-2 no-print">
          <button
            onClick={() => exportGstToCsv(filteredRows, `GST_Register_${startDate}_to_${endDate}.csv`)}
            className="flex items-center space-x-1.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 px-3 py-1.5 rounded text-xs font-medium shadow-sm transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            <span>Export to CSV / Excel</span>
          </button>
          <button
            onClick={handlePrint}
            className="flex items-center space-x-1.5 bg-slate-900 hover:bg-slate-800 text-white px-3.5 py-1.5 rounded text-xs font-medium shadow-sm transition-colors"
          >
            <Printer className="w-3.5 h-3.5 text-emerald-400" />
            <span>Print Tax Register</span>
          </button>
        </div>
      </div>

      {/* GTA Law Explainer Alert Box */}
      <div className="bg-slate-50 border border-slate-200 p-3 rounded text-xs space-y-1">
        <div className="font-bold text-slate-800 flex items-center space-x-1.5">
          <HelpCircle className="w-4 h-4 text-slate-600" />
          <span>Indian GTA GST Filing Rules (Notification No. 11/2017 & 13/2017)</span>
        </div>
        <p className="text-slate-600 leading-relaxed text-[11px]">
          • <strong>Reverse Charge (RCM 5%):</strong> If the consignment is transported for a registered business (having GSTIN), the liability to pay 5% GST falls entirely on the <strong>recipient/client</strong> under Section 9(3). Transporter does not charge GST on the bilty.
          <br />
          • <strong>Forward Charge (FCM 12% or 5%):</strong> Applicable when the Transporter opts to pay GST directly to the Govt and claims Input Tax Credit (ITC).
        </p>
      </div>

      {/* Metric Tiles (No gradients, crisp ERP style) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
        <div className="bg-white p-3 rounded border border-slate-200 shadow-sm">
          <span className="text-slate-500 font-semibold uppercase text-[10px] block">Total Taxable Turnover</span>
          <div className="text-lg font-bold text-slate-900 font-mono mt-0.5">
            ₹{totalTaxable.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
          </div>
          <span className="text-[11px] text-slate-400 font-mono">Gross Freight Value</span>
        </div>

        <div className="bg-white p-3 rounded border border-slate-200 shadow-sm">
          <span className="text-slate-500 font-semibold uppercase text-[10px] block">RCM Consignment Value</span>
          <div className="text-lg font-bold text-indigo-700 font-mono mt-0.5">
            ₹{totalRcmValue.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
          </div>
          <span className="text-[11px] text-slate-400 font-mono">GST Payable by Recipient</span>
        </div>

        <div className="bg-white p-3 rounded border border-slate-200 shadow-sm">
          <span className="text-slate-500 font-semibold uppercase text-[10px] block">Forward Charge Value</span>
          <div className="text-lg font-bold text-slate-900 font-mono mt-0.5">
            ₹{totalFcmValue.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
          </div>
          <span className="text-[11px] text-slate-400">Transporter Levied Tax</span>
        </div>

        <div className="bg-white p-3 rounded border border-slate-200 shadow-sm">
          <span className="text-slate-500 font-semibold uppercase text-[10px] block">Output Tax Collected</span>
          <div className="text-lg font-bold text-emerald-700 font-mono mt-0.5">
            ₹{totalTaxCollected.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
          </div>
          <span className="text-[11px] text-slate-400 font-mono">CGST: ₹{totalCgst.toFixed(0)} | IGST: ₹{totalIgst.toFixed(0)}</span>
        </div>
      </div>

      {/* Filter and Date Bar (no-print) */}
      <div className="no-print bg-white p-3 rounded border border-slate-200 shadow-sm space-y-3">
        {/* Quick Date Range Buttons */}
        <div className="flex flex-wrap items-center gap-2 pb-2 border-b border-slate-200 text-xs">
          <span className="text-slate-500 font-semibold uppercase text-[10px]">Date Presets:</span>
          <button
            onClick={() => handleRangePreset('THIS_MONTH')}
            className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 rounded font-medium text-slate-700 text-xs"
          >
            This Month
          </button>
          <button
            onClick={() => handleRangePreset('LAST_MONTH')}
            className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 rounded font-medium text-slate-700 text-xs"
          >
            Last Month
          </button>
          <button
            onClick={() => handleRangePreset('QUARTER')}
            className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 rounded font-medium text-slate-700 text-xs"
          >
            Current Quarter
          </button>
          <button
            onClick={() => handleRangePreset('ALL_TIME')}
            className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 rounded font-medium text-slate-700 text-xs"
          >
            All Time
          </button>
        </div>

        {/* Detailed Filter Inputs */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 text-xs">
          <div className="sm:col-span-2">
            <label className="block text-[10px] font-semibold text-slate-500 uppercase mb-0.5">From Date</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full p-1.5 border border-slate-300 rounded font-mono text-xs bg-white"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-[10px] font-semibold text-slate-500 uppercase mb-0.5">To Date</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full p-1.5 border border-slate-300 rounded font-mono text-xs bg-white"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-[10px] font-semibold text-slate-500 uppercase mb-0.5">Tax Scheme</label>
            <select
              value={taxSchemeFilter}
              onChange={(e) => setTaxSchemeFilter(e.target.value as any)}
              className="w-full p-1.5 border border-slate-300 rounded text-xs bg-white"
            >
              <option value="ALL">All Tax Schemes</option>
              <option value="RCM">RCM Only (Reverse Charge)</option>
              <option value="FORWARD_CHARGE">Forward Charge (FCM)</option>
              <option value="EXEMPT">Exempt</option>
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-[10px] font-semibold text-slate-500 uppercase mb-0.5">Payment Type</label>
            <select
              value={paymentFilter}
              onChange={(e) => setPaymentFilter(e.target.value)}
              className="w-full p-1.5 border border-slate-300 rounded text-xs bg-white"
            >
              <option value="ALL">All Payments</option>
              <option value="TO_PAY">TO PAY</option>
              <option value="PAID">PAID</option>
              <option value="TBB">TBB (Account)</option>
            </select>
          </div>

          <div className="sm:col-span-4">
            <label className="block text-[10px] font-semibold text-slate-500 uppercase mb-0.5">Search Party or GSTIN</label>
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-2 text-slate-400" />
              <input
                type="text"
                value={searchGstin}
                onChange={(e) => setSearchGstin(e.target.value)}
                placeholder="Enter GSTIN, Party Name, Bilty #..."
                className="w-full pl-8 pr-3 py-1.5 border border-slate-300 rounded text-xs outline-none"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Main GST Data Register Table */}
      <div className="bg-white border border-slate-200 rounded shadow-sm overflow-hidden print:border-none print:shadow-none">
        {/* Printable Formal Header (visible only on print) */}
        <div className="hidden print:block p-4 border-b-2 border-black text-center mb-2">
          <h1 className="text-xl font-bold uppercase">{settings.companyName}</h1>
          <p className="text-xs uppercase">{settings.registeredAddress}, {settings.city} • GSTIN: {settings.gstin}</p>
          <h2 className="text-sm font-bold mt-2 uppercase tracking-wider underline">
            GST TAX AUDIT & COMPLIANCE REGISTER (SAC 9965)
          </h2>
          <p className="text-[11px] font-mono">Period: {startDate || 'All'} to {endDate || 'All'}</p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-100 border-b border-slate-300 text-[10px] font-bold uppercase text-slate-700 select-none">
                <th className="p-2.5 w-8 text-center">#</th>
                <th className="p-2.5">Date</th>
                <th className="p-2.5">Bilty No.</th>
                <th className="p-2.5">Consignor & GSTIN</th>
                <th className="p-2.5">Consignee & GSTIN</th>
                <th className="p-2.5">Place of Supply</th>
                <th className="p-2.5 text-center">SAC</th>
                <th className="p-2.5 text-right">Taxable Value</th>
                <th className="p-2.5 text-center">Rate</th>
                <th className="p-2.5 text-right">CGST</th>
                <th className="p-2.5 text-right">SGST</th>
                <th className="p-2.5 text-right">IGST</th>
                <th className="p-2.5 text-right">Total Invoice</th>
                <th className="p-2.5 text-center">RCM</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 font-mono text-[11px]">
              {filteredRows.length === 0 ? (
                <tr>
                  <td colSpan={14} className="text-center py-10 text-slate-500 font-sans">
                    No GST records found matching the current date and filter criteria.
                  </td>
                </tr>
              ) : (
                filteredRows.map((r, idx) => (
                  <tr key={r.biltyId} className="hover:bg-slate-50 transition-colors">
                    <td className="p-2.5 text-center text-slate-400">{idx + 1}</td>
                    <td className="p-2.5 whitespace-nowrap text-slate-700">{r.date}</td>
                    <td className="p-2.5 whitespace-nowrap font-bold text-slate-900">{r.biltyNumber}</td>

                    <td className="p-2.5 font-sans max-w-[160px]">
                      <div className="font-medium text-slate-900 truncate" title={r.consignorName}>{r.consignorName}</div>
                      <div className="text-[10px] text-slate-500 font-mono">{r.consignorGstin || 'Unregistered'}</div>
                    </td>

                    <td className="p-2.5 font-sans max-w-[160px]">
                      <div className="font-medium text-slate-900 truncate" title={r.consigneeName}>{r.consigneeName}</div>
                      <div className="text-[10px] text-slate-500 font-mono">{r.consigneeGstin || 'Unregistered'}</div>
                    </td>

                    <td className="p-2.5 font-sans whitespace-nowrap text-slate-800">
                      {r.placeOfSupply}
                      <span className="block text-[9px] text-slate-400 font-mono">
                        {r.isInterState ? 'Inter-State' : 'Intra-State'}
                      </span>
                    </td>

                    <td className="p-2.5 text-center text-slate-600">{r.sacCode}</td>

                    <td className="p-2.5 text-right font-bold text-slate-900">
                      ₹{r.taxableValue.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>

                    <td className="p-2.5 text-center text-slate-700">{r.gstRate}%</td>

                    <td className="p-2.5 text-right text-slate-700">
                      {r.cgst > 0 ? `₹${r.cgst.toFixed(2)}` : '-'}
                    </td>

                    <td className="p-2.5 text-right text-slate-700">
                      {r.sgst > 0 ? `₹${r.sgst.toFixed(2)}` : '-'}
                    </td>

                    <td className="p-2.5 text-right text-slate-700">
                      {r.igst > 0 ? `₹${r.igst.toFixed(2)}` : '-'}
                    </td>

                    <td className="p-2.5 text-right font-bold text-slate-950">
                      ₹{r.invoiceTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>

                    <td className="p-2.5 text-center font-sans">
                      <span
                        className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                          r.reverseCharge === 'Y'
                            ? 'bg-slate-100 text-slate-800 border border-slate-300'
                            : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                        }`}
                      >
                        {r.reverseCharge === 'Y' ? 'RCM (Yes)' : 'FCM (No)'}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
            <tfoot>
              <tr className="bg-slate-100 font-bold border-t-2 border-slate-300 text-xs font-mono">
                <td colSpan={7} className="p-2.5 text-right font-sans">TOTALS ({filteredRows.length} RECORDS):</td>
                <td className="p-2.5 text-right font-bold text-slate-950">
                  ₹{totalTaxable.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </td>
                <td></td>
                <td className="p-2.5 text-right">₹{totalCgst.toFixed(2)}</td>
                <td className="p-2.5 text-right">₹{totalSgst.toFixed(2)}</td>
                <td className="p-2.5 text-right">₹{totalIgst.toFixed(2)}</td>
                <td className="p-2.5 text-right font-black text-indigo-900">
                  ₹{(totalTaxable + totalTaxCollected).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </td>
                <td></td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
};
