import React from 'react';
import type { CSSProperties, ElementType } from 'react';

type SxProp = Record<string, any> | Array<Record<string, any>>;

const palette: Record<string, string> = {
  'primary.main': '#7c3aed',
  'primary.light': '#c4b5fd',
  'primary.dark': '#5b21b6',
  'secondary.main': '#ec4899',
  'secondary.light': '#f472b6',
  'secondary.dark': '#be185d',
  'success.main': '#10b981',
  'success.light': '#d1fae5',
  'warning.main': '#f59e0b',
  'warning.light': '#fef3c7',
  'warning.dark': '#d97706',
  'error.main': '#ef4444',
  'error.dark': '#dc2626',
  'text.primary': '#1e293b',
  'text.secondary': '#64748b',
  'text.disabled': '#cbd5e1',
  'background.default': '#f9f5ff',
  'background.paper': '#ffffff',
  'divider': '#e9d5ff',
  'action.selected': '#ede9fe',
  'action.hover': '#f5f3ff',
  'accent.cyan': '#06b6d4',
  'accent.emerald': '#10b981',
  'accent.amber': '#f59e0b',
  'accent.rose': '#f43f5e',
};

const resolveToken = (value: any): any => {
  if (typeof value !== 'string') return value;
  return palette[value] ?? value;
};

const resolveColor = (value: any): string => {
  if (!value) return palette.divider;
  if (typeof value !== 'string') return String(value);
  return palette[value] ?? value;
};

const resolveSxValue = (value: any): any => {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    return value.xs ?? value.sm ?? value.md ?? value.lg ?? value;
  }
  return value;
};

const sxToStyle = (sx?: SxProp): CSSProperties => {
  if (!sx) return {};
  const styles: CSSProperties = {};
  const entries = Array.isArray(sx) ? sx.flatMap((item) => Object.entries(item ?? {})) : Object.entries(sx);

  for (const [rawKey, rawValue] of entries) {
    if (!rawKey || rawKey.startsWith('&')) continue;
    const key = rawKey === 'bgcolor' ? 'backgroundColor' : rawKey;
    const value = resolveToken(resolveSxValue(rawValue));

    if (key === 'width' || key === 'minWidth' || key === 'maxWidth' || key === 'height' || key === 'minHeight' || key === 'maxHeight') {
      styles[key as keyof CSSProperties] = typeof value === 'number' ? `${value}px` : value;
    } else if (key === 'gap' || key === 'rowGap' || key === 'columnGap' || key === 'margin' || key === 'padding') {
      styles[key as keyof CSSProperties] = typeof value === 'number' ? `${value}px` : value;
    } else {
      styles[key as keyof CSSProperties] = value;
    }
  }

  return styles;
};

const mergeStyles = (...styles: Array<CSSProperties | undefined>): CSSProperties => Object.assign({}, ...styles.filter(Boolean));

const sizeToWidth = (size: any): string => {
  if (typeof size === 'number') {
    return `${(size / 12) * 100}%`;
  }
  if (size && typeof size === 'object') {
    const resolved = size.xs ?? size.sm ?? size.md ?? size.lg ?? size.xs ?? 12;
    return `${(resolved / 12) * 100}%`;
  }
  return '100%';
};

const buttonColor = (color?: string) => {
  switch (color) {
    case 'secondary':
      return palette['secondary.main'];
    case 'success':
      return palette['success.main'];
    case 'warning':
      return palette['warning.main'];
    case 'error':
      return palette['error.main'];
    case 'inherit':
      return 'inherit';
    default:
      return palette['primary.main'];
  }
};

const commonButtonStyle: CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  borderRadius: 8,
  border: '1px solid transparent',
  cursor: 'pointer',
  gap: 8,
  fontWeight: 600,
  padding: '0.65rem 1rem',
  transition: 'background-color 0.2s, border-color 0.2s, color 0.2s',
};

