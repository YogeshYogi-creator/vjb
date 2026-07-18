import React, { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  Grid,
  Typography,
  Box,
  LinearProgress,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Button,
  useTheme,
  Skeleton,
} from "../../components/plain-ui";
import {
  Users,
  CircleDollarSign,
  TrendingDown,
  FileSpreadsheet,
  AlertCircle,
  ShieldAlert,
  ArrowRight,
  Activity,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import type { DBStats, ActivityLog } from "../../../electron/preload";

interface DashboardPageProps {
  onNavigate: (page: string, params?: any) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ onNavigate }) => {
  const theme = useTheme();
  const [stats, setStats] = useState<DBStats | null>(null);
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [chartData, setChartData] = useState<any[]>([]);
  const [paymentData, setPaymentData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const dbStats = await window.electronAPI.getStats();
      setStats(dbStats);

      const dbLogs = await window.electronAPI.getActivityLogs();
      setLogs(dbLogs.slice(0, 5));

      // Fetch dynamic demographics for charts
      // We will do a query to get class counts and payment statuses
      const allResult = await window.electronAPI.queryStudents({
        limit: 10000,
      });
      const students = allResult.students;

      // Group by Class
      const classMap: Record<string, number> = {};
      const payMap: Record<string, number> = {
        Paid: 0,
        Partial: 0,
        Pending: 0,
      };

      students.forEach((s) => {
        const c = s.class || "Unknown";
        classMap[c] = (classMap[c] || 0) + 1;

        const status = s.payment_status || "Pending";
        if (payMap[status] !== undefined) {
          payMap[status]++;
        }
      });

      const formattedClasses = Object.keys(classMap)
        .map((k) => ({ name: k, students: classMap[k] }))
        .sort((a, b) => b.students - a.students)
        .slice(0, 7);
      setChartData(formattedClasses);

      const formattedPayments = Object.keys(payMap).map((k) => ({
        name: k,
        value: payMap[k],
      }));
      setPaymentData(formattedPayments);
    } catch (err) {
      console.error("Failed to load dashboard data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const COLORS = [
    theme.palette.success.main,
    theme.palette.warning.main,
    theme.palette.error.main,
  ];

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        padding: 24,
        gap: 4,
      }}
    >
      {/* Title */}
      <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
        <Typography variant="h4" sx={{ fontWeight: 800, mb: 1 }}>
          Welcome back to VJB Docs
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Here is the summary of your organization's student records, document
          verification status, and financial details.
        </Typography>
      </Box>

      {/* KPI Cards */}
      <Grid container spacing={3}>
        {/* KPI 1 */}
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card sx={{ borderLeft: `4px solid ${theme.palette.primary.main}` }}>
            <CardContent sx={{ display: "flex", alignItems: "center", p: 3 }}>
              <Box
                sx={{
                  p: 1.5,
                  borderRadius: 2,
                  bgcolor: "primary.light",
                  color: "primary.main",
                  mr: 2,
                  display: "flex",
                }}
              >
                <Users size={24} />
              </Box>
              <Box>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ fontWeight: 600, display: "block" }}
                >
                  TOTAL STUDENTS
                </Typography>
                {loading ? (
                  <Skeleton width={80} height={40} />
                ) : (
                  <Typography
                    variant="h4"
                    sx={{ fontWeight: 750, fontFamily: "'Outfit', sans-serif" }}
                  >
                    {stats?.totalStudents}
                  </Typography>
                )}
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* KPI 2 */}
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card sx={{ borderLeft: `4px solid ${theme.palette.success.main}` }}>
            <CardContent sx={{ display: "flex", alignItems: "center", p: 3 }}>
              <Box
                sx={{
                  p: 1.5,
                  borderRadius: 2,
                  bgcolor: "success.light",
                  color: "success.main",
                  mr: 2,
                  display: "flex",
                }}
              >
                <CircleDollarSign size={24} />
              </Box>
              <Box>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ fontWeight: 600, display: "block" }}
                >
                  FEES COLLECTED
                </Typography>
                {loading ? (
                  <Skeleton width={120} height={40} />
                ) : (
                  <Typography
                    variant="h4"
                    sx={{ fontWeight: 750, fontFamily: "'Outfit', sans-serif" }}
                  >
                    {formatCurrency(stats?.totalPaid || 0)}
                  </Typography>
                )}
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* KPI 3 */}
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card sx={{ borderLeft: `4px solid ${theme.palette.warning.main}` }}>
            <CardContent sx={{ display: "flex", alignItems: "center", p: 3 }}>
              <Box
                sx={{
                  p: 1.5,
                  borderRadius: 2,
                  bgcolor: "warning.light",
                  color: "warning.main",
                  mr: 2,
                  display: "flex",
                }}
              >
                <TrendingDown size={24} />
              </Box>
              <Box>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ fontWeight: 600, display: "block" }}
                >
                  BALANCE PENDING
                </Typography>
                {loading ? (
                  <Skeleton width={120} height={40} />
                ) : (
                  <Typography
                    variant="h4"
                    sx={{ fontWeight: 750, fontFamily: "'Outfit', sans-serif" }}
                  >
                    {formatCurrency(stats?.totalBalance || 0)}
                  </Typography>
                )}
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* KPI 4 */}
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card
            sx={{ borderLeft: `4px solid ${theme.palette.secondary.main}` }}
          >
            <CardContent sx={{ display: "flex", alignItems: "center", p: 3 }}>
              <Box
                sx={{
                  p: 1.5,
                  borderRadius: 2,
                  bgcolor: "secondary.light",
                  color: "secondary.main",
                  mr: 2,
                  display: "flex",
                }}
              >
                <FileSpreadsheet size={24} />
              </Box>
              <Box>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ fontWeight: 600, display: "block" }}
                >
                  PENDING BALANCES
                </Typography>
                {loading ? (
                  <Skeleton width={100} height={40} />
                ) : (
                  <Typography
                    variant="h4"
                    sx={{ fontWeight: 750, fontFamily: "'Outfit', sans-serif" }}
                  >
                    {stats
                      ? Math.round(
                          (stats.totalBalance /
                            (stats.totalPaid + stats.totalBalance || 1)) *
                            100,
                        )
                      : 0}
                    %
                  </Typography>
                )}
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Main Charts & Widgets Section */}
      <Grid container spacing={3}>
        {/* Class distribution Bar Chart */}
        <Grid size={{ xs: 12, md: 7 }}>
          <Card sx={{ height: 420 }}>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 700 }}>
                Student Demographics (by Class)
              </Typography>
              {loading ? (
                <Skeleton
                  variant="rectangular"
                  height={320}
                  sx={{ borderRadius: 2 }}
                />
              ) : chartData.length === 0 ? (
                <Box
                  sx={{
                    height: 320,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Typography variant="body2" color="text.secondary">
                    No students in database. Upload Excel to begin.
                  </Typography>
                </Box>
              ) : (
                <ResponsiveContainer width="100%" height={320}>
                  <BarChart
                    data={chartData}
                    margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
                  >
                    <XAxis
                      dataKey="name"
                      stroke={theme.palette.text.secondary}
                      fontSize={12}
                    />
                    <YAxis
                      stroke={theme.palette.text.secondary}
                      fontSize={12}
                    />
                    <Tooltip cursor={{ fill: "rgba(0, 0, 0, 0.05)" }} />
                    <Bar
                      dataKey="students"
                      fill={theme.palette.primary.main}
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Payment Status Pie Chart */}
        <Grid size={{ xs: 12, md: 5 }}>
          <Card sx={{ height: 420 }}>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 700 }}>
                Payment Status Split
              </Typography>
              {loading ? (
                <Skeleton
                  variant="rectangular"
                  height={320}
                  sx={{ borderRadius: 2 }}
                />
              ) : stats?.totalStudents === 0 ? (
                <Box
                  sx={{
                    height: 320,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Typography variant="body2" color="text.secondary">
                    No payment data available.
                  </Typography>
                </Box>
              ) : (
                <Box
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                  }}
                >
                  <ResponsiveContainer width="100%" height={260}>
                    <PieChart>
                      <Pie
                        data={paymentData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {paymentData.map((entry, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={COLORS[index % COLORS.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend verticalAlign="bottom" height={36} />
                    </PieChart>
                  </ResponsiveContainer>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Missing Documentation Checklist Progress */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Card sx={{ height: 360, display: "flex", flexDirection: "column" }}>
            <CardContent sx={{ flexGrow: 1 }}>
              <Typography
                variant="h6"
                sx={{
                  mb: 2,
                  fontWeight: 700,
                  display: "flex",
                  alignItems: "center",
                  gap: 1,
                }}
              >
                <ShieldAlert size={20} color={theme.palette.warning.main} />{" "}
                Missing Documents Audit
              </Typography>

              {loading ? (
                <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                  <Skeleton height={40} />
                  <Skeleton height={40} />
                  <Skeleton height={40} />
                  <Skeleton height={40} />
                </Box>
              ) : !stats || stats.totalStudents === 0 ? (
                <Box
                  sx={{
                    height: 240,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Typography variant="body2" color="text.secondary">
                    No records found. Complete database details first.
                  </Typography>
                </Box>
              ) : (
                <Box
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 2.5,
                    mt: 1,
                  }}
                >
                  {/* Aadhaar Progress */}
                  <Box>
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        mb: 0.5,
                      }}
                    >
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>
                        Aadhaar Card (Missing)
                      </Typography>
                      <Typography
                        variant="body2"
                        color="warning.main"
                        sx={{ fontWeight: 600 }}
                      >
                        {stats.missingAadhaar} / {stats.totalStudents} students
                      </Typography>
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={(stats.missingAadhaar / stats.totalStudents) * 100}
                      color="warning"
                      sx={{ height: 8, borderRadius: 2 }}
                    />
                  </Box>

                  {/* Birth Certificate Progress */}
                  <Box>
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        mb: 0.5,
                      }}
                    >
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>
                        Birth Certificate (Missing)
                      </Typography>
                      <Typography
                        variant="body2"
                        color="error.main"
                        sx={{ fontWeight: 600 }}
                      >
                        {stats.missingBirthCertificate} / {stats.totalStudents}{" "}
                        students
                      </Typography>
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={
                        (stats.missingBirthCertificate / stats.totalStudents) *
                        100
                      }
                      color="error"
                      sx={{ height: 8, borderRadius: 2 }}
                    />
                  </Box>

                  {/* Fee Receipt Progress */}
                  <Box>
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        mb: 0.5,
                      }}
                    >
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>
                        Fee Receipt (Missing)
                      </Typography>
                      <Typography
                        variant="body2"
                        color="primary.main"
                        sx={{ fontWeight: 600 }}
                      >
                        {stats.missingFeeReceipt} / {stats.totalStudents}{" "}
                        students
                      </Typography>
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={
                        (stats.missingFeeReceipt / stats.totalStudents) * 100
                      }
                      color="primary"
                      sx={{ height: 8, borderRadius: 2 }}
                    />
                  </Box>

                  {/* Profile Photo Progress */}
                  <Box>
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        mb: 0.5,
                      }}
                    >
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>
                        Profile Photo (Missing)
                      </Typography>
                      <Typography
                        variant="body2"
                        color="secondary.main"
                        sx={{ fontWeight: 600 }}
                      >
                        {stats.missingPhoto} / {stats.totalStudents} students
                      </Typography>
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={(stats.missingPhoto / stats.totalStudents) * 100}
                      color="secondary"
                      sx={{ height: 8, borderRadius: 2 }}
                    />
                  </Box>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Recent Activity Log Widgets */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Card
            sx={{
              height: "100%",
              minHeight: 400,
              display: "flex",
              flexDirection: "column",
            }}
          >
            <CardContent
              sx={{
                flex: 1,
                overflow: "auto",
              }}
            >
              <Typography
                variant="h6"
                sx={{
                  mb: 2,
                  fontWeight: 700,
                  display: "flex",
                  alignItems: "center",
                  gap: 1,
                }}
              >
                <Activity size={20} />
                System Activity Logs
              </Typography>

              {loading ? (
                <Box display="flex" flexDirection="column" gap={1}>
                  <Skeleton height={50} />
                  <Skeleton height={50} />
                  <Skeleton height={50} />
                </Box>
              ) : logs.length === 0 ? (
                <Box
                  sx={{
                    height: "100%",
                    minHeight: 250,
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                >
                  <Typography color="text.secondary">
                    No activities logged yet.
                  </Typography>
                </Box>
              ) : (
                <List >
                  {logs.map((log) => (
                    <ListItem
                      key={log.id}
                      sx={{
                        px: 0,
                        py: 2,
                        marginTop: 10,
                        borderBottom: `1px solid ${theme.palette.divider}`,
                        alignItems: "flex-start",
                      }}
                    >
                      <Box
                        sx={{
                          display: "flex",
                          width: "100%",
                          paddingTop: "4px",
                          paddingBottom: "4px",
                          // gap: 2,
                        }}
                      >
                        {/* Icon */}
                        <Box
                          sx={{
                            width: 32,
                            display: "flex",
                            justifyContent: "center",
                            alignItems: "flex-start",
                            flexShrink: 0,
                          }}
                        >
                          <AlertCircle size={18} />
                        </Box>

                        {/* Content */}
                        <Box
                          sx={{
                            flex: 1,
                            display: "flex",
                            flexDirection: "column",
                            gap: 0.5,
                          }}
                        >
                          <Typography variant="body2" fontWeight={500}>
                            {log.details}
                          </Typography>

                          <Box
                            sx={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                              flexWrap: "wrap",
                              gap: 1,
                            }}
                          >
                            <Typography
                              variant="caption"
                              color="text.secondary"
                            >
                              Action: {log.action}
                            </Typography>

                            <Typography
                              variant="caption"
                              color="text.secondary"
                            >
                              {new Date(log.timestamp).toLocaleString()}
                            </Typography>
                          </Box>
                        </Box>
                      </Box>
                    </ListItem>
                  ))}
                </List>
              )}
            </CardContent>

            <Box
              sx={{
                p: 2,
                borderTop: `1px solid ${theme.palette.divider}`,
                display: "flex",
                justifyContent: "flex-end",
              }}
            >
              <Button
                size="small"
                endIcon={<ArrowRight size={14} />}
                onClick={() => onNavigate("settings")}
              >
                View System Settings
              </Button>
            </Box>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};
