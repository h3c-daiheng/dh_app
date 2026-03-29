// @author claudecode
// @generated

const app = getApp()

Page({
  data: {
    loading: true,
    hasData: false,
    latestIndicators: [],
    latestCheckDate: '',
    todayReminders: []
  },

  onShow() {
    this.loadDashboard()
  },

  async loadDashboard() {
    this.setData({ loading: true })

    try {
      const [recordsRes, remindersRes, indicatorsRes] = await Promise.all([
        wx.cloud.callFunction({ name: 'checkRecords', data: { action: 'list', skip: 0 } }),
        wx.cloud.callFunction({ name: 'reminders', data: { action: 'list' } }),
        wx.cloud.callFunction({ name: 'indicators', data: {} })
      ])

      const records = recordsRes.result.data
      const reminders = remindersRes.result.data
      const indicatorMap = {}
      indicatorsRes.result.data.forEach(i => { indicatorMap[i._id] = i })

      let latestIndicators = []
      let latestCheckDate = ''
      if (records.length > 0) {
        const latest = records[0]
        latestCheckDate = latest.checkDate
        latestIndicators = latest.values.map(v => {
          const ind = indicatorMap[v.indicatorId] || {}
          const ref = ind.referenceRange || {}
          let status = 'text-success'
          let arrow = ''
          if (v.value < ref.low) { status = 'text-warning'; arrow = '↓' }
          else if (v.value > ref.high) { status = 'text-danger'; arrow = '↑' }
          return {
            indicatorId: v.indicatorId,
            shortName: ind.shortName || v.indicatorId,
            value: v.value,
            unit: ind.unit || '',
            status,
            arrow,
            indicatorJson: encodeURIComponent(JSON.stringify(ind))
          }
        })
      }

      const now = new Date()
      const dayOfWeek = now.getDay() === 0 ? 7 : now.getDay()
      const todayReminders = reminders
        .filter(r => r.enabled && r.repeatDays.includes(dayOfWeek))
        .sort((a, b) => a.time.localeCompare(b.time))

      this.setData({
        loading: false,
        hasData: records.length > 0 || reminders.length > 0,
        latestIndicators,
        latestCheckDate,
        todayReminders
      })
    } catch (e) {
      console.error('加载首页失败:', e)
      this.setData({ loading: false })
    }
  },

  goRecordAdd() {
    wx.navigateTo({ url: '/packageA/pages/record-add/record-add' })
  },

  goMedAdd() {
    wx.navigateTo({ url: '/packageA/pages/medication-add/medication-add' })
  },

  goTrend(e) {
    const indicator = e.currentTarget.dataset.indicator
    wx.navigateTo({ url: `/packageA/pages/trend/trend?indicator=${indicator}` })
  }
})