export const ThemeProvider: React.FC<{ children?: React.ReactNode }> = ({ children }) => <>{children}</>;
export const CssBaseline: React.FC = () => null;
export const useTheme = () => ({
  palette: {
    primary: { main: '#7c3aed', light: '#c4b5fd', dark: '#5b21b6', contrastText: '#ffffff' },
    secondary: { main: '#ec4899', light: '#f472b6', dark: '#be185d', contrastText: '#ffffff' },
    success: { main: '#10b981', light: '#d1fae5' },
    warning: { main: '#f59e0b', light: '#fef3c7', dark: '#d97706' },
    error: { main: '#ef4444', dark: '#dc2626' },
    text: { primary: '#1e293b', secondary: '#64748b', disabled: '#cbd5e1' },
    background: { default: '#f9f5ff', paper: '#ffffff' },
    divider: '#e9d5ff',
    action: { selected: '#ede9fe', hover: '#f5f3ff' },
  },
  typography: {
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
  },
});

interface CommonProps {
  sx?: SxProp;
  style?: CSSProperties;
  className?: string;
  component?: ElementType;
  children?: React.ReactNode;
  [key: string]: any;
}

export const Grid: React.FC<CommonProps & {
  container?: boolean;
  item?: boolean;
  spacing?: number | { xs?: number; sm?: number; md?: number; lg?: number };
  size?: number | { xs?: number; sm?: number; md?: number; lg?: number };
}> = ({ container, item, spacing, size, sx, style, component = 'div', children, ...rest }) => {
  const Tag = component as ElementType;
  const gridStyle: CSSProperties = mergeStyles(
    sxToStyle(sx),
    style,
    container
      ? {
          display: 'flex',
          flexWrap: 'wrap',
          gap: typeof spacing === 'number' ? spacing * 8 : spacing?.xs ? spacing.xs * 8 : undefined,
        }
      : {},
    (item || size)
      ? {
          flex: '0 0 auto',
          boxSizing: 'border-box',
          width: size ? sizeToWidth(size) : undefined,
          maxWidth: size ? sizeToWidth(size) : undefined,
        }
      : undefined,
  );
  return (
    <Tag style={gridStyle} {...rest}>
      {children}
    </Tag>
  );
};
export const Typography: React.FC<CommonProps & { variant?: string; color?: string; align?: 'left' | 'right' | 'center' | 'justify'; component?: ElementType }> = ({
  variant = 'body1',
  component,
  children,
  sx,
  style,
  color,
  align,
  ...rest
}) => {
  const typographyVariantMap: Record<string, CSSProperties> = {
    h1: { fontSize: '2.5rem', fontWeight: 700, lineHeight: 1.2 },
    h2: { fontSize: '2rem', fontWeight: 700, lineHeight: 1.3 },
    h3: { fontSize: '1.75rem', fontWeight: 700, lineHeight: 1.4 },
    h4: { fontSize: '1.5rem', fontWeight: 600, lineHeight: 1.4 },
    h5: { fontSize: '1.25rem', fontWeight: 600, lineHeight: 1.5 },
    h6: { fontSize: '1rem', fontWeight: 600, lineHeight: 1.5 },
    subtitle1: { fontSize: '1rem', fontWeight: 500, lineHeight: 1.75 },
    subtitle2: { fontSize: '0.875rem', fontWeight: 500, lineHeight: 1.57 },
    body1: { fontSize: '1rem', fontWeight: 400, lineHeight: 1.5 },
    body2: { fontSize: '0.875rem', fontWeight: 400, lineHeight: 1.43 },
    caption: { fontSize: '0.75rem', fontWeight: 400, lineHeight: 1.66 },
    overline: { fontSize: '0.75rem', fontWeight: 700, lineHeight: 1.66, textTransform: 'uppercase' },
  };
  const Tag = component as ElementType || 'span';
  const variantStyle = typographyVariantMap[variant] || typographyVariantMap.body1;
  return (
    <Tag style={mergeStyles(variantStyle, sxToStyle(sx), style, color ? { color: resolveToken(color) } : {}, align ? { textAlign: align } : {})} {...rest}>
      {children}
    </Tag>
  );
};

export const Box: React.FC<CommonProps> = ({ children, component = 'div', sx, style, ...rest }) => {
  const Tag = component as ElementType;
  return (
    <Tag style={mergeStyles(sxToStyle(sx), style)} {...rest}>
      {children}
    </Tag>
  );
};

