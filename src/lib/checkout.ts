export type PromoKind = 'percent' | 'fixed' | 'freeship';

export interface Promo {
  kind: PromoKind;
  value: number;
  label: string;
  minSubtotal?: number;
}

export const PROMOS: Record<string, Promo> = {
  SPRUCE10: { kind: 'percent', value: 10, label: '−10% на весь заказ' },
  SPRUCE500: { kind: 'fixed', value: 500, label: '−500 ₽ при заказе от 3 000 ₽', minSubtotal: 3000 },
  FREESHIP: { kind: 'freeship', value: 0, label: 'Бесплатная курьерская доставка' },
};

export const DELIVERY_OPTIONS = {
  pickup: { cost: 0, label: 'Самовывоз', note: 'Сегодня из пункта выдачи · Москва, ул. Хвойная, 12' },
  courier: { cost: 390, label: 'Курьером', note: '1–3 дня, до двери · бесплатно от 5 000 ₽' },
} as const;

export type DeliveryMethod = keyof typeof DELIVERY_OPTIONS;

export const FREE_COURIER_THRESHOLD = 5000;

export interface Totals {
  subtotal: number;
  discount: number;
  deliveryCost: number;
  total: number;
}

export function computeTotals(subtotal: number, promoCode: string | null, method: DeliveryMethod): Totals {
  const promo = promoCode ? PROMOS[promoCode] : undefined;
  let discount = 0;
  if (promo && (!promo.minSubtotal || subtotal >= promo.minSubtotal)) {
    if (promo.kind === 'percent') discount = Math.round((subtotal * promo.value) / 100);
    if (promo.kind === 'fixed') discount = Math.min(promo.value, subtotal);
  }
  let deliveryCost: number = DELIVERY_OPTIONS[method].cost;
  if (method === 'courier' && subtotal - discount >= FREE_COURIER_THRESHOLD) deliveryCost = 0;
  if (promo?.kind === 'freeship') deliveryCost = 0;
  return { subtotal, discount, deliveryCost, total: subtotal - discount + deliveryCost };
}

export function validatePromo(code: string, subtotal: number): { ok: boolean; message: string } {
  const normalized = code.trim().toUpperCase();
  const promo = PROMOS[normalized];
  if (!promo) return { ok: false, message: 'Такого промокода нет. Проверьте написание.' };
  if (promo.minSubtotal && subtotal < promo.minSubtotal) {
    return { ok: false, message: `Промокод действует при заказе от ${promo.minSubtotal.toLocaleString('ru-RU')} ₽.` };
  }
  return { ok: true, message: promo.label };
}