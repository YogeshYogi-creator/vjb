import { useState, useEffect } from 'react';
import {
  Box,
  Button,
  IconButton,
  Link,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  Drawer,
  AppBar,
  Toolbar,
  Breadcrumbs,
} from './components/plain-ui';
import {
  LayoutDashboard,
  Users,
  Upload,
  BarChart3,
  CalendarDays,
  Star,
  Settings as SettingsIcon,
  Info,
  Sun,
  Moon,
  Search,
  BookOpen,
} from 'lucide-react';
import { Toaster } from 'react-hot-toast';
import { useAppSelector, useAppDispatch } from './redux/store';
import { toggleTheme } from './redux/themeSlice';
import { clearFilters, setFilterValue } from './redux/filtersSlice';
import { GlobalSearch } from './components/common/GlobalSearch';

// Pages
import { DashboardPage } from './pages/Dashboard/DashboardPage';
import { StudentsPage } from './pages/Students/StudentsPage';
import { UploadPage } from './pages/Upload/UploadPage';
import { ReportsPage } from './pages/Reports/ReportsPage';
import { SettingsPage } from './pages/Settings/SettingsPage';
import { AboutPage } from './pages/About/AboutPage';
import { StudentDetailsPage } from './pages/StudentDetails/StudentDetailsPage';

const DRAWER_WIDTH = 260;