export const Drawer: React.FC<CommonProps & { variant?: 'permanent' | 'temporary'; open?: boolean }> = ({
  children,
  variant = 'permanent',
  open = true,
  sx,
  style,
  ...rest
}) => {
  if (variant === 'temporary' && !open) return null;
  return (
    <div
      style={mergeStyles(
        {
          width: 260,
          flexShrink: 0,
          display: 'flex',
          flexDirection: 'column',
          backgroundColor: palette['background.paper'],
        },
        sxToStyle(sx),
        style,
      )}
      {...rest}
    >
      {children}
    </div>
  );
};

export const AppBar: React.FC<CommonProps & { position?: 'static' | 'fixed' | 'absolute' | 'sticky' }> = ({
  children,
  position = 'static',
  sx,
  style,
  ...rest
}) => (
  <div
    style={mergeStyles(
      {
        position: position === 'static' ? 'relative' : position,
        top: position === 'fixed' || position === 'sticky' ? 0 : undefined,
        left: 0,
        right: 0,
        backgroundColor: palette['background.paper'],
        borderBottom: `1px solid ${palette.divider}`,
        zIndex: position === 'fixed' ? 1200 : undefined,
      },
      sxToStyle(sx),
      style,
    )}
    {...rest}
  >
    {children}
  </div>
);

export const Toolbar: React.FC<CommonProps> = ({ children, sx, style, ...rest }) => (
  <div
    style={mergeStyles(
      {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        minHeight: 64,
        padding: '0 16px',
      },
      sxToStyle(sx),
      style,
    )}
    {...rest}
  >
    {children}
  </div>
);

export const Breadcrumbs: React.FC<CommonProps & { separator?: React.ReactNode }> = ({
  children,
  separator = '/',
  sx,
  style,
  ...rest
}) => {
  const items = React.Children.toArray(children);
  return (
    <nav style={mergeStyles({ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }, sxToStyle(sx), style)} {...rest}>
      {items.map((item, index) => (
        <span key={index} style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
          {item}
          {index < items.length - 1 ? <span style={{ color: palette['text.secondary'] }}>{separator}</span> : null}
        </span>
      ))}
    </nav>
  );
};

export const Button: React.FC<CommonProps & Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'size' | 'color'> & {
  variant?: 'text' | 'outlined' | 'contained';
  color?: string;
  size?: 'small' | 'medium' | 'large';
  startIcon?: React.ReactNode;
  endIcon?: React.ReactNode;
  fullWidth?: boolean;
}> = ({
  children,
  variant = 'contained',
  color = 'primary',
  size = 'medium',
  startIcon,
  endIcon,
  fullWidth,
  sx,
  style,
  ...rest
}) => {
  const bgColor = color === 'secondary' ? palette['secondary.main'] : color === 'error' ? palette['error.main'] : palette['primary.main'];
  const lightColor = color === 'secondary' ? palette['secondary.light'] : color === 'error' ? '#fca5a5' : palette['primary.light'];
  
  const sizeMap = {
    small: { padding: '0.4rem 0.8rem', fontSize: '0.875rem' },
    medium: { padding: '0.7rem 1.2rem', fontSize: '1rem' },
    large: { padding: '0.9rem 1.6rem', fontSize: '1.125rem' },
  };
  
  const variantStyles: Record<string, CSSProperties> = {
    contained: {
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 10,
      border: 'none',
      cursor: 'pointer',
      gap: 8,
      fontWeight: 600,
      background: `linear-gradient(135deg, ${bgColor} 0%, ${lightColor} 100%)`,
      color: '#ffffff',
      boxShadow: `0 4px 15px rgba(124, 58, 237, 0.3)`,
      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
      ...sizeMap[size],
      '@hover': {
        transform: 'translateY(-2px)',
        boxShadow: `0 8px 25px rgba(124, 58, 237, 0.4)`,
      },
    },
    outlined: {
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 10,
      backgroundColor: 'transparent',
      color: bgColor,
      border: `2px solid ${bgColor}`,
      cursor: 'pointer',
      gap: 8,
      fontWeight: 600,
      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
      ...sizeMap[size],
      '@hover': {
        backgroundColor: `${bgColor}10`,
        transform: 'translateY(-2px)',
      },
    },
    text: {
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 8,
      backgroundColor: 'transparent',
      color: bgColor,
      border: 'none',
      cursor: 'pointer',
      gap: 8,
      fontWeight: 600,
      transition: 'all 0.3s ease',
      ...sizeMap[size],
      '@hover': {
        backgroundColor: `${bgColor}10`,
      },
    },
  };
  
  return (
    <button
      style={mergeStyles(variantStyles[variant], { width: fullWidth ? '100%' : undefined }, sxToStyle(sx), style)}
      {...rest}
    >
      {startIcon && <span style={{ display: 'flex', marginRight: 4 }}>{startIcon}</span>}
      {children}
      {endIcon && <span style={{ display: 'flex', marginLeft: 4 }}>{endIcon}</span>}
    </button>
  );
};

