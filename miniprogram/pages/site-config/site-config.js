Page({
  data: {
    openid: '',
    activeTab: 'site',
    sites: [],
    newSiteName: ''
  },
  onLoad() {
    this.getOpenId();
    this.fetchSites();
  },
  getOpenId() {
    wx.cloud.callFunction({
      name: 'quickstartFunctions',
      data: { type: 'getOpenId' },
      success: res => {
        this.setData({ openid: res.result.openid });
      }
    });
  },
  switchTab(e) {
    const tab = e.currentTarget.dataset.tab;
    if (tab === 'site') {
      wx.navigateTo({ url: '/pages/site-manage/site-manage' });
    } else {
      this.setData({ activeTab: tab });
    }
  },
  // 站点管理相关方法已移至 site-manage 页面
});
