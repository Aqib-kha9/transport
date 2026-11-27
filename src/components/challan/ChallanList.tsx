import React, { useState, useMemo } from 'react';
import { 
  Search, 
  Truck, 
  FilePlus, 
  Printer, 
  Eye, 
  Edit, 
  Trash2, 
  Download, 
  X,
  Calendar,
  Layers,
  ArrowUpDown
} from 'lucide-react';
import { Challan, ChallanStatus } from '../../types/challan';
import { exportChallansToCsv } from '../../services/exportService';

interface ChallanListProps {
  challans: Challan[];
  onNewChallan: () => void;
  onViewChallan: (challan: Challan) => void;
  onEditChallan: (challan: Challan) => void;
  onPrintChallan: (challan: Challan) => void;
  onDeleteChallan: (challan: Challan) => void;
}

export const ChallanList: React.FC<ChallanListProps> = ({
  challans,
  onNewChallan,
  onViewChallan,
  onEditChallan,
  onPrintChallan,
  onDeleteChallan,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | ChallanStatus>('ALL');
  const [stationFilter, setStationFilter] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<'date' | 'challanNumber' | 'freight'>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  // Unique stations
  const uniqueStations = useMemo(() => {
    const set = new Set<string>();
    challans.forEach((c) => {
      if (c.fromCity) set.add(c.fromCity);
      if (c.toCity) set.add(c.toCity);
    });
    return Array.from(set);
  }, [challans]);

  // Filtered & Sorted
  const filteredChallans = useMemo(() => {
    return challans
      .filter((c) => {
        if (searchTerm) {
          const q = searchTerm.toLowerCase();
          const matchChallan = c.challanNumber.toLowerCase().includes(q);
          const matchTruck = c.truckNumber.toLowerCase().includes(q);
          const matchDriver = c.driverName.toLowerCase().includes(q);
          const matchFrom = c.fromCity.toLowerCase().includes(q);
          const matchTo = c.toCity.toLowerCase().includes(q);
          const matchBilty = c.attachedBilties.some((b) => b.biltyNumber.toLowerCase().includes(q));
          if (!matchChallan && !matchTruck && !matchDriver && !matchFrom && !matchTo && !matchBilty) {
            return false;
          }
        }

        if (statusFilter !== 'ALL' && c.status !== statusFilter) return false;
        if (stationFilter !== 'ALL' && c.fromCity !== stationFilter && c.toCity !== stationFilter) return false;

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'date') {
          return sortOrder === 'desc'
            ? new Date(b.date).getTime() - new Date(a.date).getTime()
            : new Date(a.date).getTime() - new Date(b.date).getTime();
        } else if (sortBy === 'challanNumber') {
          return sortOrder === 'desc'
            ? b.challanNumber.localeCompare(a.challanNumber)
            : a.challanNumber.localeCompare(b.challanNumber);
        } else {
          return sortOrder === 'desc'
            ? b.financials.truckHireFreight - a.financials.truckHireFreight
            : a.financials.truckHireFreight - b.financials.truckHireFreight;
        }
      });
  }, [challans, searchTerm, statusFilter, stationFilter, sortBy, sortOrder]);

  // Aggregate Metrics
  const totalTruckHire = filteredChallans.reduce((sum, c) => sum + c.financials.truckHireFreight, 0);
  const totalBalanceDue = filteredChallans.reduce((sum, c) => sum + c.financials.balancePayableAtDest, 0);
  const totalLoadedPkgs = filteredChallans.reduce((sum, c) => sum + c.totalLoadedPackages, 0);
  const inTransitCount = filteredChallans.filter((c) => c.status === 'IN_TRANSIT' || c.status === 'DISPATCHED').length;

  return (
    <div className="p-4 space-y-4">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900 tracking-tight flex items-center space-x-2">
            <span>Truck Loading Challan Register</span>
            <span className="text-xs font-mono font-normal bg-slate-200 text-slate-700 px-2 py-0.5 rounded">
              {filteredChallans.length} Challans
            </span>
          </h2>
          <p className="text-xs text-slate-500">
            Generate truck dispatch memos, associate multi-bilty loads, manage driver advances and destination settlement.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => exportChallansToCsv(filteredChallans)}
            className="flex items-center space-x-1.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 px-3 py-1.5 rounded text-xs font-medium shadow-sm transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            <span>Export CSV</span>
          </button>
          <button
            onClick={onNewChallan}
            className="flex items-center space-x-1.5 bg-slate-900 hover:bg-slate-800 text-white px-3.5 py-1.5 rounded text-xs font-medium shadow-sm transition-colors"
          >
            <Truck className="w-3.5 h-3.5 text-emerald-400" />
            <span>New Loading Challan</span>
          </button>
        </div>
      </div>

      {/* Metric Tiles */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
        <div className="bg-white p-3 rounded border border-slate-200 shadow-sm">
          <span className="text-slate-500 font-semibold uppercase text-[10px] block">Total Trips / Challans</span>
          <div className="text-lg font-bold text-slate-900 font-mono mt-0.5">{filteredChallans.length}</div>
          <span className="text-[11px] text-slate-400 font-mono">{totalLoadedPkgs.toLocaleString('en-IN')} Total Pkgs</span>
        </div>

        <div className="bg-white p-3 rounded border border-slate-200 shadow-sm">
          <span className="text-slate-500 font-semibold uppercase text-[10px] block">Active In-Transit Trucks</span>
          <div className="text-lg font-bold text-emerald-700 font-mono mt-0.5">{inTransitCount}</div>
          <span className="text-[11px] text-slate-400">On highway / en route</span>
        </div>

        <div className="bg-white p-3 rounded border border-slate-200 shadow-sm">
          <span className="text-slate-500 font-semibold uppercase text-[10px] block">Truck Hire (Payable to Fleet)</span>
          <div className="text-lg font-bold text-slate-900 font-mono mt-0.5">
            ₹{totalTruckHire.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
          </div>
          <span className="text-[11px] text-slate-400">Agreed lorry hire freight</span>
        </div>

        <div className="bg-white p-3 rounded border border-slate-200 shadow-sm">
          <span className="text-slate-500 font-semibold uppercase text-[10px] block">Driver Balance Due at Dest</span>
          <div className="text-lg font-bold text-rose-700 font-mono mt-0.5">
            ₹{totalBalanceDue.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
          </div>
          <span className="text-[11px] text-slate-400">To be cleared upon unloading</span>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="bg-white p-3 rounded border border-slate-200 shadow-sm">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 text-xs">
          <div className="sm:col-span-6 relative">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search Challan #, Truck #, Driver, Station, Bilty #..."
              className="w-full pl-8 pr-3 py-1.5 border border-slate-300 rounded text-xs focus:ring-1 focus:ring-slate-900 outline-none"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="sm:col-span-3">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="w-full p-1.5 border border-slate-300 rounded text-xs bg-white focus:ring-1 focus:ring-slate-900 outline-none"
            >
              <option value="ALL">All Statuses</option>
              <option value="PREPARED">Prepared</option>
              <option value="DISPATCHED">Dispatched</option>
              <option value="IN_TRANSIT">In Transit</option>
              <option value="ARRIVED">Arrived</option>
              <option value="SETTLED">Settled</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>

          <div className="sm:col-span-3">
            <select
              value={stationFilter}
              onChange={(e) => setStationFilter(e.target.value)}
              className="w-full p-1.5 border border-slate-300 rounded text-xs bg-white focus:ring-1 focus:ring-slate-900 outline-none"
            >
              <option value="ALL">All Stations / Hubs</option>
              {uniqueStations.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Main Table */}
      <div className="bg-white border border-slate-200 rounded shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-100 border-b border-slate-300 text-[10px] font-bold uppercase text-slate-700 select-none">
                <th
                  onClick={() => {
                    if (sortBy === 'challanNumber') {
                      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
                    } else {
                      setSortBy('challanNumber');
                      setSortOrder('desc');
                    }
                  }}
                  className="p-2.5 cursor-pointer hover:bg-slate-200"
                >
                  <div className="flex items-center space-x-1">
                    <span>Challan No.</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </th>
                <th
                  onClick={() => {
                    if (sortBy === 'date') {
                      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
                    } else {
                      setSortBy('date');
                      setSortOrder('desc');
                    }
                  }}
                  className="p-2.5 cursor-pointer hover:bg-slate-200"
                >
                  <div className="flex items-center space-x-1">
                    <span>Date</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </th>
                <th className="p-2.5">Truck / Vehicle</th>
                <th className="p-2.5">Driver & Phone</th>
                <th className="p-2.5">Route</th>
                <th className="p-2.5 text-center">Loaded Bilties</th>
                <th className="p-2.5 text-right">Cargo Weight</th>
                <th
                  onClick={() => {
                    if (sortBy === 'freight') {
                      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
                    } else {
                      setSortBy('freight');
                      setSortOrder('desc');
                    }
                  }}
                  className="p-2.5 text-right cursor-pointer hover:bg-slate-200"
                >
                  <div className="flex items-center justify-end space-x-1">
                    <span>Truck Hire</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </th>
                <th className="p-2.5 text-right">Advance Paid</th>
                <th className="p-2.5 text-right">Dest Balance</th>
                <th className="p-2.5 text-center">Status</th>
                <th className="p-2.5 text-center w-28">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 font-mono">
              {filteredChallans.length === 0 ? (
                <tr>
                  <td colSpan={12} className="text-center py-10 text-slate-500 font-sans">
                    <p className="font-medium">No challans found matching the search criteria.</p>
                    <button
                      onClick={onNewChallan}
                      className="mt-2 text-indigo-600 hover:underline font-semibold"
                    >
                      + Generate a new Truck Loading Challan
                    </button>
                  </td>
                </tr>
              ) : (
                filteredChallans.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/80 transition-colors">
                    {/* Challan No */}
                    <td className="p-2.5 font-bold text-slate-900 whitespace-nowrap">
                      <div
                        onClick={() => onViewChallan(c)}
                        className="cursor-pointer hover:text-indigo-600 hover:underline"
                      >
                        {c.challanNumber}
                      </div>
                    </td>

                    {/* Date */}
                    <td className="p-2.5 text-slate-600 whitespace-nowrap">{c.date}</td>

                    {/* Truck No */}
                    <td className="p-2.5 whitespace-nowrap">
                      <div className="font-bold text-slate-900">{c.truckNumber}</div>
                      <div className="text-[10px] text-slate-500 truncate max-w-[140px] font-sans">
                        {c.truckType}
                      </div>
                    </td>

                    {/* Driver */}
                    <td className="p-2.5 whitespace-nowrap font-sans">
                      <div className="font-medium text-slate-800">{c.driverName}</div>
                      <div className="text-[10px] text-slate-500 font-mono">{c.driverPhone}</div>
                    </td>

                    {/* Route */}
                    <td className="p-2.5 whitespace-nowrap font-sans">
                      <div className="font-medium text-slate-800">
                        {c.fromCity} <span className="text-slate-400">→</span> {c.toCity}
                      </div>
                    </td>

                    {/* Loaded Bilties */}
                    <td className="p-2.5 text-center whitespace-nowrap">
                      <span className="font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                        {c.totalBiltiesCount} LRs
                      </span>
                      <div className="text-[10px] text-slate-500 mt-0.5">{c.totalLoadedPackages} Pkgs</div>
                    </td>

                    {/* Weight */}
                    <td className="p-2.5 text-right whitespace-nowrap font-bold text-slate-900">
                      {c.totalLoadedWeightKg.toLocaleString('en-IN')} Kg
                    </td>

                    {/* Truck Hire */}
                    <td className="p-2.5 text-right whitespace-nowrap font-bold text-slate-900">
                      ₹{c.financials.truckHireFreight.toLocaleString('en-IN')}
                    </td>

                    {/* Advance */}
                    <td className="p-2.5 text-right whitespace-nowrap text-emerald-800">
                      ₹{c.financials.advanceTotal.toLocaleString('en-IN')}
                    </td>

                    {/* Destination Balance */}
                    <td className="p-2.5 text-right whitespace-nowrap font-bold text-rose-700">
                      ₹{c.financials.balancePayableAtDest.toLocaleString('en-IN')}
                    </td>

                    {/* Status */}
                    <td className="p-2.5 text-center whitespace-nowrap font-sans">
                      <span
                        className={`font-semibold text-[10px] px-1.5 py-0.5 rounded border ${
                          c.status === 'SETTLED'
                            ? 'bg-slate-100 border-slate-300 text-slate-800'
                            : c.status === 'IN_TRANSIT' || c.status === 'DISPATCHED'
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                            : c.status === 'CANCELLED'
                            ? 'bg-rose-50 border-rose-200 text-rose-700'
                            : 'bg-slate-50 border-slate-200 text-slate-600'
                        }`}
                      >
                        {c.status}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="p-2.5 text-center whitespace-nowrap">
                      <div className="flex items-center justify-center space-x-1">
                        <button
                          onClick={() => onPrintChallan(c)}
                          title="Print Loading Challan / PDF"
                          className="p-1 text-slate-600 hover:text-emerald-700 hover:bg-slate-100 rounded"
                        >
                          <Printer className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => onViewChallan(c)}
                          title="View Details & Manifest"
                          className="p-1 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => onEditChallan(c)}
                          title="Edit Challan"
                          className="p-1 text-slate-600 hover:text-indigo-700 hover:bg-slate-100 rounded"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => onDeleteChallan(c)}
                          title="Cancel / Delete Challan"
                          className="p-1 text-slate-400 hover:text-rose-600 hover:bg-slate-100 rounded"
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
    </div>
  );
};
