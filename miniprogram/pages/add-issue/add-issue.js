// ...existing code...
Page({
  data: {
    plantName: '',
    categoryList: ['设备', '安全', '环境', '其他'],
    categoryIndex: 0,
    description: '',
    images: [],
    deadline: '',
    problems: [], // 整改单下的问题数组
    submitting: false // 防止重复提交
  },
  onLoad(options) {
    // 从上级页面传递当前水厂名
    const eventChannel = this.getOpenerEventChannel && this.getOpenerEventChannel();
    if (eventChannel) {
      eventChannel.on('plantName', plantName => {
        this.setData({ plantName });
      });
    }
  },
  onCategoryChange(e) {
    this.setData({ categoryIndex: e.detail.value });
  },
  onDescInput(e) {
    this.setData({ description: e.detail.value });
  },
  chooseImage() {
    wx.chooseImage({
      count: 3 - this.data.images.length,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: res => {
        this.setData({ images: this.data.images.concat(res.tempFilePaths) });
      }
    });
  },
  onDeadlineChange(e) {
    this.setData({ deadline: e.detail.value });
  },
  addOneProblem() {
    if (!this.data.description) {
      wx.showToast({ title: '请填写问题描述', icon: 'none' });
      return;
    }
    const problem = {
      category: this.data.categoryList[this.data.categoryIndex],
      description: this.data.description,
      images: this.data.images,
      status: 'pending',
      recordTime: this.getNowTime()
    };
    this.setData({
      problems: this.data.problems.concat(problem),
      description: '',
      images: []
    });
  },
  submitOrder() {
    if (this.data.submitting) return;
    if (!this.data.deadline) {
      wx.showToast({ title: '请选择建议完成期限', icon: 'none' });
      return;
    }
    if (this.data.problems.length === 0) {
      wx.showToast({ title: '请至少添加一个问题', icon: 'none' });
      return;
    }
    this.setData({ submitting: true });
    // 生成唯一整改单编号（可用时间戳或uuid等）
    const orderId = 'T' + Date.now();
    const order = {
      id: orderId,
      plant: this.data.plantName,
      deadline: this.data.deadline,
      problems: this.data.problems
    };
    wx.cloud.callFunction({
      name: 'tickets',
      data: { action: 'add', data: order },
      success: res => {
        wx.showToast({ title: '提交成功', icon: 'success' });
        // 通知上级页面刷新
        const eventChannel = this.getOpenerEventChannel && this.getOpenerEventChannel();
        if (eventChannel) {
          eventChannel.emit('addOrder', order);
        }
        setTimeout(() => {
          this.setData({ submitting: false });
          wx.navigateBack();
        }, 1200);
      },
      fail: err => {
        this.setData({ submitting: false });
        wx.showModal({ title: '提交失败', content: JSON.stringify(err), showCancel: false });
      }
    });
  },
  getNowTime() {
    const now = new Date();
    return `${now.getFullYear()}年${now.getMonth()+1}月${now.getDate()}日 ${now.getHours()}:${now.getMinutes()<10?'0':''}${now.getMinutes()}`;
  }
});