export const IconButton: React.FC<CommonProps & Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'size'> & { size?: 'small' | 'medium' | 'large' }> = ({
  children,
  size = 'medium',
  sx,
  style,
  ...rest
}) => {
  const sizeMap = {
    small: { width: 32, height: 32, padding: 4 },
    medium: { width: 40, height: 40, padding: 8 },
    large: { width: 48, height: 48, padding: 12 },
  };
  
  return (
    <button
      style={mergeStyles(
        {
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: '50%',
          backgroundColor: 'transparent',
          border: 'none',
          cursor: 'pointer',
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          color: palette['primary.main'],
          ...sizeMap[size],
          '&:hover': { backgroundColor: `${palette['primary.main']}15`, transform: 'scale(1.05)' },
        },
        sxToStyle(sx),
        style
      )}
      {...rest}
    >
      {children}
    </button>
  );
};

export const Link: React.FC<CommonProps & React.AnchorHTMLAttributes<HTMLAnchorElement>> = ({
  children,
  sx,
  style,
  ...rest
}) => (
  <a
    style={mergeStyles({ color: palette['primary.main'], textDecoration: 'none', fontWeight: 600, transition: 'all 0.3s ease', cursor: 'pointer' }, sxToStyle(sx), style)}
    {...rest}
  >
    {children}
  </a>
);

export const List: React.FC<CommonProps & React.HTMLAttributes<HTMLUListElement>> = ({ children, sx, style, ...rest }) => (
  <ul style={mergeStyles({ listStyle: 'none', margin: 0, padding: 0 }, sxToStyle(sx), style)} {...rest}>
    {children}
  </ul>
);

export const ListItem: React.FC<CommonProps & React.LiHTMLAttributes<HTMLLIElement>> = ({ children, sx, style, ...rest }) => (
  <li style={mergeStyles({ margin: 0, padding: 0 }, sxToStyle(sx), style)} {...rest}>
    {children}
  </li>
);

export const ListItemButton: React.FC<CommonProps & React.ButtonHTMLAttributes<HTMLButtonElement>> = ({ children, sx, style, ...rest }) => (
  <button
    type={(rest as any).type || 'button'}
    style={mergeStyles(
      {
        display: 'flex',
        alignItems: 'center',
        width: '100%',
        border: 'none',
        background: 'transparent',
        textAlign: 'left',
        padding: '0.75rem 1rem',
        cursor: 'pointer',
      },
      sxToStyle(sx),
      style,
    )}
    {...rest}
  >
    {children}
  </button>
);

export const ListItemIcon: React.FC<CommonProps> = ({ children, sx, style, ...rest }) => (
  <span style={mergeStyles({ marginRight: 12, display: 'inline-flex', minWidth: 28, alignItems: 'center', justifyContent: 'center' }, sxToStyle(sx), style)} {...rest}>
    {children}
  </span>
);

export const ListItemText: React.FC<CommonProps & { primary?: React.ReactNode; secondary?: React.ReactNode; slotProps?: any }> = ({ primary, secondary, slotProps, sx, style, ...rest }) => {
  const primaryStyle = mergeStyles(sxToStyle(slotProps?.primary?.sx), { margin: 0, fontWeight: 600 });
  const secondaryStyle = mergeStyles(sxToStyle(slotProps?.secondary?.sx), { margin: 0, color: palette['text.secondary'], fontSize: 13 });
  return (
    <div style={mergeStyles({ display: 'flex', flexDirection: 'column', minWidth: 0 }, sxToStyle(sx), style)} {...rest}>
      {primary && <div style={primaryStyle}>{primary}</div>}
      {secondary && <div style={secondaryStyle}>{secondary}</div>}
    </div>
  );
};

