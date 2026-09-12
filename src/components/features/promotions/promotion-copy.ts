import { formatMoney } from '@/lib/format-money';
import type { PublicPromotion } from '@/types/promotions';

export function promotionCopy(promotion: PublicPromotion): string {
  const benefit = promotion.discountType === 'percentage'
    ? `${promotion.discountValue}% off`
    : promotion.discountType === 'fixed'
      ? `${formatMoney(promotion.discountValue, 'GBP')} off`
      : 'Free delivery';
  const minimum = promotion.minimumBasketCents ? ` when you spend ${formatMoney(promotion.minimumBasketCents, 'GBP')}` : '';
  return `${promotion.name} · ${benefit}${minimum}`;
}
