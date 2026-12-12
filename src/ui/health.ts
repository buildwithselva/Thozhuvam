import type { HealthType } from '@/data/types';
import type { IconName } from './core';

export const HEALTH_ICON: Record<HealthType, IconName> = {
  insemination: 'needle',
  pregnancy: 'stethoscope',
  calving: 'baby-bottle-outline',
  vaccine: 'shield-plus-outline',
  deworm: 'pill',
  vet: 'medical-bag',
};
