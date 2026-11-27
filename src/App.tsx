import React, { useState, useEffect } from 'react';
import { StorageService, subscribeToStorage } from './services/storage';
import { ActiveTab } from './types';
import { Bilty } from './types/bilty';
import { Challan } from './types/challan';
import { Party, TruckMaster, StationRoute, CompanySettings } from './types/master';

// Components
import { Header } from './components/common/Header';
import { Sidebar } from './components/common/Sidebar';
import { ConfirmModal } from './components/common/ConfirmModal';
import { useToast } from './components/common/Toast';

// Bilty Components
import { BiltyList } from './components/bilty/BiltyList';
import { BiltyFormModal } from './components/bilty/BiltyFormModal';
import { BiltyDetailsModal } from './components/bilty/BiltyDetailsModal';
import { BiltyPrintView } from './components/bilty/BiltyPrintView';

// Challan Components
import { ChallanList } from './components/challan/ChallanList';
import { ChallanFormModal } from './components/challan/ChallanFormModal';
import { ChallanDetailsModal } from './components/challan/ChallanDetailsModal';
import { ChallanPrintView } from './components/challan/ChallanPrintView';

// GST Reports
import { GstReportView } from './components/gst/GstReportView';

// Bookings & FTL Hub
import { MonthlyBookingView } from './components/bookings/MonthlyBookingView';

// Masters
import { PartyMasterView } from './components/masters/PartyMasterView';
import { TruckMasterView } from './components/masters/TruckMasterView';
import { StationMasterView } from './components/masters/StationMasterView';
import { SettingsView } from './components/masters/SettingsView';

