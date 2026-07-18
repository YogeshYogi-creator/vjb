import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  Grid,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  TableContainer,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Paper,
  LinearProgress,
  IconButton,
  Divider,
  Alert,
} from '../../components/plain-ui';
import { Upload, HelpCircle, CheckCircle2, Trash2, Calendar, FileText } from 'lucide-react';
import toast from 'react-hot-toast';
import type { ImportHistory } from '../../../electron/preload';

// List of fields we want to map into SQLite
const DB_FIELDS = [
  { key: 'name', label: 'Student Name ( ವಿದ್ಯಾರ್ಥಿಯ ಹೆಸರು ) *', required: true, desc: 'Student full name' },
  { key: 'student_id', label: 'Student ID ( ವಿದ್ಯಾರ್ಥಿಯ ಐಡಿ )', required: false, desc: 'Unique registration/admission ID' },
  { key: 'school', label: 'School Name, Address and Phone Number ( ಶಾಲೆಯ ಹೆಸರು, ವಿಳಾಸ ಮತ್ತು ದೂರವಾಣಿ ಸಂಖ್ಯೆ )', required: false, desc: 'School attended' },
  { key: 'class', label: 'Student Class & Section ( ವಿದ್ಯಾರ್ಥಿಯ ತರಗತಿ ಮತ್ತು ವಿಭಾಗ ) *', required: true, desc: 'Student class or standard' },
  { key: 'section', label: 'Section ( ವಿಭಾಗ )', required: false, desc: 'Student section or group' },
  { key: 'gender', label: 'Gender ( ಲಿಂಗ )', required: false, desc: 'Male / Female / Other' },
  { key: 'age', label: 'Age ( ವಯಸ್ಸು )', required: false, desc: 'Student age' },
  { key: 'blood_group', label: 'Blood Group ( ರಕ್ತದ ಗುಣ )', required: false, desc: 'E.g., O+, A-' },
  { key: 'admission_year', label: 'Admission Year ( ಪ್ರವೇಶ ವರ್ಷ )', required: false, desc: 'Year student admitted' },
  { key: 'father', label: 'Parent Name ( ಪೋಷಕರ ಹೆಸರು ) *', required: true, desc: "Parent's name" },
  { key: 'mother', label: 'Mother Name ( ತಾಯಿ ಹೆಸರು )', required: false, desc: "Mother's name" },
  { key: 'mobile', label: 'Parent Whatsapp Number ( ಪೋಷಕರ ವಾಟ್ಸಾಪ್ ಸಂಖ್ಯೆ ) *', required: true, desc: '10-digit WhatsApp number' },
  { key: 'village', label: 'Village / Area ( ಹಳ್ಳಿ / ಪ್ರದೇಶ )', required: false, desc: 'Resident village' },
  { key: 'taluk', label: 'Taluk ( ತಾಲ್ಲೂಕು )', required: false, desc: 'Taluk' },
  { key: 'district', label: 'District ( ಜಿಲ್ಲೆ )', required: false, desc: 'District' },
  { key: 'state', label: 'State ( ರಾಜ್ಯ )', required: false, desc: 'State (defaults to Karnataka)' },
  { key: 'has_profile_photo', label: 'Student Passport size photo ( ವಿದ್ಯಾರ್ಥಿಯ ಪಾಸ್‌ಪೋರ್ಟ್ ಗಾತ್ರದ ಫೋಟೋ )', required: false, desc: 'Upload 1 supported file. Max 10 MB.' },
  { key: 'has_fee_receipt', label: 'Upload your payment screenshot ( ನಿಮ್ಮ ಪಾವತಿ ಸ್ಕ್ರೀನ್‌ಶಾಟ್ ಅನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ ) *', required: true, desc: 'Attach the payment confirmation screenshot' },
  { key: 'paid_amount', label: 'Paid Amount ( ಪಾವತಿಸಿದ ಮೊತ್ತ )', required: false, desc: 'E.g., 5000' },
  { key: 'balance_amount', label: 'Balance Amount ( ಉಳಿದ ಮೊತ್ತ )', required: false, desc: 'E.g., 2000' },
  { key: 'payment_status', label: 'Payment Status ( ಪಾವತಿ ಸ್ಥಿತಿ )', required: false, desc: 'Paid / Pending / Partial' },
  { key: 'remarks', label: 'Remarks / Notes ( ಟಿಪ್ಪಣಿಗಳು )', required: false, desc: 'Any extra remarks' },
];

