// Challan (Loading Challan / Dispatch Memo / Truck Memo) Types

export type ChallanStatus = 'PREPARED' | 'DISPATCHED' | 'IN_TRANSIT' | 'ARRIVED' | 'SETTLED' | 'CANCELLED';

export interface AttachedBiltySummary {
  biltyId: string;
  biltyNumber: string;
  date: string;
  consignorName: string;
  consigneeName: string;
  totalPackages: number;
  totalWeightKg: number;
  freightAmount: number;
  paymentType: 'PAID' | 'TO_PAY' | 'TBB';
}

export interface ChallanFinancials {
  truckHireFreight: number;   // Agreed hire rate with truck owner/driver
  advanceCash: number;        // Cash advance given to driver
  advanceBank: number;        // UPI / Bank transfer advance
  advanceTotal: number;       // Total advance
  fuelSlipAmount: number;     // Diesel slip given at petrol pump
  fuelSlipPumpName?: string;
  brokerageCommission: number; // Commission deducted/paid
  mamoolDeduction: number;    // Standard road/loading deductions
  balancePayableAtDest: number; // Net balance driver gets at unloading destination
  payableAtLocation: string;  // Destination branch or consignee office
}

export interface Challan {
  id: string;
  challanNumber: string; // e.g. CH-2026-0042
  date: string; // YYYY-MM-DD
  
  // Vehicle & Driver Details
  truckNumber: string;
  truckType: string; // e.g. 32ft Multi-Axle, 14-Wheeler, 20ft Container, Taurus 10-Wheeler
  truckOwnerName: string;
  truckOwnerPhone?: string;
  driverName: string;
  driverPhone: string;
  driverLicenseNumber?: string;
  brokerName?: string;
  
  // Journey Route
  fromCity: string;
  toCity: string;
  expectedDeliveryDate?: string;
  
  // Associated Bilties (Multi-bilty support)
  attachedBilties: AttachedBiltySummary[];
  totalBiltiesCount: number;
  totalLoadedPackages: number;
  totalLoadedWeightKg: number;
  totalBiltyFreightSum: number; // Revenue from customers for this load
  
  // Truck Hire & Settlements
  financials: ChallanFinancials;
  
  // Status and Meta
  status: ChallanStatus;
  driverSignatureDate?: string;
  remarks?: string;
  cancellationReason?: string;
  createdAt: string;
  updatedAt: string;
}
