// 应用常量配置

// 姿势分类
const POSE_CATEGORIES = [
  { id: 'male', name: '男性', icon: '👨', color: '#4A90D9' },
  { id: 'female', name: '女性', icon: '👩', color: '#E94B64' },
  { id: 'duo', name: '双人', icon: '👥', color: '#7B68EE' },
  { id: 'face', name: '面部', icon: '😊', color: '#50C878' },
  { id: 'hand', name: '手部', icon: '✋', color: '#FFB347' }
];

// 计时器选项（秒）
const TIMER_OPTIONS = [
  { value: 15, label: '15秒' },
  { value: 30, label: '30秒' },
  { value: 60, label: '60秒' },
  { value: 90, label: '90秒' },
  { value: 120, label: '120秒' },
  { value: 180, label: '180秒' }
];

// 画笔类型 - 参考界面风格
const BRUSH_TYPES = [
  { id: 'pencil', name: '铅笔', icon: '✏️', lineWidth: 2, lineCap: 'round' },
  { id: 'pen', name: '针管笔', icon: '🖊️', lineWidth: 3, lineCap: 'round' },
  { id: 'marker', name: '马克笔', icon: '🖌️', lineWidth: 8, lineCap: 'square' },
  { id: 'chalk', name: '色粉笔', icon: '🎨', lineWidth: 12, lineCap: 'round' },
  { id: 'eraser', name: '橡皮擦', icon: '🧽', lineWidth: 20, isEraser: true }
];

// 预设颜色（16色）
const PRESET_COLORS = [
  '#000000', '#333333', '#666666', '#999999',  // 黑色系
  '#CCCCCC', '#E0E0E0', '#F5F5F5', '#FFFFFF',  // 灰色系
  '#FF0000', '#FF6600', '#FFCC00', '#00CC00',  // 鲜艳色
  '#0066FF', '#6600FF', '#FF0066', '#00CCCC'   // 蓝紫色
];

// 默认画布尺寸
const DEFAULT_CANVAS = {
  width: 375,
  height: 500,
  backgroundColor: '#FFFFFF'
};

// 存储键名
const STORAGE_KEYS = {
  WORKS: 'croquis_works',           // 作品列表
  SETTINGS: 'croquis_settings',     // 用户设置
  FAVORITES: 'croquis_favorites',  // 收藏姿势
  STATS: 'croquis_stats'           // 练习统计
};

// 默认设置
const DEFAULT_SETTINGS = {
  timerDuration: 30,        // 默认计时时长
  defaultBrush: 'pencil',   // 默认画笔
  defaultColor: '#000000',  // 默认颜色
  defaultLineWidth: 2,      // 默认线宽
  showGrid: true,           // 是否显示网格（默认开启）
  gridSize: 3,              // 网格大小
  autoSave: true            // 自动保存
};

// 最大保存作品数
const MAX_WORKS_COUNT = 2000;

module.exports = {
  POSE_CATEGORIES,
  TIMER_OPTIONS,
  BRUSH_TYPES,
  PRESET_COLORS,
  DEFAULT_CANVAS,
  STORAGE_KEYS,
  DEFAULT_SETTINGS,
  MAX_WORKS_COUNT
};
