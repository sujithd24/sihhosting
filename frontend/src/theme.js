import { createTheme, alpha } from '@mui/material/styles';

/**
 * Design tokens for the whole app.
 * Every page is built from MUI primitives, so restyling them here
 * re-skins all admin / alumni / student screens at once.
 */
const BRAND = {
  sky: '#0284C7',
  skyLight: '#38BDF8',
  accent: '#0D9488',
  ink: '#0F172A',
  slate: '#475569',
  canvas: '#F6FAFD',
};

const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';

const glass = (opacity = 0.78) => ({
  backgroundColor: alpha('#FFFFFF', opacity),
  backdropFilter: 'blur(16px) saturate(160%)',
  WebkitBackdropFilter: 'blur(16px) saturate(160%)',
  border: `1px solid ${alpha('#FFFFFF', 0.7)}`,
});

const softShadow = '0 1px 2px rgba(15,23,42,0.04), 0 8px 24px -6px rgba(15,23,42,0.08)';
const liftShadow = '0 2px 4px rgba(15,23,42,0.04), 0 22px 44px -12px rgba(2,132,199,0.28)';

const theme = createTheme({
  palette: {
    primary: { main: BRAND.sky, light: '#7DD3FC', dark: '#0369A1', contrastText: '#FFFFFF' },
    secondary: { main: BRAND.accent, light: '#5EEAD4', dark: '#115E59', contrastText: '#FFFFFF' },
    success: { main: '#059669', light: '#34D399', dark: '#047857' },
    warning: { main: '#D97706', light: '#FBBF24', dark: '#B45309' },
    info: { main: '#6366F1', light: '#A5B4FC', dark: '#4F46E5' },
    error: { main: '#DC2626', light: '#F87171', dark: '#B91C1C' },
    background: { default: BRAND.canvas, paper: '#FFFFFF' },
    text: { primary: BRAND.ink, secondary: BRAND.slate },
    divider: alpha(BRAND.ink, 0.08),
  },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily: '"Plus Jakarta Sans", "Inter", system-ui, -apple-system, "Segoe UI", sans-serif',
    h1: { fontWeight: 800, letterSpacing: '-0.03em' },
    h2: { fontWeight: 800, letterSpacing: '-0.025em' },
    h3: { fontWeight: 800, letterSpacing: '-0.02em' },
    h4: { fontWeight: 800, letterSpacing: '-0.02em' },
    h5: { fontWeight: 700, letterSpacing: '-0.01em' },
    h6: { fontWeight: 700, letterSpacing: '-0.01em' },
    subtitle1: { fontWeight: 600 },
    subtitle2: { fontWeight: 600 },
    button: { fontWeight: 600, textTransform: 'none', letterSpacing: 0 },
    overline: { fontWeight: 700, letterSpacing: '0.12em' },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: { backgroundColor: BRAND.canvas },
      },
    },
    MuiPaper: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: { backgroundImage: 'none', borderRadius: 16 },
        elevation: { ...glass(), boxShadow: softShadow },
        outlined: { ...glass(0.7), borderColor: alpha(BRAND.ink, 0.08) },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 20,
          transition: `transform .45s ${EASE}, box-shadow .45s ${EASE}, border-color .3s`,
          '&:hover': {
            transform: 'translateY(-4px)',
            boxShadow: liftShadow,
            borderColor: alpha(BRAND.sky, 0.18),
          },
        },
      },
    },
    MuiCardContent: {
      styleOverrides: { root: { padding: 24, '&:last-child': { paddingBottom: 24 } } },
    },
    MuiAppBar: {
      styleOverrides: {
        root: { ...glass(0.72), color: BRAND.ink, borderRadius: 0, boxShadow: 'none' },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: {
          borderRadius: 12,
          padding: '8px 18px',
          position: 'relative',
          overflow: 'hidden',
          transition: `transform .3s ${EASE}, box-shadow .3s ${EASE}, background-color .2s`,
          '&:active': { transform: 'translateY(0) scale(0.98)' },
        },
        contained: {
          // Shine sweep: an overlay, so it works with any bgcolor a page sets via sx
          '&::after': {
            content: '""',
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(110deg, transparent 30%, rgba(255,255,255,0.35) 50%, transparent 70%)',
            transform: 'translateX(-120%)',
            transition: `transform .8s ${EASE}`,
            pointerEvents: 'none',
          },
          '&:hover': { transform: 'translateY(-2px)' },
          '&:hover::after': { transform: 'translateX(120%)' },
        },
        containedPrimary: {
          boxShadow: `0 8px 20px -8px ${alpha(BRAND.sky, 0.7)}`,
          '&:hover': { boxShadow: `0 14px 28px -10px ${alpha(BRAND.sky, 0.75)}` },
        },
        containedSecondary: {
          boxShadow: `0 8px 20px -8px ${alpha(BRAND.accent, 0.6)}`,
        },
        outlined: {
          borderWidth: 1.5,
          '&:hover': { borderWidth: 1.5, transform: 'translateY(-2px)' },
        },
        sizeLarge: { padding: '12px 24px', fontSize: '1rem' },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          transition: `transform .25s ${EASE}, background-color .2s`,
          '&:hover': { transform: 'scale(1.08)' },
        },
      },
    },
    MuiFab: {
      styleOverrides: {
        root: { boxShadow: `0 10px 24px -8px ${alpha(BRAND.sky, 0.6)}` },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { fontWeight: 600, borderRadius: 10, transition: `transform .25s ${EASE}` },
        clickable: { '&:hover': { transform: 'translateY(-1px)' } },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          backgroundColor: alpha('#FFFFFF', 0.75),
          transition: 'box-shadow .25s, background-color .25s',
          '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: alpha(BRAND.sky, 0.45) },
          '&.Mui-focused': {
            backgroundColor: '#FFFFFF',
            boxShadow: `0 0 0 4px ${alpha(BRAND.sky, 0.12)}`,
          },
        },
        notchedOutline: { borderColor: alpha(BRAND.ink, 0.12) },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: { ...glass(0.94), borderRadius: 24, boxShadow: '0 40px 80px -20px rgba(15,23,42,0.35)' },
      },
    },
    MuiBackdrop: {
      styleOverrides: {
        root: {
          '&:not(.MuiBackdrop-invisible)': {
            backgroundColor: alpha(BRAND.ink, 0.35),
            backdropFilter: 'blur(4px)',
          },
        },
      },
    },
    MuiPopover: {
      styleOverrides: {
        paper: { ...glass(0.95), boxShadow: '0 20px 40px -12px rgba(15,23,42,0.25)' },
      },
    },
    MuiMenuItem: {
      styleOverrides: { root: { borderRadius: 8, margin: '2px 6px' } },
    },
    MuiListItemButton: {
      styleOverrides: { root: { borderRadius: 12 } },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: { backgroundColor: BRAND.ink, borderRadius: 8, fontSize: 12, fontWeight: 500, padding: '6px 10px' },
        arrow: { color: BRAND.ink },
      },
    },
    MuiTabs: {
      styleOverrides: {
        indicator: {
          height: 3,
          borderRadius: 3,
          background: `linear-gradient(90deg, ${BRAND.sky}, ${BRAND.skyLight})`,
        },
      },
    },
    MuiTab: {
      styleOverrides: { root: { fontWeight: 600, textTransform: 'none', minHeight: 48 } },
    },
    MuiTableHead: {
      styleOverrides: {
        root: {
          '& .MuiTableCell-head': {
            fontWeight: 700,
            fontSize: 12,
            textTransform: 'uppercase',
            letterSpacing: '0.06em',
            color: BRAND.slate,
            backgroundColor: alpha(BRAND.sky, 0.04),
          },
        },
      },
    },
    MuiTableRow: {
      styleOverrides: {
        root: {
          transition: 'background-color .2s',
          '&.MuiTableRow-hover:hover': { backgroundColor: alpha(BRAND.sky, 0.04) },
        },
      },
    },
    MuiTableCell: {
      styleOverrides: { root: { borderColor: alpha(BRAND.ink, 0.06) } },
    },
    MuiLinearProgress: {
      styleOverrides: {
        root: { borderRadius: 999, height: 8, backgroundColor: alpha(BRAND.sky, 0.1) },
        bar: { borderRadius: 999 },
      },
    },
    MuiAlert: {
      styleOverrides: { root: { borderRadius: 12, alignItems: 'center' } },
    },
    MuiAvatar: {
      styleOverrides: { root: { fontWeight: 700 } },
    },
    MuiContainer: {
      defaultProps: { maxWidth: 'lg' },
    },
  },
});

export default theme;
