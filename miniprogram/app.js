// app.js
App({
  onLaunch: function () {
    this.globalData = {
        sites: [],
        env: "cloud1-4gctjecxcbd9da28",
    };
    if (!wx.cloud) {
      console.error("请使用 2.2.3 或以上的基础库以使用云能力");
    } else {
      wx.cloud.init({
        env: this.globalData.env,
        traceUser: true,
      });
        // 获取站点列表
        wx.cloud.callFunction({
          name: 'sites',
          data: { action: 'list' },
          success: res => {
            this.globalData.sites = (res.result.data || []);
          },
          fail: () => {
            this.globalData.sites = [];
          }
        });
    }
  },
});
