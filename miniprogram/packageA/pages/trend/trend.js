// @author claudecode
// @generated

const { getDateRange } = require('../../../utils/date')

Page({
  data: {
    indicator: {},
    trendData: [],
    range: '3m',
    loading: true
  },

  onLoad(options) {
    if (options.indicator) {
      const indicator = JSON.parse(decodeURIComponent(options.indicator))
      this.setData({ indicator })
      this.loadTrend()
    }
  },

  setRange(e) {
    const range = e.currentTarget.dataset.range
    this.setData({ range })
    this.loadTrend()
  },

  async loadTrend() {
    this.setData({ loading: true })
    const { start, end } = getDateRange(this.data.range)

    try {
      const res = await wx.cloud.callFunction({
        name: 'checkRecords',
        data: {
          action: 'trend',
          indicatorId: this.data.indicator._id,
          startDate: start,
          endDate: end
        }
      })
      this.setData({ trendData: res.result.data, loading: false })
    } catch (e) {
      console.error('加载趋势数据失败:', e)
      this.setData({ loading: false })
    }
  }
})
