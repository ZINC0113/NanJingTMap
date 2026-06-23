import type { NanjingDistrict } from '@/types';
import { DISTRICT_NAMES } from '@/types';

export function formatDistrict(id: NanjingDistrict): string {
  return DISTRICT_NAMES[id] || id;
}

export function formatRating(rating: number | undefined): string {
  if (rating == null) return '暂无评分';
  return rating.toFixed(1);
}

export function formatPrice(price: string | undefined): string {
  if (!price) return '暂无信息';
  return price === '免费' ? '🆓 免费' : `🎫 ${price}`;
}

export function formatHours(hours: string | undefined): string {
  if (!hours) return '暂无信息';
  return hours;
}

export function cn(...classes: (string | boolean | undefined | null)[]): string {
  return classes.filter(Boolean).join(' ');
}
