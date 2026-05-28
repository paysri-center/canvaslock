
import { TopUpPackage } from './types';

export const TOP_UP_PACKAGES: TopUpPackage[] = [
  {
    id: 'starter',
    name: 'Starter Pack',
    credits: 50,
    price: 100000,
    description: 'Perfect for small side projects.',
  },
  {
    id: 'pro',
    name: 'Pro Tier',
    credits: 200,
    price: 200000,
    description: 'For large-scale applications.',
    popular: true,
  },
  {
    id: 'growth',
    name: 'Growth Plan',
    credits: 100,
    price: 150000,
    description: 'Best value for growing businesses.',
  },
];

export const LICENSE_FORMATS = {
  SIMPLE: { id: 'SIMPLE', name: 'Simple (XXXXXXXX)', description: '8-character alphanumeric' },
  STANDARD: { id: 'STANDARD', name: 'Standard (XXXX-XXXX)', description: 'Standard format with dash' },
  PRO: { id: 'PRO', name: 'Pro (XXXX-XXXX-XXXX)', description: 'Professional 12-character format' },
};
