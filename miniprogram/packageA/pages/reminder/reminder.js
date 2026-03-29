// @author claudecode
// @generated

const { WEEKDAYS } = require('../../../utils/constants')

Page({
  data: {
    medicationId: '',
    drugName: '',
    time: '08:00',
    weekdays: WEEKDAYS,
    selectedDays: { 1: true, 2: true, 3: true, 4: true, 5: true, 6: true, 7: true },
    saving: false
  },

  onLoad(options) {
    this.setData({
      medicationId: options.medicationId || '',
      drugName: decodeURIComponent(options.drugName || '')
    })
  },

  onTimeChange(e) { this.setData({ time: e.detail.value }) },

  toggleDay(e) {
    const day = e.currentTarget.dataset.day
    const selectedDays = { ...this.data.selectedDays }
    if (selectedDays[day]) delete selectedDays[day]
    else selectedDays[day] = true
    this.setData({ selectedDays })
  },

  async save() {
    const repeatDays = Object.keys(this.data.selectedDays).map(Number).sort()
    if (repeatDays.length === 0) {
      wx.showToast({ title: '请至少选择一天', icon: 'none' })
      return
    }
    this.setData({ saving: true })
    try {
      await wx.cloud.callFunction({
        name: 'reminders',
        data: { action: 'add', data: { medicationId: this.data.medicationId, drugName: this.data.drugName, time: this.data.time, repeatDays } }
      })
      wx.showToast({ title: '提醒已设置', icon: 'success' })
      setTimeout(() => wx.navigateBack(), 1500)
    } catch (e) {
      console.error('设置提醒失败:', e)
      wx.showToast({ title: '设置失败，请重试', icon: 'none' })
    } finally { this.setData({ saving: false }) }
  }
})
