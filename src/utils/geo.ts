import type { LngLat, MapBounds } from '@/types';

/**
 * 判断点是否在地图视野内
 */
export function isPointInBounds(point: LngLat, bounds: MapBounds): boolean {
  const [lng, lat] = point;
  return (
    lng >= bounds.west &&
    lng <= bounds.east &&
    lat >= bounds.south &&
    lat <= bounds.north
  );
}

/**
 * 计算两点间距离 (Haversine 公式, 返回公里数)
 */
export function distanceKm(a: LngLat, b: LngLat): number {
  const R = 6371;
  const dLat = toRad(b[1] - a[1]);
  const dLng = toRad(b[0] - a[0]);
  const sinDLat = Math.sin(dLat / 2);
  const sinDLng = Math.sin(dLng / 2);
  const h =
    sinDLat * sinDLat +
    Math.cos(toRad(a[1])) * Math.cos(toRad(b[1])) * sinDLng * sinDLng;
  return R * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}
