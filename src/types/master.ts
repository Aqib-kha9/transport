// Masters & Company Profile Types

export type PartyRole = 'CONSIGNOR' | 'CONSIGNEE' | 'BOTH' | 'TRUCK_OWNER' | 'BROKER';

export interface Party {
  id: string;
  name: string;
  role: PartyRole;
  gstin?: string;
  pan?: string;
  phone: string;
  email?: string;
  address: string;
  city: string;
  state: string;
  stateCode: string;
  contactPerson?: string;
  isActive: boolean;
  createdAt: string;
}

export interface StationRoute {
  id: string;
  fromCity: string;
  toCity: string;
  approxDistanceKm?: number;
  transitDays?: number;
  defaultFreightPerTon?: number;
  isActive: boolean;
}

export interface TruckMaster {
  id: string;
  truckNumber: string; // e.g. MH-04-GP-8291
  truckType: string;   // 32ft MXL, 14-Wheeler, etc.
  capacityTons: number;
  ownerName: string;
  ownerPhone: string;
  defaultDriverName?: string;
  defaultDriverPhone?: string;
  defaultDriverLicense?: string;
  isActive: boolean;
}

export interface CompanySettings {
  companyName: string;
  tradeName?: string;
  tagline: string;
  registeredAddress: string;
  city: string;
  state: string;
  stateCode: string;
  pincode: string;
  phone: string;
  alternatePhone?: string;
  email: string;
  gstin: string;
  pan: string;
  bankName: string;
  accountNumber: string;
  ifscCode: string;
  branchName: string;
  biltyPrefix: string;
  biltyNextNumber: number;
  challanPrefix: string;
  challanNextNumber: number;
  termsAndConditions: string[];
  sacCode: string;
  jurisdictionCity: string;
}
