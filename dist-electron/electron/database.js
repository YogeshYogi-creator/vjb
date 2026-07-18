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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getDbPath = getDbPath;
exports.initDatabase = initDatabase;
exports.logActivity = logActivity;
exports.getStats = getStats;
exports.queryStudents = queryStudents;
exports.getStudent = getStudent;
exports.saveStudent = saveStudent;
exports.deleteStudent = deleteStudent;
exports.toggleFavorite = toggleFavorite;
exports.bulkDeleteStudents = bulkDeleteStudents;
exports.bulkUpdatePayment = bulkUpdatePayment;
exports.bulkUpdateClassSection = bulkUpdateClassSection;
exports.previewExcelHeaders = previewExcelHeaders;
exports.importExcel = importExcel;
exports.getUploadHistory = getUploadHistory;
exports.deleteImport = deleteImport;
exports.getFilterPresets = getFilterPresets;
exports.saveFilterPreset = saveFilterPreset;
exports.deleteFilterPreset = deleteFilterPreset;
exports.getActivityLogs = getActivityLogs;
exports.backupDatabase = backupDatabase;
exports.restoreDatabase = restoreDatabase;
exports.clearAllData = clearAllData;
const better_sqlite3_1 = __importDefault(require("better-sqlite3"));
const electron_1 = require("electron");
const path = __importStar(require("path"));
const fs = __importStar(require("fs"));
const XLSX = __importStar(require("xlsx"));
let db;
// Retrieve database path
function getDbPath() {
    const userDataPath = electron_1.app.getPath('userData');
    // Ensure the directory exists
    if (!fs.existsSync(userDataPath)) {
        fs.mkdirSync(userDataPath, { recursive: true });
    }
    return path.join(userDataPath, 'vjb_docs.db');
}
// Initialize SQLite database
function initDatabase() {
    const dbPath = getDbPath();
    db = new better_sqlite3_1.default(dbPath);
    db.pragma('journal_mode = WAL');
    db.pragma('synchronous = NORMAL');
    // Create tables if they do not exist
    db.exec(`
    CREATE TABLE IF NOT EXISTS imports (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      filename TEXT NOT NULL,
      import_date TEXT NOT NULL,
      total_records INTEGER NOT NULL,
      status TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS students (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id TEXT UNIQUE,
      name TEXT NOT NULL,
      school TEXT,
      class TEXT,
      section TEXT,
      gender TEXT,
      age INTEGER,
      blood_group TEXT,
      admission_year INTEGER,
      father TEXT,
      mother TEXT,
      mobile TEXT,
      village TEXT,
      taluk TEXT,
      district TEXT,
      state TEXT,
      has_aadhaar INTEGER DEFAULT 0,
      has_birth_certificate INTEGER DEFAULT 0,
      has_fee_receipt INTEGER DEFAULT 0,
      has_profile_photo INTEGER DEFAULT 0,
      profile_photo_path TEXT,
      paid_amount REAL DEFAULT 0,
      balance_amount REAL DEFAULT 0,
      payment_status TEXT DEFAULT 'Pending',
      payment_date TEXT,
      remarks TEXT,
      is_favorite INTEGER DEFAULT 0,
      import_id INTEGER,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (import_id) REFERENCES imports(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS filter_presets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      preset_name TEXT UNIQUE NOT NULL,
      filter_json TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS activity_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      timestamp TEXT NOT NULL,
      action TEXT NOT NULL,
      details TEXT NOT NULL
    );
  `);
    // Create indexes for high performance search & filters
    db.exec(`
    CREATE INDEX IF NOT EXISTS idx_student_name ON students(name);
    CREATE INDEX IF NOT EXISTS idx_student_id ON students(student_id);
    CREATE INDEX IF NOT EXISTS idx_student_school ON students(school);
    CREATE INDEX IF NOT EXISTS idx_student_class_section ON students(class, section);
    CREATE INDEX IF NOT EXISTS idx_student_district_taluk ON students(district, taluk);
    CREATE INDEX IF NOT EXISTS idx_student_payment ON students(payment_status);
    CREATE INDEX IF NOT EXISTS idx_student_favorite ON students(is_favorite);
    CREATE INDEX IF NOT EXISTS idx_student_import_id ON students(import_id);
  `);
    logActivity('SYSTEM_BOOT', 'Database initialized successfully in WAL mode.');
}
// Log actions
function logActivity(action, details) {
    try {
        const stmt = db.prepare('INSERT INTO activity_logs (timestamp, action, details) VALUES (?, ?, ?)');
        stmt.run(new Date().toISOString(), action, details);
    }
    catch (err) {
        console.error('Failed to log activity:', err);
    }
}
// Dashboard statistics
function getStats() {
    const totalRow = db.prepare('SELECT COUNT(*) as count, SUM(paid_amount) as paid, SUM(balance_amount) as balance FROM students').get();
    const missingAadhaar = db.prepare('SELECT COUNT(*) as count FROM students WHERE has_aadhaar = 0').get();
    const missingBirth = db.prepare('SELECT COUNT(*) as count FROM students WHERE has_birth_certificate = 0').get();
    const missingReceipt = db.prepare('SELECT COUNT(*) as count FROM students WHERE has_fee_receipt = 0').get();
    const missingPhoto = db.prepare('SELECT COUNT(*) as count FROM students WHERE has_profile_photo = 0').get();
    return {
        totalStudents: totalRow.count || 0,
        totalPaid: totalRow.paid || 0,
        totalBalance: totalRow.balance || 0,
        missingAadhaar: missingAadhaar.count,
        missingBirthCertificate: missingBirth.count,
        missingFeeReceipt: missingReceipt.count,
        missingPhoto: missingPhoto.count
    };
}
// Complex Filtering, Search and Pagination API
function queryStudents(params) {
    let query = 'SELECT * FROM students WHERE 1=1';
    let countQuery = 'SELECT COUNT(*) as count FROM students WHERE 1=1';
    const queryArgs = [];
    if (params.search) {
        const term = `%${params.search}%`;
        const searchClause = ' AND (name LIKE ? OR student_id LIKE ? OR mobile LIKE ? OR father LIKE ? OR village LIKE ?)';
        query += searchClause;
        countQuery += searchClause;
        queryArgs.push(term, term, term, term, term);
    }
    // Exact Match Filters
    const exactFilters = [
        { key: 'school', dbCol: 'school' },
        { key: 'class', dbCol: 'class' },
        { key: 'section', dbCol: 'section' },
        { key: 'gender', dbCol: 'gender' },
        { key: 'blood_group', dbCol: 'blood_group' },
        { key: 'payment_status', dbCol: 'payment_status' },
        { key: 'district', dbCol: 'district' },
        { key: 'taluk', dbCol: 'taluk' },
        { key: 'village', dbCol: 'village' },
        { key: 'admission_year', dbCol: 'admission_year' },
        { key: 'has_aadhaar', dbCol: 'has_aadhaar' },
        { key: 'has_birth_certificate', dbCol: 'has_birth_certificate' },
        { key: 'has_fee_receipt', dbCol: 'has_fee_receipt' },
        { key: 'has_profile_photo', dbCol: 'has_profile_photo' },
        { key: 'is_favorite', dbCol: 'is_favorite' }
    ];
    for (const filter of exactFilters) {
        const val = params[filter.key];
        if (val !== undefined && val !== null && val !== '') {
            query += ` AND ${filter.dbCol} = ?`;
            countQuery += ` AND ${filter.dbCol} = ?`;
            queryArgs.push(val);
        }
    }
    // Age ranges
    if (params.ageMin !== undefined && params.ageMin !== null) {
        query += ' AND age >= ?';
        countQuery += ' AND age >= ?';
        queryArgs.push(params.ageMin);
    }
    if (params.ageMax !== undefined && params.ageMax !== null) {
        query += ' AND age <= ?';
        countQuery += ' AND age <= ?';
        queryArgs.push(params.ageMax);
    }
    // Get total count (for pagination)
    const totalResult = db.prepare(countQuery).get(...queryArgs);
    const total = totalResult.count;
    // Sorting
    const allowedSortCols = ['name', 'student_id', 'class', 'school', 'paid_amount', 'balance_amount', 'updated_at', 'admission_year'];
    const sortBy = params.sortBy && allowedSortCols.includes(params.sortBy) ? params.sortBy : 'name';
    const sortOrder = params.sortOrder === 'DESC' ? 'DESC' : 'ASC';
    query += ` ORDER BY ${sortBy} ${sortOrder}`;
    // Pagination
    const limit = params.limit !== undefined ? params.limit : 50;
    const offset = params.offset !== undefined ? params.offset : 0;
    query += ' LIMIT ? OFFSET ?';
    const students = db.prepare(query).all(...queryArgs, limit, offset);
    return { total, students };
}
// Get single student
function getStudent(id) {
    const row = db.prepare('SELECT * FROM students WHERE id = ?').get(id);
    return row || null;
}
// Create/Update Student
function saveStudent(student) {
    const timestamp = new Date().toISOString();
    console.log(student);
    if (student.id) {
        // Update
        const stmt = db.prepare(`
      UPDATE students SET
        student_id = ?, name = ?, school = ?, class = ?, section = ?, gender = ?, age = ?, 
        blood_group = ?, admission_year = ?, father = ?, mother = ?, mobile = ?, 
        village = ?, taluk = ?, district = ?, state = ?, 
        has_aadhaar = ?, has_birth_certificate = ?, has_fee_receipt = ?, has_profile_photo = ?, 
        profile_photo_path = ?, paid_amount = ?, balance_amount = ?, payment_status = ?, 
        payment_date = ?, remarks = ?, is_favorite = ?, updated_at = ?
      WHERE id = ?
    `);
        stmt.run(student.student_id, student.name, student.school, student.class, student.section, student.gender, student.age, student.blood_group, student.admission_year, student.father, student.mother, student.mobile, student.village, student.taluk, student.district, student.state, student.has_aadhaar, student.has_birth_certificate, student.has_fee_receipt, student.has_profile_photo, student.profile_photo_path, student.paid_amount, student.balance_amount, student.payment_status, student.payment_date, student.remarks, student.is_favorite || 0, timestamp, student.id);
        logActivity('UPDATE_STUDENT', `Updated student profile: ${student.name} (ID: ${student.student_id})`);
        return student.id;
    }
    else {
        // Create
        const stmt = db.prepare(`
      INSERT INTO students (
        student_id, name, school, class, section, gender, age, 
        blood_group, admission_year, father, mother, mobile, 
        village, taluk, district, state, 
        has_aadhaar, has_birth_certificate, has_fee_receipt, has_profile_photo, 
        profile_photo_path, paid_amount, balance_amount, payment_status, 
        payment_date, remarks, is_favorite, import_id, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
        const result = stmt.run(student.student_id, student.name, student.school, student.class, student.section, student.gender, student.age, student.blood_group, student.admission_year, student.father, student.mother, student.mobile, student.village, student.taluk, student.district, student.state, student.has_aadhaar || 0, student.has_birth_certificate || 0, student.has_fee_receipt || 0, student.has_profile_photo || 0, student.profile_photo_path, student.paid_amount || 0, student.balance_amount || 0, student.payment_status || 'Pending', student.payment_date, student.remarks, student.is_favorite || 0, student.import_id || null, timestamp, timestamp);
        const newId = result.lastInsertRowid;
        logActivity('CREATE_STUDENT', `Created student profile: ${student.name} (ID: ${student.student_id})`);
        return newId;
    }
}
// Delete student
function deleteStudent(id) {
    const student = getStudent(id);
    if (!student)
        return false;
    const stmt = db.prepare('DELETE FROM students WHERE id = ?');
    const result = stmt.run(id);
    if (result.changes > 0) {
        logActivity('DELETE_STUDENT', `Deleted student: ${student.name} (ID: ${student.student_id})`);
        return true;
    }
    return false;
}
// Toggle Favorite
function toggleFavorite(id, isFavorite) {
    const stmt = db.prepare('UPDATE students SET is_favorite = ?, updated_at = ? WHERE id = ?');
    const result = stmt.run(isFavorite ? 1 : 0, new Date().toISOString(), id);
    return result.changes > 0;
}
// Bulk Actions
function bulkDeleteStudents(ids) {
    if (!ids || ids.length === 0)
        return false;
    const placeholders = ids.map(() => '?').join(',');
    const stmt = db.prepare(`DELETE FROM students WHERE id IN (${placeholders})`);
    const result = stmt.run(...ids);
    logActivity('BULK_DELETE', `Deleted ${result.changes} students in bulk operation.`);
    return result.changes > 0;
}
function bulkUpdatePayment(ids, paid, balance, status) {
    if (!ids || ids.length === 0)
        return false;
    const timestamp = new Date().toISOString();
    const placeholders = ids.map(() => '?').join(',');
    const stmt = db.prepare(`
    UPDATE students SET
      paid_amount = ?, balance_amount = ?, payment_status = ?, updated_at = ?
    WHERE id IN (${placeholders})
  `);
    const result = stmt.run(paid, balance, status, timestamp, ...ids);
    logActivity('BULK_PAYMENT_UPDATE', `Updated payment details for ${result.changes} students.`);
    return result.changes > 0;
}
function bulkUpdateClassSection(ids, className, section) {
    if (!ids || ids.length === 0)
        return false;
    const timestamp = new Date().toISOString();
    const placeholders = ids.map(() => '?').join(',');
    const stmt = db.prepare(`
    UPDATE students SET
      class = ?, section = ?, updated_at = ?
    WHERE id IN (${placeholders})
  `);
    const result = stmt.run(className, section, timestamp, ...ids);
    logActivity('BULK_CLASS_UPDATE', `Updated class & section for ${result.changes} students.`);
    return result.changes > 0;
}
// Excel Import Logic
function previewExcelHeaders(filePath) {
    try {
        const workbook = XLSX.readFile(filePath);
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        const range = XLSX.utils.decode_range(sheet['!ref'] || 'A1');
        const headers = [];
        for (let C = range.s.c; C <= range.e.c; ++C) {
            const cellAddress = XLSX.utils.encode_cell({ r: range.s.r, c: C });
            const cell = sheet[cellAddress];
            if (cell && cell.v) {
                headers.push(String(cell.v).trim());
            }
            else {
                headers.push(`Column_${C + 1}`);
            }
        }
        return headers;
    }
    catch (error) {
        console.error('Failed to preview Excel headers:', error);
        throw error;
    }
}
// Full Transaction Excel Import
function importExcel(filePath, columnMap) {
    try {
        const workbook = XLSX.readFile(filePath);
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        const rawData = XLSX.utils.sheet_to_json(sheet, { defval: '' });
        const timestamp = new Date().toISOString();
        const filename = path.basename(filePath);
        // Create import history record
        const insertImportStmt = db.prepare('INSERT INTO imports (filename, import_date, total_records, status) VALUES (?, ?, ?, ?)');
        const importResult = insertImportStmt.run(filename, timestamp, 0, 'In Progress');
        const importId = importResult.lastInsertRowid;
        let importCount = 0;
        let duplicateCount = 0;
        // Transaction execution
        const runTransaction = db.transaction((rows) => {
            // Prepared Statements
            const checkDupStmt = db.prepare('SELECT id FROM students WHERE student_id = ?');
            const checkDupNameMobileStmt = db.prepare('SELECT id FROM students WHERE name = ? AND mobile = ?');
            const insertStmt = db.prepare(`
        INSERT INTO students (
          student_id, name, school, class, section, gender, age, 
          blood_group, admission_year, father, mother, mobile, 
          village, taluk, district, state, 
          has_aadhaar, has_birth_certificate, has_fee_receipt, has_profile_photo, 
          profile_photo_path, paid_amount, balance_amount, payment_status, 
          payment_date, remarks, is_favorite, import_id, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);
            for (const row of rows) {
                // Map Excel cell names based on column mapping configuration
                const getVal = (dbField) => {
                    const excelHeader = columnMap[dbField];
                    return excelHeader && row[excelHeader] !== undefined ? row[excelHeader] : '';
                };
                const student_id = String(getVal('student_id')).trim();
                const name = String(getVal('name')).trim();
                const mobile = String(getVal('mobile')).trim();
                if (!name)
                    continue; // Skip empty rows
                // Duplicate checks
                let exists = false;
                if (student_id) {
                    const dup = checkDupStmt.get(student_id);
                    if (dup)
                        exists = true;
                }
                else if (name && mobile) {
                    const dup = checkDupNameMobileStmt.get(name, mobile);
                    if (dup)
                        exists = true;
                }
                if (exists) {
                    duplicateCount++;
                    continue;
                }
                // Standardize fields
                const ageVal = parseInt(getVal('age')) || 0;
                const yearVal = parseInt(getVal('admission_year')) || new Date().getFullYear();
                const paidVal = parseFloat(getVal('paid_amount')) || 0;
                const balanceVal = parseFloat(getVal('balance_amount')) || 0;
                // Checkboxes check
                const parseCheck = (val) => {
                    if (!val)
                        return 0;
                    const s = String(val).toLowerCase();
                    return (s === 'yes' || s === 'true' || s === '1' || s === '✓') ? 1 : 0;
                };
                const has_aadhaar = parseCheck(getVal('has_aadhaar'));
                const has_birth = parseCheck(getVal('has_birth_certificate'));
                const has_fee = parseCheck(getVal('has_fee_receipt'));
                const has_photo = parseCheck(getVal('has_profile_photo'));
                // Payment status calculation if blank
                let payment_status = String(getVal('payment_status')).trim();
                if (!payment_status) {
                    if (balanceVal <= 0 && paidVal > 0)
                        payment_status = 'Paid';
                    else if (paidVal > 0 && balanceVal > 0)
                        payment_status = 'Partial';
                    else
                        payment_status = 'Pending';
                }
                insertStmt.run(student_id || `STU-${Date.now()}-${Math.floor(Math.random() * 1000)}`, name, String(getVal('school')).trim(), String(getVal('class')).trim(), String(getVal('section')).trim(), String(getVal('gender')).trim(), ageVal, String(getVal('blood_group')).trim(), yearVal, String(getVal('father')).trim(), String(getVal('mother')).trim(), mobile, String(getVal('village')).trim(), String(getVal('taluk')).trim(), String(getVal('district')).trim(), String(getVal('state')).trim() || 'Karnataka', has_aadhaar, has_birth, has_fee, has_photo, String(getVal('profile_photo_path')).trim() || null, paidVal, balanceVal, payment_status, String(getVal('payment_date')).trim() || timestamp.slice(0, 10), String(getVal('remarks')).trim(), 0, importId, timestamp, timestamp);
                importCount++;
            }
            // Update import record
            const updateImportStmt = db.prepare('UPDATE imports SET total_records = ?, status = ? WHERE id = ?');
            updateImportStmt.run(importCount, 'Completed', importId);
        });
        runTransaction(rawData);
        logActivity('IMPORT_EXCEL', `Imported ${importCount} students from ${filename}. Duplicates skipped: ${duplicateCount}`);
        return { success: true, count: importCount, duplicates: duplicateCount };
    }
    catch (error) {
        console.error('Import excel transaction failed:', error);
        logActivity('IMPORT_EXCEL_FAILED', `Failed to import excel: ${error.message}`);
        throw error;
    }
}
// Get Import History
function getUploadHistory() {
    return db.prepare('SELECT * FROM imports ORDER BY import_date DESC').all();
}
// Delete Import (rolls back imported students)
function deleteImport(id) {
    const transaction = db.transaction(() => {
        // Delete students belonging to this import
        db.prepare('DELETE FROM students WHERE import_id = ?').run(id);
        // Delete import history record
        db.prepare('DELETE FROM imports WHERE id = ?').run(id);
    });
    try {
        transaction();
        logActivity('DELETE_IMPORT', `Rolled back import batch #${id} (deleted associated students).`);
        return true;
    }
    catch (err) {
        console.error('Delete import failed:', err);
        return false;
    }
}
// Saved filter presets
function getFilterPresets() {
    return db.prepare('SELECT * FROM filter_presets ORDER BY preset_name ASC').all();
}
function saveFilterPreset(name, filterObj) {
    try {
        const jsonStr = JSON.stringify(filterObj);
        const stmt = db.prepare(`
      INSERT INTO filter_presets (preset_name, filter_json)
      VALUES (?, ?)
      ON CONFLICT(preset_name) DO UPDATE SET filter_json = excluded.filter_json
    `);
        stmt.run(name, jsonStr);
        logActivity('SAVE_PRESET', `Saved filter preset: "${name}"`);
        return true;
    }
    catch (err) {
        console.error('Failed to save preset:', err);
        return false;
    }
}
function deleteFilterPreset(id) {
    try {
        db.prepare('DELETE FROM filter_presets WHERE id = ?').run(id);
        logActivity('DELETE_PRESET', `Deleted filter preset #${id}`);
        return true;
    }
    catch (err) {
        console.error('Failed to delete preset:', err);
        return false;
    }
}
// Activity logs
function getActivityLogs() {
    return db.prepare('SELECT * FROM activity_logs ORDER BY timestamp DESC LIMIT 100').all();
}
// Backup database
function backupDatabase() {
    try {
        const dbPath = getDbPath();
        const backupDir = path.join(electron_1.app.getPath('userData'), 'backups');
        if (!fs.existsSync(backupDir)) {
            fs.mkdirSync(backupDir, { recursive: true });
        }
        const backupPath = path.join(backupDir, `vjb_docs_backup_${Date.now()}.db`);
        fs.copyFileSync(dbPath, backupPath);
        logActivity('BACKUP_DATABASE', `Created database backup at ${backupPath}`);
        return backupPath;
    }
    catch (err) {
        console.error('Backup database failed:', err);
        return null;
    }
}
// Restore database
function restoreDatabase() {
    // Normally we would prompt for a backup file via native dialog.
    // For safety, we will just return a placeholder or let main.ts handle it with the dialog.
    return false;
}
// Clear all data
function clearAllData() {
    try {
        db.exec(`
      DELETE FROM students;
      DELETE FROM imports;
      DELETE FROM filter_presets;
      DELETE FROM activity_logs;
      VACUUM;
    `);
        logActivity('RESET_SYSTEM', 'Cleared all database records and vacuumed SQLite storage.');
        return true;
    }
    catch (err) {
        console.error('Clear all data failed:', err);
        return false;
    }
}
