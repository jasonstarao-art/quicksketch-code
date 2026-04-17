/**
 * 画布工具类 - 处理绘画逻辑
 */
class SketchCanvas {
  constructor(canvasId, options = {}) {
    this.canvasId = canvasId;
    this.ctx = null;
    this.isDrawing = false;
    this.touchPoints = [];
    this.maxHistoryLength = 50;

    this.config = {
      lineWidth: options.lineWidth || 2,
      strokeStyle: options.strokeStyle || '#000000',
      lineCap: options.lineCap || 'round',
      lineJoin: options.lineJoin || 'round',
      isEraser: false,
      ...options
    };

    this.history = [];
    this.redoStack = [];
    this.width = 0;
    this.height = 0;
  }

  init() {
    this.ctx = wx.createCanvasContext(this.canvasId);
    this.setConfig(this.config);
    this._initHistory();
  }

  _initHistory() {
    this.history = [];
    this.redoStack = [];
    this._saveCanvasState();
  }

  _saveCanvasState() {
    wx.canvasToTempFilePath({
      canvasId: this.canvasId,
      success: res => {
        const fs = wx.getFileSystemManager();
        if (fs) {
          this.history.push({ tempFilePath: res.tempFilePath, config: { ...this.config } });
          if (this.history.length > this.maxHistoryLength) this.history.shift();
          this.redoStack = [];
        }
      },
      fail: () => {
        this.history.push({ config: { ...this.config } });
      }
    });
  }

  setSize(width, height) {
    this.width = width;
    this.height = height;
  }

  setConfig(config) {
    const ctx = this.ctx;
    if (config.lineWidth !== undefined) {
      this.config.lineWidth = config.lineWidth;
      ctx.setLineWidth(config.lineWidth);
    }
    if (config.strokeStyle !== undefined) {
      this.config.strokeStyle = config.strokeStyle;
      ctx.setStrokeStyle(config.strokeStyle);
    }
    if (config.lineCap !== undefined) {
      this.config.lineCap = config.lineCap;
      ctx.setLineCap(config.lineCap);
    }
    if (config.lineJoin !== undefined) {
      this.config.lineJoin = config.lineJoin;
      ctx.setLineJoin(config.lineJoin);
    }
    if (config.isEraser !== undefined) {
      this.config.isEraser = config.isEraser;
    }
  }

  onTouchStart(x, y) {
    this.isDrawing = true;
    this.touchPoints = [{ x, y }];
    this.ctx.beginPath();
    this.ctx.moveTo(x, y);

    if (this.config.isEraser) {
      this.ctx.globalCompositeOperation = 'destination-out';
      this.ctx.setGlobalAlpha(1);
    } else {
      this.ctx.globalCompositeOperation = 'source-over';
    }
  }

  onTouchMove(x, y) {
    if (!this.isDrawing) return;
    this.touchPoints.push({ x, y });

    if (this.touchPoints.length >= 2) {
      const p1 = this.touchPoints[this.touchPoints.length - 2];
      const p2 = this.touchPoints[this.touchPoints.length - 1];
      this.ctx.moveTo(p1.x, p1.y);
      this.ctx.lineTo(p2.x, p2.y);
      this.ctx.stroke();
      this.ctx.draw(true);
    }
  }

  onTouchEnd() {
    if (this.isDrawing) {
      this.isDrawing = false;
      this.touchPoints = [];
      this.ctx.draw(true);
      this._saveCanvasState();
    }
  }

  clear(color = '#FFFFFF') {
    this.ctx.clearRect(0, 0, this.width, this.height);
    if (color !== '#FFFFFF' && color !== 'transparent') {
      this.ctx.setFillStyle(color);
      this.ctx.fillRect(0, 0, this.width, this.height);
    }
    this.ctx.draw();
    this._initHistory();
  }

  undo() {
    if (this.history.length <= 1) return false;

    const current = this.history.pop();
    this.redoStack.push(current);
    const prev = this.history[this.history.length - 1];

    this.ctx.clearRect(0, 0, this.width, this.height);
    if (prev.tempFilePath) {
      this.ctx.drawImage(prev.tempFilePath, 0, 0, this.width, this.height);
    }
    if (prev.config) this.setConfig(prev.config);
    this.ctx.draw();
    return true;
  }

  redo() {
    if (this.redoStack.length === 0) return false;

    const next = this.redoStack.pop();
    this.history.push(next);

    this.ctx.clearRect(0, 0, this.width, this.height);
    if (next.tempFilePath) {
      this.ctx.drawImage(next.tempFilePath, 0, 0, this.width, this.height);
    }
    if (next.config) this.setConfig(next.config);
    this.ctx.draw();
    return true;
  }

  exportImage() {
    return new Promise((resolve, reject) => {
      wx.canvasToTempFilePath({
        canvasId: this.canvasId,
        success: res => resolve(res.tempFilePath),
        fail: err => reject(err)
      });
    });
  }

  drawGrid(size = 3, color = '#E0E0E0') {
    this.ctx.save();
    this.ctx.setStrokeStyle(color);
    this.ctx.setLineWidth(0.5);

    for (let i = 1; i < size; i++) {
      const x = (i / size) * this.width;
      const y = (i / size) * this.height;
      this.ctx.moveTo(x, 0);
      this.ctx.lineTo(x, this.height);
      this.ctx.moveTo(0, y);
      this.ctx.lineTo(this.width, y);
    }

    this.ctx.stroke();
    this.ctx.restore();
    this.ctx.draw();
  }

  canUndo() { return this.history.length > 1; }
  canRedo() { return this.redoStack.length > 0; }
}

module.exports = SketchCanvas;