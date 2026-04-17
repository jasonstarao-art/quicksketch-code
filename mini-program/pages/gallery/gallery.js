// pages/gallery/gallery.js
const { getWorks, deleteWork, clearWorks } = require('../../utils/storage.js');

Page({
  data: {
    works: [],
    showDetail: false,
    selectedWork: null,
    selectedIndex: null
  },

  onLoad() {
    this.loadWorks();
  },

  onShow() {
    this.loadWorks();
  },

  loadWorks() {
    const works = getWorks();
    this.setData({ works });
  },

  formatDate(dateStr) {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    const month = date.getMonth() + 1;
    const day = date.getDate();
    const hours = date.getHours().toString().padStart(2, '0');
    const mins = date.getMinutes().toString().padStart(2, '0');
    return `${month}/${day} ${hours}:${mins}`;
  },

  onWorkTap(e) {
    const { index } = e.currentTarget.dataset;
    const work = this.data.works[index];
    this.setData({
      showDetail: true,
      selectedWork: work,
      selectedIndex: index
    });
  },

  onCloseDetail() {
    this.setData({
      showDetail: false,
      selectedWork: null,
      selectedIndex: null
    });
  },

  preventTouchMove() {
    return false;
  },

  onSaveToAlbum() {
    if (!this.data.selectedWork) return;

    wx.showLoading({ title: '保存中...' });
    
    wx.saveImageToPhotosAlbum({
      filePath: this.data.selectedWork.imagePath,
      success: () => {
        wx.hideLoading();
        wx.showToast({
          title: '已保存到相册',
          icon: 'success'
        });
      },
      fail: err => {
        wx.hideLoading();
        if (err.errMsg && err.errMsg.includes('auth deny')) {
          wx.showModal({
            title: '提示',
            content: '需要您授权保存图片到相册',
            confirmText: '去授权',
            success: res => {
              if (res.confirm) {
                wx.openSetting();
              }
            }
          });
        } else {
          wx.showToast({
            title: '保存失败',
            icon: 'none'
          });
        }
      }
    });
  },

  onDeleteWork() {
    wx.showModal({
      title: '确认删除',
      content: '确定要删除这个作品吗？',
      success: res => {
        if (res.confirm) {
          const workId = this.data.selectedWork.id;
          deleteWork(workId);
          this.loadWorks();
          this.onCloseDetail();
          wx.showToast({
            title: '已删除',
            icon: 'success'
          });
        }
      }
    });
  },

  onClearAll() {
    wx.showModal({
      title: '确认清空',
      content: '确定要清空所有作品吗？此操作不可恢复。',
      success: res => {
        if (res.confirm) {
          clearWorks();
          this.loadWorks();
          wx.showToast({
            title: '已清空',
            icon: 'success'
          });
        }
      }
    });
  },

  onStartPractice() {
    wx.navigateBack();
  },

  onShareAppMessage() {
    return {
      title: '闪电速写 - 作品集',
      path: '/pages/index/index'
    };
  }
});
