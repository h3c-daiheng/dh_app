// @author claudecode
// @generated

function formatDate(date) {
  const d = new Date(date)
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function formatDateTime(date) {
  const d = new Date(date)
  return `${formatDate(d)} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

function getDateRange(range) {
  const now = new Date()
  const end = formatDate(now)
  let start
  switch (range) {
    case '1m':
      start = formatDate(new Date(now.getFullYear(), now.getMonth() - 1, now.getDate()))
      break
    case '3m':
      start = formatDate(new Date(now.getFullYear(), now.getMonth() - 3, now.getDate()))
      break
    case '6m':
      start = formatDate(new Date(now.getFullYear(), now.getMonth() - 6, now.getDate()))
      break
    default:
      start = formatDate(new Date(now.getFullYear() - 5, now.getMonth(), now.getDate()))
  }
  return { start, end }
}

function isFutureDate(dateStr) {
  return new Date(dateStr) > new Date()
}

function getMinDate() {
  const now = new Date()
  return formatDate(new Date(now.getFullYear() - 5, now.getMonth(), now.getDate()))
}

module.exports = {
  formatDate,
  formatDateTime,
  getDateRange,
  isFutureDate,
  getMinDate
}
