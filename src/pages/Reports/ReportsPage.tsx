import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  TableContainer,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Paper,
  Chip,
  Button,
  IconButton,
  Divider,
  useTheme,
  Skeleton,
} from '../../components/plain-ui';
import { BarChart3, Receipt, Eye, FileText, Landmark, ShieldCheck } from 'lucide-react';
import { useAppDispatch } from '../../redux/store';
import { setAllFilters } from '../../redux/filtersSlice';

interface ReportsPageProps {
  onNavigate: (page: string, params?: any) => void;
}

interface SchoolReport {
  school: string;
  count: number;
  paid: number;
  balance: number;
  missingAadhaar: number;
  missingBirth: number;
  missingReceipt: number;
}

interface ClassReport {
  className: string;
  count: number;
  paid: number;
  balance: number;
}

export const ReportsPage: React.FC<ReportsPageProps> = ({ onNavigate }) => {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const [loading, setLoading] = useState(true);
  const [schoolReports, setSchoolReports] = useState<SchoolReport[]>([]);
  const [classReports, setClassReports] = useState<ClassReport[]>([]);

  const generateReports = async () => {
    try {
      setLoading(true);
      const result = await window.electronAPI.queryStudents({ limit: 10000 });
      const students = result.students;

      // Group by School
      const schoolsMap: Record<string, SchoolReport> = {};
      // Group by Class
      const classMap: Record<string, ClassReport> = {};

      students.forEach((s) => {
        const schoolKey = s.school || 'Unspecified School';
        const classKey = s.class || 'Unspecified Class';

        // Initialize School Report
        if (!schoolsMap[schoolKey]) {
          schoolsMap[schoolKey] = {
            school: schoolKey,
            count: 0,
            paid: 0,
            balance: 0,
            missingAadhaar: 0,
            missingBirth: 0,
            missingReceipt: 0,
          };
        }
        schoolsMap[schoolKey].count++;
        schoolsMap[schoolKey].paid += s.paid_amount || 0;
        schoolsMap[schoolKey].balance += s.balance_amount || 0;
        if (s.has_aadhaar === 0) schoolsMap[schoolKey].missingAadhaar++;
        if (s.has_birth_certificate === 0) schoolsMap[schoolKey].missingBirth++;
        if (s.has_fee_receipt === 0) schoolsMap[schoolKey].missingReceipt++;

        // Initialize Class Report
        if (!classMap[classKey]) {
          classMap[classKey] = {
            className: classKey,
            count: 0,
            paid: 0,
            balance: 0,
          };
        }
        classMap[classKey].count++;
        classMap[classKey].paid += s.paid_amount || 0;
        classMap[classKey].balance += s.balance_amount || 0;
      });

      setSchoolReports(Object.values(schoolsMap).sort((a, b) => b.count - a.count));
      setClassReports(Object.values(classMap).sort((a, b) => b.count - a.count));
    } catch (e) {
      console.error('Failed to generate report summaries:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    generateReports();
  }, []);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  // Shortcut function: click report item to view filtered students list
  const handleViewFilteredStudents = (filterParams: any) => {
    dispatch(setAllFilters(filterParams));
    onNavigate('students');
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', gap: 4 }}>
      {/* Title */}
      <Box>
        <Typography variant="h4" sx={{ fontWeight: 800, mb: 1 }}>
          Reports & Compliance
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Overview of financial collection summaries and document verification compliance audit logs.
        </Typography>
      </Box>

      {/* Grid containing School reports and Document audits */}
      <Grid container spacing={4}>
        {/* School Financial Summary */}
        <Grid size={12}>
          <Card>
            <CardContent sx={{ p: 4 }}>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
                <Landmark size={20} color={theme.palette.primary.main} /> Financial Summary (By School)
              </Typography>
              <Divider sx={{ mb: 2 }} />

              {loading ? (
                <Skeleton variant="rectangular" height={220} />
              ) : schoolReports.length === 0 ? (
                <Typography variant="body2" color="text.secondary" align="center">No data available.</Typography>
              ) : (
                <TableContainer component={Paper} variant="outlined" sx={{ border: 'none' }}>
                  <Table size="medium">
                    <TableHead>
                      <TableRow sx={{ bgcolor: 'action.selected' }}>
                        <TableCell sx={{ fontWeight: 700 }}>School Name</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 700 }}>Students</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 700 }}>Total Collected</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 700 }}>Pending Balance</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 700 }}>Payment Completion</TableCell>
                        <TableCell align="center" sx={{ fontWeight: 700 }}>Action</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {schoolReports.map((report, idx) => {
                        const total = report.paid + report.balance || 1;
                        const percentage = Math.round((report.paid / total) * 100);
                        return (
                          <TableRow key={idx} hover>
                            <TableCell sx={{ fontWeight: 600 }}>{report.school}</TableCell>
                            <TableCell align="right">{report.count}</TableCell>
                            <TableCell align="right" sx={{ color: 'success.main', fontWeight: 600 }}>
                              {formatCurrency(report.paid)}
                            </TableCell>
                            <TableCell align="right" sx={{ color: 'warning.main', fontWeight: 600 }}>
                              {formatCurrency(report.balance)}
                            </TableCell>
                            <TableCell align="right">
                              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 1 }}>
                                <Typography variant="body2" sx={{ fontWeight: 600 }}>{percentage}%</Typography>
                                <Chip
                                  size="small"
                                  label={percentage === 100 ? 'Fully Settled' : 'Pending Due'}
                                  color={percentage === 100 ? 'success' : percentage > 50 ? 'warning' : 'error'}
                                  sx={{ fontSize: '0.75rem', height: 20 }}
                                />
                              </Box>
                            </TableCell>
                            <TableCell align="center">
                              <Button
                                size="small"
                                variant="text"
                                startIcon={<Eye />}
                                onClick={() => handleViewFilteredStudents({ school: report.school })}
                              >
                                View List
                              </Button>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Left Col: Class Report */}
        <Grid size={{xs: 12, md: 5}}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: 4 }}>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
                <Receipt size={20} color={theme.palette.secondary.main} /> Financials (By Class)
              </Typography>
              <Divider sx={{ mb: 2 }} />

              {loading ? (
                <Skeleton variant="rectangular" height={220} />
              ) : classReports.length === 0 ? (
                <Typography variant="body2" color="text.secondary" align="center">No data available.</Typography>
              ) : (
                <TableContainer component={Paper} variant="outlined" sx={{ border: 'none', maxHeight: 380, overflowY: 'auto' }}>
                  <Table size="small">
                    <TableHead>
                      <TableRow sx={{ bgcolor: 'action.selected' }}>
                        <TableCell sx={{ fontWeight: 700 }}>Class</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 700 }}>Students</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 700 }}>Due Balance</TableCell>
                        <TableCell align="center" sx={{ fontWeight: 700 }}>Action</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {classReports.map((report, idx) => (
                        <TableRow key={idx} hover>
                          <TableCell sx={{ fontWeight: 600 }}>{report.className}</TableCell>
                          <TableCell align="right">{report.count}</TableCell>
                          <TableCell align="right" sx={{ color: 'warning.main', fontWeight: 600 }}>
                            {formatCurrency(report.balance)}
                          </TableCell>
                          <TableCell align="center">
                            <IconButton
                              size="small"
                              color="primary"
                              onClick={() => handleViewFilteredStudents({ class: report.className })}
                              title="View Class Students"
                            >
                              <Eye size={14} />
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
        </Grid>

        {/* Right Col: Document compliance matrix */}
        <Grid size={{xs: 12, md: 7}}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: 4 }}>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
                <ShieldCheck size={20} color="green" /> Documents Compliance Auditor
              </Typography>
              <Divider sx={{ mb: 2 }} />

              {loading ? (
                <Skeleton variant="rectangular" height={220} />
              ) : schoolReports.length === 0 ? (
                <Typography variant="body2" color="text.secondary" align="center">No data available.</Typography>
              ) : (
                <TableContainer component={Paper} variant="outlined" sx={{ border: 'none' }}>
                  <Table size="small">
                    <TableHead>
                      <TableRow sx={{ bgcolor: 'action.selected' }}>
                        <TableCell sx={{ fontWeight: 700 }}>School Name</TableCell>
                        <TableCell align="center" sx={{ fontWeight: 700, color: 'warning.dark' }}>Missing Aadhaar</TableCell>
                        <TableCell align="center" sx={{ fontWeight: 700, color: 'error.dark' }}>Missing Birth Cert.</TableCell>
                        <TableCell align="center" sx={{ fontWeight: 700, color: 'primary.dark' }}>Missing Fee Rcpt.</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {schoolReports.map((report, idx) => (
                        <TableRow key={idx} hover>
                          <TableCell sx={{ fontWeight: 600 }}>{report.school}</TableCell>
                          <TableCell align="center">
                            {report.missingAadhaar > 0 ? (
                              <Button
                                size="small"
                                color="warning"
                                variant="outlined"
                                sx={{ py: 0.25, fontSize: '0.75rem', borderRadius: 1.5 }}
                                onClick={() => handleViewFilteredStudents({ school: report.school, has_aadhaar: 0 })}
                              >
                                {report.missingAadhaar} students
                              </Button>
                            ) : (
                              <Chip label="100% Verified" size="small" color="success" sx={{ fontSize: '0.75rem', height: 20 }} />
                            )}
                          </TableCell>
                          <TableCell align="center">
                            {report.missingBirth > 0 ? (
                              <Button
                                size="small"
                                color="error"
                                variant="outlined"
                                sx={{ py: 0.25, fontSize: '0.75rem', borderRadius: 1.5 }}
                                onClick={() => handleViewFilteredStudents({ school: report.school, has_birth_certificate: 0 })}
                              >
                                {report.missingBirth} students
                              </Button>
                            ) : (
                              <Chip label="100% Verified" size="small" color="success" sx={{ fontSize: '0.75rem', height: 20 }} />
                            )}
                          </TableCell>
                          <TableCell align="center">
                            {report.missingReceipt > 0 ? (
                              <Button
                                size="small"
                                color="primary"
                                variant="outlined"
                                sx={{ py: 0.25, fontSize: '0.75rem', borderRadius: 1.5 }}
                                onClick={() => handleViewFilteredStudents({ school: report.school, has_fee_receipt: 0 })}
                              >
                                {report.missingReceipt} students
                              </Button>
                            ) : (
                              <Chip label="100% Verified" size="small" color="success" sx={{ fontSize: '0.75rem', height: 20 }} />
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};
