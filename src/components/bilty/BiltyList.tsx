import React, { useState, useMemo } from 'react';
import { 
  Search, 
  Filter, 
  FilePlus, 
  Printer, 
  Eye, 
  Edit, 
  Trash2, 
  Download, 
  X,
  Truck,
  Building,
  CheckCircle2,
  Clock,
  ArrowUpDown
} from 'lucide-react';
import { Bilty, PaymentType, BiltyStatus } from '../../types/bilty';
import { exportBiltiesToCsv } from '../../services/exportService';

interface BiltyListProps {
  bilties: Bilty[];
  onNewBilty: () => void;
  onViewBilty: (bilty: Bilty) => void;
  onEditBilty: (bilty: Bilty) => void;
  onPrintBilty: (bilty: Bilty) => void;
  onDeleteBilty: (bilty: Bilty) => void;
  onAssignToChallan?: (biltyIds: string[]) => void;
}

export const BiltyList: React.FC<BiltyListProps> = ({
  bilties,
  onNewBilty,
  onViewBilty,
  onEditBilty,
  onPrintBilty,
  onDeleteBilty,
  onAssignToChallan,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | BiltyStatus>('ALL');
  const [paymentFilter, setPaymentFilter] = useState<'ALL' | PaymentType>('ALL');
  const [routeFilter, setRouteFilter] = useState<string>('ALL');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<'date' | 'biltyNumber' | 'freight'>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  // Available unique cities for route filter
  const uniqueCities = useMemo(() => {
    const cities = new Set<string>();
    bilties.forEach((b) => {
      if (b.fromCity) cities.add(b.fromCity);
      if (b.toCity) cities.add(b.toCity);
    });
    return Array.from(cities);
  }, [bilties]);

  // Filtering & Sorting
  const filteredBilties = useMemo(() => {
    return bilties
      .filter((b) => {
        // Search term check
        if (searchTerm) {
          const q = searchTerm.toLowerCase();
          const matchNumber = b.biltyNumber.toLowerCase().includes(q);
          const matchConsignor = b.consignor.name.toLowerCase().includes(q);
          const matchConsignee = b.consignee.name.toLowerCase().includes(q);
          const matchTruck = (b.truckNumber || '').toLowerCase().includes(q);
          const matchChallan = (b.challanNumber || '').toLowerCase().includes(q);
          const matchFrom = b.fromCity.toLowerCase().includes(q);
          const matchTo = b.toCity.toLowerCase().includes(q);
          const matchGoods = b.items.some((it) => it.description.toLowerCase().includes(q));
          if (!matchNumber && !matchConsignor && !matchConsignee && !matchTruck && !matchChallan && !matchFrom && !matchTo && !matchGoods) {
            return false;
          }
        }

        // Status filter
        if (statusFilter !== 'ALL' && b.status !== statusFilter) {
          return false;
        }

        // Payment filter
        if (paymentFilter !== 'ALL' && b.paymentType !== paymentFilter) {
          return false;
        }

        // Route filter
        if (routeFilter !== 'ALL' && b.fromCity !== routeFilter && b.toCity !== routeFilter) {
          return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'date') {
          return sortOrder === 'desc'
            ? new Date(b.date).getTime() - new Date(a.date).getTime()
            : new Date(a.date).getTime() - new Date(b.date).getTime();
        } else if (sortBy === 'biltyNumber') {
          return sortOrder === 'desc'
            ? b.biltyNumber.localeCompare(a.biltyNumber)
            : a.biltyNumber.localeCompare(b.biltyNumber);
        } else {
          return sortOrder === 'desc'
            ? b.charges.grandTotal - a.charges.grandTotal
            : a.charges.grandTotal - b.charges.grandTotal;
        }
      });
  }, [bilties, searchTerm, statusFilter, paymentFilter, routeFilter, sortBy, sortOrder]);

  // Selection handlers
  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds(filteredBilties.map((b) => b.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectOne = (id: string, checked: boolean) => {
    if (checked) {
      setSelectedIds((prev) => [...prev, id]);
    } else {
      setSelectedIds((prev) => prev.filter((it) => it !== id));
    }
  };

  // Metrics summary
  const totalFreightSum = filteredBilties.reduce((sum, b) => sum + b.charges.grandTotal, 0);
  const totalWeightSum = filteredBilties.reduce((sum, b) => sum + b.totalChargedWeightKg, 0);
  const totalPkgsSum = filteredBilties.reduce((sum, b) => sum + b.totalPackages, 0);
  const unassignedCount = filteredBilties.filter((b) => !b.challanNumber && b.status !== 'CANCELLED').length;

  return (
    <div className="p-4 space-y-4">
      {/* Top Header & Metrics Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900 tracking-tight flex items-center space-x-2">
            <span>Bilty (Lorry Receipt / LR) Register</span>
            <span className="text-xs font-mono font-normal bg-slate-200 text-slate-700 px-2 py-0.5 rounded">
              {filteredBilties.length} Records
            </span>
          </h2>
          <p className="text-xs text-slate-500">
            Create, search, inspect, print 4-copy LR and manage full consignment records.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => exportBiltiesToCsv(filteredBilties)}
            className="flex items-center space-x-1.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 px-3 py-1.5 rounded text-xs font-medium shadow-sm transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            <span>Export CSV</span>
          </button>
          <button
            onClick={onNewBilty}
            className="flex items-center space-x-1.5 bg-indigo-600 hover:bg-indigo-700 text-white px-3.5 py-1.5 rounded text-xs font-medium shadow-sm transition-colors"
          >
            <FilePlus className="w-3.5 h-3.5" />
            <span>Create New Bilty</span>
          </button>
        </div>
      </div>

      {/* Metric Tiles (Clean ERP cards, No Gradients) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
        <div className="bg-white p-3 rounded border border-slate-200 shadow-sm">
          <span className="text-slate-500 font-semibold uppercase text-[10px] block">Total Consignments</span>
          <div className="text-lg font-bold text-slate-900 font-mono mt-0.5">{filteredBilties.length}</div>
          <span className="text-[11px] text-slate-400 font-mono">{totalPkgsSum.toLocaleString('en-IN')} Pkgs</span>
        </div>

        <div className="bg-white p-3 rounded border border-slate-200 shadow-sm">
          <span className="text-slate-500 font-semibold uppercase text-[10px] block">Charged Weight</span>
          <div className="text-lg font-bold text-slate-900 font-mono mt-0.5">
            {(totalWeightSum / 1000).toFixed(2)} <span className="text-xs font-normal">Tons</span>
          </div>
          <span className="text-[11px] text-slate-400 font-mono">{totalWeightSum.toLocaleString('en-IN')} Kg</span>
        </div>

        <div className="bg-white p-3 rounded border border-slate-200 shadow-sm">
          <span className="text-slate-500 font-semibold uppercase text-[10px] block">Total Freight Revenue</span>
          <div className="text-lg font-bold text-slate-900 font-mono mt-0.5">
            ₹{totalFreightSum.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
          </div>
          <span className="text-[11px] text-slate-400">Basic + Hamali + Stat + Taxes</span>
        </div>

        <div className="bg-white p-3 rounded border border-slate-200 shadow-sm">
          <span className="text-slate-500 font-semibold uppercase text-[10px] block">Pending Truck Loading</span>
          <div className="text-lg font-bold text-amber-700 font-mono mt-0.5">
            {unassignedCount} <span className="text-xs font-normal text-slate-500">unassigned</span>
          </div>
          <span className="text-[11px] text-slate-400">Ready to link to Challans</span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-3 rounded border border-slate-200 shadow-sm space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 text-xs">
          {/* Search box */}
          <div className="sm:col-span-5 relative">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search Bilty #, Party Name, Truck #, City, Goods..."
              className="w-full pl-8 pr-3 py-1.5 border border-slate-300 rounded text-xs focus:ring-1 focus:ring-slate-900 focus:border-slate-900 outline-none"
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

          {/* Status Filter */}
          <div className="sm:col-span-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="w-full p-1.5 border border-slate-300 rounded text-xs bg-white focus:ring-1 focus:ring-slate-900 outline-none"
            >
              <option value="ALL">All Statuses</option>
              <option value="BOOKED">Booked (Pending Load)</option>
              <option value="IN_TRANSIT">In Transit</option>
              <option value="DELIVERED">Delivered</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>

          {/* Payment Filter */}
          <div className="sm:col-span-2">
            <select
              value={paymentFilter}
              onChange={(e) => setPaymentFilter(e.target.value as any)}
              className="w-full p-1.5 border border-slate-300 rounded text-xs bg-white focus:ring-1 focus:ring-slate-900 outline-none"
            >
              <option value="ALL">All Payment Types</option>
              <option value="TO_PAY">TO PAY</option>
              <option value="PAID">PAID</option>
              <option value="TBB">TBB (Account)</option>
            </select>
          </div>

          {/* Route Filter */}
          <div className="sm:col-span-3">
            <select
              value={routeFilter}
              onChange={(e) => setRouteFilter(e.target.value)}
              className="w-full p-1.5 border border-slate-300 rounded text-xs bg-white focus:ring-1 focus:ring-slate-900 outline-none"
            >
              <option value="ALL">All Stations / Cities</option>
              {uniqueCities.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Multi-selection Bulk Action Bar */}
        {selectedIds.length > 0 && (
          <div className="flex items-center justify-between bg-slate-900 text-white px-3 py-2 rounded text-xs">
            <div className="flex items-center space-x-2">
              <span className="font-bold">{selectedIds.length}</span>
              <span>bilties selected</span>
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => {
                  const selected = bilties.filter((b) => selectedIds.includes(b.id));
                  exportBiltiesToCsv(selected, 'Selected_Bilties.csv');
                }}
                className="bg-slate-800 hover:bg-slate-700 px-2.5 py-1 rounded text-slate-200 border border-slate-700"
              >
                Export Selected
              </button>
              <button
                onClick={() => setSelectedIds([])}
                className="text-slate-400 hover:text-white px-2 py-1"
              >
                Clear
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Main Dense ERP Table */}
      <div className="bg-white border border-slate-200 rounded shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-100 border-b border-slate-300 text-[10px] font-bold uppercase text-slate-700 select-none">
                <th className="p-2.5 w-8 text-center">
                  <input
                    type="checkbox"
                    checked={
                      filteredBilties.length > 0 &&
                      selectedIds.length === filteredBilties.length
                    }
                    onChange={(e) => handleSelectAll(e.target.checked)}
                    className="rounded border-slate-300"
                  />
                </th>
                <th
                  onClick={() => {
                    if (sortBy === 'biltyNumber') {
                      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
                    } else {
                      setSortBy('biltyNumber');
                      setSortOrder('desc');
                    }
                  }}
                  className="p-2.5 cursor-pointer hover:bg-slate-200"
                >
                  <div className="flex items-center space-x-1">
                    <span>Bilty No.</span>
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
                <th className="p-2.5">Consignor (Sender)</th>
                <th className="p-2.5">Consignee (Receiver)</th>
                <th className="p-2.5">Route</th>
                <th className="p-2.5">Truck / Challan</th>
                <th className="p-2.5 text-center">Pkgs / Wt</th>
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
                    <span>Total Freight</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </th>
                <th className="p-2.5 text-center">Payment</th>
                <th className="p-2.5 text-center">Status</th>
                <th className="p-2.5 text-center w-28">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredBilties.length === 0 ? (
                <tr>
                  <td colSpan={12} className="text-center py-10 text-slate-500">
                    <p className="font-medium">No bilties found matching the filter criteria.</p>
                    <button
                      onClick={onNewBilty}
                      className="mt-2 text-indigo-600 hover:underline font-semibold"
                    >
                      + Create the first Bilty
                    </button>
                  </td>
                </tr>
              ) : (
                filteredBilties.map((b) => {
                  const isSelected = selectedIds.includes(b.id);
                  return (
                    <tr
                      key={b.id}
                      className={`hover:bg-slate-50/80 transition-colors ${
                        isSelected ? 'bg-indigo-50/40' : ''
                      } ${b.status === 'CANCELLED' ? 'opacity-60 bg-rose-50/20' : ''}`}
                    >
                      <td className="p-2.5 text-center">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={(e) => handleSelectOne(b.id, e.target.checked)}
                          className="rounded border-slate-300"
                        />
                      </td>

                      {/* Bilty No */}
                      <td className="p-2.5 font-mono font-bold text-slate-900 whitespace-nowrap">
                        <div
                          onClick={() => onViewBilty(b)}
                          className="cursor-pointer hover:text-indigo-600 hover:underline"
                        >
                          {b.biltyNumber}
                        </div>
                        {b.manualLrNumber && (
                          <div className="text-[10px] text-slate-400 font-normal font-mono">
                            Ref: {b.manualLrNumber}
                          </div>
                        )}
                      </td>

                      {/* Date */}
                      <td className="p-2.5 font-mono text-slate-600 whitespace-nowrap">
                        {b.date}
                      </td>

                      {/* Consignor */}
                      <td className="p-2.5 max-w-[170px]">
                        <div className="font-semibold text-slate-800 truncate" title={b.consignor.name}>
                          {b.consignor.name}
                        </div>
                        <div className="text-[10px] text-slate-500 font-mono">
                          {b.consignor.gstin ? `GST: ${b.consignor.gstin}` : b.consignor.city || '-'}
                        </div>
                      </td>

                      {/* Consignee */}
                      <td className="p-2.5 max-w-[170px]">
                        <div className="font-semibold text-slate-800 truncate" title={b.consignee.name}>
                          {b.consignee.name}
                        </div>
                        <div className="text-[10px] text-slate-500 font-mono">
                          {b.consignee.gstin ? `GST: ${b.consignee.gstin}` : b.consignee.city || '-'}
                        </div>
                      </td>

                      {/* Route */}
                      <td className="p-2.5 whitespace-nowrap">
                        <div className="font-medium text-slate-800">
                          {b.fromCity} <span className="text-slate-400">→</span> {b.toCity}
                        </div>
                      </td>

                      {/* Truck & Challan */}
                      <td className="p-2.5 whitespace-nowrap">
                        <div className="font-mono text-slate-800 font-medium">
                          {b.truckNumber || <span className="text-slate-400 italic">Unassigned</span>}
                        </div>
                        {b.challanNumber && (
                          <div className="text-[10px] font-mono text-slate-500">
                            {b.challanNumber}
                          </div>
                        )}
                      </td>

                      {/* Packages / Weight */}
                      <td className="p-2.5 text-center font-mono whitespace-nowrap">
                        <div className="font-bold text-slate-900">{b.totalPackages} Pkgs</div>
                        <div className="text-[10px] text-slate-500">{b.totalChargedWeightKg} Kg</div>
                      </td>

                      {/* Freight Amount */}
                      <td className="p-2.5 text-right font-mono whitespace-nowrap">
                        <div className="font-bold text-slate-900">
                          ₹{b.charges.grandTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </div>
                        {b.charges.taxScheme === 'RCM' && (
                          <div className="text-[9px] text-slate-400 font-sans">RCM (5%)</div>
                        )}
                      </td>

                      {/* Payment */}
                      <td className="p-2.5 text-center whitespace-nowrap">
                        <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded border border-slate-300 bg-slate-50 text-slate-800">
                          {b.paymentType.replace('_', ' ')}
                        </span>
                      </td>

                      {/* Status */}
                      <td className="p-2.5 text-center whitespace-nowrap">
                        <span
                          className={`font-semibold text-[10px] px-1.5 py-0.5 rounded border ${
                            b.status === 'DELIVERED'
                              ? 'bg-slate-100 border-slate-300 text-slate-800'
                              : b.status === 'IN_TRANSIT'
                              ? 'bg-slate-100 border-slate-300 text-slate-800'
                              : b.status === 'CANCELLED'
                              ? 'bg-rose-50 border-rose-200 text-rose-700'
                              : 'bg-slate-50 border-slate-200 text-slate-600'
                          }`}
                        >
                          {b.status}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="p-2.5 text-center whitespace-nowrap">
                        <div className="flex items-center justify-center space-x-1">
                          <button
                            onClick={() => onPrintBilty(b)}
                            title="Print 4-Copy LR / PDF"
                            className="p-1 text-slate-600 hover:text-emerald-700 hover:bg-slate-100 rounded"
                          >
                            <Printer className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => onViewBilty(b)}
                            title="View Bilty Details"
                            className="p-1 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => onEditBilty(b)}
                            title="Edit Bilty"
                            className="p-1 text-slate-600 hover:text-indigo-700 hover:bg-slate-100 rounded"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => onDeleteBilty(b)}
                            title="Cancel / Delete Bilty"
                            className="p-1 text-slate-400 hover:text-rose-600 hover:bg-slate-100 rounded"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
