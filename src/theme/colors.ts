/**
 * LBC Rider Design System — Color Tokens
 * Derived from DESIGN.md Material Design 3 color scheme
 */

export const Colors = {
  // Primary
  primary: '#af101a',
  onPrimary: '#ffffff',
  primaryContainer: '#d32f2f',
  onPrimaryContainer: '#fff2f0',
  primaryFixed: '#ffdad6',
  primaryFixedDim: '#ffb3ac',
  onPrimaryFixed: '#410003',
  onPrimaryFixedVariant: '#930010',
  inversePrimary: '#ffb3ac',

  // Secondary
  secondary: '#5f5e5e',
  onSecondary: '#ffffff',
  secondaryContainer: '#e2dfde',
  onSecondaryContainer: '#636262',
  secondaryFixed: '#e5e2e1',
  secondaryFixedDim: '#c8c6c5',
  onSecondaryFixed: '#1c1b1b',
  onSecondaryFixedVariant: '#474746',

  // Tertiary
  tertiary: '#005f7b',
  onTertiary: '#ffffff',
  tertiaryContainer: '#00799c',
  onTertiaryContainer: '#e9f7ff',
  tertiaryFixed: '#bee9ff',
  tertiaryFixedDim: '#7bd1f8',
  onTertiaryFixed: '#001f2a',
  onTertiaryFixedVariant: '#004d65',

  // Error
  error: '#ba1a1a',
  onError: '#ffffff',
  errorContainer: '#ffdad6',
  onErrorContainer: '#93000a',

  // Surface
  surface: '#fff8f7',
  onSurface: '#271816',
  surfaceDim: '#f1d3d0',
  surfaceBright: '#fff8f7',
  surfaceContainerLowest: '#ffffff',
  surfaceContainerLow: '#fff0ef',
  surfaceContainer: '#ffe9e7',
  surfaceContainerHigh: '#ffe2de',
  surfaceContainerHighest: '#f9dcd9',
  onSurfaceVariant: '#5b403d',
  surfaceVariant: '#f9dcd9',
  surfaceTint: '#ba1a20',
  inverseSurface: '#3e2c2a',
  inverseOnSurface: '#ffedeb',

  // Outline
  outline: '#8f6f6c',
  outlineVariant: '#e4beba',

  // Background
  background: '#fff8f7',
  onBackground: '#271816',

  // Status Colors (delivery lifecycle)
  statusSuccess: '#2E7D32',
  statusSuccessLight: '#E8F5E9',
  statusPending: '#5C6BC0',
  statusPendingLight: '#E8EAF6',
  statusFailed: '#D32F2F',
  statusFailedLight: '#FFEBEE',
  statusRts: '#7E57C2',
  statusRtsLight: '#EDE7F6',

  // Semantic
  white: '#ffffff',
  black: '#000000',
  transparent: 'transparent',
} as const;

export type ColorToken = keyof typeof Colors;
