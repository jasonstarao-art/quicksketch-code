// pages/index/index.js
const { POSE_CATEGORIES, TIMER_OPTIONS, DEFAULT_SETTINGS } = require('../../utils/const.js');
const { getStats, getSettings } = require('../../utils/storage.js');

Page({
  data: {
    categories: POSE_CATEGORIES,
    timerOptions: TIMER_OPTIONS,
    timerOptionsRow1: [
      { value: 15, label: '15秒' },
      { value: 30, label: '30秒' },
      { value: 60, label: '60秒' }
    ],
    timerOptionsRow2: [
      { value: 90, label: '90秒' },
      { value: 120, label: '120秒' },
      { value: 180, label: '180秒' }
    ],
    selectedCategory: 'male',
    selectedTimer: 30,
    stats: {
      todayCount: 0,
      totalCount: 0
    },
    statusBarHeight: 20
  },

  onLoad() {
    // 获取系统信息用于安全区域
    const sysInfo = wx.getSystemInfoSync();
    this.setData({
      statusBarHeight: sysInfo.statusBarHeight || 20
    });

    // 加载统计数据
    this.loadStats();

    // 加载用户设置
    this.loadSettings();
  },

  onShow() {
    // 每次显示页面时刷新统计
    this.loadStats();
  },

  loadStats() {
    const stats = getStats();
    this.setData({ stats });
  },

  loadSettings() {
    const settings = getSettings();
    if (settings.selectedTimer) {
      this.setData({ selectedTimer: settings.selectedTimer });
    }
    if (settings.selectedCategory) {
      this.setData({ selectedCategory: settings.selectedCategory });
    }
  },

  onTimerSelect(e) {
    const { value } = e.currentTarget.dataset;
    this.setData({ selectedTimer: value });
  },

  onCategorySelect(e) {
    const { category } = e.currentTarget.dataset;
    this.setData({ selectedCategory: category });
  },

  onStartPractice() {
    wx.navigateTo({
      url: `/pages/sketch/sketch?category=${this.data.selectedCategory}&duration=${this.data.selectedTimer}`
    });
  },

  onOpenGallery() {
    wx.navigateTo({
      url: '/pages/gallery/gallery'
    });
  },

  onOpenSettings() {
    wx.navigateTo({
      url: '/pages/settings/settings'
    });
  }
});
