/**
 * LBC Rider Design System — Typography
 * Font: Hanken Grotesk (loaded via expo-font)
 */
import { TextStyle } from 'react-native';

export const FontFamily = {
  regular: 'HankenGrotesk-Regular',
  medium: 'HankenGrotesk-Medium',
  bold: 'HankenGrotesk-Bold',
} as const;

export const Typography: Record<string, TextStyle> = {
  headlineLg: {
    fontFamily: FontFamily.bold,
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '700',
  },
  headlineMd: {
    fontFamily: FontFamily.bold,
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '700',
  },
  labelMd: {
    fontFamily: FontFamily.medium,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '500',
  },
  bodyMd: {
    fontFamily: FontFamily.regular,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '400',
  },
  detailSm: {
    fontFamily: FontFamily.regular,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '400',
  },
  detailXs: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '400',
  },
} as const;
