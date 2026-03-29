// @author claudecode
// @generated

const app = getApp()
const { DIAGNOSIS_TYPES } = require('../../utils/constants')
const { formatDate } = require('../../utils/date')
const { update } = require('../../utils/db')

Page({
  data: {
    userInfo: {},
    diagnosisOptions: DIAGNOSIS_TYPES,
    diagnosisIndex: 0,
    today: formatDate(new Date()),
    saving: false
  },

  onShow() {
    const userInfo = app.globalData.userInfo || {}
    const diagnosisIndex = DIAGNOSIS_TYPES.findIndex(d => d.value === userInfo.diagnosisType)
    this.setData({
      userInfo: { ...userInfo },
      diagnosisIndex: diagnosisIndex >= 0 ? diagnosisIndex : 0
    })
  },

  onInput(e) {
    const field = e.currentTarget.dataset.field
    this.setData({ [`userInfo.${field}`]: e.detail.value })
  },

  onDateChange(e) {
    const field = e.currentTarget.dataset.field
    this.setData({ [`userInfo.${field}`]: e.detail.value })
  },

  onDiagnosisChange(e) {
    const index = Number(e.detail.value)
    const selected = DIAGNOSIS_TYPES[index]
    this.setData({
      diagnosisIndex: index,
      'userInfo.diagnosisType': selected.value,
      'userInfo.diagnosisTypeName': selected.label
    })
  },

  async saveProfile() {
    if (this.data.saving) return
    this.setData({ saving: true })

    try {
      const { userInfo } = this.data
      await update('users', userInfo._id, {
        nickName: userInfo.nickName || '',
        birthDate: userInfo.birthDate || '',
        diagnosisType: userInfo.diagnosisType || '',
        diagnosisTypeName: userInfo.diagnosisTypeName || '',
        diagnosisDate: userInfo.diagnosisDate || ''
      })
      app.globalData.userInfo = { ...userInfo }
      wx.showToast({ title: '保存成功', icon: 'success' })
    } catch (e) {
      console.error('保存失败:', e)
      wx.showToast({ title: '保存失败，请重试', icon: 'none' })
    } finally {
      this.setData({ saving: false })
    }
  }
})
