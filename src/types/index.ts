export * from './bilty';
export * from './challan';
export * from './gst';
export * from './master';

export type ActiveTab = 
  | 'bilties' 
  | 'new-bilty' 
  | 'challans' 
  | 'new-challan' 
  | 'gst-reports' 
  | 'booking-records' 
  | 'parties' 
  | 'trucks' 
  | 'routes' 
  | 'settings';
