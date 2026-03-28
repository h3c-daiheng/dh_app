// @author claudecode
// @generated

function validateIndicatorValue(value) {
  if (value === '' || value === undefined || value === null) {
    return { valid: false, message: '请输入数值' }
  }
  const num = Number(value)
  if (isNaN(num)) {
    return { valid: false, message: '请输入有效数字' }
  }
  if (num <= 0) {
    return { valid: false, message: '数值必须大于0' }
  }
  if (num > 99999) {
    return { valid: false, message: '数值不能超过99999' }
  }
  const decimalParts = String(value).split('.')
  if (decimalParts.length > 1 && decimalParts[1].length > 2) {
    return { valid: false, message: '最多保留2位小数' }
  }
  return { valid: true, message: '' }
}

function validateRequired(value, fieldName) {
  if (!value || String(value).trim() === '') {
    return { valid: false, message: `请输入${fieldName}` }
  }
  return { valid: true, message: '' }
}

function validateMaxLength(value, maxLen, fieldName) {
  if (value && value.length > maxLen) {
    return { valid: false, message: `${fieldName}不能超过${maxLen}个字符` }
  }
  return { valid: true, message: '' }
}

function validateCheckDate(dateStr) {
  if (!dateStr) {
    return { valid: false, message: '请选择检查日期' }
  }
  const date = new Date(dateStr)
  if (date > new Date()) {
    return { valid: false, message: '检查日期不能选择未来日期' }
  }
  const fiveYearsAgo = new Date()
  fiveYearsAgo.setFullYear(fiveYearsAgo.getFullYear() - 5)
  if (date < fiveYearsAgo) {
    return { valid: false, message: '检查日期不能早于5年前' }
  }
  return { valid: true, message: '' }
}

module.exports = {
  validateIndicatorValue,
  validateRequired,
  validateMaxLength,
  validateCheckDate
}
