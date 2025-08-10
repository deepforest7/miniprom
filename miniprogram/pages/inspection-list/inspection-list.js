
Page({
  data: {
    plantList: [],
    plantIndex: 0,
    orderList: [],
    pendingList: [],
    timeoutList: [],
    doneList: [],
    showPending: true,
    showTimeout: true,
    showDone: true
  },
  // 展开/收起分组
  toggleGroup(e) {
    const { group } = e.currentTarget.dataset;
    if (group === 'pending') {
      this.setData({ showPending: !this.data.showPending });
    } else if (group === 'timeout') {
      this.setData({ showTimeout: !this.data.showTimeout });
    } else if (group === 'done') {
      this.setData({ showDone: !this.data.showDone });
    }
  },
  onLoad() {
    // 登录校验
    const userType = wx.getStorageSync('userType');
    const userPlant = wx.getStorageSync('userPlant');
    if (!userType || !userPlant) {
      wx.reLaunch({ url: '/pages/login/login' });
      return;
    }
    // 获取站点列表
    wx.cloud.callFunction({
      name: 'sites',
      data: { action: 'list' },
      success: res => {
        const plantList = (res.result.data || []).map(site => site.name);
        this.setData({ plantList }, () => {
          this.fetchOrders();
        });
      },
      fail: () => {
        wx.showModal({
          title: '错误',
          content: '获取站点列表失败，请检查云函数和数据库配置',
          showCancel: false
        });
        this.setData({ plantList: [] }, () => {
          this.fetchOrders();
        });
      }
    });
  },

  fetchOrders() {
    wx.cloud.callFunction({
      name: 'tickets',
      data: { action: 'list' },
      success: res => {
        const allOrders = res.result.data || [];
        this.allOrders = allOrders;
        const filterPlant = this.data.plantList[this.data.plantIndex];
        const orders = allOrders.filter(o => o.plant === filterPlant).map(this.decorateOrder);
        // 分组
        const pendingList = [], timeoutList = [], doneList = [];
        orders.forEach(item => {
          if (item.displayStatus === '待整改') pendingList.push(item);
          else if (item.displayStatus === '超时未整改') timeoutList.push(item);
          else if (item.displayStatus === '已整改') doneList.push(item);
        });
        this.setData({ orderList: orders, pendingList, timeoutList, doneList });
      },
      fail: () => {
        this.setData({ orderList: [] });
      }
    });
  },

  initOrders() {
    // 兼容老逻辑，实际已用fetchOrders
    this.fetchOrders();
  },
  onPlantChange(e) {
    const plantIndex = e.detail.value;
    this.setData({ plantIndex });
    const filterPlant = this.data.plantList[plantIndex];
    const source = this.allOrders || [];
    const orders = source.filter(o => o.plant === filterPlant).map(this.decorateOrder);
    this.setData({ orderList: orders });
  },
  onRefresh() {
    wx.showLoading({ title: '刷新中', mask: true });
    wx.cloud.callFunction({
      name: 'sites',
      data: { action: 'list' },
      success: res => {
        const plantList = (res.result.data || []).map(site => site.name);
        this.setData({ plantList }, () => {
          this.fetchOrders();
        });
      },
      fail: () => {
        wx.showModal({
          title: '错误',
          content: '获取站点列表失败，请检查云函数和数据库配置',
          showCancel: false
        });
        this.setData({ plantList: [] }, () => {
          this.fetchOrders();
        });
      },
      complete: () => {
        wx.hideLoading();
      }
    });
  },
  goToAddIssue() {
    const plantName = this.data.plantList[this.data.plantIndex];
    wx.navigateTo({
      url: '/pages/add-issue/add-issue',
      events: {
        addOrder: (order) => {
          order.id = Date.now();
          if (!this.allOrders) {
            this.allOrders = this.data.orderList.slice();
          }
          this.allOrders.push(order);
          const orders = this.allOrders.filter(o => o.plant === plantName).map(this.decorateOrder);
          this.setData({
            orderList: orders
          });
        }
      },
      success: function(res) {
        res.eventChannel.emit('plantName', plantName);
      }
    });
  },
  decorateOrder(order) {
    // 处理首个问题信息
    let displayStatus = '';
    let displayRecordTime = '';
    let displayDesc = '';
    if (order.problems && order.problems.length > 0) {
      const p = order.problems[0];
      const now = new Date();
      let isTimeout = false;
      if (order.deadline) {
        // deadline格式: yyyy-MM-dd 或 yyyy-MM-dd HH:mm
        let deadlineStr = order.deadline.replace(/-/g, '/');
        let deadlineDate = new Date(deadlineStr);
        if (!isNaN(deadlineDate.getTime()) && p.status === 'pending' && now > deadlineDate) {
          isTimeout = true;
        }
      }
      if (p.status === 'done') displayStatus = '已整改';
      else if (isTimeout) displayStatus = '超时未整改';
      else displayStatus = '待整改';
      displayRecordTime = p.recordTime || '';
      displayDesc = p.description ? (p.description.length > 12 ? p.description.slice(0,12) + '…' : p.description) : '';
    }
    return {
      ...order,
      displayStatus,
      displayRecordTime,
      displayDesc
    };
  },
  goToDetail(e) {
    const id = e.currentTarget.dataset.id;
    const order = this.data.orderList.find(o => o._id === id);
    wx.navigateTo({
      url: '/pages/inspection-detail/inspection-detail',
      success: function(res) {
        res.eventChannel.emit('orderDetail', order);
      }
    });
  }
});
