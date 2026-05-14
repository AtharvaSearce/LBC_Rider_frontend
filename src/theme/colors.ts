export const colors = {
  primary: '#af101a',
  onPrimary: '#ffffff',
  primaryContainer: '#d32f2f',
  onPrimaryContainer: '#fff2f0',
  inversePrimary: '#ffb3ac',

  secondary: '#5f5e5e',
  onSecondary: '#ffffff',
  secondaryContainer: '#e2dfde',
  onSecondaryContainer: '#636262',

  tertiary: '#005f7b',
  onTertiary: '#ffffff',
  tertiaryContainer: '#00799c',
  onTertiaryContainer: '#e9f7ff',

  error: '#ba1a1a',
  onError: '#ffffff',
  errorContainer: '#ffdad6',
  onErrorContainer: '#93000a',

  surface: '#fff8f7',
  surfaceDim: '#f1d3d0',
  surfaceBright: '#fff8f7',
  surfaceContainerLowest: '#ffffff',
  surfaceContainerLow: '#fff0ef',
  surfaceContainer: '#ffe9e7',
  surfaceContainerHigh: '#ffe2de',
  surfaceContainerHighest: '#f9dcd9',
  onSurface: '#271816',
  onSurfaceVariant: '#5b403d',
  surfaceVariant: '#f9dcd9',
  surfaceTint: '#ba1a20',

  inverseSurface: '#3e2c2a',
  inverseOnSurface: '#ffedeb',

  outline: '#8f6f6c',
  outlineVariant: '#e4beba',

  background: '#fff8f7',
  onBackground: '#271816',

  primaryFixed: '#ffdad6',
  primaryFixedDim: '#ffb3ac',
  onPrimaryFixed: '#410003',
  onPrimaryFixedVariant: '#930010',

  secondaryFixed: '#e5e2e1',
  secondaryFixedDim: '#c8c6c5',
  onSecondaryFixed: '#1c1b1b',
  onSecondaryFixedVariant: '#474746',

  tertiaryFixed: '#bee9ff',
  tertiaryFixedDim: '#7bd1f8',
  onTertiaryFixed: '#001f2a',
  onTertiaryFixedVariant: '#004d65',

  // Status colors
  success: '#2E7D32',
  successLight: 'rgba(46, 125, 50, 0.1)',
  pending: '#5C6BC0',
  pendingLight: 'rgba(92, 107, 192, 0.1)',
  failed: '#D32F2F',
  failedLight: 'rgba(211, 47, 47, 0.1)',
  rts: '#7E57C2',
  rtsLight: 'rgba(126, 87, 194, 0.1)',

  // Utility
  white: '#ffffff',
  black: '#000000',
  transparent: 'transparent',
} as const;

export type ColorToken = keyof typeof colors;
