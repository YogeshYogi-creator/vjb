import { contextBridge, ipcRenderer } from 'electron';

export interface DBStats {
  totalStudents: number;
  totalPaid: number;
  totalBalance: number;
  missingAadhaar: number;
  missingBirthCertificate: number;
  missingFeeReceipt: number;
  missingPhoto: number;
}

export interface Student {
  id?: number;
  student_id: string;
  name: string;
  school: string;
  class: string;
  section: string;
  gender: string;
  age: number;
  blood_group: string;
  admission_year: number;
  father: string;
  mother: string;
  mobile: string;
  village: string;
  taluk: string;
  district: string;
  state: string;
  has_aadhaar: number; // 0 or 1
  has_birth_certificate: number; // 0 or 1
  has_fee_receipt: number; // 0 or 1
  has_profile_photo: number; // 0 or 1
  profile_photo_path?: string;
  paid_amount: number;
  balance_amount: number;
  payment_status: string; // 'Paid', 'Pending', 'Partial'
  payment_date?: string;
  remarks?: string;
  is_favorite?: number; // 0 or 1
  import_id?: number;
  created_at?: string;
  updated_at?: string;
}

export interface ImportHistory {
  id: number;
  filename: string;
  import_date: string;
  total_records: number;
  status: string;
}

export interface ActivityLog {
  id: number;
  timestamp: string;
  action: string;
  details: string;
}

export interface FilterPreset {
  id: number;
  preset_name: string;
  filter_json: string;
}

export interface QueryParams {
  search?: string;
  school?: string;
  class?: string;
  section?: string;
  gender?: string;
  blood_group?: string;
  payment_status?: string;
  district?: string;
  taluk?: string;
  village?: string;
  admission_year?: number;
  ageMin?: number;
  ageMax?: number;
  has_aadhaar?: number;
  has_birth_certificate?: number;
  has_fee_receipt?: number;
  has_profile_photo?: number;
  is_favorite?: number;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
  limit?: number;
  offset?: number;
}

// API exposed to React
const api = {
  // Window management
  minimize: () => ipcRenderer.send('window:minimize'),
  maximize: () => ipcRenderer.send('window:maximize'),
  close: () => ipcRenderer.send('window:close'),

  // Native files
  selectExcelFile: (): Promise<string | null> => ipcRenderer.invoke('app:selectExcelFile'),
  printProfile: (): Promise<boolean> => ipcRenderer.invoke('app:printProfile'),
  exportToExcel: (students: Student[]): Promise<boolean> => ipcRenderer.invoke('app:exportToExcel', students),
  selectProfileImage: (): Promise<string | null> => ipcRenderer.invoke('app:selectProfileImage'),

  // Database operations
  getStats: (): Promise<DBStats> => ipcRenderer.invoke('db:getStats'),
  queryStudents: (params: QueryParams): Promise<{ total: number; students: Student[] }> => 
    ipcRenderer.invoke('db:queryStudents', params),
  getStudent: (id: number): Promise<Student | null> => ipcRenderer.invoke('db:getStudent', id),
  saveStudent: (student: Student): Promise<number> => ipcRenderer.invoke('db:saveStudent', student),
  deleteStudent: (id: number): Promise<boolean> => ipcRenderer.invoke('db:deleteStudent', id),
  toggleFavorite: (id: number, isFavorite: boolean): Promise<boolean> => 
    ipcRenderer.invoke('db:toggleFavorite', id, isFavorite),
  
  // Bulk operations
  bulkDeleteStudents: (ids: number[]): Promise<boolean> => ipcRenderer.invoke('db:bulkDeleteStudents', ids),
  bulkUpdatePayment: (ids: number[], paid: number, balance: number, status: string): Promise<boolean> => 
    ipcRenderer.invoke('db:bulkUpdatePayment', ids, paid, balance, status),
  bulkUpdateClassSection: (ids: number[], className: string, section: string): Promise<boolean> =>
    ipcRenderer.invoke('db:bulkUpdateClassSection', ids, className, section),
  
  // Import flow
  importExcel: (filePath: string, columnMap: Record<string, string>): Promise<{ success: boolean; count: number; duplicates: number }> => 
    ipcRenderer.invoke('db:importExcel', filePath, columnMap),
  previewExcelHeaders: (filePath: string): Promise<string[]> => 
    ipcRenderer.invoke('db:previewExcelHeaders', filePath),
  getUploadHistory: (): Promise<ImportHistory[]> => ipcRenderer.invoke('db:getUploadHistory'),
  deleteImport: (id: number): Promise<boolean> => ipcRenderer.invoke('db:deleteImport', id),
  
  // Settings & presets
  getActivityLogs: (): Promise<ActivityLog[]> => ipcRenderer.invoke('db:getActivityLogs'),
  getFilterPresets: (): Promise<FilterPreset[]> => ipcRenderer.invoke('db:getFilterPresets'),
  saveFilterPreset: (name: string, filterObj: any): Promise<boolean> => 
    ipcRenderer.invoke('db:saveFilterPreset', name, filterObj),
  deleteFilterPreset: (id: number): Promise<boolean> => ipcRenderer.invoke('db:deleteFilterPreset', id),
  backupDatabase: (): Promise<string | null> => ipcRenderer.invoke('db:backupDatabase'),
  restoreDatabase: (): Promise<boolean> => ipcRenderer.invoke('db:restoreDatabase'),
  clearAllData: (): Promise<boolean> => ipcRenderer.invoke('db:clearAllData')
};

contextBridge.exposeInMainWorld('electronAPI', api);

export type ElectronAPI = typeof api;
