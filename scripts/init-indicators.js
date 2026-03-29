// @author claudecode
// @generated
// 用法：在云开发控制台中创建 indicators 集合后，将下方数组中的对象逐条导入
// 或者创建一个临时云函数批量插入

const INDICATORS = [
  // === 血常规 ===
  { _id: 'WBC', name: '白细胞计数', shortName: 'WBC', unit: '×10⁹/L', category: 'blood_routine', categoryName: '血常规', referenceRange: { low: 3.5, high: 9.5 }, aliases: ['白细胞', 'WBC', '白细胞计数'], sortOrder: 1, enabled: true },
  { _id: 'RBC', name: '红细胞计数', shortName: 'RBC', unit: '×10¹²/L', category: 'blood_routine', categoryName: '血常规', referenceRange: { low: 3.8, high: 5.1 }, aliases: ['红细胞', 'RBC', '红细胞计数'], sortOrder: 2, enabled: true },
  { _id: 'HGB', name: '血红蛋白', shortName: 'HGB', unit: 'g/L', category: 'blood_routine', categoryName: '血常规', referenceRange: { low: 115, high: 150 }, aliases: ['血红蛋白', 'HGB', 'Hb'], sortOrder: 3, enabled: true },
  { _id: 'HCT', name: '红细胞压积', shortName: 'HCT', unit: '%', category: 'blood_routine', categoryName: '血常规', referenceRange: { low: 35, high: 45 }, aliases: ['红细胞压积', 'HCT', '血细胞比容'], sortOrder: 4, enabled: true },
  { _id: 'PLT', name: '血小板计数', shortName: 'PLT', unit: '×10⁹/L', category: 'blood_routine', categoryName: '血常规', referenceRange: { low: 125, high: 350 }, aliases: ['血小板', 'PLT', '血小板计数'], sortOrder: 5, enabled: true },
  { _id: 'ANC', name: '中性粒细胞绝对值', shortName: 'ANC', unit: '×10⁹/L', category: 'blood_routine', categoryName: '血常规', referenceRange: { low: 1.8, high: 6.3 }, aliases: ['中性粒细胞', 'ANC', 'NEUT#'], sortOrder: 6, enabled: true },
  { _id: 'LYMPH', name: '淋巴细胞绝对值', shortName: 'LYMPH', unit: '×10⁹/L', category: 'blood_routine', categoryName: '血常规', referenceRange: { low: 1.1, high: 3.2 }, aliases: ['淋巴细胞', 'LYMPH', 'LYM#'], sortOrder: 7, enabled: true },
  { _id: 'MONO', name: '单核细胞绝对值', shortName: 'MONO', unit: '×10⁹/L', category: 'blood_routine', categoryName: '血常规', referenceRange: { low: 0.1, high: 0.6 }, aliases: ['单核细胞', 'MONO', 'MON#'], sortOrder: 8, enabled: true },
  { _id: 'RETI', name: '网织红细胞计数', shortName: 'RETI', unit: '%', category: 'blood_routine', categoryName: '血常规', referenceRange: { low: 0.5, high: 1.5 }, aliases: ['网织红细胞', 'RETI', 'RET'], sortOrder: 9, enabled: true },

  // === 生化 ===
  { _id: 'ALT', name: '丙氨酸氨基转移酶', shortName: 'ALT', unit: 'U/L', category: 'biochemistry', categoryName: '生化', referenceRange: { low: 7, high: 40 }, aliases: ['谷丙转氨酶', 'ALT', 'GPT'], sortOrder: 1, enabled: true },
  { _id: 'AST', name: '天冬氨酸氨基转移酶', shortName: 'AST', unit: 'U/L', category: 'biochemistry', categoryName: '生化', referenceRange: { low: 13, high: 35 }, aliases: ['谷草转氨酶', 'AST', 'GOT'], sortOrder: 2, enabled: true },
  { _id: 'TBIL', name: '总胆红素', shortName: 'TBIL', unit: 'μmol/L', category: 'biochemistry', categoryName: '生化', referenceRange: { low: 3.4, high: 17.1 }, aliases: ['总胆红素', 'TBIL'], sortOrder: 3, enabled: true },
  { _id: 'DBIL', name: '直接胆红素', shortName: 'DBIL', unit: 'μmol/L', category: 'biochemistry', categoryName: '生化', referenceRange: { low: 0, high: 6.8 }, aliases: ['直接胆红素', 'DBIL'], sortOrder: 4, enabled: true },
  { _id: 'CR', name: '肌酐', shortName: 'Cr', unit: 'μmol/L', category: 'biochemistry', categoryName: '生化', referenceRange: { low: 41, high: 73 }, aliases: ['肌酐', 'Cr', 'CREA'], sortOrder: 5, enabled: true },
  { _id: 'BUN', name: '尿素氮', shortName: 'BUN', unit: 'mmol/L', category: 'biochemistry', categoryName: '生化', referenceRange: { low: 2.6, high: 7.5 }, aliases: ['尿素氮', 'BUN', 'UREA'], sortOrder: 6, enabled: true },
  { _id: 'LDH', name: '乳酸脱氢酶', shortName: 'LDH', unit: 'U/L', category: 'biochemistry', categoryName: '生化', referenceRange: { low: 120, high: 250 }, aliases: ['乳酸脱氢酶', 'LDH'], sortOrder: 7, enabled: true },
  { _id: 'B2MG', name: 'β2-微球蛋白', shortName: 'β2-MG', unit: 'mg/L', category: 'biochemistry', categoryName: '生化', referenceRange: { low: 1.0, high: 3.0 }, aliases: ['β2微球蛋白', 'B2MG', 'β2-MG'], sortOrder: 8, enabled: true },
  { _id: 'ALB', name: '白蛋白', shortName: 'ALB', unit: 'g/L', category: 'biochemistry', categoryName: '生化', referenceRange: { low: 40, high: 55 }, aliases: ['白蛋白', 'ALB', '血清白蛋白'], sortOrder: 9, enabled: true },
  { _id: 'TP', name: '总蛋白', shortName: 'TP', unit: 'g/L', category: 'biochemistry', categoryName: '生化', referenceRange: { low: 65, high: 85 }, aliases: ['总蛋白', 'TP'], sortOrder: 10, enabled: true },
  { _id: 'UA', name: '尿酸', shortName: 'UA', unit: 'μmol/L', category: 'biochemistry', categoryName: '生化', referenceRange: { low: 155, high: 357 }, aliases: ['尿酸', 'UA', 'URIC'], sortOrder: 11, enabled: true }
]

module.exports = INDICATORS
