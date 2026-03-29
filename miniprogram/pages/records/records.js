// @author claudecode
// @generated

Page({
  data: {
    list: [],
    loading: true,
    hasMore: true,
    skip: 0
  },

  onShow() {
    this.setData({ list: [], skip: 0, hasMore: true })
    this.loadData()
  },

  async loadData() {
    if (!this.data.hasMore) return
    this.setData({ loading: this.data.list.length === 0 })

    try {
      const res = await wx.cloud.callFunction({
        name: 'checkRecords',
        data: { action: 'list', skip: this.data.skip }
      })
      const data = res.result.data
      this.setData({
        list: [...this.data.list, ...data],
        skip: this.data.skip + data.length,
        hasMore: data.length === 20,
        loading: false
      })
    } catch (e) {
      console.error('加载检查记录失败:', e)
      wx.showToast({ title: '加载失败，请重试', icon: 'none' })
      this.setData({ loading: false })
    }
  },

  onReachBottom() {
    this.loadData()
  },

  goAdd() {
    wx.navigateTo({ url: '/packageA/pages/record-add/record-add' })
  },

  goDetail(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({ url: `/packageA/pages/record-detail/record-detail?id=${id}` })
  }
})
