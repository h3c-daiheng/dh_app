// @author claudecode
// @generated

const { validateIndicatorValue } = require('../../utils/validators')

Component({
  properties: {
    indicator: { type: Object, value: {} },
    value: { type: String, value: '' }
  },

  data: {
    error: '',
    outOfRange: false,
    warnText: ''
  },

  methods: {
    onInput(e) {
      const value = e.detail.value
      this.triggerEvent('input', {
        indicatorId: this.properties.indicator._id,
        value
      })
    },

    onBlur(e) {
      const value = e.detail.value
      const validation = validateIndicatorValue(value)

      if (!validation.valid) {
        this.setData({ error: validation.message, outOfRange: false })
        return
      }

      this.setData({ error: '' })

      const num = Number(value)
      const ref = this.properties.indicator.referenceRange
      if (num < ref.low) {
        this.setData({ outOfRange: true, warnText: `偏低（参考下限 ${ref.low}）` })
      } else if (num > ref.high) {
        this.setData({ outOfRange: true, warnText: `偏高（参考上限 ${ref.high}）` })
      } else {
        this.setData({ outOfRange: false, warnText: '' })
      }
    }
  }
})
