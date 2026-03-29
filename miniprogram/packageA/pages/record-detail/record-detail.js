// @author claudecode
// @generated

Page({
  data: {
    record: null,
    enrichedValues: []
  },

  onLoad(options) {
    if (options.id) this.loadRecord(options.id)
  },

  async loadRecord(id) {
    wx.showLoading({ title: '加载中...' })
    try {
      const [recordRes, indicatorsRes] = await Promise.all([
        wx.cloud.callFunction({ name: 'checkRecords', data: { action: 'get', id } }),
        wx.cloud.callFunction({ name: 'indicators', data: {} })
      ])

      const record = recordRes.result.data
      const indicatorMap = {}
      indicatorsRes.result.data.forEach(i => { indicatorMap[i._id] = i })

      const enrichedValues = record.values.map(v => {
        const ind = indicatorMap[v.indicatorId] || {}
        const ref = ind.referenceRange || {}
        let status = 'text-success'
        let arrow = ''
        if (v.value < ref.low) {
          status = 'text-warning'
          arrow = '↓'
        } else if (v.value > ref.high) {
          status = 'text-danger'
          arrow = '↑'
        }
        return {
          indicatorId: v.indicatorId,
          name: ind.name || v.indicatorId,
          indicatorJson: encodeURIComponent(JSON.stringify(ind)),
          value: v.value,
          unit: ind.unit || '',
          refLow: ref.low || '-',
          refHigh: ref.high || '-',
          status,
          arrow
        }
      })

      this.setData({ record, enrichedValues })
    } catch (e) {
      console.error('加载详情失败:', e)
      wx.showToast({ title: '加载失败', icon: 'none' })
    } finally {
      wx.hideLoading()
    }
  },

  goEdit() {
    wx.navigateTo({ url: `/packageA/pages/record-add/record-add?id=${this.data.record._id}` })
  },

  goTrend(e) {
    const indicator = e.currentTarget.dataset.indicator
    wx.navigateTo({ url: `/packageA/pages/trend/trend?indicator=${indicator}` })
  },

  confirmDelete() {
    wx.showModal({
      title: '确认删除',
      content: '删除后无法恢复，确定要删除这条检查记录吗？',
      confirmColor: '#E74C3C',
      success: (res) => { if (res.confirm) this.deleteRecord() }
    })
  },

  async deleteRecord() {
    wx.showLoading({ title: '删除中...' })
    try {
      await wx.cloud.callFunction({
        name: 'checkRecords',
        data: { action: 'delete', id: this.data.record._id }
      })
      wx.showToast({ title: '已删除', icon: 'success' })
      setTimeout(() => wx.navigateBack(), 1500)
    } catch (e) {
      console.error('删除失败:', e)
      wx.showToast({ title: '删除失败', icon: 'none' })
    } finally {
      wx.hideLoading()
    }
  }
})
