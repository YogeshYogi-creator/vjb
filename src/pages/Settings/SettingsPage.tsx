import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Button,
  FormControlLabel,
  Switch,
  Divider,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  useTheme,
  Paper,
  TableContainer,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Stack,
} from '../../components/plain-ui';
import {
  Settings,
  Database,
  Moon,
  Sun,
  ShieldAlert,
  Download,
  UploadCloud,
  RefreshCcw,
  Activity
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAppDispatch, useAppSelector } from '../../redux/store';
import { toggleTheme } from '../../redux/themeSlice';
import type { ActivityLog } from '../../../electron/preload';

export const SettingsPage: React.FC = () => {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const isDarkMode = useAppSelector((state) => state.theme.mode) === 'dark';

  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [resetDialogOpen, setResetDialogOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const fetchActivityLogs = async () => {
    try {
      const activityLogs = await window.electronAPI.getActivityLogs();
      setLogs(activityLogs);
    } catch (e) {
      console.error('Failed to load logs:', e);
    }
  };

  useEffect(() => {
    fetchActivityLogs();
  }, []);

  const handleBackup = async () => {
    try {
      toast.loading('Creating database backup...');
      const path = await window.electronAPI.backupDatabase();
      toast.dismiss();
      if (path) {
        toast.success(`Backup created successfully!\nSaved to: ${path.split('\\').pop()}`);
        fetchActivityLogs();
      } else {
        toast.error('Backup failed.');
      }
    } catch (err: any) {
      toast.dismiss();
      toast.error(`Error backing up database: ${err.message}`);
    }
  };

  const handleRestore = async () => {
    if (confirm('Are you sure you want to restore a database backup? This will overwrite all current records.')) {
      try {
        toast.loading('Restoring database backup...');
        const ok = await window.electronAPI.restoreDatabase();
        toast.dismiss();
        if (ok) {
          toast.success('Database restored successfully! Reloading...');
          setTimeout(() => {
            window.location.reload();
          }, 1000);
        } else {
          toast.error('Restore cancelled or failed.');
        }
      } catch (err: any) {
        toast.dismiss();
        toast.error(`Restore failed: ${err.message}`);
      }
    }
  };

  const handleResetSystem = async () => {
    try {
      setLoading(true);
      const ok = await window.electronAPI.clearAllData();
      if (ok) {
        toast.success('All student records and upload histories cleared successfully.');
        setResetDialogOpen(false);
        fetchActivityLogs();
      } else {
        toast.error('Failed to clear database.');
      }
    } catch (err: any) {
      toast.error(`Wipe failed: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', gap: 4 }}>
      {/* Title */}
      <Box>
        <Typography variant="h4" sx={{ fontWeight: 800, mb: 1 }}>
          Settings & Utilities
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Configure preferences, manage local SQLite database storage backups, and view audit events.
        </Typography>
      </Box>

      <Grid container spacing={4}>
        {/* Left Column: Config Panel */}
        <Grid size={{xs: 12, md: 6}}>
          <Stack spacing={4}>
            {/* Preferences */}
            <Card>
              <CardContent sx={{ p: 4 }}>
                <Typography variant="h6" sx={{ fontWeight: 700, mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Settings size={18} /> Application Preferences
                </Typography>
                <Divider sx={{ mb: 2 }} />

                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', py: 1 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    {isDarkMode ? <Moon size={20} /> : <Sun size={20} />}
                    <Box>
                      <Typography variant="body1" sx={{ fontWeight: 600 }}>Appearance Mode</Typography>
                      <Typography variant="caption" color="text.secondary">Toggles light/dark visual theme</Typography>
                    </Box>
                  </Box>
                  <FormControlLabel
                    control={
                      <Switch checked={isDarkMode} onChange={() => dispatch(toggleTheme())} />
                    }
                    label=""
                  />
                </Box>
              </CardContent>
            </Card>

            {/* SQLite Management */}
            <Card>
              <CardContent sx={{ p: 4 }}>
                <Typography variant="h6" sx={{ fontWeight: 700, mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Database size={18} /> SQLite Database Administration
                </Typography>
                <Divider sx={{ mb: 2 }} />
                
                <Typography variant="body2" color="text.secondary" component="p">
                  VJB Docs stores your data in a local SQLite file in your user directories. You can backup, restore, or wipe this database here.
                </Typography>

                <Stack spacing={2} sx={{ mt: 1 }}>
                  <Button
                    variant="outlined"
                    startIcon={<Download size={16} />}
                    onClick={handleBackup}
                    fullWidth
                  >
                    Backup SQLite Database
                  </Button>
                  <Button
                    variant="outlined"
                    startIcon={<UploadCloud size={16} />}
                    onClick={handleRestore}
                    fullWidth
                  >
                    Restore Backup File
                  </Button>
                  
                  <Divider sx={{ my: 1 }} />
                  
                  <Button
                    variant="contained"
                    color="error"
                    startIcon={<ShieldAlert size={16} />}
                    onClick={() => setResetDialogOpen(true)}
                    fullWidth
                  >
                    Wipe Database (Reset System)
                  </Button>
                </Stack>
              </CardContent>
            </Card>
          </Stack>
        </Grid>

        {/* Right Column: Activity Logs Audit */}
        <Grid size={{xs: 12, md: 6}}>
          <Card sx={{ height: 480, display: 'flex', flexDirection: 'column' }}>
            <CardContent sx={{ flexGrow: 1, overflowY: 'auto' }}>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
                <Activity size={18} /> System Audit Trails
              </Typography>
              <Divider sx={{ mb: 2 }} />

              {logs.length === 0 ? (
                <Box sx={{ py: 6, textAlign: 'center' }}>
                  <Typography variant="body2" color="text.secondary">No events logged.</Typography>
                </Box>
              ) : (
                <TableContainer component={Paper} variant="outlined" sx={{ border: 'none', height: 350, overflowY: 'auto' }}>
                  <Table size="small" stickyHeader>
                    <TableHead>
                      <TableRow>
                        <TableCell sx={{ fontWeight: 700 }}>Log Event</TableCell>
                        <TableCell sx={{ fontWeight: 700 }} align="right">Time</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {logs.map((log) => (
                        <TableRow key={log.id} hover>
                          <TableCell sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
                            <Typography variant="body2" sx={{ fontWeight: 600 }}>
                              {log.details}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              Action: {log.action}
                            </Typography>
                          </TableCell>
                          <TableCell align="right" sx={{ whiteSpace: 'nowrap', verticalAlign: 'top' }}>
                            <Typography variant="caption" color="text.secondary">
                              {new Date(log.timestamp).toLocaleString()}
                            </Typography>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </CardContent>
            <Box sx={{ p: 2, borderTop: `1px solid ${theme.palette.divider}`, display: 'flex', justifyContent: 'flex-end' }}>
              <Button size="small" startIcon={<RefreshCcw />} onClick={fetchActivityLogs}>
                Refresh Logs
              </Button>
            </Box>
          </Card>
        </Grid>
      </Grid>

      {/* Safety System Reset Dialog */}
      <Dialog open={resetDialogOpen} onClose={() => setResetDialogOpen(false)}>
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'error.main' }}>
          <ShieldAlert size={24} /> CRITICAL: Confirm Reset
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" component="p">
            You are about to delete ALL student profiles, payment details, uploaded files history, and audit logs.
          </Typography>
          <Typography variant="body2" sx={{ fontWeight: 700, color: 'error.main' }}>
            This operation cannot be undone. Do you want to proceed?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setResetDialogOpen(false)} disabled={loading}>Cancel</Button>
          <Button onClick={handleResetSystem} variant="contained" color="error" disabled={loading}>
            Yes, Wipe System
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};