export const App: React.FC = () => {
  const { showToast } = useToast();

  // Active View Tab
  const [activeTab, setActiveTab] = useState<ActiveTab>('bilties');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Reactive Data Store State
  const [bilties, setBilties] = useState<Bilty[]>(() => StorageService.getBilties());
  const [challans, setChallans] = useState<Challan[]>(() => StorageService.getChallans());
  const [parties, setParties] = useState<Party[]>(() => StorageService.getParties());
  const [trucks, setTrucks] = useState<TruckMaster[]>(() => StorageService.getTrucks());
  const [routes, setRoutes] = useState<StationRoute[]>(() => StorageService.getRoutes());
  const [settings, setSettings] = useState<CompanySettings>(() => StorageService.getSettings());

  // Subscribe to storage changes
  useEffect(() => {
    const unsubscribe = subscribeToStorage(() => {
      setBilties(StorageService.getBilties());
      setChallans(StorageService.getChallans());
      setParties(StorageService.getParties());
      setTrucks(StorageService.getTrucks());
      setRoutes(StorageService.getRoutes());
      setSettings(StorageService.getSettings());
    });
    return unsubscribe;
  }, []);

  // Bilty Modals State
  const [isBiltyFormOpen, setIsBiltyFormOpen] = useState(false);
  const [biltyToEdit, setBiltyToEdit] = useState<Bilty | null>(null);
  const [selectedBiltyForDetails, setSelectedBiltyForDetails] = useState<Bilty | null>(null);
  const [selectedBiltyForPrint, setSelectedBiltyForPrint] = useState<Bilty | null>(null);

  // Challan Modals State
  const [isChallanFormOpen, setIsChallanFormOpen] = useState(false);
  const [challanToEdit, setChallanToEdit] = useState<Challan | null>(null);
  const [selectedChallanForDetails, setSelectedChallanForDetails] = useState<Challan | null>(null);
  const [selectedChallanForPrint, setSelectedChallanForPrint] = useState<Challan | null>(null);

  // Confirmation Modal State
  const [confirmModalState, setConfirmModalState] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    confirmLabel?: string;
    isDestructive?: boolean;
    requireReason?: boolean;
    onConfirm: (reason?: string) => void;
  }>({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {},
  });

  // Reset Demo Data
  const handleResetData = () => {
    setConfirmModalState({
      isOpen: true,
      title: 'Reset Demo Data to Initial Samples',
      message: 'This will reset all Bilties, Challans, Parties, Trucks and Routes to standard pre-configured sample data. Any custom records will be overwritten.',
      confirmLabel: 'Reset Data',
      isDestructive: true,
      onConfirm: () => {
        StorageService.resetAll();
        showToast('info', 'Demo Data Reset', 'Restored initial sample records.');
        setConfirmModalState((prev) => ({ ...prev, isOpen: false }));
      },
    });
  };

  // Bilty Handlers
  const handleCreateBiltyClick = () => {
    setBiltyToEdit(null);
    setIsBiltyFormOpen(true);
  };

  const handleEditBiltyClick = (bilty: Bilty) => {
    setBiltyToEdit(bilty);
    setIsBiltyFormOpen(true);
    setSelectedBiltyForDetails(null);
  };

  const handleSaveBilty = (bilty: Bilty) => {
    const isEdit = Boolean(biltyToEdit);
    StorageService.saveBilty(bilty);
    setIsBiltyFormOpen(false);
    setBiltyToEdit(null);
    showToast(
      'success',
      isEdit ? 'Bilty Updated' : 'Bilty Created Successfully',
      `LR Number: ${bilty.biltyNumber}`
    );
  };

  const handleDeleteBilty = (bilty: Bilty) => {
    setConfirmModalState({
      isOpen: true,
      title: `Cancel / Delete Bilty: ${bilty.biltyNumber}`,
      message: `Are you sure you want to delete consignment ${bilty.biltyNumber} (${bilty.consignor.name} → ${bilty.consignee.name})? Please provide a cancellation reason.`,
      confirmLabel: 'Confirm Delete',
      isDestructive: true,
      requireReason: true,
      onConfirm: (reason) => {
        StorageService.deleteBilty(bilty.id);
        setSelectedBiltyForDetails(null);
        setConfirmModalState((prev) => ({ ...prev, isOpen: false }));
        showToast('error', 'Bilty Deleted', `${bilty.biltyNumber} has been removed.`);
      },
    });
  };

  // Challan Handlers
  const handleCreateChallanClick = () => {
    setChallanToEdit(null);
    setIsChallanFormOpen(true);
  };

  const handleEditChallanClick = (challan: Challan) => {
    setChallanToEdit(challan);
    setIsChallanFormOpen(true);
    setSelectedChallanForDetails(null);
  };

  const handleSaveChallan = (challan: Challan) => {
    const isEdit = Boolean(challanToEdit);
    StorageService.saveChallan(challan);
    setIsChallanFormOpen(false);
    setChallanToEdit(null);
    showToast(
      'success',
      isEdit ? 'Challan Updated' : 'Challan Generated Successfully',
      `Challan No: ${challan.challanNumber} (${challan.attachedBilties.length} Bilties attached)`
    );
  };

  const handleDeleteChallan = (challan: Challan) => {
    setConfirmModalState({
      isOpen: true,
      title: `Cancel Challan: ${challan.challanNumber}`,
      message: `Deleting this challan will detach all ${challan.attachedBilties.length} loaded bilties so they can be assigned to another vehicle.`,
      confirmLabel: 'Delete Challan',
      isDestructive: true,
      onConfirm: () => {
        StorageService.deleteChallan(challan.id);
        setSelectedChallanForDetails(null);
        setConfirmModalState((prev) => ({ ...prev, isOpen: false }));
        showToast('error', 'Challan Deleted', `${challan.challanNumber} has been removed and bilties unlinked.`);
      },
    });
  };

  const handleChallanStatusChange = (challan: Challan, status: any) => {
    const updated = { ...challan, status };
    StorageService.saveChallan(updated);
    setSelectedChallanForDetails(updated);
    showToast('info', 'Status Updated', `Challan ${challan.challanNumber} status changed to ${status}`);
  };

  // Master Handlers
  const handleSaveParty = (party: Party) => {
    StorageService.saveParty(party);
    showToast('success', 'Party Saved', `${party.name} (${party.role}) saved.`);
  };

  const handleDeleteParty = (partyId: string) => {
    StorageService.deleteParty(partyId);
    showToast('info', 'Party Deleted', 'Record removed from master directory.');
  };

  const handleSaveTruck = (truck: TruckMaster) => {
    StorageService.saveTruck(truck);
    showToast('success', 'Truck Saved', `${truck.truckNumber} saved in fleet master.`);
  };

  const handleDeleteTruck = (truckId: string) => {
    StorageService.deleteTruck(truckId);
    showToast('info', 'Truck Removed', 'Vehicle removed from fleet master.');
  };

  const handleSaveRoute = (route: StationRoute) => {
    StorageService.saveRoute(route);
    showToast('success', 'Route Saved', `${route.fromCity} → ${route.toCity} saved.`);
  };

  const handleDeleteRoute = (routeId: string) => {
    StorageService.deleteRoute(routeId);
    showToast('info', 'Route Deleted', 'Station corridor removed from master.');
  };

  const handleSaveSettings = (newSettings: CompanySettings) => {
    StorageService.saveSettings(newSettings);
    showToast('success', 'Settings Saved', 'Transporter profile and prefixes updated.');
  };

  // Metrics for Sidebar
  const unassignedBiltyCount = bilties.filter((b) => !b.challanNumber && b.status !== 'CANCELLED').length;

  return (
    <div className="h-screen bg-slate-50 flex flex-col font-sans overflow-hidden">
      {/* Top Header */}
      <Header
        settings={settings}
        isMobileMenuOpen={isMobileMenuOpen}
        onToggleMobileMenu={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        onNewBiltyClick={handleCreateBiltyClick}
        onNewChallanClick={handleCreateChallanClick}
        onResetData={handleResetData}
        onTabSelect={(tab) => {
          setActiveTab(tab);
          setIsMobileMenuOpen(false);
        }}
      />

      {/* Main Container */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left ERP Sidebar */}
        <Sidebar
          activeTab={activeTab}
          onTabChange={(tab) => {
            setActiveTab(tab);
            setIsMobileMenuOpen(false);
          }}
          biltyCount={bilties.length}
          challanCount={challans.length}
          unassignedBiltyCount={unassignedBiltyCount}
          isMobileOpen={isMobileMenuOpen}
          onCloseMobile={() => setIsMobileMenuOpen(false)}
        />

        {/* Center Main Workspace */}
        <main className="flex-1 overflow-y-auto bg-slate-50">
          {activeTab === 'bilties' && (
            <BiltyList
              bilties={bilties}
              onNewBilty={handleCreateBiltyClick}
              onViewBilty={(b) => setSelectedBiltyForDetails(b)}
              onEditBilty={handleEditBiltyClick}
              onPrintBilty={(b) => setSelectedBiltyForPrint(b)}
              onDeleteBilty={handleDeleteBilty}
            />
          )}

          {activeTab === 'challans' && (
            <ChallanList
              challans={challans}
              onNewChallan={handleCreateChallanClick}
              onViewChallan={(c) => setSelectedChallanForDetails(c)}
              onEditChallan={handleEditChallanClick}
              onPrintChallan={(c) => setSelectedChallanForPrint(c)}
              onDeleteChallan={handleDeleteChallan}
            />
          )}

          {activeTab === 'booking-records' && (
            <MonthlyBookingView
              bilties={bilties}
              challans={challans}
              onViewBilty={(b) => setSelectedBiltyForDetails(b)}
              onPrintBilty={(b) => setSelectedBiltyForPrint(b)}
              onViewChallan={(c) => setSelectedChallanForDetails(c)}
              onPrintChallan={(c) => setSelectedChallanForPrint(c)}
              onNewBilty={handleCreateBiltyClick}
              onNewChallan={handleCreateChallanClick}
            />
          )}

          {activeTab === 'gst-reports' && (
            <GstReportView bilties={bilties} settings={settings} />
          )}

          {activeTab === 'parties' && (
            <PartyMasterView
              parties={parties}
              onSaveParty={handleSaveParty}
              onDeleteParty={handleDeleteParty}
            />
          )}

          {activeTab === 'trucks' && (
            <TruckMasterView
              trucks={trucks}
              onSaveTruck={handleSaveTruck}
              onDeleteTruck={handleDeleteTruck}
            />
          )}

          {activeTab === 'routes' && (
            <StationMasterView
              routes={routes}
              onSaveRoute={handleSaveRoute}
              onDeleteRoute={handleDeleteRoute}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsView
              settings={settings}
              onSaveSettings={handleSaveSettings}
              onResetData={handleResetData}
            />
          )}
        </main>
      </div>

      {/* Modals & Dialogs */}

      {/* 1. Bilty Form Modal */}
      {isBiltyFormOpen && (
        <BiltyFormModal
          isOpen={isBiltyFormOpen}
          biltyToEdit={biltyToEdit}
          parties={parties}
          trucks={trucks}
          routes={routes}
          settings={settings}
          onSave={handleSaveBilty}
          onClose={() => {
            setIsBiltyFormOpen(false);
            setBiltyToEdit(null);
          }}
        />
      )}

      {/* 2. Bilty Details Modal */}
      {selectedBiltyForDetails && (
        <BiltyDetailsModal
          bilty={selectedBiltyForDetails}
          onClose={() => setSelectedBiltyForDetails(null)}
          onEdit={(b) => handleEditBiltyClick(b)}
          onPrint={(b) => {
            setSelectedBiltyForPrint(b);
            setSelectedBiltyForDetails(null);
          }}
          onCancelClick={(b) => handleDeleteBilty(b)}
        />
      )}

      {/* 3. Bilty Print & PDF Preview */}
      {selectedBiltyForPrint && (
        <BiltyPrintView
          bilty={selectedBiltyForPrint}
          settings={settings}
          onClose={() => setSelectedBiltyForPrint(null)}
        />
      )}

      {/* 4. Challan Form Modal */}
      {isChallanFormOpen && (
        <ChallanFormModal
          isOpen={isChallanFormOpen}
          challanToEdit={challanToEdit}
          availableBilties={bilties}
          trucks={trucks}
          routes={routes}
          settings={settings}
          onSave={handleSaveChallan}
          onClose={() => {
            setIsChallanFormOpen(false);
            setChallanToEdit(null);
          }}
        />
      )}

      {/* 5. Challan Details Modal */}
      {selectedChallanForDetails && (
        <ChallanDetailsModal
          challan={selectedChallanForDetails}
          onClose={() => setSelectedChallanForDetails(null)}
          onEdit={(c) => handleEditChallanClick(c)}
          onPrint={(c) => {
            setSelectedChallanForPrint(c);
            setSelectedChallanForDetails(null);
          }}
          onDelete={(c) => handleDeleteChallan(c)}
          onStatusChange={handleChallanStatusChange}
        />
      )}

      {/* 6. Challan Print & PDF Preview */}
      {selectedChallanForPrint && (
        <ChallanPrintView
          challan={selectedChallanForPrint}
          settings={settings}
          onClose={() => setSelectedChallanForPrint(null)}
        />
      )}

      {/* 7. Generic Confirmation Modal */}
      <ConfirmModal
        isOpen={confirmModalState.isOpen}
        title={confirmModalState.title}
        message={confirmModalState.message}
        confirmLabel={confirmModalState.confirmLabel}
        isDestructive={confirmModalState.isDestructive}
        requireReason={confirmModalState.requireReason}
        onConfirm={confirmModalState.onConfirm}
        onCancel={() => setConfirmModalState((prev) => ({ ...prev, isOpen: false }))}
      />
    </div>
  );
};

export default App;
