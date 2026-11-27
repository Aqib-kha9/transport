// GST Reporting Types

import { TaxScheme, PaymentType } from './bilty';

export interface GstReportFilter {
  startDate: string;
  endDate: string;
  taxScheme: 'ALL' | TaxScheme;
  paymentType: 'ALL' | PaymentType;
  searchGstin: string;
  posState: string;
}

export interface GstTransactionRow {
  biltyId: string;
  biltyNumber: string;
  date: string;
  consignorName: string;
  consignorGstin: string;
  consigneeName: string;
  consigneeGstin: string;
  placeOfSupply: string; // Destination State
  isInterState: boolean;
  sacCode: string; // 9965 for GTA
  taxableValue: number;
  gstRate: number;
  cgst: number;
  sgst: number;
  igst: number;
  totalTax: number;
  invoiceTotal: number;
  taxScheme: TaxScheme;
  reverseCharge: 'Y' | 'N';
  paymentType: PaymentType;
  challanNumber?: string;
  truckNumber?: string;
}

export interface GstSummaryMetrics {
  totalRecords: number;
  totalTaxableValue: number;
  totalCgst: number;
  totalSgst: number;
  totalIgst: number;
  totalTaxCollected: number;
  totalRcmValue: number;
  totalForwardChargeValue: number;
  totalExemptValue: number;
}
