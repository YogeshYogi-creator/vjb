"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const electron_1 = require("electron");
const path = __importStar(require("path"));
const fs = __importStar(require("fs"));
const XLSX = __importStar(require("xlsx"));
const database_1 = require("./database");
let mainWindow = null;
function createWindow() {
    mainWindow = new electron_1.BrowserWindow({
        width: 1280,
        height: 800,
        minWidth: 1024,
        minHeight: 700,
        frame: true, // Standard window border, can be set to false for custom client-side decorations
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            contextIsolation: true,
            nodeIntegration: false,
        },
        title: 'VJB Docs - Student Documentation Management System',
    });
    // In development, load the Vite dev server. In production, load the built HTML.
    const isDev = process.env.NODE_ENV === 'development' || !electron_1.app.isPackaged;
    if (isDev) {
        mainWindow.loadURL('http://localhost:5173');
        mainWindow.webContents.openDevTools();
    }
    else {
        mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
    }
    mainWindow.on('closed', () => {
        mainWindow = null;
    });
}
// Initialize application
electron_1.app.whenReady().then(() => {
    (0, database_1.initDatabase)();
    createWindow();
    electron_1.app.on('activate', () => {
        if (electron_1.BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }
    });
});
electron_1.app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        electron_1.app.quit();
    }
});
// IPC REGISTER: Window control handlers
electron_1.ipcMain.on('window:minimize', () => {
    mainWindow?.minimize();
});
electron_1.ipcMain.on('window:maximize', () => {
    if (mainWindow?.isMaximized()) {
        mainWindow.unmaximize();
    }
    else {
        mainWindow?.maximize();
    }
});
electron_1.ipcMain.on('window:close', () => {
    mainWindow?.close();
});
// IPC REGISTER: Native Dialogs & Files
electron_1.ipcMain.handle('app:selectExcelFile', async () => {
    if (!mainWindow)
        return null;
    const result = await electron_1.dialog.showOpenDialog(mainWindow, {
        title: 'Select Excel File to Import',
        filters: [{ name: 'Excel Files', extensions: ['xlsx', 'xls'] }],
        properties: ['openFile'],
    });
    if (result.canceled || result.filePaths.length === 0) {
        return null;
    }
    return result.filePaths[0];
});
electron_1.ipcMain.handle('app:selectProfileImage', async () => {
    if (!mainWindow)
        return null;
    const result = await electron_1.dialog.showOpenDialog(mainWindow, {
        title: 'Select Profile Picture',
        filters: [{ name: 'Images', extensions: ['jpg', 'jpeg', 'png', 'webp'] }],
        properties: ['openFile'],
    });
    if (result.canceled || result.filePaths.length === 0) {
        return null;
    }
    const srcPath = result.filePaths[0];
    try {
        const userDataPath = electron_1.app.getPath('userData');
        const photoDir = path.join(userDataPath, 'profile_photos');
        if (!fs.existsSync(photoDir)) {
            fs.mkdirSync(photoDir, { recursive: true });
        }
        const fileExt = path.extname(srcPath);
        const destFileName = `photo_${Date.now()}${fileExt}`;
        const destPath = path.join(photoDir, destFileName);
        fs.copyFileSync(srcPath, destPath);
        // Return file URL format to safely render inside electron renderer process
        return `file:///${destPath.replace(/\\/g, '/')}`;
    }
    catch (err) {
        console.error('Failed to copy profile photo:', err);
        throw err;
    }
});
electron_1.ipcMain.handle('app:printProfile', async () => {
    if (!mainWindow)
        return false;
    // Triggers print dialog inside webContents
    return new Promise((resolve) => {
        mainWindow?.webContents.print({ silent: false, printBackground: true }, (success, failureReason) => {
            if (!success && failureReason) {
                console.error('Print failed:', failureReason);
            }
            resolve(success);
        });
    });
});
electron_1.ipcMain.handle('app:exportToExcel', async (_, students) => {
    if (!mainWindow)
        return false;
    const result = await electron_1.dialog.showSaveDialog(mainWindow, {
        title: 'Export Student Records',
        defaultPath: path.join(electron_1.app.getPath('downloads'), 'student_records_export.xlsx'),
        filters: [{ name: 'Excel Workbook', extensions: ['xlsx'] }],
    });
    if (result.canceled || !result.filePath) {
        return false;
    }
    try {
        // Format records for Excel export
        const formattedData = students.map((s, idx) => ({
            'Sl No': idx + 1,
            'Student ID': s.student_id,
            'Name': s.name,
            'School': s.school,
            'Class': s.class,
            'Section': s.section,
            'Gender': s.gender,
            'Age': s.age,
            'Blood Group': s.blood_group,
            'Admission Year': s.admission_year,
            'Father Name': s.father,
            'Mother Name': s.mother,
            'Mobile Number': s.mobile,
            'Village': s.village,
            'Taluk': s.taluk,
            'District': s.district,
            'State': s.state,
            'Aadhaar Submitted': s.has_aadhaar ? 'Yes' : 'No',
            'Birth Certificate': s.has_birth_certificate ? 'Yes' : 'No',
            'Fee Receipt': s.has_fee_receipt ? 'Yes' : 'No',
            'Photo Uploaded': s.has_profile_photo ? 'Yes' : 'No',
            'Paid Amount': s.paid_amount,
            'Balance Amount': s.balance_amount,
            'Payment Status': s.payment_status,
            'Remarks': s.remarks || '',
        }));
        const worksheet = XLSX.utils.json_to_sheet(formattedData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Students');
        XLSX.writeFile(workbook, result.filePath);
        return true;
    }
    catch (err) {
        console.error('Export to excel failed:', err);
        return false;
    }
});
// IPC REGISTER: SQLite Database operations mapping
electron_1.ipcMain.handle('db:getStats', () => (0, database_1.getStats)());
electron_1.ipcMain.handle('db:queryStudents', (_, params) => (0, database_1.queryStudents)(params));
electron_1.ipcMain.handle('db:getStudent', (_, id) => (0, database_1.getStudent)(id));
electron_1.ipcMain.handle('db:saveStudent', (_, student) => (0, database_1.saveStudent)(student));
electron_1.ipcMain.handle('db:deleteStudent', (_, id) => (0, database_1.deleteStudent)(id));
electron_1.ipcMain.handle('db:toggleFavorite', (_, id, isFavorite) => (0, database_1.toggleFavorite)(id, isFavorite));
// Bulk actions
electron_1.ipcMain.handle('db:bulkDeleteStudents', (_, ids) => (0, database_1.bulkDeleteStudents)(ids));
electron_1.ipcMain.handle('db:bulkUpdatePayment', (_, ids, paid, balance, status) => (0, database_1.bulkUpdatePayment)(ids, paid, balance, status));
electron_1.ipcMain.handle('db:bulkUpdateClassSection', (_, ids, className, section) => (0, database_1.bulkUpdateClassSection)(ids, className, section));
// Import flow
electron_1.ipcMain.handle('db:previewExcelHeaders', (_, filePath) => (0, database_1.previewExcelHeaders)(filePath));
electron_1.ipcMain.handle('db:importExcel', (_, filePath, columnMap) => (0, database_1.importExcel)(filePath, columnMap));
electron_1.ipcMain.handle('db:getUploadHistory', () => (0, database_1.getUploadHistory)());
electron_1.ipcMain.handle('db:deleteImport', (_, id) => (0, database_1.deleteImport)(id));
// Settings
electron_1.ipcMain.handle('db:getActivityLogs', () => (0, database_1.getActivityLogs)());
electron_1.ipcMain.handle('db:getFilterPresets', () => (0, database_1.getFilterPresets)());
electron_1.ipcMain.handle('db:saveFilterPreset', (_, name, filterObj) => (0, database_1.saveFilterPreset)(name, filterObj));
electron_1.ipcMain.handle('db:deleteFilterPreset', (_, id) => (0, database_1.deleteFilterPreset)(id));
electron_1.ipcMain.handle('db:backupDatabase', () => (0, database_1.backupDatabase)());
electron_1.ipcMain.handle('db:clearAllData', () => (0, database_1.clearAllData)());
electron_1.ipcMain.handle('db:restoreDatabase', async () => {
    if (!mainWindow)
        return false;
    const result = await electron_1.dialog.showOpenDialog(mainWindow, {
        title: 'Select Backup file to Restore',
        filters: [{ name: 'SQLite Database Backup', extensions: ['db'] }],
        properties: ['openFile'],
    });
    if (result.canceled || result.filePaths.length === 0) {
        return false;
    }
    const srcPath = result.filePaths[0];
    try {
        const currentDbPath = path.join(electron_1.app.getPath('userData'), 'vjb_docs.db');
        // Close existing connection by stopping database (just overwrite file node-fs copy)
        fs.copyFileSync(srcPath, currentDbPath);
        // Restart DB structure by calling initDatabase again to re-instantiate handle
        (0, database_1.initDatabase)();
        return true;
    }
    catch (err) {
        console.error('Failed to restore database backup:', err);
        return false;
    }
});