export const UploadPage: React.FC = () => {
  const [filePath, setFilePath] = useState<string | null>(null);
  const [excelHeaders, setExcelHeaders] = useState<string[]>([]);
  const [columnMap, setColumnMap] = useState<Record<string, string>>({});
  const [importing, setImporting] = useState(false);
  const [history, setHistory] = useState<ImportHistory[]>([]);
  const [result, setResult] = useState<{ count: number; duplicates: number } | null>(null);

  const fetchHistory = async () => {
    try {
      const data = await window.electronAPI.getUploadHistory();
      setHistory(data);
    } catch (e) {
      console.error('Failed to fetch history:', e);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleSelectFile = async () => {
    try {
      const selectedPath = await window.electronAPI.selectExcelFile();
      if (!selectedPath) return;

      setFilePath(selectedPath);
      setResult(null);
      
      // Get excel headers to map
      const headers = await window.electronAPI.previewExcelHeaders(selectedPath);
      setExcelHeaders(headers);

      // Attempt smart-mapping
      const initialMap: Record<string, string> = {};
      DB_FIELDS.forEach((field) => {
        // Try exact matches, lowercase matches, or partial matching
        const match = headers.find(
          (h) =>
            h.toLowerCase() === field.key.toLowerCase() ||
            h.toLowerCase() === field.label.toLowerCase().replace(' *', '') ||
            h.toLowerCase().includes(field.key.replace('_', ''))
        );
        if (match) {
          initialMap[field.key] = match;
        } else {
          initialMap[field.key] = '';
        }
      });
      setColumnMap(initialMap);
    } catch (err: any) {
      toast.error(`Error reading file: ${err.message}`);
    }
  };

  const handleMapChange = (dbKey: string, excelHeader: string) => {
    setColumnMap((prev) => ({
      ...prev,
      [dbKey]: excelHeader,
    }));
  };

  const handleImport = async () => {
    // Validate required fields
    const missingRequired = DB_FIELDS.filter((f) => f.required && !columnMap[f.key]);
    console.log({missingRequired});
    if (missingRequired.length > 0) {
      toast.error(`Please map required field: ${missingRequired.map((f) => f.label).join(', ')}`);
      return;
    }

    if (!filePath) return;

    try {
      setImporting(true);
      const res = await window.electronAPI.importExcel(filePath, columnMap);
      setResult({ count: res.count, duplicates: res.duplicates });
      toast.success(`Import complete! Loaded ${res.count} students.`);
      setFilePath(null);
      setExcelHeaders([]);
      setColumnMap({});
      fetchHistory();
    } catch (err: any) {
      toast.error(`Import failed: ${err.message}`);
    } finally {
      setImporting(false);
    }
  };

  const handleDeleteImport = async (id: number) => {
    if (confirm('Are you sure you want to delete this import? All students loaded in this batch will be permanently removed.')) {
      const ok = await window.electronAPI.deleteImport(id);
      if (ok) {
        toast.success('Import batch rolled back successfully.');
        fetchHistory();
      } else {
        toast.error('Failed to rollback import.');
      }
    }
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', gap: 4 }}>
      {/* Title */}
      <Box>
        <Typography variant="h4" sx={{ fontWeight: 800, mb: 1 }}>
          Import Student Records
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Upload school spreadsheets (.xlsx or .xls) to populate or update the SQLite database.
        </Typography>
      </Box>

      <Grid container spacing={4}>
        {/* Left Column - Import Tool */}
        <Grid size={{xs: 12, lg: 7}}>
          <Card>
            <CardContent sx={{ p: 6 }}>
              {!filePath ? (
                // Dropzone Area
                <Box
                  onClick={handleSelectFile}
                  sx={{
                    border: '2px dashed',
                    borderColor: 'divider',
                    borderRadius: 3,
                    p: 6,
                    textAlign: 'center',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    '&:hover': {
                      borderColor: 'primary.main',
                      backgroundColor: 'action.hover',
                    },
                  }}
                >
                  <Box sx={{ display: 'inline-flex', p: 2, borderRadius: '50%', bgcolor: 'action.selected', color: 'primary.main', mb: 2 }}>
                    <Upload size={32} />
                  </Box>
                  <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
                    Select Excel Spreadsheet
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    Supports Standard Excel Workbooks (.xlsx) and Excel 97-2003 formats (.xls)
                  </Typography>
                  <Button variant="contained" size="large">
                    Browse Files
                  </Button>
                </Box>
              ) : (
                // Mapping Area
                <Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <FileText size={20} color="gray" />
                      <Typography variant="body1" sx={{ fontWeight: 600 }}>
                        {filePath.split('\\').pop() || filePath.split('/').pop()}
                      </Typography>
                    </Box>
                    <Button variant="outlined" size="small" onClick={() => setFilePath(null)}>
                      Cancel
                    </Button>
                  </Box>

                  <Alert severity="info" sx={{ mb: 3 }}>
                    Map your Excel sheet column headers to the corresponding database field. Required fields are marked with *.
                  </Alert>

                  {importing ? (
                    <Box sx={{ py: 4, textAlign: 'center' }}>
                      <Typography variant="body1" sx={{ mb: 2, fontWeight: 600 }}>
                        Importing records into SQLite...
                      </Typography>
                      <LinearProgress color="primary" />
                    </Box>
                  ) : (
                    <Box>
                      <Box sx={{ maxHeight: 400, overflowY: 'auto', pr: 1, mb: 3 }}>
                        <Grid container spacing={2.5}>
                          {DB_FIELDS.map((field) => (
                            <Grid size={{xs: 12, sm: 6}} key={field.key}>
                              <FormControl fullWidth size="small">
                                <InputLabel id={`label-${field.key}`}>
                                  {field.label}
                                </InputLabel>
                                <Select
                                  labelId={`label-${field.key}`}
                                  value={columnMap[field.key] || ''}
                                  onChange={(e) => handleMapChange(field.key, e.target.value)}
                                  label={field.label}
                                >
                                  <MenuItem value="">
                                    <em>-- Skip Column --</em>
                                  </MenuItem>
                                  {excelHeaders.map((header, idx) => (
                                    <MenuItem key={idx} value={header}>
                                      {header}
                                    </MenuItem>
                                  ))}
                                </Select>
                              </FormControl>
                            </Grid>
                          ))}
                        </Grid>
                      </Box>
                      
                      <Button
                        variant="contained"
                        fullWidth
                        size="large"
                        onClick={handleImport}
                        startIcon={<CheckCircle2 size={18} />}
                      >
                        Start Data Import
                      </Button>
                    </Box>
                  )}
                </Box>
              )}

              {/* Import Result Feedback */}
              {result && (
                <Box sx={{ mt: 3 }}>
                  <Alert severity="success" sx={{ display: 'flex', alignItems: 'center' }}>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      Import successful! Mapped {result.count} students into database.
                    </Typography>
                    {result.duplicates > 0 && (
                      <Typography variant="caption" sx={{ display: 'block', mt: 0.5, color: 'text.secondary' }}>
                        Note: Skipped {result.duplicates} duplicate records (matching ID or Name + Phone number).
                      </Typography>
                    )}
                  </Alert>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Right Column - Import History & Guidelines */}
        <Grid size={{xs: 12, lg: 5}}>
          {/* History Card */}
          <Card sx={{ mb: 3 }}>
            <CardContent sx={{ p: 4 }}>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
                <Calendar size={18} /> Upload History
              </Typography>
              <Divider sx={{ mb: 2 }} />

              {history.length === 0 ? (
                <Box sx={{ py: 4, textAlign: 'center' }}>
                  <Typography variant="body2" color="text.secondary">
                    No imports found in database history.
                  </Typography>
                </Box>
              ) : (
                <TableContainer component={Paper} variant="outlined" sx={{ maxHeight: 280, border: 'none' }}>
                  <Table size="small" stickyHeader>
                    <TableHead>
                      <TableRow>
                        <TableCell sx={{ fontWeight: 600 }}>File Details</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 600 }}>Rows</TableCell>
                        <TableCell align="center" sx={{ fontWeight: 600 }}>Action</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {history.map((item) => (
                        <TableRow key={item.id} hover>
                          <TableCell>
                            <Typography variant="body2" sx={{ fontWeight: 600, display: 'block', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 180 }}>
                              {item.filename}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {new Date(item.import_date).toLocaleDateString()}
                            </Typography>
                          </TableCell>
                          <TableCell align="right">{item.total_records}</TableCell>
                          <TableCell align="center">
                            <IconButton
                              size="small"
                              color="error"
                              onClick={() => handleDeleteImport(item.id)}
                              title="Rollback (delete these students)"
                            >
                              <Trash2 size={16} />
                            </IconButton>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </CardContent>
          </Card>

          {/* Import Checklist Guidelines */}
          <Card>
            <CardContent sx={{ p: 4 }}>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
                <HelpCircle size={18} /> Data Guidelines
              </Typography>
              <Divider sx={{ mb: 1.5 }} />
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                To avoid database issues, ensure your Excel data matches the following guidelines:
              </Typography>
              <Box component="ul" sx={{ pl: 2, m: 0, display: 'flex', flexDirection: 'column', gap: 1, fontSize: '0.875rem', color: 'text.secondary' }}>
                <li><strong>Names</strong> must be filled out for every student record.</li>
                <li><strong>Duplicates</strong> are checked by comparing Student ID. If empty, the system checks the combination of Student Name and Mobile number.</li>
                <li><strong>Checkboxes</strong> for documents (Aadhaar, Birth Certificate, etc.) are set to TRUE if the excel cell contains <code>Yes</code>, <code>True</code>, <code>1</code>, or <code>✓</code>.</li>
                <li><strong>Amount columns</strong> must only contain numbers. Avoid characters like <code>$</code> or <code>₹</code>.</li>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};
