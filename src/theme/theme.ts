const commonTypography = {
  fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
  h1: { fontFamily: "'Outfit', sans-serif", fontWeight: 700 },
  h2: { fontFamily: "'Outfit', sans-serif", fontWeight: 700 },
  h3: { fontFamily: "'Outfit', sans-serif", fontWeight: 600 },
  h4: { fontFamily: "'Outfit', sans-serif", fontWeight: 600 },
  h5: { fontFamily: "'Outfit', sans-serif", fontWeight: 600 },
  h6: { fontFamily: "'Outfit', sans-serif", fontWeight: 600 },
  button: { fontFamily: "'Inter', sans-serif", fontWeight: 500, textTransform: 'none' },
};

const palette = {
  light: {
    primary: { main: '#4f46e5', light: '#818cf8', dark: '#3730a3', contrastText: '#ffffff' },
    secondary: { main: '#06b6d4', light: '#67e8f9', dark: '#0891b2', contrastText: '#ffffff' },
    background: { default: '#f8fafc', paper: '#ffffff' },
    text: { primary: '#0f172a', secondary: '#475569' },
    divider: '#e2e8f0',
  },
  dark: {
    primary: { main: '#6366f1', light: '#a5b4fc', dark: '#4338ca', contrastText: '#ffffff' },
    secondary: { main: '#22d3ee', light: '#67e8f9', dark: '#0891b2', contrastText: '#0f172a' },
    background: { default: '#0b0f19', paper: '#151c2e' },
    text: { primary: '#f8fafc', secondary: '#94a3b8' },
    divider: '#1e293b',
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

