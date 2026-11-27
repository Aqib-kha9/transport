import { Bilty } from '../types/bilty';
import { Challan, AttachedBiltySummary } from '../types/challan';
import { Party, TruckMaster, StationRoute, CompanySettings } from '../types/master';
import {
  INITIAL_COMPANY_SETTINGS,
  INITIAL_PARTIES,
  INITIAL_ROUTES,
  INITIAL_TRUCKS,
  INITIAL_BILTIES,
  INITIAL_CHALLANS
} from './mockData';

const STORAGE_KEYS = {
  BILTIES: 'tbms_bilties',
  CHALLANS: 'tbms_challans',
  PARTIES: 'tbms_parties',
  TRUCKS: 'tbms_trucks',
  ROUTES: 'tbms_routes',
  SETTINGS: 'tbms_settings',
};

type Listener = () => void;
const listeners: Set<Listener> = new Set();

const notifyListeners = () => {
  listeners.forEach((listener) => listener());
};

export const subscribeToStorage = (listener: Listener) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

// Safe localStorage access
function getStoredItem<T>(key: string, defaultValue: T): T {
  try {
    const item = localStorage.getItem(key);
    if (!item) return defaultValue;
    return JSON.parse(item);
  } catch (err) {
    console.error(`Failed to read ${key} from localStorage`, err);
    return defaultValue;
  }
}

function setStoredItem<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    notifyListeners();
  } catch (err) {
    console.error(`Failed to write ${key} to localStorage`, err);
  }
}