export const ListItemAvatar: React.FC<CommonProps> = ({ children, sx, style, ...rest }) => (
  <span style={mergeStyles({ marginRight: 12, display: 'inline-flex', alignItems: 'center' }, sxToStyle(sx), style)} {...rest}>
    {children}
  </span>
);

export const Avatar: React.FC<CommonProps & { src?: string; alt?: string }> = ({ children, src, sx, style, ...rest }) => (
  <div
    style={mergeStyles(
      {
        width: 40,
        height: 40,
        borderRadius: '50%',
        overflow: 'hidden',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: palette['action.selected'],
        color: palette['text.primary'],
        fontWeight: 700,
        textTransform: 'uppercase',
      },
      sxToStyle(sx),
      style,
    )}
    {...rest}
  >
    {src ? <img src={src} alt={rest?.['alt'] || 'avatar'} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : children}
  </div>
);

export const Card: React.FC<CommonProps> = ({ children, sx, style, ...rest }) => (
  <div
    style={mergeStyles(
      {
        background: palette['background.paper'],
        borderRadius: 14,
        boxShadow: '0 4px 20px rgba(124, 58, 237, 0.08)',
        border: `1px solid ${palette.divider}`,
        backdrop: 'blur(10px)',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
      },
      sxToStyle(sx),
      style,
    )}
    {...rest}
  >
    {children}
  </div>
);

export const CardContent: React.FC<CommonProps> = ({ children, sx, style, ...rest }) => (
  <div style={mergeStyles({ padding: 24 }, sxToStyle(sx), style)} {...rest}>
    {children}
  </div>
);

export const Paper: React.FC<CommonProps> = ({ children, sx, style, ...rest }) => (
  <div style={mergeStyles({ background: palette['background.paper'], borderRadius: 14, padding: 24, border: `1px solid ${palette.divider}`, boxShadow: '0 4px 20px rgba(124, 58, 237, 0.08)' }, sxToStyle(sx), style)} {...rest}>
    {children}
  </div>
);

export const Divider: React.FC<CommonProps> = ({ sx, style, ...rest }) => (
  <hr style={mergeStyles({ borderColor: palette.divider, borderWidth: '0 0 1px 0', margin: '1rem 0' }, sxToStyle(sx), style)} {...rest} />
);

export const Collapse: React.FC<CommonProps & { in?: boolean; orientation?: 'vertical' | 'horizontal' }> = ({ children, in: inProp = true, orientation = 'vertical', sx, style, ...rest }) => {
  const isHorizontal = orientation === 'horizontal';
  const collapsedStyle: CSSProperties = isHorizontal
    ? { width: inProp ? 'auto' : 0, overflow: 'hidden', transition: 'width 200ms ease' }
    : { height: inProp ? 'auto' : 0, overflow: 'hidden', transition: 'height 200ms ease' };

  return (
    <div style={mergeStyles(collapsedStyle, sxToStyle(sx), style)} {...rest}>
      {children}
    </div>
  );
};

export const Chip: React.FC<CommonProps & { label?: React.ReactNode; color?: string; size?: string; onClick?: () => void; onDelete?: (e?: any) => void }> = ({ label, color = 'default', sx, style, onDelete, ...rest }) => {
  const chipStyles: Record<string, CSSProperties> = {
    default: { background: 'linear-gradient(135deg, #ede9fe 0%, #f5f3ff 100%)', color: palette['primary.main'], border: `1px solid ${palette.divider}` },
    success: { background: 'linear-gradient(135deg, #d1fae5 0%, #d0fce0 100%)', color: palette['success.main'], border: `1px solid #86efac` },
    warning: { background: 'linear-gradient(135deg, #fef3c7 0%, #fef9c3 100%)', color: palette['warning.main'], border: `1px solid #fcd34d` },
    error: { background: 'linear-gradient(135deg, #fee2e2 0%, #fecaca 100%)', color: palette['error.main'], border: `1px solid #fca5a5` },
  };
  
  return (
    <span
      style={mergeStyles(
        { 
          display: 'inline-flex', 
          alignItems: 'center', 
          padding: '0.35rem 0.8rem', 
          borderRadius: 20, 
          fontSize: 12, 
          fontWeight: 600,
          cursor: rest.onClick ? 'pointer' : 'default',
          gap: 6,
          boxShadow: '0 2px 8px rgba(124, 58, 237, 0.1)',
          transition: 'all 0.3s ease',
          ...chipStyles[color] || chipStyles.default
        }, 
        sxToStyle(sx), 
        style
      )}
      {...rest}
    >
      {label}
    </span>
  );
};

