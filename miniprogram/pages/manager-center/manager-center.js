Page({
  data: {
    plantList: ['东南水厂', '西北水厂', '南门水厂'],
    plantIndex: 0,
    orderList: [], // 只显示本水厂的整改单
    userPlant: '', // 经理所属水厂
    userName: '张经理'
  },
  onLoad() {
    // 登录校验
    const userType = wx.getStorageSync('userType');
    const userPlant = wx.getStorageSync('userPlant');
    if (!userType || !userPlant) {
      wx.reLaunch({ url: '/pages/login/login' });
      return;
    }
    // 经理所属水厂
    this.setData({ userPlant });
    this.filterOrders();
  },
  filterOrders() {
    // 假设全量整改单数据存储在本地或云端，这里用本地模拟
    const allOrders = wx.getStorageSync('allOrders') || [];
    const orderList = allOrders.filter(o => o.plant === this.data.userPlant);
    this.setData({ orderList });
  },
  goToDetail(e) {
    const id = e.currentTarget.dataset.id;
    const order = this.data.orderList.find(o => o.id === id);
    wx.navigateTo({
      url: '/pages/inspection-detail/inspection-detail',
      success: function(res) {
        res.eventChannel.emit('orderDetail', order);
      }
    });
  }
});