export const StorageService = {
  // Reset all data to initial seed
  resetAll: () => {
    localStorage.setItem(STORAGE_KEYS.BILTIES, JSON.stringify(INITIAL_BILTIES));
    localStorage.setItem(STORAGE_KEYS.CHALLANS, JSON.stringify(INITIAL_CHALLANS));
    localStorage.setItem(STORAGE_KEYS.PARTIES, JSON.stringify(INITIAL_PARTIES));
    localStorage.setItem(STORAGE_KEYS.TRUCKS, JSON.stringify(INITIAL_TRUCKS));
    localStorage.setItem(STORAGE_KEYS.ROUTES, JSON.stringify(INITIAL_ROUTES));
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(INITIAL_COMPANY_SETTINGS));
    notifyListeners();
  },

  // Company Settings
  getSettings: (): CompanySettings => {
    return getStoredItem<CompanySettings>(STORAGE_KEYS.SETTINGS, INITIAL_COMPANY_SETTINGS);
  },
  saveSettings: (settings: CompanySettings): void => {
    setStoredItem(STORAGE_KEYS.SETTINGS, settings);
  },

  // Auto Number Generators
  getNextBiltyNumber: (): string => {
    const settings = StorageService.getSettings();
    const prefix = settings.biltyPrefix || 'LR-2026-';
    const nextSeq = settings.biltyNextNumber || 1001;
    return `${prefix}${nextSeq.toString().padStart(4, '0')}`;
  },
  incrementBiltyNumber: (): void => {
    const settings = StorageService.getSettings();
    settings.biltyNextNumber = (settings.biltyNextNumber || 1000) + 1;
    StorageService.saveSettings(settings);
  },

  getNextChallanNumber: (): string => {
    const settings = StorageService.getSettings();
    const prefix = settings.challanPrefix || 'CH-2026-';
    const nextSeq = settings.challanNextNumber || 1001;
    return `${prefix}${nextSeq.toString().padStart(4, '0')}`;
  },
  incrementChallanNumber: (): void => {
    const settings = StorageService.getSettings();
    settings.challanNextNumber = (settings.challanNextNumber || 1000) + 1;
    StorageService.saveSettings(settings);
  },

  // Bilties CRUD
  getBilties: (): Bilty[] => {
    return getStoredItem<Bilty[]>(STORAGE_KEYS.BILTIES, INITIAL_BILTIES);
  },
  getBiltyById: (id: string): Bilty | undefined => {
    return StorageService.getBilties().find((b) => b.id === id);
  },
  saveBilty: (bilty: Bilty): void => {
    const bilties = StorageService.getBilties();
    const existingIndex = bilties.findIndex((b) => b.id === bilty.id);
    if (existingIndex >= 0) {
      bilties[existingIndex] = { ...bilty, updatedAt: new Date().toISOString() };
    } else {
      bilties.unshift({
        ...bilty,
        createdAt: bilty.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
      StorageService.incrementBiltyNumber();
    }
    setStoredItem(STORAGE_KEYS.BILTIES, bilties);
  },
  deleteBilty: (id: string): void => {
    const bilties = StorageService.getBilties().filter((b) => b.id !== id);
    setStoredItem(STORAGE_KEYS.BILTIES, bilties);

    // Also remove from any challan that references it
    const challans = StorageService.getChallans();
    let challanUpdated = false;
    challans.forEach((ch) => {
      const filtered = ch.attachedBilties.filter((ab) => ab.biltyId !== id);
      if (filtered.length !== ch.attachedBilties.length) {
        ch.attachedBilties = filtered;
        ch.totalBiltiesCount = filtered.length;
        ch.totalLoadedPackages = filtered.reduce((s, it) => s + it.totalPackages, 0);
        ch.totalLoadedWeightKg = filtered.reduce((s, it) => s + it.totalWeightKg, 0);
        ch.totalBiltyFreightSum = filtered.reduce((s, it) => s + it.freightAmount, 0);
        challanUpdated = true;
      }
    });
    if (challanUpdated) {
      setStoredItem(STORAGE_KEYS.CHALLANS, challans);
    }
  },
  cancelBilty: (id: string, reason: string): void => {
    const bilties = StorageService.getBilties();
    const target = bilties.find((b) => b.id === id);
    if (target) {
      target.status = 'CANCELLED';
      target.cancellationReason = reason;
      target.updatedAt = new Date().toISOString();
      setStoredItem(STORAGE_KEYS.BILTIES, bilties);
    }
  },

  // Challans CRUD
  getChallans: (): Challan[] => {
    return getStoredItem<Challan[]>(STORAGE_KEYS.CHALLANS, INITIAL_CHALLANS);
  },
  getChallanById: (id: string): Challan | undefined => {
    return StorageService.getChallans().find((c) => c.id === id);
  },
  saveChallan: (challan: Challan): void => {
    const challans = StorageService.getChallans();
    const existingIndex = challans.findIndex((c) => c.id === challan.id);
    const bilties = StorageService.getBilties();

    // Update bilty links
    // First, clear old links for this challan
    bilties.forEach((b) => {
      if (b.challanId === challan.id) {
        b.challanId = undefined;
        b.challanNumber = undefined;
        b.truckNumber = undefined;
        if (b.status === 'LOADED' || b.status === 'IN_TRANSIT') {
          b.status = 'BOOKED';
        }
      }
    });

    // Link newly attached bilties
    const attachedIds = new Set(challan.attachedBilties.map((a) => a.biltyId));
    bilties.forEach((b) => {
      if (attachedIds.has(b.id)) {
        b.challanId = challan.id;
        b.challanNumber = challan.challanNumber;
        b.truckNumber = challan.truckNumber;
        b.status = challan.status === 'SETTLED' ? 'DELIVERED' : 'IN_TRANSIT';
      }
    });
    setStoredItem(STORAGE_KEYS.BILTIES, bilties);

    if (existingIndex >= 0) {
      challans[existingIndex] = { ...challan, updatedAt: new Date().toISOString() };
    } else {
      challans.unshift({
        ...challan,
        createdAt: challan.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
      StorageService.incrementChallanNumber();
    }
    setStoredItem(STORAGE_KEYS.CHALLANS, challans);
  },
  deleteChallan: (id: string): void => {
    const challans = StorageService.getChallans().filter((c) => c.id !== id);
    setStoredItem(STORAGE_KEYS.CHALLANS, challans);

    // Unlink bilties
    const bilties = StorageService.getBilties();
    let updated = false;
    bilties.forEach((b) => {
      if (b.challanId === id) {
        b.challanId = undefined;
        b.challanNumber = undefined;
        b.truckNumber = undefined;
        b.status = 'BOOKED';
        updated = true;
      }
    });
    if (updated) {
      setStoredItem(STORAGE_KEYS.BILTIES, bilties);
    }
  },

  // Parties CRUD
  getParties: (): Party[] => {
    return getStoredItem<Party[]>(STORAGE_KEYS.PARTIES, INITIAL_PARTIES);
  },
  saveParty: (party: Party): void => {
    const parties = StorageService.getParties();
    const existingIndex = parties.findIndex((p) => p.id === party.id);
    if (existingIndex >= 0) {
      parties[existingIndex] = party;
    } else {
      parties.push(party);
    }
    setStoredItem(STORAGE_KEYS.PARTIES, parties);
  },
  deleteParty: (id: string): void => {
    const parties = StorageService.getParties().filter((p) => p.id !== id);
    setStoredItem(STORAGE_KEYS.PARTIES, parties);
  },

  // Trucks CRUD
  getTrucks: (): TruckMaster[] => {
    return getStoredItem<TruckMaster[]>(STORAGE_KEYS.TRUCKS, INITIAL_TRUCKS);
  },
  saveTruck: (truck: TruckMaster): void => {
    const trucks = StorageService.getTrucks();
    const existingIndex = trucks.findIndex((t) => t.id === truck.id);
    if (existingIndex >= 0) {
      trucks[existingIndex] = truck;
    } else {
      trucks.push(truck);
    }
    setStoredItem(STORAGE_KEYS.TRUCKS, trucks);
  },
  deleteTruck: (id: string): void => {
    const trucks = StorageService.getTrucks().filter((t) => t.id !== id);
    setStoredItem(STORAGE_KEYS.TRUCKS, trucks);
  },

  // Routes CRUD
  getRoutes: (): StationRoute[] => {
    return getStoredItem<StationRoute[]>(STORAGE_KEYS.ROUTES, INITIAL_ROUTES);
  },
  saveRoute: (route: StationRoute): void => {
    const routes = StorageService.getRoutes();
    const existingIndex = routes.findIndex((r) => r.id === route.id);
    if (existingIndex >= 0) {
      routes[existingIndex] = route;
    } else {
      routes.push(route);
    }
    setStoredItem(STORAGE_KEYS.ROUTES, routes);
  },
  deleteRoute: (id: string): void => {
    const routes = StorageService.getRoutes().filter((r) => r.id !== id);
    setStoredItem(STORAGE_KEYS.ROUTES, routes);
  },
};
