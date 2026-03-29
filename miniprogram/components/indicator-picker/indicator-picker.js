// @author claudecode
// @generated

Component({
  properties: {
    category: { type: String, value: '' },
    selected: { type: Array, value: [] }
  },

  data: {
    indicators: [],
    selectedIds: {},
    loading: true
  },

  observers: {
    'category': function(category) {
      if (category) this.loadIndicators(category)
    },
    'selected': function(selected) {
      const selectedIds = {}
      selected.forEach(id => { selectedIds[id] = true })
      this.setData({ selectedIds })
    }
  },

  methods: {
    async loadIndicators(category) {
      this.setData({ loading: true })
      try {
        const res = await wx.cloud.callFunction({
          name: 'indicators',
          data: { category }
        })
        this.setData({ indicators: res.result.data, loading: false })
      } catch (e) {
        console.error('加载指标失败:', e)
        this.setData({ loading: false })
      }
    },

    toggle(e) {
      const id = e.currentTarget.dataset.id
      const selectedIds = { ...this.data.selectedIds }
      if (selectedIds[id]) {
        delete selectedIds[id]
      } else {
        selectedIds[id] = true
      }
      this.setData({ selectedIds })

      const selectedList = this.data.indicators.filter(i => selectedIds[i._id])
      this.triggerEvent('change', { selected: selectedList })
    }
  }
})
