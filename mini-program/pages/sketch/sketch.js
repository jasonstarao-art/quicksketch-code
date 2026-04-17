const SketchCanvas = require('../../utils/sketch-canvas.js');
const { BRUSH_TYPES, PRESET_COLORS } = require('../../utils/const.js');
const { getPosesByCategory } = require('../../utils/pose-data.js');
const { saveWork, getSettings, saveSettings, updateStats } = require('../../utils/storage.js');

// 圆形计时器周长 (2 * π * 45 ≈ 282.7)
const TIMER_CIRCUMFERENCE = 282.74;

Page({
  data: {
    // 姿势相关
    category: 'male',
    poseList: [],
    currentIndex: 0,
    currentPose: {},
    imageError: false,

    // 计时器相关
    duration: 30,
    remainingTime: 30,
    timerInterval: null,
    isPlaying: true,
    timerDashArray: TIMER_CIRCUMFERENCE,
    timerDashOffset: 0,

    // 画布相关
    brushTypes: BRUSH_TYPES,
    colors: PRESET_COLORS,
    currentBrush: 'pencil',
    currentColor: '#000000',
    windowHeight: 0,
    statusBarHeight: 20,

    // 显示相关
    showGrid: true,
    isLooping: true,

    // 工具栏 - 默认隐藏
    showBottomBar: false
  },

  sketchCanvas: null,

  // ============ 生命周期 ============

  onLoad(options) {
    const { category = 'male', duration = 30 } = options;
    const parsedDuration = Math.max(1, parseInt(duration) || 30);
    this.setData({
      category,
      duration: parsedDuration,
      remainingTime: parsedDuration
    });
    this.loadPoses(category);
    this.loadSettings();
    this.getSystemInfo();
  },

  onReady() {
    setTimeout(() => this.initCanvas(), 100);
  },

  onUnload() {
    this.clearTimer();
    this.autoSave();
  },

  // ============ 数据加载 ============

  loadPoses(category) {
    const poses = getPosesByCategory(category);
    if (poses.length > 0) {
      this.setData({ poseList: poses, currentIndex: 0, currentPose: poses[0] });
    } else {
      const demoPose = { id: 'demo_01', category, name: '演示姿势', difficulty: 'easy', image: '' };
      this.setData({ poseList: [demoPose], currentIndex: 0, currentPose: demoPose });
    }
  },

  loadSettings() {
    const settings = getSettings();
    this.setData({
      showGrid: settings.showGrid !== false
    });
  },

  getSystemInfo() {
    const sysInfo = wx.getSystemInfoSync();
    const { windowHeight, statusBarHeight = 20 } = sysInfo;
    this.setData({ windowHeight, statusBarHeight });
  },

  initCanvas() {
    wx.createSelectorQuery().select('.canvas-section').boundingClientRect(rect => {
      if (!rect) return;

      this.sketchCanvas = new SketchCanvas('sketchCanvas', {
        lineWidth: 2,
        strokeStyle: this.data.currentColor
      });
      this.sketchCanvas.init();
      this.sketchCanvas.setSize(rect.width, rect.height);

      if (this.data.showGrid) {
        this.drawGrid();
      }

      if (this.data.isPlaying) this.startTimer();
    }).exec();
  },

  // ============ 计时器 ============

  startTimer() {
    if (this.data.timerInterval) clearInterval(this.data.timerInterval);
    let remaining = Number(this.data.remainingTime) || this.data.duration;
    this.data.timerInterval = setInterval(() => {
      remaining = Math.max(0, remaining - 1);
      this.updateTimerDisplay(remaining);
      if (remaining <= 0) this.onTimerComplete();
    }, 1000);
  },

  updateTimerDisplay(remaining) {
    const progress = remaining / this.data.duration;
    const dashOffset = TIMER_CIRCUMFERENCE * (1 - progress);
    this.setData({
      remainingTime: remaining,
      timerDashOffset: dashOffset
    });
  },

  clearTimer() {
    if (this.data.timerInterval) {
      clearInterval(this.data.timerInterval);
      this.data.timerInterval = null;
    }
  },

  resetTimer() {
    this.clearTimer();
    this.setData({ remainingTime: this.data.duration });
    this.updateTimerDisplay(this.data.duration);
    if (this.data.isPlaying) this.startTimer();
  },

  onTimerComplete() {
    this.autoSave();
    if (this.data.isLooping) {
      updateStats(this.data.category);
      this.autoNextPose();
    } else {
      this.pauseTimer();
    }
  },

  onTogglePlay() {
    this.data.isPlaying ? this.pauseTimer() : this.resumeTimer();
  },

  pauseTimer() {
    this.clearTimer();
    this.setData({ isPlaying: false });
  },

  resumeTimer() {
    this.setData({ isPlaying: true });
    this.startTimer();
  },

  autoNextPose() {
    const nextIndex = (this.data.currentIndex + 1) % this.data.poseList.length;
    this.goToPose(nextIndex);
  },

  // ============ 下一张 ============

  onNextPose() {
    this.autoSave();
    updateStats(this.data.category);
    this.autoNextPose();
  },

  goToPose(index) {
    this.setData({
      currentIndex: index,
      currentPose: this.data.poseList[index],
      imageError: false
    });
    this.resetTimer();
  },

  // ============ 画布触摸 ============

  onTouchStart(e) {
    if (!this.sketchCanvas) return;
    const { x, y } = e.touches[0];
    this.sketchCanvas.onTouchStart(x, y);
  },

  onTouchMove(e) {
    if (!this.sketchCanvas) return;
    const { x, y } = e.touches[0];
    this.sketchCanvas.onTouchMove(x, y);
  },

  onTouchEnd() {
    this.sketchCanvas?.onTouchEnd();
  },

  // ============ 工具选择 ============

  onBrushSelect(e) {
    const { brush } = e.currentTarget.dataset;
    const brushInfo = this.data.brushTypes.find(b => b.id === brush);
    if (!brushInfo) return;

    this.setData({ currentBrush: brush });
    if (this.sketchCanvas) {
      this.sketchCanvas.setConfig({
        lineWidth: brushInfo.lineWidth,
        lineCap: brushInfo.lineCap,
        isEraser: brushInfo.isEraser || false,
        strokeStyle: brushInfo.isEraser ? '#FFFFFF' : this.data.currentColor
      });
    }
  },

  onColorSelect(e) {
    const { color } = e.currentTarget.dataset;
    this.setData({ currentColor: color, currentBrush: 'pencil' });
    if (this.sketchCanvas) {
      this.sketchCanvas.setConfig({ strokeStyle: color, isEraser: false });
    }
  },

  onUndo() {
    this.sketchCanvas?.undo();
  },

  onClear() {
    wx.showModal({
      title: '确认清空',
      content: '确定要清空当前画布吗？',
      success: res => {
        if (res.confirm && this.sketchCanvas) {
          this.sketchCanvas.clear();
          if (this.data.showGrid) {
            this.drawGrid();
          }
        }
      }
    });
  },

  // ============ 工具栏切换 ============

  onToggleBottomBar() {
    const showBottomBar = !this.data.showBottomBar;
    this.setData({ showBottomBar });
  },

  // ============ 显示控制 ============

  onToggleGrid() {
    const showGrid = !this.data.showGrid;
    this.setData({ showGrid });
    if (this.sketchCanvas) {
      if (showGrid) {
        this.drawGrid();
      } else {
        this.sketchCanvas.ctx.draw();
      }
    }
    saveSettings({ showGrid });
  },

  drawGrid() {
    if (!this.sketchCanvas) return;
    const ctx = this.sketchCanvas.ctx;
    const width = this.sketchCanvas.width;
    const height = this.sketchCanvas.height;

    ctx.save();
    ctx.setStrokeStyle('#E0E0E0');
    ctx.setLineWidth(0.5);

    ctx.moveTo(width / 3, 0);
    ctx.lineTo(width / 3, height);
    ctx.moveTo(width * 2 / 3, 0);
    ctx.lineTo(width * 2 / 3, height);
    ctx.moveTo(0, height / 3);
    ctx.lineTo(width, height / 3);
    ctx.moveTo(0, height * 2 / 3);
    ctx.lineTo(width, height * 2 / 3);

    ctx.stroke();
    ctx.restore();
    ctx.draw(true);
  },

  onImageError() {
    this.setData({ imageError: true });
  },

  // ============ 返回 ============

  onBack() {
    this.autoSave();
    wx.navigateBack();
  },

  // ============ 自动保存 ============

  async autoSave() {
    if (!this.sketchCanvas) return;
    try {
      const imagePath = await this.sketchCanvas.exportImage();
      saveWork({
        poseId: this.data.currentPose.id,
        poseName: this.data.currentPose.name,
        category: this.data.category,
        duration: this.data.duration,
        imagePath,
        thumbnailPath: imagePath
      });
    } catch (err) {
      console.error('自动保存失败:', err);
    }
  }
});