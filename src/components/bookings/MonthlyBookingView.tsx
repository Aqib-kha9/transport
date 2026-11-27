import React, { useState, useMemo } from 'react';
import { 
  Calendar, 
  Search, 
  Truck, 
  FileText, 
  ArrowRight, 
  TrendingUp, 
  ChevronRight, 
  Layers, 
  Package, 
  DollarSign, 
  PlusCircle,
  Eye,
  Printer
} from 'lucide-react';
import { Bilty } from '../../types/bilty';
import { Challan } from '../../types/challan';

interface MonthlyBookingViewProps {
  bilties: Bilty[];
  challans: Challan[];
  onViewBilty: (bilty: Bilty) => void;
  onPrintBilty: (bilty: Bilty) => void;
  onViewChallan: (challan: Challan) => void;
  onPrintChallan: (challan: Challan) => void;
  onNewBilty: () => void;
  onNewChallan: () => void;
}

export const MonthlyBookingView: React.FC<MonthlyBookingViewProps> = ({
  bilties,
  challans,
  onViewBilty,
  onPrintBilty,
  onViewChallan,
  onPrintChallan,
  onNewBilty,
  onNewChallan,
}) => {
  // Current month default: "2026-11"
  const [selectedMonth, setSelectedMonth] = useState('2026-11');
  const [activeSubTab, setActiveSubTab] = useState<'FTL_TRIPS' | 'ALL_BILTIES' | 'UNASSIGNED'>('FTL_TRIPS');
  const [searchTerm, setSearchTerm] = useState('');

  // Extract all distinct year-months
  const availableMonths = useMemo(() => {
    const months = new Set<string>();
    bilties.forEach((b) => {
      if (b.date) months.add(b.date.substring(0, 7));
    });
    challans.forEach((c) => {
      if (c.date) months.add(c.date.substring(0, 7));
    });
    // Add current month if empty
    months.add('2026-11');
    months.add('2026-10');
    months.add('2026-09');
    return Array.from(months).sort().reverse();
  }, [bilties, challans]);

  // Bilties in selected month
  const monthlyBilties = useMemo(() => {
    return bilties.filter((b) => b.date && b.date.startsWith(selectedMonth));
  }, [bilties, selectedMonth]);

  // Challans in selected month
  const monthlyChallans = useMemo(() => {
    return challans.filter((c) => c.date && c.date.startsWith(selectedMonth));
  }, [challans, selectedMonth]);

  // Unassigned bilties (booked but no truck/challan attached yet)
  const unassignedBilties = useMemo(() => {
    return bilties.filter((b) => !b.challanNumber && b.status !== 'CANCELLED');
  }, [bilties]);

  // Monthly Financial & Volume Totals
  const totalBiltyRevenue = monthlyBilties.reduce((sum, b) => sum + b.charges.grandTotal, 0);
  const totalTruckHirePaid = monthlyChallans.reduce((sum, c) => sum + c.financials.truckHireFreight, 0);
  const totalWeightKg = monthlyBilties.reduce((sum, b) => sum + b.totalChargedWeightKg, 0);
  const totalPackages = monthlyBilties.reduce((sum, b) => sum + b.totalPackages, 0);
  const estimatedMargin = totalBiltyRevenue - totalTruckHirePaid;

  // Filtered lists by search
  const filteredChallans = useMemo(() => {
    if (!searchTerm) return monthlyChallans;
    const q = searchTerm.toLowerCase();
    return monthlyChallans.filter(
      (c) =>
        c.challanNumber.toLowerCase().includes(q) ||
        c.truckNumber.toLowerCase().includes(q) ||
        c.driverName.toLowerCase().includes(q) ||
        c.fromCity.toLowerCase().includes(q) ||
        c.toCity.toLowerCase().includes(q) ||
        c.attachedBilties.some((b) => b.biltyNumber.toLowerCase().includes(q))
    );
  }, [monthlyChallans, searchTerm]);

  const filteredBilties = useMemo(() => {
    if (!searchTerm) return monthlyBilties;
    const q = searchTerm.toLowerCase();
    return monthlyBilties.filter(
      (b) =>
        b.biltyNumber.toLowerCase().includes(q) ||
        b.consignor.name.toLowerCase().includes(q) ||
        b.consignee.name.toLowerCase().includes(q) ||
        (b.truckNumber || '').toLowerCase().includes(q)
    );
  }, [monthlyBilties, searchTerm]);

  // Format month name e.g. "November 2026"
  const formatMonthName = (ym: string) => {
    const [year, month] = ym.split('-');
    const date = new Date(Number(year), Number(month) - 1, 1);
    return date.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
  };

  return (
    <div className="p-4 space-y-4">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900 tracking-tight flex items-center space-x-2">
            <span>Monthly Booking Records & FTL Hub</span>
            <span className="text-xs font-mono font-normal bg-slate-200 text-slate-700 px-2 py-0.5 rounded">
              {formatMonthName(selectedMonth)}
            </span>
          </h2>
          <p className="text-xs text-slate-500">
            Consolidated monthly operations, multi-bilty truck load consolidation and trip margin analysis.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          {unassignedBilties.length > 0 && (
            <button
              onClick={onNewChallan}
              className="flex items-center space-x-1.5 bg-amber-600 hover:bg-amber-700 text-white px-3 py-1.5 rounded text-xs font-medium shadow-sm transition-colors"
            >
              <Truck className="w-3.5 h-3.5" />
              <span>Dispatch {unassignedBilties.length} Unassigned</span>
            </button>
          )}
          <button
            onClick={onNewBilty}
            className="flex items-center space-x-1.5 bg-indigo-600 hover:bg-indigo-700 text-white px-3.5 py-1.5 rounded text-xs font-medium shadow-sm transition-colors"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>Create Bilty</span>
          </button>
        </div>
      </div>

      {/* Month Selector Tabs */}
      <div className="flex items-center space-x-1 overflow-x-auto pb-1 border-b border-slate-200">
        {availableMonths.map((ym) => (
          <button
            key={ym}
            onClick={() => setSelectedMonth(ym)}
            className={`px-3 py-1.5 rounded text-xs font-medium whitespace-nowrap transition-colors ${
              selectedMonth === ym
                ? 'bg-slate-900 text-white font-bold'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <div className="flex items-center space-x-1.5">
              <Calendar className="w-3 h-3 text-slate-400" />
              <span>{formatMonthName(ym)}</span>
            </div>
          </button>
        ))}
      </div>

      {/* Monthly Financial & Tonnage Summary Tiles */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
        <div className="bg-white p-3 rounded border border-slate-200 shadow-sm">
          <span className="text-slate-500 font-semibold uppercase text-[10px] block">Month Consignments</span>
          <div className="text-lg font-bold text-slate-900 font-mono mt-0.5">{monthlyBilties.length} LRs</div>
          <span className="text-[11px] text-slate-400">{monthlyChallans.length} Truck Trips</span>
        </div>

        <div className="bg-white p-3 rounded border border-slate-200 shadow-sm">
          <span className="text-slate-500 font-semibold uppercase text-[10px] block">Total Loaded Cargo</span>
          <div className="text-lg font-bold text-slate-900 font-mono mt-0.5">
            {(totalWeightKg / 1000).toFixed(1)} <span className="text-xs font-normal">Tons</span>
          </div>
          <span className="text-[11px] text-slate-400">{totalPackages} Packages</span>
        </div>

        <div className="bg-white p-3 rounded border border-slate-200 shadow-sm">
          <span className="text-slate-500 font-semibold uppercase text-[10px] block">Customer Freight Billed</span>
          <div className="text-lg font-bold text-slate-900 font-mono mt-0.5">
            ₹{totalBiltyRevenue.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
          </div>
          <span className="text-[11px] text-slate-400">Total Bilty Revenue</span>
        </div>

        <div className="bg-white p-3 rounded border border-slate-200 shadow-sm">
          <span className="text-slate-500 font-semibold uppercase text-[10px] block">Truck Hire Paid</span>
          <div className="text-lg font-bold text-slate-900 font-mono mt-0.5">
            ₹{totalTruckHirePaid.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
          </div>
          <span className="text-[11px] text-slate-400">Agreed fleet rates</span>
        </div>

        <div className="bg-white p-3 rounded border border-slate-200 shadow-sm">
          <span className="text-slate-500 font-semibold uppercase text-[10px] block">Estimated Gross Margin</span>
          <div className={`text-lg font-black font-mono mt-0.5 ${estimatedMargin >= 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
            {estimatedMargin >= 0 ? '+' : ''}₹{estimatedMargin.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
          </div>
          <span className="text-[11px] text-slate-400">Revenue minus Truck Hire</span>
        </div>
      </div>

      {/* Navigation Sub-Tabs & Search */}
      <div className="bg-white p-3 rounded border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs">
        <div className="flex items-center space-x-1 bg-slate-100 p-1 rounded border border-slate-200">
          <button
            onClick={() => setActiveSubTab('FTL_TRIPS')}
            className={`px-3 py-1 rounded font-medium transition-colors ${
              activeSubTab === 'FTL_TRIPS'
                ? 'bg-white text-slate-900 shadow-sm font-bold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Truck Trips & Multi-Bilty Loads ({monthlyChallans.length})
          </button>
          <button
            onClick={() => setActiveSubTab('ALL_BILTIES')}
            className={`px-3 py-1 rounded font-medium transition-colors ${
              activeSubTab === 'ALL_BILTIES'
                ? 'bg-white text-slate-900 shadow-sm font-bold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All Monthly Bilties ({monthlyBilties.length})
          </button>
          <button
            onClick={() => setActiveSubTab('UNASSIGNED')}
            className={`px-3 py-1 rounded font-medium transition-colors ${
              activeSubTab === 'UNASSIGNED'
                ? 'bg-white text-slate-900 shadow-sm font-bold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Unassigned Bilties ({unassignedBilties.length})
          </button>
        </div>

        <div className="relative max-w-xs w-full">
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search across monthly records..."
            className="w-full pl-8 pr-3 py-1.5 border border-slate-300 rounded text-xs outline-none"
          />
        </div>
      </div>

      {/* Subtab 1: Multi-Bilty FTL Truck Trips Card View */}
      {activeSubTab === 'FTL_TRIPS' && (
        <div className="space-y-3">
          {filteredChallans.length === 0 ? (
            <div className="bg-white p-8 text-center rounded border border-slate-200 text-slate-500">
              No truck trips recorded for {formatMonthName(selectedMonth)}.
            </div>
          ) : (
            filteredChallans.map((challan) => {
              const tripMargin = challan.totalBiltyFreightSum - challan.financials.truckHireFreight;
              return (
                <div
                  key={challan.id}
                  className="bg-white border border-slate-200 rounded shadow-sm overflow-hidden"
                >
                  {/* Trip Header Strip */}
                  <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs">
                    <div className="flex items-center space-x-3">
                      <div className="flex items-center space-x-1.5">
                        <Truck className="w-4 h-4 text-slate-600" />
                        <span className="font-mono font-black text-sm text-slate-950 uppercase">
                          {challan.truckNumber}
                        </span>
                      </div>
                      <span className="font-mono text-slate-500 font-bold">
                        {challan.challanNumber}
                      </span>
                      <span className="text-[10px] font-mono bg-slate-200 px-1.5 py-0.5 rounded text-slate-800">
                        {challan.date}
                      </span>
                      <span className="font-semibold text-slate-800">
                        {challan.fromCity} <span className="text-slate-400">→</span> {challan.toCity}
                      </span>
                    </div>

                    <div className="flex items-center space-x-3">
                      <span className="font-semibold text-[11px] px-2 py-0.5 rounded border border-slate-300 bg-white">
                        Status: {challan.status}
                      </span>
                      <div className="flex items-center space-x-1">
                        <button
                          onClick={() => onPrintChallan(challan)}
                          className="p-1 text-slate-600 hover:text-emerald-700 hover:bg-slate-200 rounded"
                          title="Print Loading Challan"
                        >
                          <Printer className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => onViewChallan(challan)}
                          className="p-1 text-slate-600 hover:text-slate-900 hover:bg-slate-200 rounded"
                          title="View Details"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Trip Operational & Financial Summary */}
                  <div className="p-3 grid grid-cols-1 md:grid-cols-4 gap-3 bg-white text-xs border-b border-slate-100">
                    <div>
                      <span className="text-[10px] font-semibold text-slate-500 uppercase block">Driver & Contact</span>
                      <div className="font-bold text-slate-900">{challan.driverName}</div>
                      <div className="text-[11px] font-mono text-slate-600">{challan.driverPhone}</div>
                    </div>

                    <div>
                      <span className="text-[10px] font-semibold text-slate-500 uppercase block">Cargo Consolidated</span>
                      <div className="font-bold text-slate-900 font-mono">
                        {challan.totalBiltiesCount} Bilties • {challan.totalLoadedPackages} Pkgs
                      </div>
                      <div className="text-[11px] font-mono text-slate-600">
                        {challan.totalLoadedWeightKg.toLocaleString('en-IN')} Kg ({(challan.totalLoadedWeightKg / 1000).toFixed(2)} Tons)
                      </div>
                    </div>

                    <div>
                      <span className="text-[10px] font-semibold text-slate-500 uppercase block">Financials (Hire vs Revenue)</span>
                      <div className="font-mono text-[11px] text-slate-700">
                        <div>Bilty Revenue: <strong className="text-slate-900">₹{challan.totalBiltyFreightSum.toLocaleString('en-IN')}</strong></div>
                        <div>Truck Hire: <strong>₹{challan.financials.truckHireFreight.toLocaleString('en-IN')}</strong></div>
                      </div>
                    </div>

                    <div>
                      <span className="text-[10px] font-semibold text-slate-500 uppercase block">Trip Margin & Balance</span>
                      <div className={`font-mono font-bold text-sm ${tripMargin >= 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
                        {tripMargin >= 0 ? '+' : ''}₹{tripMargin.toLocaleString('en-IN')} Margin
                      </div>
                      <div className="text-[10px] font-mono text-rose-700">
                        Dest Balance Due: ₹{challan.financials.balancePayableAtDest.toLocaleString('en-IN')}
                      </div>
                    </div>
                  </div>

                  {/* Attached Bilties Sub-table */}
                  <div className="p-2 bg-slate-50/50">
                    <div className="text-[10px] font-bold text-slate-600 uppercase mb-1 px-1 flex justify-between">
                      <span>Bilties in this Truck ({challan.attachedBilties.length})</span>
                      <span>Total Revenue: ₹{challan.totalBiltyFreightSum.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="space-y-1">
                      {challan.attachedBilties.map((ab) => (
                        <div
                          key={ab.biltyId}
                          className="bg-white p-2 rounded border border-slate-200 text-xs flex items-center justify-between"
                        >
                          <div className="flex items-center space-x-2">
                            <span className="font-mono font-bold text-slate-900">{ab.biltyNumber}</span>
                            <span className="text-[10px] text-slate-500 font-mono">({ab.date})</span>
                            <span className="text-slate-700 font-medium">{ab.consignorName}</span>
                            <span className="text-slate-400">→</span>
                            <span className="text-slate-700 font-medium">{ab.consigneeName}</span>
                          </div>
                          <div className="flex items-center space-x-4 font-mono">
                            <span className="text-slate-600">{ab.totalPackages} Pkgs • {ab.totalWeightKg} Kg</span>
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 border border-slate-200">
                              {ab.paymentType}
                            </span>
                            <span className="font-bold text-slate-900">
                              ₹{ab.freightAmount.toLocaleString('en-IN')}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Subtab 2: All Monthly Bilties */}
      {activeSubTab === 'ALL_BILTIES' && (
        <div className="bg-white border border-slate-200 rounded shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse font-mono">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-300 text-[10px] font-bold uppercase text-slate-700 font-sans">
                  <th className="p-2.5">Bilty No.</th>
                  <th className="p-2.5">Date</th>
                  <th className="p-2.5">Consignor</th>
                  <th className="p-2.5">Consignee</th>
                  <th className="p-2.5">Route</th>
                  <th className="p-2.5">Truck Assigned</th>
                  <th className="p-2.5 text-center">Pkgs / Wt</th>
                  <th className="p-2.5 text-right">Freight (₹)</th>
                  <th className="p-2.5 text-center">Payment</th>
                  <th className="p-2.5 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-[11px]">
                {filteredBilties.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50">
                    <td className="p-2.5 font-bold text-slate-900">{b.biltyNumber}</td>
                    <td className="p-2.5 text-slate-600">{b.date}</td>
                    <td className="p-2.5 font-sans font-medium">{b.consignor.name}</td>
                    <td className="p-2.5 font-sans font-medium">{b.consignee.name}</td>
                    <td className="p-2.5 font-sans">{b.fromCity} → {b.toCity}</td>
                    <td className="p-2.5 font-bold text-slate-800">{b.truckNumber || <span className="text-slate-400 italic">Unassigned</span>}</td>
                    <td className="p-2.5 text-center">{b.totalPackages} / {b.totalChargedWeightKg} Kg</td>
                    <td className="p-2.5 text-right font-bold text-slate-900">₹{b.charges.grandTotal.toLocaleString('en-IN')}</td>
                    <td className="p-2.5 text-center font-bold text-[10px]">{b.paymentType}</td>
                    <td className="p-2.5 text-center font-sans">
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-slate-100 border border-slate-200">
                        {b.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Subtab 3: Unassigned Bilties */}
      {activeSubTab === 'UNASSIGNED' && (
        <div className="bg-white border border-slate-200 rounded shadow-sm overflow-hidden p-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-3 text-xs">
            <div>
              <h3 className="font-bold text-slate-900">Consignments Pending Truck Assignment</h3>
              <p className="text-slate-500">
                These Bilties have been booked but have not yet been assigned to any truck loading challan.
              </p>
            </div>
            {unassignedBilties.length > 0 && (
              <button
                onClick={onNewChallan}
                className="bg-slate-900 hover:bg-slate-800 text-white px-3 py-1.5 rounded text-xs font-medium"
              >
                Create Loading Challan for these
              </button>
            )}
          </div>

          {unassignedBilties.length === 0 ? (
            <div className="py-8 text-center text-slate-500 text-xs">
              All active consignments are assigned to trucks! No pending unassigned bilties.
            </div>
          ) : (
            <div className="divide-y divide-slate-200">
              {unassignedBilties.map((b) => (
                <div key={b.id} className="py-2.5 flex items-center justify-between text-xs">
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="font-mono font-bold text-slate-900">{b.biltyNumber}</span>
                      <span className="text-[10px] font-mono text-slate-500">Booked: {b.date}</span>
                      <span className="text-[10px] font-mono px-1 rounded bg-slate-200 text-slate-800">{b.paymentType}</span>
                    </div>
                    <div className="text-slate-700 mt-0.5">
                      <strong>{b.consignor.name}</strong> ({b.fromCity}) → <strong>{b.consignee.name}</strong> ({b.toCity})
                    </div>
                  </div>
                  <div className="text-right font-mono">
                    <div className="font-bold text-slate-900">{b.totalPackages} Pkgs • {b.totalChargedWeightKg} Kg</div>
                    <div className="text-indigo-700 font-bold">₹{b.charges.grandTotal.toLocaleString('en-IN')}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
