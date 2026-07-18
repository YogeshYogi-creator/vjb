import React, { forwardRef, useMemo } from 'react';
import type { CSSProperties, ElementType } from 'react';

type SxProp = Record<string, any> | Array<Record<string, any>>;

const palette: Record<string, string> = {
  'primary.main': '#4f46e5',
  'primary.light': '#818cf8',
  'primary.dark': '#3730a3',
  'secondary.main': '#06b6d4',
  'secondary.light': '#67e8f9',
  'secondary.dark': '#0891b2',
  'success.main': '#16a34a',
  'success.light': '#bbf7d0',
  'warning.main': '#f59e0b',
  'warning.light': '#fcd34d',
  'warning.dark': '#b45309',
  'error.main': '#dc2626',
  'error.dark': '#b91c1c',
  'text.primary': '#0f172a',
  'text.secondary': '#475569',
  'text.disabled': '#94a3b8',
  'background.default': '#f8fafc',
  'background.paper': '#ffffff',
  'divider': '#e2e8f0',
  'action.selected': '#f1f5f9',
  'action.hover': '#e2e8f0',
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
    primary: { main: '#4f46e5', light: '#818cf8', dark: '#3730a3', contrastText: '#ffffff' },
    secondary: { main: '#06b6d4', light: '#67e8f9', dark: '#0891b2', contrastText: '#ffffff' },
    success: { main: '#16a34a', light: '#bbf7d0' },
    warning: { main: '#f59e0b', light: '#fcd34d', dark: '#b45309' },
    error: { main: '#dc2626', dark: '#b91c1c' },
    text: { primary: '#0f172a', secondary: '#475569', disabled: '#94a3b8' },
    background: { default: '#f8fafc', paper: '#ffffff' },
    divider: '#e2e8f0',
    action: { selected: '#f1f5f9', hover: '#e2e8f0' },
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
    (item || size) && {
      flex: '0 0 auto',
      boxSizing: 'border-box',
      width: size ? sizeToWidth(size) : undefined,
      maxWidth: size ? sizeToWidth(size) : undefined,
    },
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
  const tagMap: Record<string, string> = {
    h1: 'h1',
    h2: 'h2',
    h3: 'h3',
    h4: 'h4',
    h5: 'h5',
    h6: 'h6',
    subtitle1: 'p',
    subtitle2: 'p',
    body1: 'p',
    body2: 'p',
    caption: 'span',
    overline: 'span',
  };
  const Tag = component || tagMap[variant] || 'span';
  return (
    <Tag style={mergeStyles(sxToStyle(sx), style, color ? { color: resolveToken(color) } : {}, align ? { textAlign: align } : {})} {...rest}>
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
  const resolvedColor = buttonColor(color);
  const backgroundColor = variant === 'contained' ? resolvedColor : 'transparent';
  const borderColor = variant === 'outlined' ? resolvedColor : 'transparent';
  const textColor = variant === 'contained' ? '#ffffff' : resolvedColor;
  const sizeStyles: CSSProperties =
    size === 'small'
      ? { padding: '0.45rem 0.9rem', fontSize: 13 }
      : size === 'large'
      ? { padding: '0.85rem 1.3rem', fontSize: 15 }
      : { padding: '0.7rem 1rem', fontSize: 14 };

  return (
    <button
      type={(rest as any).type || 'button'}
      style={mergeStyles(commonButtonStyle, sizeStyles, { backgroundColor, borderColor, color: textColor, width: fullWidth ? '100%' : undefined }, sxToStyle(sx), style)}
      {...rest}
    >
      {startIcon}
      {children}
      {endIcon}
    </button>
  );
};

export const IconButton: React.FC<CommonProps & Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'size'> & { size?: 'small' | 'medium' | 'large' }> = ({
  children,
  size = 'medium',
  sx,
  style,
  ...rest
}) => (
  <button
    type={(rest as any).type || 'button'}
    style={mergeStyles(
      {
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        border: 'none',
        background: 'transparent',
        cursor: 'pointer',
        padding: size === 'small' ? 4 : 6,
        borderRadius: '50%',
      },
      sxToStyle(sx),
      style,
    )}
    {...rest}
  >
    {children}
  </button>
);

export const Link: React.FC<CommonProps & React.AnchorHTMLAttributes<HTMLAnchorElement>> = ({
  children,
  sx,
  style,
  ...rest
}) => (
  <a
    style={mergeStyles({ color: palette['primary.main'], textDecoration: 'none' }, sxToStyle(sx), style)}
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
        borderRadius: 16,
        boxShadow: '0 1px 4px rgba(15,23,42,0.08)',
        border: `1px solid ${palette.divider}`,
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
  <div style={mergeStyles({ padding: 16 }, sxToStyle(sx), style)} {...rest}>
    {children}
  </div>
);

export const Paper: React.FC<CommonProps> = ({ children, sx, style, ...rest }) => (
  <div style={mergeStyles({ background: palette['background.paper'], borderRadius: 12, padding: 16, border: `1px solid ${palette.divider}` }, sxToStyle(sx), style)} {...rest}>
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
  const bgColor = color === 'success' ? palette['success.light'] : color === 'warning' ? palette['warning.light'] : color === 'error' ? '#fde2e2' : palette['action.selected'];
  const textColor = color === 'success' ? palette['success.main'] : color === 'warning' ? palette['warning.dark'] : color === 'error' ? palette['error.dark'] : palette['text.primary'];
  return (
    <span
      style={mergeStyles({ display: 'inline-flex', alignItems: 'center', padding: '0.2rem 0.55rem', borderRadius: 999, backgroundColor: bgColor, color: textColor, fontSize: 12, cursor: rest.onClick ? 'pointer' : 'default' }, sxToStyle(sx), style)}
      {...rest}
    >
      {label}
    </span>
  );
};

export const Alert: React.FC<CommonProps & { severity?: 'info' | 'warning' | 'error' | 'success' }> = ({ children, severity = 'info', sx, style, ...rest }) => {
  const background = severity === 'error' ? '#fee2e2' : severity === 'warning' ? '#fef9c3' : severity === 'success' ? '#dcfce7' : '#eff6ff';
  const color = severity === 'error' ? '#991b1b' : severity === 'warning' ? '#92400e' : severity === 'success' ? '#166534' : '#1d4ed8';
  return (
    <div style={mergeStyles({ padding: 12, borderRadius: 12, background, color, border: `1px solid ${resolveColor(color)}` }, sxToStyle(sx), style)} {...rest}>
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
  <div style={mergeStyles({ padding: 16 }, sxToStyle(sx), style)} {...rest}>
    {children}
  </div>
);

export const DialogTitle: React.FC<CommonProps> = ({ children, sx, style, ...rest }) => (
  <div style={mergeStyles({ padding: '16px 16px 0', fontWeight: 700, fontSize: 18 }, sxToStyle(sx), style)} {...rest}>
    {children}
  </div>
);

export const DialogActions: React.FC<CommonProps> = ({ children, sx, style, ...rest }) => (
  <div style={mergeStyles({ padding: 16, display: 'flex', justifyContent: 'flex-end', gap: 8, flexWrap: 'wrap' }, sxToStyle(sx), style)} {...rest}>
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
      border: '1px solid #cbd5e1',
      borderRadius: 10,
      padding: '10px 12px',
      outline: 'none',
      fontSize: 14,
      backgroundColor: disabled ? '#f8fafc' : '#fff',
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
  // omit forwarded `size` so string values like "small" don't get passed to native input (which expects number)
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { size: _size, ...native } = rest as any;
  return <input type="checkbox" style={mergeStyles({ width: 18, height: 18 }, sxToStyle(sx), style)} {...native} />;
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
