"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const electron_1 = require("electron");
// API exposed to React
const api = {
    // Window management
    minimize: () => electron_1.ipcRenderer.send('window:minimize'),
    maximize: () => electron_1.ipcRenderer.send('window:maximize'),
    close: () => electron_1.ipcRenderer.send('window:close'),
    // Native files
    selectExcelFile: () => electron_1.ipcRenderer.invoke('app:selectExcelFile'),
    printProfile: () => electron_1.ipcRenderer.invoke('app:printProfile'),
    exportToExcel: (students) => electron_1.ipcRenderer.invoke('app:exportToExcel', students),
    selectProfileImage: () => electron_1.ipcRenderer.invoke('app:selectProfileImage'),
    // Database operations
    getStats: () => electron_1.ipcRenderer.invoke('db:getStats'),
    queryStudents: (params) => electron_1.ipcRenderer.invoke('db:queryStudents', params),
    getStudent: (id) => electron_1.ipcRenderer.invoke('db:getStudent', id),
    saveStudent: (student) => electron_1.ipcRenderer.invoke('db:saveStudent', student),
    deleteStudent: (id) => electron_1.ipcRenderer.invoke('db:deleteStudent', id),
    toggleFavorite: (id, isFavorite) => electron_1.ipcRenderer.invoke('db:toggleFavorite', id, isFavorite),
    // Bulk operations
    bulkDeleteStudents: (ids) => electron_1.ipcRenderer.invoke('db:bulkDeleteStudents', ids),
    bulkUpdatePayment: (ids, paid, balance, status) => electron_1.ipcRenderer.invoke('db:bulkUpdatePayment', ids, paid, balance, status),
    bulkUpdateClassSection: (ids, className, section) => electron_1.ipcRenderer.invoke('db:bulkUpdateClassSection', ids, className, section),
    // Import flow
    importExcel: (filePath, columnMap) => electron_1.ipcRenderer.invoke('db:importExcel', filePath, columnMap),
    previewExcelHeaders: (filePath) => electron_1.ipcRenderer.invoke('db:previewExcelHeaders', filePath),
    getUploadHistory: () => electron_1.ipcRenderer.invoke('db:getUploadHistory'),
    deleteImport: (id) => electron_1.ipcRenderer.invoke('db:deleteImport', id),
    // Settings & presets
    getActivityLogs: () => electron_1.ipcRenderer.invoke('db:getActivityLogs'),
    getFilterPresets: () => electron_1.ipcRenderer.invoke('db:getFilterPresets'),
    saveFilterPreset: (name, filterObj) => electron_1.ipcRenderer.invoke('db:saveFilterPreset', name, filterObj),
    deleteFilterPreset: (id) => electron_1.ipcRenderer.invoke('db:deleteFilterPreset', id),
    backupDatabase: () => electron_1.ipcRenderer.invoke('db:backupDatabase'),
    restoreDatabase: () => electron_1.ipcRenderer.invoke('db:restoreDatabase'),
    clearAllData: () => electron_1.ipcRenderer.invoke('db:clearAllData')
};
electron_1.contextBridge.exposeInMainWorld('electronAPI', api);
