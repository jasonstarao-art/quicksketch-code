// pages/settings/settings.js
const { TIMER_OPTIONS, BRUSH_TYPES, DEFAULT_SETTINGS } = require('../../utils/const.js');
const { getSettings, saveSettings, clearWorks, getWorks } = require('../../utils/storage.js');

Page({
  data: {
    timerOptions: TIMER_OPTIONS,
    brushOptions: BRUSH_TYPES.filter(b => !b.isEraser),
    settings: { ...DEFAULT_SETTINGS },
    timerIndex: 2, // 默认选中30秒
    brushIndex: 0
  },

  onLoad() {
    this.loadSettings();
  },

  loadSettings() {
    const saved = getSettings();
    const settings = { ...DEFAULT_SETTINGS, ...saved };
    this.setData({ settings });

    // 设置picker索引
    const timerIndex = TIMER_OPTIONS.findIndex(t => t.value === settings.timerDuration);
    if (timerIndex !== -1) {
      this.setData({ timerIndex });
    }

    const brushIndex = BRUSH_TYPES.findIndex(b => b.id === settings.defaultBrush && !b.isEraser);
    if (brushIndex !== -1) {
      this.setData({ brushIndex });
    }
  },

  onTimerChange(e) {
    const { value } = e.detail;
    const duration = TIMER_OPTIONS[value].value;
    this.updateSetting('timerDuration', duration);
    this.setData({ timerIndex: value });
  },

  onBrushChange(e) {
    const { value } = e.detail;
    const brush = BRUSH_TYPES.filter(b => !b.isEraser)[value];
    if (brush) {
      this.updateSetting('defaultBrush', brush.id);
      this.updateSetting('defaultLineWidth', brush.lineWidth);
    }
  },

  onLineWidthChange(e) {
    const { value } = e.detail;
    this.updateSetting('defaultLineWidth', value);
  },

  onGridSwitch(e) {
    const { value } = e.detail;
    this.updateSetting('showGrid', value);
  },

  onAutoSaveSwitch(e) {
    const { value } = e.detail;
    this.updateSetting('autoSave', value);
  },

  updateSetting(key, value) {
    const settings = { ...this.data.settings, [key]: value };
    this.setData({ settings });
    saveSettings(settings);
  },

  onClearCache() {
    wx.showModal({
      title: '清除缓存',
      content: '确定要清除所有缓存数据吗？作品不会被删除。',
      success: res => {
        if (res.confirm) {
          try {
            wx.clearStorageSync();
            // 恢复默认设置
            this.setData({ settings: { ...DEFAULT_SETTINGS } });
            saveSettings(DEFAULT_SETTINGS);
            wx.showToast({
              title: '已清除',
              icon: 'success'
            });
          } catch (e) {
            wx.showToast({
              title: '清除失败',
              icon: 'none'
            });
          }
        }
      }
    });
  },

  onExportData() {
    const works = getWorks();
    
    if (works.length === 0) {
      wx.showToast({
        title: '暂无作品可导出',
        icon: 'none'
      });
      return;
    }

    wx.showLoading({ title: '导出中...' });

    // 生成导出数据
    const exportData = {
      exportTime: new Date().toISOString(),
      totalCount: works.length,
      works: works.map(w => ({
        poseName: w.poseName,
        category: w.category,
        duration: w.duration,
        createdAt: w.createdAt
      }))
    };

    // 保存为JSON
    const fileName = `pose-croquis-export-${Date.now()}.json`;
    const filePath = `${wx.env.USER_DATA_PATH}/${fileName}`;

    wx.getFileSystemManager().writeFile({
      filePath,
      data: JSON.stringify(exportData, null, 2),
      encoding: 'utf8',
      success: () => {
        wx.hideLoading();
        wx.showModal({
          title: '导出成功',
          content: `已导出 ${works.length} 件作品的记录`,
          confirmText: '查看',
          cancelText: '关闭',
          success: res => {
            if (res.confirm) {
              // 可以让用户分享或打开文件
              wx.showToast({
                title: '文件已保存',
                icon: 'success'
              });
            }
          }
        });
      },
      fail: err => {
        wx.hideLoading();
        wx.showToast({
          title: '导出失败',
          icon: 'none'
        });
      }
    });
  }
});
