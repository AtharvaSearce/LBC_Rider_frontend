import { TextStyle } from 'react-native';

export const fontFamily = {
  regular: 'HankenGrotesk-Regular',
  medium: 'HankenGrotesk-Medium',
  bold: 'HankenGrotesk-Bold',
} as const;

export const typography: Record<string, TextStyle> = {
  headlineLg: {
    fontFamily: fontFamily.bold,
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '700',
  },
  headlineMd: {
    fontFamily: fontFamily.bold,
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '700',
  },
  labelMd: {
    fontFamily: fontFamily.medium,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '500',
  },
  bodyMd: {
    fontFamily: fontFamily.regular,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '400',
  },
  detailSm: {
    fontFamily: fontFamily.regular,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '400',
  },
  detailXs: {
    fontFamily: fontFamily.regular,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '400',
  },
} as const;
