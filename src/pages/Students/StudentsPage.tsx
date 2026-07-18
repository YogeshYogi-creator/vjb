import React, { useEffect, useState, useRef, useMemo } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Checkbox,
  FormControlLabel,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Chip,
  Paper,
  Divider,
  Collapse,
  Alert,
} from '../../components/plain-ui';
import {
  Search,
  Filter,
  Eye,
  Trash2,
  Edit3,
  Star,
  Download,
  X,
  Plus,
  Save,
  CheckSquare,
  SlidersHorizontal,
  DollarSign,
  GraduationCap
} from 'lucide-react';
import { AgGridReact } from 'ag-grid-react';
import type { ColDef, GridReadyEvent, SelectionChangedEvent } from 'ag-grid-community';
import 'ag-grid-community/styles/ag-grid.css';
import 'ag-grid-community/styles/ag-theme-alpine.css';
import toast from 'react-hot-toast';
import { useAppSelector, useAppDispatch } from '../../redux/store';
import { setFilterValue, setAllFilters, clearFilters, setPresets, setSelectedPresetId } from '../../redux/filtersSlice';
import type { Student, QueryParams, FilterPreset } from '../../../electron/preload';

interface StudentsPageProps {
  onNavigate: (page: string, params?: any) => void;
}

export const StudentsPage: React.FC<StudentsPageProps> = ({ onNavigate }) => {
  const dispatch = useAppDispatch();
  const activeFilters = useAppSelector((state) => state.filters.activeFilters);
  const presets = useAppSelector((state) => state.filters.presets);
  const selectedPresetId = useAppSelector((state) => state.filters.selectedPresetId);
  const isDarkMode = useAppSelector((state) => state.theme.mode) === 'dark';

  const [students, setStudents] = useState<Student[]>([]);
  const [totalRecords, setTotalRecords] = useState(0);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(true);
  const [presetSaveDialogOpen, setPresetSaveDialogOpen] = useState(false);
  const [newPresetName, setNewPresetName] = useState('');
  
  // Dialogs for bulk actions
  const [bulkPaymentDialogOpen, setBulkPaymentDialogOpen] = useState(false);
  const [bulkPayment, setBulkPayment] = useState({ paid: 0, balance: 0, status: 'Paid' });
  const [bulkClassDialogOpen, setBulkClassDialogOpen] = useState(false);
  const [bulkClass, setBulkClass] = useState({ class: '', section: '' });

  // Grid references
  const gridRef = useRef<AgGridReact>(null);

  // Quick stats lists to fill dropdowns dynamically (derived from full query)
  const [uniqueValues, setUniqueValues] = useState<{
    schools: string[];
    classes: string[];
    sections: string[];
    districts: string[];
    taluks: string[];
    villages: string[];
  }>({ schools: [], classes: [], sections: [], districts: [], taluks: [], villages: [] });

  // Load dropdown values from SQLite once
  const loadUniqueFilterValues = async () => {
    try {
      const response = await window.electronAPI.queryStudents({ limit: 10000 });
      const studentsList = response.students;
      
      const schools = Array.from(new Set(studentsList.map((s) => s.school).filter(Boolean))) as string[];
      const classes = Array.from(new Set(studentsList.map((s) => s.class).filter(Boolean))) as string[];
      const sections = Array.from(new Set(studentsList.map((s) => s.section).filter(Boolean))) as string[];
      const districts = Array.from(new Set(studentsList.map((s) => s.district).filter(Boolean))) as string[];
      const taluks = Array.from(new Set(studentsList.map((s) => s.taluk).filter(Boolean))) as string[];
      const villages = Array.from(new Set(studentsList.map((s) => s.village).filter(Boolean))) as string[];

      setUniqueValues({ schools, classes, sections, districts, taluks, villages });
    } catch (err) {
      console.error('Failed to get unique filter values:', err);
    }
  };

  // Query DB when active filters changes
  const loadStudents = async () => {
    try {
      const queryParams: QueryParams = {
        ...activeFilters,
        // Override pagination limit for standard view
        limit: 10000, 
      };
      const result = await window.electronAPI.queryStudents(queryParams);
      setStudents(result.students);
      setTotalRecords(result.total);
    } catch (err: any) {
      toast.error(`Database query failed: ${err.message}`);
    }
  };

  const loadPresets = async () => {
    try {
      const dbPresets = await window.electronAPI.getFilterPresets();
      dispatch(setPresets(dbPresets));
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    loadUniqueFilterValues();
    loadPresets();
  }, []);

  useEffect(() => {
    loadStudents();
  }, [activeFilters]);

  // Handle Preset operations
  const handleSavePreset = async () => {
    if (!newPresetName.trim()) {
      toast.error('Preset name cannot be empty');
      return;
    }
    const success = await window.electronAPI.saveFilterPreset(newPresetName, activeFilters);
    if (success) {
      toast.success(`Filter preset "${newPresetName}" saved.`);
      setNewPresetName('');
      setPresetSaveDialogOpen(false);
      loadPresets();
    } else {
      toast.error('Failed to save filter preset.');
    }
  };

  const handleApplyPreset = (preset: FilterPreset) => {
    try {
      const parsedFilters = JSON.parse(preset.filter_json);
      dispatch(setAllFilters(parsedFilters));
      dispatch(setSelectedPresetId(preset.id));
      toast.success(`Applied filter preset: ${preset.preset_name}`);
    } catch (e) {
      toast.error('Failed to parse filter preset.');
    }
  };

  const handleDeletePreset = async (e: React.MouseEvent, id: number) => {
    e.stopPropagation();
    if (confirm('Delete this filter preset?')) {
      const success = await window.electronAPI.deleteFilterPreset(id);
      if (success) {
        toast.success('Preset deleted');
        loadPresets();
      }
    }
  };

  // Single record operations
  const handleToggleFavorite = async (id: number, currentVal: number) => {
    const newVal = currentVal === 1 ? 0 : 1;
    const ok = await window.electronAPI.toggleFavorite(id, newVal === 1);
    if (ok) {
      setStudents((prev) =>
        prev.map((s) => (s.id === id ? { ...s, is_favorite: newVal } : s))
      );
      toast.success(newVal === 1 ? 'Student pinned to favorites.' : 'Student removed from favorites.');
    }
  };

  const handleDeleteStudent = async (id: number) => {
    if (confirm('Are you sure you want to delete this student profile permanently?')) {
      const ok = await window.electronAPI.deleteStudent(id);
      if (ok) {
        toast.success('Student record deleted.');
        loadStudents();
        loadUniqueFilterValues();
      } else {
        toast.error('Failed to delete student.');
      }
    }
  };

  // Bulk Actions
  const handleSelectionChanged = (event: SelectionChangedEvent) => {
    const selectedNodes = event.api.getSelectedNodes();
    const ids = selectedNodes.map((node) => node.data.id).filter(Boolean);
    setSelectedIds(ids);
  };

  const handleBulkDelete = async () => {
    if (confirm(`Are you sure you want to delete the ${selectedIds.length} selected student profiles?`)) {
      const ok = await window.electronAPI.bulkDeleteStudents(selectedIds);
      if (ok) {
        toast.success(`Deleted ${selectedIds.length} records.`);
        setSelectedIds([]);
        loadStudents();
        loadUniqueFilterValues();
      } else {
        toast.error('Failed to perform bulk deletion.');
      }
    }
  };

  const handleBulkPaymentUpdate = async () => {
    const ok = await window.electronAPI.bulkUpdatePayment(
      selectedIds,
      bulkPayment.paid,
      bulkPayment.balance,
      bulkPayment.status
    );
    if (ok) {
      toast.success(`Updated payment details for ${selectedIds.length} students.`);
      setBulkPaymentDialogOpen(false);
      setSelectedIds([]);
      loadStudents();
    } else {
      toast.error('Bulk payment update failed.');
    }
  };

  const handleBulkClassUpdate = async () => {
    const ok = await window.electronAPI.bulkUpdateClassSection(
      selectedIds,
      bulkClass.class,
      bulkClass.section
    );
    if (ok) {
      toast.success(`Updated class/section details for ${selectedIds.length} students.`);
      setBulkClassDialogOpen(false);
      setSelectedIds([]);
      loadStudents();
    } else {
      toast.error('Bulk class/section update failed.');
    }
  };

  const handleExportSelected = async () => {
    const selectedRows = gridRef.current?.api.getSelectedRows() as Student[];
    if (!selectedRows || selectedRows.length === 0) return;
    const ok = await window.electronAPI.exportToExcel(selectedRows);
    if (ok) {
      toast.success('Selected records exported to Excel.');
    }
  };

  const handleExportFiltered = async () => {
    const ok = await window.electronAPI.exportToExcel(students);
    if (ok) {
      toast.success('Filtered records exported to Excel.');
    }
  };

  // AG Grid Column definitions
  const columnDefs = useMemo<ColDef[]>(() => [
    {
      headerCheckboxSelection: true,
      checkboxSelection: true,
      width: 50,
      pinned: 'left',
      resizable: false,
      suppressMenu: true,
      sortable: false,
    },
    {
      field: 'is_favorite',
      headerName: '',
      width: 50,
      pinned: 'left',
      cellRenderer: (params: any) => {
        const isFav = params.value === 1;
        return (
          <IconButton
            size="small"
            onClick={() => handleToggleFavorite(params.data.id, params.value)}
            sx={{ color: isFav ? 'warning.main' : 'text.disabled' }}
          >
            <Star size={16} fill={isFav ? 'currentColor' : 'none'} />
          </IconButton>
        );
      },
      sortable: false,
    },
    { field: 'student_id', headerName: 'Student ID', width: 120, filter: true },
    { field: 'name', headerName: 'Student Name ( ವಿದ್ಯಾರ್ಥಿಯ ಹೆಸರು )', width: 180, filter: true, fontWeight: 'bold' },
    { field: 'school', headerName: 'School Name, Address and Phone Number ( ಶಾಲೆಯ ಹೆಸರು, ವಿಳಾಸ ಮತ್ತು ದೂರವಾಣಿ ಸಂಖ್ಯೆ )', width: 220, filter: true },
    { field: 'class', headerName: 'Class & Section ( ತರಗತಿ ಮತ್ತು ವಿಭಾಗ )', width: 140, filter: true },
    { field: 'section', headerName: 'Section ( ವಿಭಾಗ )', width: 110, filter: true },
    { field: 'mobile', headerName: 'Parent Whatsapp Number ( ಪೋಷಕರ ವಾಟ್ಸಾಪ್ ಸಂಖ್ಯೆ )', width: 170 },
    {
      field: 'payment_status',
      headerName: 'Payment Status ( ಪಾವತಿ ಸ್ಥಿತಿ )',
      width: 150,
      cellRenderer: (params: any) => {
        const val = params.value || 'Pending';
        let color: 'success' | 'warning' | 'error' = 'error';
        if (val === 'Paid') color = 'success';
        if (val === 'Partial') color = 'warning';
        return <Chip label={val} size="small" color={color} sx={{ fontWeight: 600 }} />;
      },
    },
    {
      field: 'balance_amount',
      headerName: 'Balance Due',
      width: 120,
      valueFormatter: (params: any) => `₹${params.value || 0}`,
      type: 'numericColumn',
    },
    {
      headerName: 'Actions',
      width: 140,
      pinned: 'right',
      cellRenderer: (params: any) => (
        <Box sx={{ display: 'flex', gap: 0.5, alignItems: 'center', height: '100%' }}>
          <IconButton
            size="small"
            color="primary"
            onClick={() => onNavigate('student-details', params.data.id)}
            title="View Details"
          >
            <Eye size={15} />
          </IconButton>
          <IconButton
            size="small"
            color="secondary"
            onClick={() => onNavigate('student-details', params.data.id)} // Details has Edit UI
            title="Edit"
          >
            <Edit3 size={15} />
          </IconButton>
          <IconButton
            size="small"
            color="error"
            onClick={() => handleDeleteStudent(params.data.id)}
            title="Delete"
          >
            <Trash2 size={15} />
          </IconButton>
        </Box>
      ),
      sortable: false,
    },
  ], [students]);

  const gridOptions = {
    rowSelection: 'multiple' as const,
    animateRows: true,
    pagination: true,
    paginationPageSize: 20,
    domLayout: 'normal' as const,
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', width: '100%', gap: 3 }}>
      {/* Top Header Panel */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 3 }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
          <Typography variant="h4" sx={{ fontWeight: 800, mb: 1 }}>
            Student Management
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Query, filter, edit records, and trigger bulk updates or exports instantly.
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', justifyContent: 'flex-end', alignSelf: 'center' }}>
          <Button
            variant="outlined"
            startIcon={<SlidersHorizontal size={16} />}
            onClick={() => setFilterDrawerOpen(!filterDrawerOpen)}
          >
            {filterDrawerOpen ? 'Hide Filters' : 'Show Filters'}
          </Button>

          <Button
            variant="contained"
            color="primary"
            startIcon={<Plus size={16} />}
            onClick={() => onNavigate('student-details', 'new')}
          >
            Add Student
          </Button>

          <Button
            variant="contained"
            color="success"
            startIcon={<Download size={16} />}
            onClick={handleExportFiltered}
          >
            Export All Filtered
          </Button>

          <Button onClick={() => toast.success('Test Button Clicked!')}>
            Test Button
          </Button>
        </Box>
      </Box>

      {/* Main Content Pane */}
      <Box sx={{ display: 'flex', flexGrow: 1, overflow: 'hidden' }}>
        {/* Filters Sidebar */}
        <Collapse in={filterDrawerOpen} orientation="horizontal">
          <Box
            sx={{
              width: 320,
              height: '100%',
              borderRight: `1px solid`,
              borderColor: 'divider',
              display: 'flex',
              flexDirection: 'column',
              backgroundColor: 'background.paper',
            }}
          >
            {/* Header */}
            <Box sx={{ p: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: `1px solid`, borderColor: 'divider' }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 1 }}>
                <Filter size={18} /> Advanced Filters
              </Typography>
              <Button size="small" variant="text" onClick={() => dispatch(clearFilters())}>
                Clear
              </Button>
            </Box>

            {/* Presets List */}
            {presets.length > 0 && (
              <Box sx={{ p: 3, borderBottom: `1px solid`, borderColor: 'divider' }}>
                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, mb: 1, display: 'block' }}>
                  SAVED PRESETS
                </Typography>
                <Box sx={{ display: 'flex', gap: 0.75, flexWrap: 'wrap' }}>
                  {presets.map((preset) => (
                    <Chip
                      key={preset.id}
                      label={preset.preset_name}
                      size="small"
                      color={selectedPresetId === preset.id ? 'primary' : 'default'}
                      onClick={() => handleApplyPreset(preset)}
                      onDelete={(e) => handleDeletePreset(e, preset.id)}
                      sx={{ cursor: 'pointer' }}
                    />
                  ))}
                </Box>
              </Box>
            )}

            {/* Filter Inputs Container */}
            <Box sx={{ flexGrow: 1, overflowY: 'auto', p: 3, display: 'flex', flexDirection: 'column', gap: 3 }}>
              {/* Global search */}
              <TextField
                label="Global Search"
                placeholder="Name, ID, Village..."
                size="small"
                value={activeFilters.search || ''}
                onChange={(e) => dispatch(setFilterValue({ key: 'search', value: e.target.value }))}
                slotProps={{
                  input: {
                    startAdornment: <Search size={16} style={{ marginRight: 8, color: 'gray' }} />,
                  }
                }}
              />

              {/* School */}
              <FormControl size="small" fullWidth>
                <InputLabel>School</InputLabel>
                <Select
                  value={activeFilters.school || ''}
                  onChange={(e) => dispatch(setFilterValue({ key: 'school', value: e.target.value }))}
                  label="School"
                >
                  <MenuItem value=""><em>-- All Schools --</em></MenuItem>
                  {uniqueValues.schools.map((item) => (
                    <MenuItem key={item} value={item}>{item}</MenuItem>
                  ))}
                </Select>
              </FormControl>

              {/* Class & Section */}
              <Grid container spacing={1.5}>
                <Grid size={6}>
                  <FormControl size="small" fullWidth>
                    <InputLabel>Class</InputLabel>
                    <Select
                      value={activeFilters.class || ''}
                      onChange={(e) => dispatch(setFilterValue({ key: 'class', value: e.target.value }))}
                      label="Class"
                    >
                      <MenuItem value=""><em>-- All --</em></MenuItem>
                      {uniqueValues.classes.map((item) => (
                        <MenuItem key={item} value={item}>{item}</MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid size={6}>
                  <FormControl size="small" fullWidth>
                    <InputLabel>Section</InputLabel>
                    <Select
                      value={activeFilters.section || ''}
                      onChange={(e) => dispatch(setFilterValue({ key: 'section', value: e.target.value }))}
                      label="Section"
                    >
                      <MenuItem value=""><em>-- All --</em></MenuItem>
                      {uniqueValues.sections.map((item) => (
                        <MenuItem key={item} value={item}>{item}</MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>

              {/* Payment status */}
              <FormControl size="small" fullWidth>
                <InputLabel>Payment Status</InputLabel>
                <Select
                  value={activeFilters.payment_status || ''}
                  onChange={(e) => dispatch(setFilterValue({ key: 'payment_status', value: e.target.value }))}
                  label="Payment Status"
                >
                  <MenuItem value=""><em>-- All --</em></MenuItem>
                  <MenuItem value="Paid">Paid</MenuItem>
                  <MenuItem value="Partial">Partial</MenuItem>
                  <MenuItem value="Pending">Pending</MenuItem>
                </Select>
              </FormControl>

              {/* Address details */}
              <FormControl size="small" fullWidth>
                <InputLabel>District</InputLabel>
                <Select
                  value={activeFilters.district || ''}
                  onChange={(e) => dispatch(setFilterValue({ key: 'district', value: e.target.value }))}
                  label="District"
                >
                  <MenuItem value=""><em>-- All --</em></MenuItem>
                  {uniqueValues.districts.map((item) => (
                    <MenuItem key={item} value={item}>{item}</MenuItem>
                  ))}
                </Select>
              </FormControl>

              <FormControl size="small" fullWidth>
                <InputLabel>Taluk</InputLabel>
                <Select
                  value={activeFilters.taluk || ''}
                  onChange={(e) => dispatch(setFilterValue({ key: 'taluk', value: e.target.value }))}
                  label="Taluk"
                >
                  <MenuItem value=""><em>-- All --</em></MenuItem>
                  {uniqueValues.taluks.map((item) => (
                    <MenuItem key={item} value={item}>{item}</MenuItem>
                  ))}
                </Select>
              </FormControl>

              <FormControl size="small" fullWidth>
                <InputLabel>Village</InputLabel>
                <Select
                  value={activeFilters.village || ''}
                  onChange={(e) => dispatch(setFilterValue({ key: 'village', value: e.target.value }))}
                  label="Village"
                >
                  <MenuItem value=""><em>-- All --</em></MenuItem>
                  {uniqueValues.villages.map((item) => (
                    <MenuItem key={item} value={item}>{item}</MenuItem>
                  ))}
                </Select>
              </FormControl>

              {/* Document Checkbox Queries */}
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, mt: 1 }}>
                DOCUMENTS STATUS
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={activeFilters.has_aadhaar === 1}
                      onChange={(e) => dispatch(setFilterValue({ key: 'has_aadhaar', value: e.target.checked ? 1 : undefined }))}
                      // size="small"
                    />
                  }
                  label={<Typography variant="body2">Aadhaar Submitted</Typography>}
                />
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={activeFilters.has_birth_certificate === 1}
                      onChange={(e) => dispatch(setFilterValue({ key: 'has_birth_certificate', value: e.target.checked ? 1 : undefined }))}
                      // size="small"
                    />
                  }
                  label={<Typography variant="body2">Birth Cert. Submitted</Typography>}
                />
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={activeFilters.has_fee_receipt === 1}
                      onChange={(e) => dispatch(setFilterValue({ key: 'has_fee_receipt', value: e.target.checked ? 1 : undefined }))}
                      // size="small"
                    />
                  }
                  label={<Typography variant="body2">Fee Receipt Submitted</Typography>}
                />
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={activeFilters.has_profile_photo === 1}
                      onChange={(e) => dispatch(setFilterValue({ key: 'has_profile_photo', value: e.target.checked ? 1 : undefined }))}
                      // size="small"
                    />
                  }
                  label={<Typography variant="body2">Photo Uploaded</Typography>}
                />
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={activeFilters.is_favorite === 1}
                      onChange={(e) => dispatch(setFilterValue({ key: 'is_favorite', value: e.target.checked ? 1 : undefined }))}
                      // size="small"
                    />
                  }
                  label={<Typography variant="body2" sx={{ fontWeight: 600, color: 'warning.main' }}>Pinned Favorites</Typography>}
                />
              </Box>
            </Box>

            {/* Bottom Actions */}
            <Box sx={{ p: 2, borderTop: `1px solid`, borderColor: 'divider' }}>
              <Button
                variant="outlined"
                fullWidth
                startIcon={<Save size={16} />}
                onClick={() => setPresetSaveDialogOpen(true)}
              >
                Save Preset
              </Button>
            </Box>
          </Box>
        </Collapse>

        {/* AG Grid Table Container */}
        <Box sx={{ flexGrow: 1, p: 3, display: 'flex', flexDirection: 'column', gap: 2, height: '100%', overflow: 'hidden' }}>
          {/* Active Preset Banner */}
          {selectedPresetId && (
            <Alert
              severity="success"
              action={
                <IconButton size="small" color="inherit" onClick={() => dispatch(clearFilters())}>
                  <X size={16} />
                </IconButton>
              }
            >
              Viewing Filter Preset: <strong>{presets.find(p => p.id === selectedPresetId)?.preset_name}</strong>
            </Alert>
          )}

          {/* Bulk Action Toolbar */}
          {selectedIds.length > 0 && (
            <Paper variant="outlined" sx={{ p: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2, bgcolor: 'primary.light', borderColor: 'primary.main', borderRadius: 2 }}>
              <Typography variant="body2" sx={{ fontWeight: 600, color: 'primary.contrastText' }}>
                {selectedIds.length} Students Selected
              </Typography>
              <Box sx={{ display: 'flex', gap: 2 }}>
                <Button
                  variant="contained"
                  color="secondary"
                  size="small"
                  startIcon={<DollarSign size={14} />}
                  onClick={() => setBulkPaymentDialogOpen(true)}
                >
                  Update Payment
                </Button>
                <Button
                  variant="contained"
                  color="secondary"
                  size="small"
                  startIcon={<GraduationCap size={14} />}
                  onClick={() => setBulkClassDialogOpen(true)}
                >
                  Update Class/Section
                </Button>
                <Button
                  variant="contained"
                  color="success"
                  size="small"
                  startIcon={<Download size={14} />}
                  onClick={handleExportSelected}
                >
                  Export Excel
                </Button>
                <Button
                  variant="contained"
                  color="error"
                  size="small"
                  startIcon={<Trash2 size={14} />}
                  onClick={handleBulkDelete}
                >
                  Delete
                </Button>
                <IconButton
                  size="small"
                  onClick={() => gridRef.current?.api.deselectAll()}
                  sx={{ color: 'white' }}
                >
                  <X size={16} />
                </IconButton>
              </Box>
            </Paper>
          )}

          {/* AG Grid Component */}
          <Box
            className={isDarkMode ? 'ag-theme-alpine-dark' : 'ag-theme-alpine'}
            sx={{ flexGrow: 1, width: '100%', height: '100%', borderRadius: 2, overflow: 'hidden' }}
          >
            <AgGridReact
              ref={gridRef}
              rowData={students}
              columnDefs={columnDefs}
              gridOptions={gridOptions}
              onSelectionChanged={handleSelectionChanged}
            />
          </Box>
        </Box>
      </Box>

      {/* Preset Save Name Dialog */}
      <Dialog open={presetSaveDialogOpen} onClose={() => setPresetSaveDialogOpen(false)}>
        <DialogTitle>Save Current Filters as Preset</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Preset Name"
            fullWidth
            variant="standard"
            value={newPresetName}
            onChange={(e) => setNewPresetName(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPresetSaveDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleSavePreset} variant="contained">Save</Button>
        </DialogActions>
      </Dialog>

      {/* Bulk Payment Dialog */}
      <Dialog open={bulkPaymentDialogOpen} onClose={() => setBulkPaymentDialogOpen(false)}>
        <DialogTitle>Bulk Update Payment Status</DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pt: 2, minWidth: 320 }}>
          <TextField
            label="Paid Amount"
            type="number"
            value={bulkPayment.paid}
            onChange={(e) => setBulkPayment(prev => ({ ...prev, paid: parseFloat(e.target.value) || 0 }))}
            fullWidth
            size="small"
          />
          <TextField
            label="Balance Due"
            type="number"
            value={bulkPayment.balance}
            onChange={(e) => setBulkPayment(prev => ({ ...prev, balance: parseFloat(e.target.value) || 0 }))}
            fullWidth
            size="small"
          />
          <FormControl fullWidth size="small">
            <InputLabel>Payment Status</InputLabel>
            <Select
              value={bulkPayment.status}
              onChange={(e) => setBulkPayment(prev => ({ ...prev, status: e.target.value }))}
              label="Payment Status"
            >
              <MenuItem value="Paid">Paid</MenuItem>
              <MenuItem value="Partial">Partial</MenuItem>
              <MenuItem value="Pending">Pending</MenuItem>
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setBulkPaymentDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleBulkPaymentUpdate} variant="contained">Apply Updates</Button>
        </DialogActions>
      </Dialog>

      {/* Bulk Class/Section Dialog */}
      <Dialog open={bulkClassDialogOpen} onClose={() => setBulkClassDialogOpen(false)}>
        <DialogTitle>Bulk Update Class & Section</DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pt: 2, minWidth: 320 }}>
          <TextField
            label="Class / Standard"
            placeholder="E.g., 10th Standard"
            value={bulkClass.class}
            onChange={(e) => setBulkClass(prev => ({ ...prev, class: e.target.value }))}
            fullWidth
            size="small"
          />
          <TextField
            label="Section"
            placeholder="E.g., B Section"
            value={bulkClass.section}
            onChange={(e) => setBulkClass(prev => ({ ...prev, section: e.target.value }))}
            fullWidth
            size="small"
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setBulkClassDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleBulkClassUpdate} variant="contained">Apply Updates</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};
