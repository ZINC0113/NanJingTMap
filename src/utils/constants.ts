import type { AttractionCategory, NanjingDistrict } from '@/types';

// === 景点分类 — 颜色 + 图标 ===
export const CATEGORY_COLORS: Record<AttractionCategory, { marker: string; bg: string; text: string; icon: string }> = {
  historical: { marker: '#b45309', bg: '#fef2f2', text: '#991b1b', icon: '🏛️' },
  natural:   { marker: '#16a34a', bg: '#f0fdf4', text: '#166534', icon: '🏔️' },
  cultural:  { marker: '#2563eb', bg: '#eff6ff', text: '#1e40af', icon: '🏛️' },
  memorial:  { marker: '#7c3aed', bg: '#faf5ff', text: '#6b21a8', icon: '🕯️' },
  modern:    { marker: '#ea580c', bg: '#fffbeb', text: '#92400e', icon: '🏙️' },
};

// === 地图标记颜色 (景点分类 + 餐厅分类) ===
export const CAT_MARKER_COLORS: Record<string, string> = {
  // 景点
  historical: '#b45309', natural: '#16a34a', cultural: '#2563eb',
  memorial: '#7c3aed', modern: '#ea580c',
  // 餐厅
  snack: '#f59e0b', formal: '#dc2626', dessert: '#ec4899',
  noodle: '#84cc16', timehonored: '#d97706',
};

// === 地图标记图标 ===
export const CAT_ICONS: Record<string, string> = {
  historical: '🏛', natural: '🌿', cultural: '🏛', memorial: '🕯', modern: '🏙',
  snack: '🍜', formal: '🍽️', dessert: '🍰', noodle: '🍝', timehonored: '🏮',
};

// === 分类中文名 ===
export const CATEGORY_NAMES_ZH: Record<string, string> = {
  historical: '历史古迹', natural: '自然风光', cultural: '文化场馆',
  memorial: '纪念陵园', modern: '现代地标',
  snack: '小吃', formal: '正餐', dessert: '甜品',
  noodle: '面馆', timehonored: '老字号',
};

// === 行政区划多边形填充色 (柔和暖色，用于地图覆盖层和侧栏) ===
export const DISTRICT_POLYGON_COLORS: Record<string, string> = {
  xuanwu: 'rgba(245,240,232,0.38)', qinhuai: 'rgba(232,240,238,0.38)',
  gulou: 'rgba(245,234,236,0.38)', jianye: 'rgba(234,240,247,0.38)',
  qixia: 'rgba(245,240,232,0.38)', yuhuatai: 'rgba(232,240,238,0.38)',
  jiangning: 'rgba(245,234,236,0.38)', pukou: 'rgba(234,240,247,0.38)',
  luhe: 'rgba(245,240,232,0.38)', lishui: 'rgba(232,240,238,0.38)',
  gaochun: 'rgba(245,234,236,0.38)',
};

// === 行政区划描边色 (更鲜明的分区色) ===
export const DISTRICT_STROKE_COLORS: Record<string, string> = {
  xuanwu: '#d4a76a', qinhuai: '#8cb4a0', gulou: '#c9a0a8', jianye: '#8ca8c4',
  qixia: '#bfae8a', yuhuatai: '#7da89a', jiangning: '#c49aa0', pukou: '#7d9bb5',
  luhe: '#c4b48a', lishui: '#8cbfa0', gaochun: '#c4a0a8',
};

// === 行政区划中文名 ===
export const DISTRICT_NAMES: Record<string, string> = {
  xuanwu: '玄武区', qinhuai: '秦淮区', jianye: '建邺区', gulou: '鼓楼区',
  qixia: '栖霞区', yuhuatai: '雨花台区', jiangning: '江宁区', pukou: '浦口区',
  luhe: '六合区', lishui: '溧水区', gaochun: '高淳区',
};

// === 南京中心坐标 / 默认缩放 ===
export const NANJING_CENTER: [number, number] = [118.796877, 32.060255];
export const DEFAULT_ZOOM = 11;

// === 地图美化样式 ===
export const MAP_STYLE = 'amap://styles/whitesmoke';            // 亮白烟色 — 宣纸质感底层
export const MAP_FEATURES = ['bg', 'road', 'building'] as const; // 保留面/道路/建筑
export const MAP_VIEW_MODE: '3D' = '3D';
export const MAP_ZOOM = 12;                                     // 初始放大一级，更有沉浸感

// === 高德 API ===
export const AMAP_KEY = import.meta.env.VITE_AMAP_KEY || '';
export const AMAP_VERSION = '2.0';
