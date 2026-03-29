// @author claudecode
// @generated

Page({
  data: {
    tab: 'active',
    list: [],
    loading: true,
    hasMore: true,
    skip: 0
  },

  onShow() {
    this.resetAndLoad()
  },

  resetAndLoad() {
    this.setData({ list: [], skip: 0, hasMore: true })
    this.loadData()
  },

  async loadData() {
    if (!this.data.hasMore) return
    this.setData({ loading: this.data.list.length === 0 })

    try {
      const isActive = this.data.tab === 'active'
      const res = await wx.cloud.callFunction({
        name: 'medications',
        data: { action: 'list', isActive, skip: this.data.skip }
      })
      const data = res.result.data
      this.setData({
        list: [...this.data.list, ...data],
        skip: this.data.skip + data.length,
        hasMore: data.length === 20,
        loading: false
      })
    } catch (e) {
      console.error('加载用药列表失败:', e)
      wx.showToast({ title: '加载失败', icon: 'none' })
      this.setData({ loading: false })
    }
  },

  switchTab(e) {
    const tab = e.currentTarget.dataset.tab
    if (tab === this.data.tab) return
    this.setData({ tab })
    this.resetAndLoad()
  },

  onReachBottom() {
    this.loadData()
  },

  goAdd() {
    wx.navigateTo({ url: '/packageA/pages/medication-add/medication-add' })
  },

  goDetail(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({ url: `/packageA/pages/medication-add/medication-add?id=${id}` })
  }
})
