// @author claudecode
// @generated

const { FREQUENCY_TYPES, ROUTE_TYPES } = require('../../../utils/constants')
const { formatDate } = require('../../../utils/date')
const { validateRequired, validateMaxLength } = require('../../../utils/validators')

Page({
  data: {
    isEdit: false,
    editId: '',
    form: { drugName: '', dosage: '', startDate: formatDate(new Date()), endDate: '', note: '', isActive: true },
    frequencyOptions: FREQUENCY_TYPES,
    frequencyIndex: 0,
    routeOptions: ROUTE_TYPES,
    routeIndex: 0,
    reminders: [],
    errors: {},
    submitting: false
  },

  onLoad(options) {
    if (options.id) {
      this.setData({ isEdit: true, editId: options.id })
      this.loadMedication(options.id)
    }
  },

  onShow() {
    if (this.data.isEdit && this.data.editId) this.loadReminders()
  },

  async loadMedication(id) {
    wx.showLoading({ title: '加载中...' })
    try {
      const res = await wx.cloud.callFunction({ name: 'medications', data: { action: 'get', id } })
      const med = res.result.data
      const freqIndex = FREQUENCY_TYPES.findIndex(f => f.value === med.frequency.type && f.times === med.frequency.times)
      const routeIndex = ROUTE_TYPES.findIndex(r => r.value === med.route)
      this.setData({
        form: { drugName: med.drugName, dosage: med.dosage, startDate: med.startDate, endDate: med.endDate, note: med.note, isActive: med.isActive },
        frequencyIndex: freqIndex >= 0 ? freqIndex : 0,
        routeIndex: routeIndex >= 0 ? routeIndex : 0
      })
    } catch (e) {
      console.error('加载用药失败:', e)
      wx.showToast({ title: '加载失败', icon: 'none' })
    } finally { wx.hideLoading() }
  },

  async loadReminders() {
    try {
      const res = await wx.cloud.callFunction({ name: 'reminders', data: { action: 'list', medicationId: this.data.editId } })
      this.setData({ reminders: res.result.data })
    } catch (e) { console.error('加载提醒失败:', e) }
  },

  onInput(e) { this.setData({ [`form.${e.currentTarget.dataset.field}`]: e.detail.value }) },
  onDateChange(e) { this.setData({ [`form.${e.currentTarget.dataset.field}`]: e.detail.value }) },
  onFrequencyChange(e) { this.setData({ frequencyIndex: Number(e.detail.value) }) },
  onRouteChange(e) { this.setData({ routeIndex: Number(e.detail.value) }) },
  onActiveChange(e) { this.setData({ 'form.isActive': e.detail.value }) },

  async toggleReminder(e) {
    const { id, index } = e.currentTarget.dataset
    const enabled = e.detail.value
    try {
      await wx.cloud.callFunction({ name: 'reminders', data: { action: 'update', id, data: { ...this.data.reminders[index], enabled } } })
      this.setData({ [`reminders[${index}].enabled`]: enabled })
    } catch (e) { console.error('更新提醒失败:', e) }
  },

  goReminder() {
    wx.navigateTo({ url: `/packageA/pages/reminder/reminder?medicationId=${this.data.editId}&drugName=${encodeURIComponent(this.data.form.drugName)}` })
  },

  validate() {
    const { form } = this.data
    const errors = {}
    const nameCheck = validateRequired(form.drugName, '药品名称')
    if (!nameCheck.valid) errors.drugName = nameCheck.message
    const lenCheck = validateMaxLength(form.drugName, 50, '药品名称')
    if (!lenCheck.valid) errors.drugName = lenCheck.message
    const dosageCheck = validateRequired(form.dosage, '剂量')
    if (!dosageCheck.valid) errors.dosage = dosageCheck.message
    this.setData({ errors })
    return Object.keys(errors).length === 0
  },

  async submit() {
    if (!this.validate()) return
    this.setData({ submitting: true })
    const freq = FREQUENCY_TYPES[this.data.frequencyIndex]
    const route = ROUTE_TYPES[this.data.routeIndex]
    const data = {
      drugName: this.data.form.drugName, dosage: this.data.form.dosage,
      frequency: { type: freq.value, times: freq.times }, frequencyText: freq.label,
      route: route.value, startDate: this.data.form.startDate,
      endDate: this.data.form.endDate, isActive: this.data.form.isActive,
      note: this.data.form.note
    }
    try {
      if (this.data.isEdit) {
        await wx.cloud.callFunction({ name: 'medications', data: { action: 'update', id: this.data.editId, data } })
      } else {
        await wx.cloud.callFunction({ name: 'medications', data: { action: 'add', data } })
      }
      wx.showToast({ title: this.data.isEdit ? '更新成功' : '保存成功', icon: 'success' })
      setTimeout(() => wx.navigateBack(), 1500)
    } catch (e) {
      console.error('保存失败:', e)
      wx.showToast({ title: '保存失败，请重试', icon: 'none' })
    } finally { this.setData({ submitting: false }) }
  },

  confirmDelete() {
    wx.showModal({ title: '确认删除', content: '删除后关联的提醒也会一并删除，确定吗？', confirmColor: '#E74C3C',
      success: (res) => { if (res.confirm) this.deleteMedication() }
    })
  },

  async deleteMedication() {
    try {
      await wx.cloud.callFunction({ name: 'medications', data: { action: 'delete', id: this.data.editId } })
      wx.showToast({ title: '已删除', icon: 'success' })
      setTimeout(() => wx.navigateBack(), 1500)
    } catch (e) { console.error('删除失败:', e); wx.showToast({ title: '删除失败', icon: 'none' }) }
  }
})