function AppContent() {
  const dispatch = useAppDispatch();
    const isDarkMode = useAppSelector((state) => state.theme.mode) === 'dark';

  const [currentPage, setCurrentPage] = useState<string>('dashboard');
  const [selectedStudentId, setSelectedStudentId] = useState<number | 'new' | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);

  // Global search Ctrl+K key binding
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handlePageChange = (page: string, params?: any) => {
    if (page === 'student-details') {
      setSelectedStudentId(params);
      setCurrentPage('student-details');
    } else {
      setSelectedStudentId(null);
      setCurrentPage(page);
    }
  };

  const handleFavoritesClick = () => {
    dispatch(clearFilters());
    dispatch(setFilterValue({ key: 'is_favorite', value: 1 }));
    setCurrentPage('students');
  };

  // Sidebar Menu Items
  const menuItems = [
    { text: 'Dashboard', icon: <LayoutDashboard size={20} />, id: 'dashboard' },
    { text: 'Students', icon: <Users size={20} />, id: 'students' },
    { text: 'Upload Excel', icon: <Upload size={20} />, id: 'upload' },
    { text: 'Reports', icon: <BarChart3 size={20} />, id: 'reports' },
    { text: 'Upload History', icon: <CalendarDays size={20} />, id: 'upload-history' },
    { text: 'Favorites', icon: <Star size={20} />, id: 'favorites', action: handleFavoritesClick },
    { text: 'Settings', icon: <SettingsIcon size={20} />, id: 'settings' },
    { text: 'About', icon: <Info size={20} />, id: 'about' },
  ];

  const renderActivePage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <DashboardPage onNavigate={handlePageChange} />;
      case 'students':
        return <StudentsPage onNavigate={handlePageChange} />;
      case 'upload':
      case 'upload-history': // History features are embedded on upload page
        return <UploadPage />;
      case 'reports':
        return <ReportsPage onNavigate={handlePageChange} />;
      case 'settings':
        return <SettingsPage />;
      case 'about':
        return <AboutPage />;
      case 'student-details':
        return (
          <StudentDetailsPage
            studentId={selectedStudentId!}
            onBack={() => handlePageChange('students')}
          />
        );
      default:
        return <DashboardPage onNavigate={handlePageChange} />;
    }
  };

  const pageTitleMap: Record<string, string> = {
    dashboard: 'Dashboard Overview',
    students: 'Students Registry',
    upload: 'Excel Import Tool',
    'upload-history': 'Excel Import Tool',
    reports: 'Financial & Compliance Reports',
    settings: 'Settings & Database Utilities',
    about: 'About System',
    'student-details': selectedStudentId === 'new' ? 'New Student Registration' : 'Student Dossier Details',
  };

  return (
    <Box sx={{ display: 'flex', height: '100vh', width: '100vw', padding: '5px', overflow: 'hidden' }}>
      {/* Sidebar Navigation */}
      <Drawer
        variant="permanent"
        className="no-print"
        sx={{
          width: DRAWER_WIDTH,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: DRAWER_WIDTH,
            boxSizing: 'border-box',
            backgroundColor: 'background.paper',
            borderRight: '1px solid',
            borderColor: 'divider',
            display: 'flex',
            flexDirection: 'column',
          },
        }}
      >
        {/* Sidebar Logo Header */}
        <Box sx={{ p: 3, display: 'flex', alignItems: 'center', gap: 1.5, borderBottom: '1px solid', borderColor: 'divider' }}>
          <Box sx={{ p: 1, borderRadius: 2, bgcolor: 'primary.main', color: 'white', display: 'flex' }}>
            <BookOpen size={22} />
          </Box>
          <Typography variant="h5" sx={{ fontWeight: 850, letterSpacing: -0.5, fontFamily: "'Outfit', sans-serif" }}>
            VJB Docs
          </Typography>
        </Box>

        {/* Navigation List */}
        <List sx={{ px: 2, py: 3, flexGrow: 1, display: 'flex', flexDirection: 'column', gap: 1 }}>
          {menuItems.map((item) => {
            const isActive =
              item.id === 'favorites'
                ? false // Favorites is treated as standard click leading to filtered student view
                : currentPage === item.id;
            return (
              <ListItemButton
                key={item.text}
                onClick={item.action ? item.action : () => handlePageChange(item.id)}
                sx={{
                  borderRadius: 2,
                  px: 2,
                  py: 1.25,
                  backgroundColor: isActive ? 'action.selected' : 'transparent',
                  color: isActive ? 'primary.main' : 'text.secondary',
                  '&:hover': {
                    backgroundColor: 'action.hover',
                  },
                }}
              >
                <ListItemIcon sx={{ minWidth: 36, color: isActive ? 'primary.main' : 'text.secondary' }}>
                  {item.icon}
                </ListItemIcon>
                <ListItemText
                  primary={item.text}
                  slotProps={{ primary: { sx: { fontSize: '0.9rem', fontWeight: isActive ? 600 : 500 } } }}
                />
              </ListItemButton>
            );
          })}
        </List>

        <Box sx={{ p: 3, textAlign: 'center', borderTop: '1px solid', borderColor: 'divider' }}>
          <Typography variant="caption" color="text.disabled">
            v1.0.0 Stable Offline
          </Typography>
        </Box>
      </Drawer>

      {/* Main Container */}
      <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden', backgroundColor: 'background.default' }}>
        {/* Top AppBar */}
        <AppBar position="static" className="no-print">
          <Toolbar sx={{ display: 'flex', justifyContent: 'space-between', px: { xs: 2, md: 4 } }}>
            {/* Breadcrumb Navigation */}
            <Breadcrumbs separator="/" sx={{ color: 'text.secondary', fontSize: '0.85rem' }}>
              <Link
                underline="hover"
                color="inherit"
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  handlePageChange('dashboard');
                }}
                sx={{ fontWeight: 500 }}
              >
                VJB Docs
              </Link>
              <Typography color="text.primary" sx={{ fontWeight: 600 }}>
                {pageTitleMap[currentPage] || 'Overview'}
              </Typography>
            </Breadcrumbs>

            {/* Top Toolbar Actions */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              {/* Clickable search button (Ctrl+K trigger representation) */}
              <Button
                variant="outlined"
                color="inherit"
                size="small"
                onClick={() => setSearchOpen(true)}
                startIcon={<Search size={14} />}
                sx={{
                  borderColor: 'divider',
                  color: 'text.secondary',
                  textTransform: 'none',
                  px: 2,
                  py: 0.5,
                  fontSize: '0.8rem',
                  display: { xs: 'none', sm: 'inline-flex' },
                }}
              >
                Search profiles... <kbd style={{ marginLeft: 8, fontSize: '0.7rem', padding: '1px 4px', border: '1px solid', borderRadius: 2 }}>Ctrl+K</kbd>
              </Button>

              {/* Theme toggler */}
              <IconButton onClick={() => dispatch(toggleTheme())} color="inherit">
                {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
              </IconButton>
            </Box>
          </Toolbar>
        </AppBar>

        {/* Render Active View */}
        <Box sx={{ flexGrow: 1, overflow: 'hidden', position: 'relative' }}>
          {renderActivePage()}
        </Box>
      </Box>

      {/* Toast Notification Container */}
      <Toaster position="bottom-right" toastOptions={{ duration: 4000 }} />

      {/* Keyboard-friendly Global Search overlay dialog */}
      <GlobalSearch
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onNavigateToStudent={(id) => handlePageChange('student-details', id)}
      />
    </Box>
  );
}

export default function App() {
  const mode = useAppSelector((state) => state.theme.mode);

  useEffect(() => {
    if (mode === 'dark') {
      document.body.classList.add('dark-mode');
    } else {
      document.body.classList.remove('dark-mode');
    }
  }, [mode]);

  return <AppContent />;
}
