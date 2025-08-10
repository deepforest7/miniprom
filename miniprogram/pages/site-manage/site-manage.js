Page({
  data: {
    sites: [],
    newSiteName: ''
  },
  onLoad() {
    this.fetchSites();
  },
  fetchSites() {
    wx.cloud.callFunction({
      name: 'sites',
      data: { action: 'list' },
      success: res => {
        this.setData({ sites: res.result.data });
      }
    });
  },
  onInput(e) {
    this.setData({ newSiteName: e.detail.value });
  },
  addSite() {
    if (!this.data.newSiteName) return;
    wx.cloud.callFunction({
      name: 'sites',
      data: { action: 'add', name: this.data.newSiteName },
      success: res => {
        this.setData({ newSiteName: '' });
        this.fetchSites();
      }
    });
  },
  deleteSite(e) {
    const id = e.currentTarget.dataset.id;
    wx.cloud.callFunction({
      name: 'sites',
      data: { action: 'delete', id },
      success: res => {
        this.fetchSites();
      }
    });
  }
});
