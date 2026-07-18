import { app, BrowserWindow, ipcMain, dialog } from 'electron';
import * as path from 'path';
import * as fs from 'fs';
import * as XLSX from 'xlsx';
import { initDatabase, getStats, queryStudents, getStudent, saveStudent, deleteStudent, toggleFavorite, bulkDeleteStudents, bulkUpdatePayment, bulkUpdateClassSection, previewExcelHeaders, importExcel, getUploadHistory, deleteImport, getActivityLogs, getFilterPresets, saveFilterPreset, deleteFilterPreset, backupDatabase, clearAllData } from './database';
import { Student } from './preload';

let mainWindow: BrowserWindow | null = null;

function createWindow() {
  mainWindow = new BrowserWindow({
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
  const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged;
  if (isDev) {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

// Initialize application
app.whenReady().then(() => {
  initDatabase();
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// IPC REGISTER: Window control handlers
ipcMain.on('window:minimize', () => {
  mainWindow?.minimize();
});
ipcMain.on('window:maximize', () => {
  if (mainWindow?.isMaximized()) {
    mainWindow.unmaximize();
  } else {
    mainWindow?.maximize();
  }
});
ipcMain.on('window:close', () => {
  mainWindow?.close();
});

// IPC REGISTER: Native Dialogs & Files
ipcMain.handle('app:selectExcelFile', async () => {
  if (!mainWindow) return null;
  const result = await dialog.showOpenDialog(mainWindow, {
    title: 'Select Excel File to Import',
    filters: [{ name: 'Excel Files', extensions: ['xlsx', 'xls'] }],
    properties: ['openFile'],
  });
  if (result.canceled || result.filePaths.length === 0) {
    return null;
  }
  return result.filePaths[0];
});

ipcMain.handle('app:selectProfileImage', async () => {
  if (!mainWindow) return null;
  const result = await dialog.showOpenDialog(mainWindow, {
    title: 'Select Profile Picture',
    filters: [{ name: 'Images', extensions: ['jpg', 'jpeg', 'png', 'webp'] }],
    properties: ['openFile'],
  });

  if (result.canceled || result.filePaths.length === 0) {
    return null;
  }

  const srcPath = result.filePaths[0];
  try {
    const userDataPath = app.getPath('userData');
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
  } catch (err) {
    console.error('Failed to copy profile photo:', err);
    throw err;
  }
});

ipcMain.handle('app:printProfile', async () => {
  if (!mainWindow) return false;
  
  // Triggers print dialog inside webContents
  return new Promise<boolean>((resolve) => {
    mainWindow?.webContents.print({ silent: false, printBackground: true }, (success, failureReason) => {
      if (!success && failureReason) {
        console.error('Print failed:', failureReason);
      }
      resolve(success);
    });
  });
});

ipcMain.handle('app:exportToExcel', async (_, students: Student[]) => {
  if (!mainWindow) return false;
  
  const result = await dialog.showSaveDialog(mainWindow, {
    title: 'Export Student Records',
    defaultPath: path.join(app.getPath('downloads'), 'student_records_export.xlsx'),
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
  } catch (err) {
    console.error('Export to excel failed:', err);
    return false;
  }
});

// IPC REGISTER: SQLite Database operations mapping
ipcMain.handle('db:getStats', () => getStats());
ipcMain.handle('db:queryStudents', (_, params) => queryStudents(params));
ipcMain.handle('db:getStudent', (_, id) => getStudent(id));
ipcMain.handle('db:saveStudent', (_, student) => saveStudent(student));
ipcMain.handle('db:deleteStudent', (_, id) => deleteStudent(id));
ipcMain.handle('db:toggleFavorite', (_, id, isFavorite) => toggleFavorite(id, isFavorite));

// Bulk actions
ipcMain.handle('db:bulkDeleteStudents', (_, ids) => bulkDeleteStudents(ids));
ipcMain.handle('db:bulkUpdatePayment', (_, ids, paid, balance, status) => bulkUpdatePayment(ids, paid, balance, status));
ipcMain.handle('db:bulkUpdateClassSection', (_, ids, className, section) => bulkUpdateClassSection(ids, className, section));

// Import flow
ipcMain.handle('db:previewExcelHeaders', (_, filePath) => previewExcelHeaders(filePath));
ipcMain.handle('db:importExcel', (_, filePath, columnMap) => importExcel(filePath, columnMap));
ipcMain.handle('db:getUploadHistory', () => getUploadHistory());
ipcMain.handle('db:deleteImport', (_, id) => deleteImport(id));

// Settings
ipcMain.handle('db:getActivityLogs', () => getActivityLogs());
ipcMain.handle('db:getFilterPresets', () => getFilterPresets());
ipcMain.handle('db:saveFilterPreset', (_, name, filterObj) => saveFilterPreset(name, filterObj));
ipcMain.handle('db:deleteFilterPreset', (_, id) => deleteFilterPreset(id));
ipcMain.handle('db:backupDatabase', () => backupDatabase());
ipcMain.handle('db:clearAllData', () => clearAllData());
ipcMain.handle('db:restoreDatabase', async () => {
  if (!mainWindow) return false;
  const result = await dialog.showOpenDialog(mainWindow, {
    title: 'Select Backup file to Restore',
    filters: [{ name: 'SQLite Database Backup', extensions: ['db'] }],
    properties: ['openFile'],
  });

  if (result.canceled || result.filePaths.length === 0) {
    return false;
  }

  const srcPath = result.filePaths[0];
  try {
    const currentDbPath = path.join(app.getPath('userData'), 'vjb_docs.db');
    // Close existing connection by stopping database (just overwrite file node-fs copy)
    fs.copyFileSync(srcPath, currentDbPath);
    // Restart DB structure by calling initDatabase again to re-instantiate handle
    initDatabase();
    return true;
  } catch (err) {
    console.error('Failed to restore database backup:', err);
    return false;
  }
});
