// @author claudecode
// @generated

App({
  globalData: {
    userInfo: null,
    openid: null,
    cloudEnvId: 'YOUR_CLOUD_ENV_ID'
  },

  onLaunch() {
    if (!wx.cloud) {
      console.error('请使用 2.2.3 或以上的基础库以使用云能力')
      return
    }
    wx.cloud.init({
      env: this.globalData.cloudEnvId,
      traceUser: true
    })
  }
})