export const Alert: React.FC<CommonProps & { severity?: 'info' | 'warning' | 'error' | 'success' }> = ({ children, severity = 'info', sx, style, ...rest }) => {
  const alertStyles = {
    error: { background: 'linear-gradient(135deg, #fee2e2 0%, #fecaca 100%)', color: '#991b1b', border: '1px solid #fca5a5' },
    warning: { background: 'linear-gradient(135deg, #fef9c3 0%, #fef3c7 100%)', color: '#92400e', border: '1px solid #fcd34d' },
    success: { background: 'linear-gradient(135deg, #dcfce7 0%, #d1fae5 100%)', color: '#166534', border: '1px solid #86efac' },
    info: { background: 'linear-gradient(135deg, #e0f2fe 0%, #cffafe 100%)', color: '#0c4a6e', border: '1px solid #7dd3fc' },
  };
  
  return (
    <div style={mergeStyles({ padding: 14, borderRadius: 12, ...alertStyles[severity], boxShadow: '0 4px 12px rgba(124, 58, 237, 0.1)' }, sxToStyle(sx), style)} {...rest}>
      {children}
    </div>
  );
};

export const Stack: React.FC<CommonProps & { direction?: 'row' | 'column'; spacing?: number }> = ({ children, direction = 'column', spacing = 16, sx, style, ...rest }) => (
  <div style={mergeStyles({ display: 'flex', flexDirection: direction, gap: spacing }, sxToStyle(sx), style)} {...rest}>
    {children}
  </div>
);

export const Dialog: React.FC<CommonProps & { open?: boolean; onClose?: () => void; fullWidth?: boolean; maxWidth?: string | number; slotProps?: any }> = ({
  children,
  open,
  onClose,
  fullWidth,
  maxWidth,
  slotProps,
  sx,
  style,
  ...rest
}) => {
  if (!open) return null;
  return (
    <div
      style={mergeStyles(
        {
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(15, 23, 42, 0.55)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999,
          padding: 16,
        },
        sxToStyle(sx),
        style,
      )}
      onClick={onClose}
      {...rest}
    >
      <div
        style={mergeStyles(
          { width: '100%', maxWidth: 720, backgroundColor: '#fff', borderRadius: 18, overflow: 'hidden', boxShadow: '0 12px 32px rgba(15,23,42,0.24)' },
          fullWidth ? { width: '100%' } : {},
          maxWidth ? { maxWidth: typeof maxWidth === 'number' ? `${maxWidth}px` : maxWidth } : {},
          sxToStyle(slotProps?.paper?.sx),
        )}
        onClick={(event) => event.stopPropagation()}
      >
        {children}
      </div>
    </div>
  );
};

export const DialogContent: React.FC<CommonProps> = ({ children, sx, style, ...rest }) => (
  <div style={mergeStyles({ padding: 24 }, sxToStyle(sx), style)} {...rest}>
    {children}
  </div>
);

export const DialogTitle: React.FC<CommonProps> = ({ children, sx, style, ...rest }) => (
  <div style={mergeStyles({ padding: '20px 24px 16px', fontWeight: 700, fontSize: 18 }, sxToStyle(sx), style)} {...rest}>
    {children}
  </div>
);

export const DialogActions: React.FC<CommonProps> = ({ children, sx, style, ...rest }) => (
  <div style={mergeStyles({ padding: 20, display: 'flex', justifyContent: 'flex-end', gap: 12, flexWrap: 'wrap', borderTop: '1px solid #e9d5ff' }, sxToStyle(sx), style)} {...rest}>
    {children}
  </div>
);

