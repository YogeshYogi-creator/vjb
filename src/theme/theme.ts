const commonTypography = {
  fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
  h1: { fontFamily: "'Inter', sans-serif", fontWeight: 800, letterSpacing: '-0.02em' },
  h2: { fontFamily: "'Inter', sans-serif", fontWeight: 700, letterSpacing: '-0.01em' },
  h3: { fontFamily: "'Inter', sans-serif", fontWeight: 700, letterSpacing: '-0.01em' },
  h4: { fontFamily: "'Inter', sans-serif", fontWeight: 600, letterSpacing: '0em' },
  h5: { fontFamily: "'Inter', sans-serif", fontWeight: 600, letterSpacing: '0em' },
  h6: { fontFamily: "'Inter', sans-serif", fontWeight: 600, letterSpacing: '0em' },
  button: { fontFamily: "'Inter', sans-serif", fontWeight: 600, textTransform: 'none', letterSpacing: '0.01em' },
};

const palette = {
  light: {
    primary: { main: '#7c3aed', light: '#c4b5fd', dark: '#5b21b6', contrastText: '#ffffff' },
    secondary: { main: '#ec4899', light: '#f472b6', dark: '#be185d', contrastText: '#ffffff' },
    background: { default: '#f9f5ff', paper: '#ffffff' },
    text: { primary: '#1e293b', secondary: '#64748b' },
    divider: '#e9d5ff',
    accent: { cyan: '#06b6d4', emerald: '#10b981', amber: '#f59e0b', rose: '#f43f5e' },
  },
  dark: {
    primary: { main: '#a78bfa', light: '#ddd6fe', dark: '#7c3aed', contrastText: '#0f172a' },
    secondary: { main: '#f472b6', light: '#fbcfe8', dark: '#ec4899', contrastText: '#0f172a' },
    background: { default: '#0f172a', paper: '#1e293b' },
    text: { primary: '#f1f5f9', secondary: '#cbd5e1' },
    divider: '#2e3f56',
    accent: { cyan: '#22d3ee', emerald: '#34d399', amber: '#fbbf24', rose: '#f87171' },
  },
};

export const getThemeOptions = (mode: 'light' | 'dark') => ({
  palette: palette[mode],
  typography: commonTypography,
  shape: { borderRadius: 10 },
});

export const lightTheme = getThemeOptions('light');
export const darkTheme = getThemeOptions('dark');
export const getAppTheme = (mode: 'light' | 'dark') => getThemeOptions(mode);

