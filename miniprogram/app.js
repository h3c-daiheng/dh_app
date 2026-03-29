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
    this.login()
  },

  onShow() {
    this.requestSubscribeMessage()
  },

  async login() {
    try {
      const res = await wx.cloud.callFunction({ name: 'login' })
      if (res.result.code === 0) {
        this.globalData.userInfo = res.result.data
        this.globalData.openid = res.result.data._openid
      }
    } catch (e) {
      console.error('登录失败:', e)
    }
  },

  requestSubscribeMessage() {
    const tmplIds = ['YOUR_TEMPLATE_ID']
    wx.requestSubscribeMessage({
      tmplIds,
      success(res) {
        console.log('订阅消息授权结果:', res)
      },
      fail(err) {
        console.log('订阅消息授权失败或拒绝:', err)
      }
    })
  }
})
