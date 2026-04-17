// 本地存储工具
const { STORAGE_KEYS, MAX_WORKS_COUNT } = require('./const.js');

// 通用存储操作
const storage = {
  save(key, data) {
    try {
      wx.setStorageSync(key, data);
      return true;
    } catch (e) {
      console.error('保存失败:', e);
      return false;
    }
  },

  get(key, defaultValue = null) {
    try {
      const data = wx.getStorageSync(key);
      return data !== '' ? data : defaultValue;
    } catch (e) {
      console.error('读取失败:', e);
      return defaultValue;
    }
  },

  remove(key) {
    try {
      wx.removeStorageSync(key);
      return true;
    } catch (e) {
      console.error('删除失败:', e);
      return false;
    }
  }
};

// 作品管理
function saveWork(work) {
  const works = storage.get(STORAGE_KEYS.WORKS, []);
  works.unshift({ ...work, id: Date.now().toString(), createdAt: new Date().toISOString() });
  if (works.length > MAX_WORKS_COUNT) works.splice(MAX_WORKS_COUNT);
  return storage.save(STORAGE_KEYS.WORKS, works);
}

function getWorks() {
  return storage.get(STORAGE_KEYS.WORKS, []);
}

function deleteWork(workId) {
  const works = getWorks().filter(w => w.id !== workId);
  return storage.save(STORAGE_KEYS.WORKS, works);
}

function clearWorks() {
  return storage.save(STORAGE_KEYS.WORKS, []);
}

// 设置管理
function saveSettings(settings) {
  const current = getSettings();
  return storage.save(STORAGE_KEYS.SETTINGS, { ...current, ...settings });
}

function getSettings() {
  return storage.get(STORAGE_KEYS.SETTINGS, {});
}

// 统计管理
function getStats() {
  return storage.get(STORAGE_KEYS.STATS, {
    totalCount: 0,
    todayCount: 0,
    lastPracticeDate: null,
    categoryStats: {}
  });
}

function updateStats(poseCategory) {
  const stats = getStats();
  const today = new Date().toDateString();

  if (stats.lastPracticeDate !== today) {
    stats.todayCount = 0;
  }

  stats.totalCount++;
  stats.todayCount++;
  stats.lastPracticeDate = today;
  stats.categoryStats[poseCategory] = (stats.categoryStats[poseCategory] || 0) + 1;

  return storage.save(STORAGE_KEYS.STATS, stats);
}

module.exports = {
  saveWork,
  getWorks,
  deleteWork,
  clearWorks,
  saveSettings,
  getSettings,
  getStats,
  updateStats
};