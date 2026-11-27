// Bilty (Lorry Receipt / Consignment Note) Types

export type PaymentType = 'PAID' | 'TO_PAY' | 'TBB'; // TBB: To Be Billed

export type BiltyStatus = 'BOOKED' | 'LOADED' | 'DISPATCHED' | 'IN_TRANSIT' | 'DELIVERED' | 'CANCELLED';

export type GstPayer = 'CONSIGNOR' | 'CONSIGNEE' | 'TRANSPORTER' | 'EXEMPT';

export type TaxScheme = 'RCM' | 'FORWARD_CHARGE' | 'EXEMPT';

export interface GoodsItem {
  id: string;
  packages: number;
  packageType: string; // e.g. Bags, Boxes, Bundles, Drums, Rolls, Cartons
  description: string;
  actualWeightKg: number;
  chargedWeightKg: number;
  rateType: 'PER_KG' | 'PER_TON' | 'PER_PACKAGE' | 'FIXED';
  rate: number;
  freightAmount: number;
}

export interface PartyInfo {
  name: string;
  gstin?: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  stateCode?: string;
}

export interface BiltyCharges {
  basicFreight: number;
  hamaliCharges: number; // Loading / Labour
  biltyCharges: number;  // Statistical / Stationary charges
  doorDeliveryCharges: number;
  otherCharges: number;
  subtotal: number;
  gstRatePercent: number; // 0, 5, 12, 18
  taxScheme: TaxScheme;
  gstPaidBy: GstPayer;
  cgstAmount: number;
  sgstAmount: number;
  igstAmount: number;
  totalGst: number;
  grandTotal: number;
  advanceReceived: number;
  balancePayable: number;
}

export interface Bilty {
  id: string;
  biltyNumber: string; // e.g., LR-2026-0101
  manualLrNumber?: string;
  date: string; // YYYY-MM-DD
  
  // Consignor & Consignee
  consignor: PartyInfo;
  consignee: PartyInfo;
  
  // Route details
  fromCity: string;
  toCity: string;
  deliveryAddress?: string;
  
  // Vehicle / Trip association
  truckNumber?: string;
  challanId?: string;
  challanNumber?: string;
  
  // Goods list
  items: GoodsItem[];
  totalPackages: number;
  totalActualWeightKg: number;
  totalChargedWeightKg: number;
  
  // Financials
  paymentType: PaymentType;
  charges: BiltyCharges;
  
  // Compliance / Documents
  eWayBillNumber?: string;
  eWayBillExpiryDate?: string;
  invoiceNumber?: string;
  invoiceValue?: number;
  
  // Status and Meta
  status: BiltyStatus;
  cancellationReason?: string;
  remarks?: string;
  createdAt: string;
  updatedAt: string;
}
