// Export Utilities for GST Reports, Bilties, and Challans to CSV

import { GstTransactionRow } from '../types/gst';
import { Bilty } from '../types/bilty';
import { Challan } from '../types/challan';

export function exportGstToCsv(rows: GstTransactionRow[], filename = 'GST_Transport_Report.csv'): void {
  const headers = [
    'Date',
    'Bilty No',
    'Challan No',
    'Truck No',
    'Consignor Name',
    'Consignor GSTIN',
    'Consignee Name',
    'Consignee GSTIN',
    'Place of Supply',
    'Inter-State',
    'SAC Code',
    'Taxable Value (INR)',
    'GST Rate (%)',
    'CGST (INR)',
    'SGST (INR)',
    'IGST (INR)',
    'Total Tax (INR)',
    'Invoice Total (INR)',
    'Tax Scheme',
    'Reverse Charge (RCM)',
    'Payment Type'
  ];

  const csvRows = rows.map((r) => [
    r.date,
    `"${r.biltyNumber}"`,
    `"${r.challanNumber || '-'}"`,
    `"${r.truckNumber || '-'}"`,
    `"${(r.consignorName || '').replace(/"/g, '""')}"`,
    `"${r.consignorGstin || '-'}"`,
    `"${(r.consigneeName || '').replace(/"/g, '""')}"`,
    `"${r.consigneeGstin || '-'}"`,
    `"${r.placeOfSupply}"`,
    r.isInterState ? 'Yes' : 'No',
    r.sacCode,
    r.taxableValue.toFixed(2),
    `${r.gstRate}%`,
    r.cgst.toFixed(2),
    r.sgst.toFixed(2),
    r.igst.toFixed(2),
    r.totalTax.toFixed(2),
    r.invoiceTotal.toFixed(2),
    r.taxScheme,
    r.reverseCharge,
    r.paymentType
  ]);

  const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...csvRows.map((e) => e.join(','))].join('\n');
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement('a');
  link.setAttribute('href', encodedUri);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function exportBiltiesToCsv(bilties: Bilty[], filename = 'Bilties_Register.csv'): void {
  const headers = [
    'Bilty Number',
    'Date',
    'Consignor',
    'Consignor GSTIN',
    'Consignee',
    'Consignee GSTIN',
    'From',
    'To',
    'Truck No',
    'Challan No',
    'Packages',
    'Actual Wt (Kg)',
    'Charged Wt (Kg)',
    'Freight Amount (INR)',
    'GST (INR)',
    'Grand Total (INR)',
    'Payment Type',
    'E-Way Bill',
    'Status'
  ];

  const csvRows = bilties.map((b) => [
    `"${b.biltyNumber}"`,
    b.date,
    `"${(b.consignor.name || '').replace(/"/g, '""')}"`,
    `"${b.consignor.gstin || '-'}"`,
    `"${(b.consignee.name || '').replace(/"/g, '""')}"`,
    `"${b.consignee.gstin || '-'}"`,
    `"${b.fromCity}"`,
    `"${b.toCity}"`,
    `"${b.truckNumber || '-'}"`,
    `"${b.challanNumber || '-'}"`,
    b.totalPackages,
    b.totalActualWeightKg,
    b.totalChargedWeightKg,
    b.charges.basicFreight.toFixed(2),
    b.charges.totalGst.toFixed(2),
    b.charges.grandTotal.toFixed(2),
    b.paymentType,
    `"${b.eWayBillNumber || '-'}"`,
    b.status
  ]);

  const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...csvRows.map((e) => e.join(','))].join('\n');
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement('a');
  link.setAttribute('href', encodedUri);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function exportChallansToCsv(challans: Challan[], filename = 'Challan_Register.csv'): void {
  const headers = [
    'Challan Number',
    'Date',
    'Truck Number',
    'Truck Type',
    'Driver Name',
    'Driver Phone',
    'From',
    'To',
    'Total Bilties',
    'Loaded Pkgs',
    'Loaded Wt (Kg)',
    'Bilty Freight Sum (INR)',
    'Truck Hire Freight (INR)',
    'Advance Paid (INR)',
    'Diesel Slip (INR)',
    'Commission (INR)',
    'Balance Payable (INR)',
    'Status'
  ];

  const csvRows = challans.map((c) => [
    `"${c.challanNumber}"`,
    c.date,
    `"${c.truckNumber}"`,
    `"${c.truckType}"`,
    `"${c.driverName}"`,
    `"${c.driverPhone}"`,
    `"${c.fromCity}"`,
    `"${c.toCity}"`,
    c.totalBiltiesCount,
    c.totalLoadedPackages,
    c.totalLoadedWeightKg,
    c.totalBiltyFreightSum.toFixed(2),
    c.financials.truckHireFreight.toFixed(2),
    c.financials.advanceTotal.toFixed(2),
    c.financials.fuelSlipAmount.toFixed(2),
    c.financials.brokerageCommission.toFixed(2),
    c.financials.balancePayableAtDest.toFixed(2),
    c.status
  ]);

  const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...csvRows.map((e) => e.join(','))].join('\n');
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement('a');
  link.setAttribute('href', encodedUri);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