export const TextField: React.FC<CommonProps & {
  value?: string | number;
  onChange?: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  inputRef?: React.Ref<HTMLInputElement | HTMLTextAreaElement>;
  fullWidth?: boolean;
  multiline?: boolean;
  rows?: number;
  placeholder?: string;
  type?: string;
  disabled?: boolean;
  label?: string;
  helperText?: React.ReactNode;
  error?: boolean;
  slotProps?: any;
  size?: 'small' | 'medium' | 'large';
}> = ({
  value,
  onChange,
  inputRef,
  fullWidth,
  multiline,
  rows,
  placeholder,
  type = 'text',
  disabled,
  label,
  helperText,
  error,
  slotProps,
  size = 'medium',
  sx,
  style,
  ...rest
}) => {
  const inputStyle = mergeStyles(
    {
      width: '100%',
      border: `2px solid ${palette.divider}`,
      borderRadius: 10,
      padding: '10px 14px',
      outline: 'none',
      fontSize: 14,
      backgroundColor: disabled ? palette['background.default'] : '#fff',
      fontFamily: 'inherit',
      transition: 'all 0.3s ease',
      boxShadow: '0 2px 8px rgba(124, 58, 237, 0.05)',
    },
    sxToStyle(slotProps?.input?.sx),
  );

  const wrapperStyle: CSSProperties = mergeStyles({ width: fullWidth ? '100%' : undefined, marginBottom: 12 }, sxToStyle(sx), style);
  return (
    <div style={wrapperStyle}>
      {label && <label style={{ display: 'block', marginBottom: 6, fontWeight: 600 }}>{label}</label>}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        {slotProps?.input?.startAdornment}
        {multiline ? (
          <textarea
            ref={inputRef as React.RefObject<HTMLTextAreaElement>}
            rows={rows}
            value={value ?? ''}
            placeholder={placeholder}
            disabled={disabled}
            onChange={onChange}
            style={inputStyle}
            {...rest}
          />
        ) : (
          <input
            ref={inputRef as React.RefObject<HTMLInputElement>}
            value={value ?? ''}
            placeholder={placeholder}
            disabled={disabled}
            onChange={onChange}
            type={type}
            style={inputStyle}
            {...rest}
          />
        )}
        {slotProps?.input?.endAdornment}
      </div>
      {helperText && <div style={{ marginTop: 6, color: error ? palette['error.main'] : palette['text.secondary'], fontSize: 12 }}>{helperText}</div>}
    </div>
  );
};

export const InputAdornment: React.FC<CommonProps & { position?: string }> = ({ children, sx, style, ...rest }) => (
  <span style={mergeStyles({ display: 'inline-flex', alignItems: 'center', color: palette['text.secondary'] }, sxToStyle(sx), style)} {...rest}>
    {children}
  </span>
);

export const Select: React.FC<CommonProps & React.SelectHTMLAttributes<HTMLSelectElement> & { label?: string }> = ({ children, sx, style, ...rest }) => (
  <select style={mergeStyles({ width: '100%', border: '1px solid #cbd5e1', borderRadius: 10, padding: '10px 12px', fontSize: 14, backgroundColor: '#fff' }, sxToStyle(sx), style)} {...rest}>
    {children}
  </select>
);

export const MenuItem: React.FC<CommonProps & React.OptionHTMLAttributes<HTMLOptionElement>> = ({ children, sx, style, ...rest }) => (
  <option style={mergeStyles(sxToStyle(sx), style)} {...rest}>
    {children}
  </option>
);

export const FormControl: React.FC<CommonProps & { fullWidth?: boolean; size?: string; disabled?: boolean }> = ({ children, fullWidth, sx, style, ...rest }) => (
  <div style={mergeStyles({ display: 'flex', flexDirection: 'column', gap: 6, width: fullWidth ? '100%' : undefined }, sxToStyle(sx), style)} {...rest}>
    {children}
  </div>
);

export const InputLabel: React.FC<CommonProps & { htmlFor?: string }> = ({ children, sx, style, ...rest }) => (
  <label style={mergeStyles({ fontSize: 14, fontWeight: 600, marginBottom: 4, color: palette['text.primary'] }, sxToStyle(sx), style)} {...rest}>
    {children}
  </label>
);

