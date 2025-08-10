  Page({
    goBack() {
      wx.navigateBack();
    },
  data: {
    problemList: [],
    ticketId: '',
    plant: '',
    createTime: ''
  },
  onLoad(options) {
    // 支持通过options传递id，或eventChannel传递orderDetail
    if (options && options.id) {
      this.setData({ ticketId: options.id });
      this.fetchTicketDetail(options.id);
    } else {
      // 兼容老逻辑
      const eventChannel = this.getOpenerEventChannel();
      eventChannel.on && eventChannel.on('orderDetail', (order) => {
        if (order && order._id) {
          this.setData({
            ticketId: order._id,
            problemList: order.problems,
            plant: order.plant || '',
            createTime: order.problems[0] && order.problems[0].recordTime ? order.problems[0].recordTime : ''
          });
        }
      });
    }
  },
  fetchTicketDetail(id) {
    wx.cloud.callFunction({
      name: 'ticketDetail',
      data: { action: 'get', id },
      success: res => {
        if (res.result && res.result.data && res.result.data.problems) {
          this.setData({
            problemList: res.result.data.problems,
            plant: res.result.data.plant || '',
            createTime: res.result.data.problems[0] && res.result.data.problems[0].recordTime ? res.result.data.problems[0].recordTime : ''
          });
        } else {
          wx.showModal({ title: '提示', content: '未找到整改单详情', showCancel: false });
        }
      },
      fail: err => {
        wx.showModal({ title: '错误', content: '获取整改单失败', showCancel: false });
      }
    });
  },
  previewImage(e) {
    const current = e.currentTarget.dataset.current;
    const idx = e.currentTarget.dataset.problemIndex;
    const urls = this.data.problemList[idx].images;
    wx.previewImage({
      current,
      urls
    });
  },
  uploadMedia(e) {
    const idx = e.currentTarget.dataset.problemIndex;
    wx.chooseImage({
      count: 3,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        const files = res.tempFilePaths;
        const problems = this.data.problemList.slice();
        problems[idx].rectifyImages = (problems[idx].rectifyImages || []).concat(files);
        this.setData({ problemList: problems });
        wx.showToast({
          title: '上传成功',
          icon: 'success'
        });
      }
    });
  },
  editDescription(e) {
    const idx = e.currentTarget.dataset.problemIndex;
    wx.showModal({
      title: '整改说明',
      content: '请在此输入整改说明',
      editable: true,
      placeholderText: '请输入整改说明',
      success: res => {
        if (res.confirm && res.content) {
          const problems = this.data.problemList.slice();
          problems[idx].rectifyDesc = res.content;
          this.setData({ problemList: problems });
        }
      }
    });
  },
  submitRectification(e) {
    const idx = e.currentTarget.dataset.problemIndex;
    // 修改本地状态
    const problems = this.data.problemList.slice();
    problems[idx].status = 'done';
    problems[idx].rectifyTime = this.getNowTime();
    // 若无整改说明或图片，给出提示
    if (!problems[idx].rectifyDesc) {
      wx.showToast({ title: '请填写整改说明', icon: 'none' });
      return;
    }
    if (!problems[idx].rectifyImages || problems[idx].rectifyImages.length === 0) {
      wx.showToast({ title: '请上传整改图片', icon: 'none' });
      return;
    }
    this.setData({ problemList: problems });
    // 只有所有问题都为done才允许主单状态变为done，否则提示
    const allDone = problems.every(p => p.status === 'done');
    if (!allDone) {
      wx.showToast({ title: '还有未完成的问题，全部完成后主单才会变为已整改', icon: 'none' });
      // 只更新problems，不更新主单status
      if (this.data.ticketId) {
        wx.cloud.callFunction({
          name: 'tickets',
          data: {
            action: 'update',
            id: this.data.ticketId,
            data: { problems }
          }
        });
      }
      return;
    }
    // 全部完成，主单status设为done
    if (this.data.ticketId) {
      wx.cloud.callFunction({
        name: 'tickets',
        data: {
          action: 'update',
          id: this.data.ticketId,
          data: { problems, status: 'done' }
        },
        success: res => {
          wx.showToast({
            title: '提交成功',
            icon: 'success',
            duration: 1000
          });
          setTimeout(() => {
            // 返回上一页并触发刷新
            const pages = getCurrentPages();
            if (pages.length > 1) {
              const prevPage = pages[pages.length - 2];
              if (prevPage && typeof prevPage.onLoad === 'function') {
                prevPage.onLoad();
              }
            }
            wx.navigateBack();
          }, 1000);
        },
        fail: err => {
          wx.showModal({ title: '提交失败', content: JSON.stringify(err), showCancel: false });
        }
      });
    } else {
      wx.showToast({
        title: '无整改单ID',
        icon: 'none',
        duration: 1500
      });
    }
  },

  getNowTime() {
    const now = new Date();
    return `${now.getFullYear()}年${now.getMonth()+1}月${now.getDate()}日 ${now.getHours()}:${now.getMinutes()<10?'0':''}${now.getMinutes()}`;
  }
});
