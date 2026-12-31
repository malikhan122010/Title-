import type { AccentSlot } from '../types/vault';

export const ACCENT_BADGE_CLASSES: Record<AccentSlot, string> = {
  primary: 'bg-primary text-on-primary',
  secondary: 'bg-secondary text-on-secondary',
  tertiary: 'bg-tertiary text-on-tertiary',
  'primary-container': 'bg-primary-container text-on-primary-container',
  'secondary-container': 'bg-secondary-container text-on-secondary-container',
  'tertiary-container': 'bg-tertiary-container text-on-tertiary-container',
};

export const ACCENT_TEXT_CLASSES: Record<AccentSlot, string> = {
  primary: 'text-primary',
  secondary: 'text-secondary',
  tertiary: 'text-tertiary',
  'primary-container': 'text-primary',
  'secondary-container': 'text-secondary',
  'tertiary-container': 'text-tertiary',
};