export const FormControlLabel: React.FC<CommonProps & { control: React.ReactNode; label: React.ReactNode }> = ({ control, label, sx, style, ...rest }) => (
  <label style={mergeStyles({ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }, sxToStyle(sx), style)} {...rest}>
    {control}
    <span>{label}</span>
  </label>
);

export const Checkbox: React.FC<CommonProps & React.InputHTMLAttributes<HTMLInputElement>> = ({ sx, style, ...rest }) => {
  // omit forwarded `size` so string values like "small" don't get passed to native input
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { size: _size, ...native } = rest as any;
  return (
    <input 
      type="checkbox"
      style={mergeStyles({ width: 18, height: 18, cursor: 'pointer', accentColor: palette['primary.main'] }, sxToStyle(sx), style)}
      {...native}
    />
  );
};

export const Switch: React.FC<CommonProps & React.InputHTMLAttributes<HTMLInputElement> & { size?: 'small' | 'medium' | 'large' }> = ({ sx, style, ...rest }) => {
  const { size: _size, ...native } = rest as any;
  return <input type="checkbox" style={mergeStyles({ width: 44, height: 24, cursor: 'pointer' }, sxToStyle(sx), style)} {...native} />;
};

export const TableContainer: React.FC<CommonProps & { variant?: string }> = ({ children, sx, style, component, ...rest }) => {
  const Tag = component || 'div';
  return (
    <Tag style={mergeStyles({ width: '100%', overflowX: 'auto' }, sxToStyle(sx), style)} {...rest}>
      {children}
    </Tag>
  );
};

export const Table: React.FC<CommonProps & { size?: string }> = ({ children, sx, style, ...rest }) => (
  <table style={mergeStyles({ width: '100%', borderCollapse: 'collapse' }, sxToStyle(sx), style)} {...rest}>
    {children}
  </table>
);

export const TableHead: React.FC<CommonProps> = ({ children, sx, style, ...rest }) => (
  <thead style={mergeStyles(sxToStyle(sx), style)} {...rest}>
    {children}
  </thead>
);

export const TableBody: React.FC<CommonProps> = ({ children, sx, style, ...rest }) => (
  <tbody style={mergeStyles(sxToStyle(sx), style)} {...rest}>
    {children}
  </tbody>
);

export const TableRow: React.FC<CommonProps & { hover?: boolean }> = ({ children, sx, style, ...rest }) => (
  <tr style={mergeStyles({ borderBottom: `1px solid ${palette.divider}` }, sxToStyle(sx), style)} {...rest}>
    {children}
  </tr>
);

export const TableCell: React.FC<CommonProps & { align?: 'left' | 'right' | 'center' | 'justify'; component?: string }> = ({ children, align, component, sx, style, ...rest }) => {
  const Tag = component || 'td';
  return (
    <Tag style={mergeStyles({ padding: '11px 12px', textAlign: align || 'left', verticalAlign: 'top' }, sxToStyle(sx), style)} {...rest}>
      {children}
    </Tag>
  );
};

export const LinearProgress: React.FC<CommonProps & { color?: string }> = ({ sx, style, color, ...rest }) => (
  <div style={mergeStyles({ width: '100%', height: 8, backgroundColor: '#e2e8f0', borderRadius: 99 }, sxToStyle(sx), style)} {...rest}>
    <div style={{ width: '100%', height: '100%', backgroundColor: buttonColor(color), borderRadius: 99 }} />
  </div>
);

export const Skeleton: React.FC<CommonProps & { variant?: string; width?: string | number; height?: string | number }> = ({ variant, width = '100%', height = 20, sx, style, ...rest }) => (
  <div
    style={mergeStyles(
      {
        width,
        height,
        backgroundColor: '#e2e8f0',
        borderRadius: variant === 'circular' ? '50%' : 8,
        display: 'inline-block',
      },
      sxToStyle(sx),
      style,
    )}
    {...rest}
  />
);


export const PaperComponent = Paper; // alias if needed

export const LinkButton: React.FC<CommonProps> = ({ children, sx, style, ...rest }) => (
  <a style={mergeStyles({ color: palette['primary.main'], textDecoration: 'none' }, sxToStyle(sx), style)} {...rest}>
    {children}
  </a>
);

export const theme = { palette };
