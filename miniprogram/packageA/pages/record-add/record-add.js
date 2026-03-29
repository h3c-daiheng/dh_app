// @author claudecode
// @generated

const { CHECK_TYPES } = require('../../../utils/constants')
const { formatDate, getMinDate } = require('../../../utils/date')
const { validateIndicatorValue, validateCheckDate } = require('../../../utils/validators')

Page({
  data: {
    step: 1,
    isEdit: false,
    editId: '',
    checkTypes: CHECK_TYPES,
    checkTypeIndex: 0,
    selectedCheckType: CHECK_TYPES[0].value,
    checkDate: formatDate(new Date()),
    hospitalName: '',
    today: formatDate(new Date()),
    minDate: getMinDate(),
    selectedIndicators: [],
    selectedIndicatorIds: [],
    values: {},
    note: '',
    submitting: false
  },

  onLoad(options) {
    if (options.id) {
      this.setData({ isEdit: true, editId: options.id })
      this.loadRecord(options.id)
    } else {
      this.loadFavoriteIndicators()
    }
  },

  loadFavoriteIndicators() {
    const app = getApp()
    const userInfo = app.globalData.userInfo
    if (userInfo && userInfo.favoriteIndicators) {
      const favorites = userInfo.favoriteIndicators[this.data.selectedCheckType] || []
      if (favorites.length > 0) {
        this.setData({ selectedIndicatorIds: favorites })
      }
    }
  },

  async loadRecord(id) {
    wx.showLoading({ title: '加载中...' })
    try {
      const res = await wx.cloud.callFunction({
        name: 'checkRecords',
        data: { action: 'get', id }
      })
      const record = res.result.data
      const typeIndex = CHECK_TYPES.findIndex(t => t.value === record.checkType)
      const values = {}
      const selectedIndicatorIds = []
      record.values.forEach(v => {
        values[v.indicatorId] = String(v.value)
        selectedIndicatorIds.push(v.indicatorId)
      })
      this.setData({
        checkTypeIndex: typeIndex >= 0 ? typeIndex : 0,
        selectedCheckType: record.checkType,
        checkDate: record.checkDate,
        hospitalName: record.hospitalName,
        selectedIndicatorIds,
        values,
        note: record.note
      })
    } catch (e) {
      console.error('加载记录失败:', e)
      wx.showToast({ title: '加载失败', icon: 'none' })
    } finally {
      wx.hideLoading()
    }
  },

  onCheckTypeChange(e) {
    const index = Number(e.detail.value)
    this.setData({
      checkTypeIndex: index,
      selectedCheckType: CHECK_TYPES[index].value,
      selectedIndicators: [],
      selectedIndicatorIds: [],
      values: {}
    })
  },

  onDateChange(e) { this.setData({ checkDate: e.detail.value }) },
  onHospitalInput(e) { this.setData({ hospitalName: e.detail.value }) },

  onIndicatorChange(e) {
    const selected = e.detail.selected
    this.setData({
      selectedIndicators: selected,
      selectedIndicatorIds: selected.map(i => i._id)
    })
  },

  onValueInput(e) {
    const { indicatorId, value } = e.detail
    this.setData({ [`values.${indicatorId}`]: value })
  },

  onNoteInput(e) { this.setData({ note: e.detail.value }) },

  nextStep() {
    if (this.data.step === 1) {
      const dateValid = validateCheckDate(this.data.checkDate)
      if (!dateValid.valid) {
        wx.showToast({ title: dateValid.message, icon: 'none' })
        return
      }
    }
    this.setData({ step: this.data.step + 1 })
  },

  prevStep() { this.setData({ step: this.data.step - 1 }) },

  async submit() {
    const { selectedIndicators, values } = this.data
    for (const indicator of selectedIndicators) {
      const val = values[indicator._id]
      const result = validateIndicatorValue(val)
      if (!result.valid) {
        wx.showToast({ title: `${indicator.name}: ${result.message}`, icon: 'none' })
        return
      }
    }

    this.setData({ submitting: true })

    const recordValues = selectedIndicators.map(i => ({
      indicatorId: i._id,
      value: Number(values[i._id])
    }))

    const data = {
      checkDate: this.data.checkDate,
      checkType: this.data.selectedCheckType,
      hospitalName: this.data.hospitalName,
      values: recordValues,
      note: this.data.note
    }

    try {
      if (this.data.isEdit) {
        await wx.cloud.callFunction({
          name: 'checkRecords',
          data: { action: 'update', id: this.data.editId, data }
        })
      } else {
        await wx.cloud.callFunction({
          name: 'checkRecords',
          data: { action: 'add', data }
        })
      }
      // Save favorite indicators
      const app = getApp()
      if (app.globalData.userInfo && app.globalData.userInfo._id) {
        const favoriteKey = `favoriteIndicators.${this.data.selectedCheckType}`
        const selectedIds = this.data.selectedIndicatorIds
        try {
          const { update: dbUpdate } = require('../../../utils/db')
          await dbUpdate('users', app.globalData.userInfo._id, {
            [favoriteKey]: selectedIds
          })
          app.globalData.userInfo.favoriteIndicators = {
            ...app.globalData.userInfo.favoriteIndicators,
            [this.data.selectedCheckType]: selectedIds
          }
        } catch (e) {
          console.error('保存常用指标失败:', e)
        }
      }
      wx.showToast({ title: this.data.isEdit ? '更新成功' : '保存成功', icon: 'success' })
      setTimeout(() => wx.navigateBack(), 1500)
    } catch (e) {
      console.error('保存失败:', e)
      wx.showToast({ title: '保存失败，请重试', icon: 'none' })
    } finally {
      this.setData({ submitting: false })
    }
  }
})
