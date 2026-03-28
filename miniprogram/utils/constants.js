// @author claudecode
// @generated

const DIAGNOSIS_TYPES = [
  { value: 'acute_myeloid_leukemia', label: '急性髓系白血病(AML)' },
  { value: 'acute_lymphoblastic_leukemia', label: '急性淋巴细胞白血病(ALL)' },
  { value: 'chronic_myeloid_leukemia', label: '慢性髓系白血病(CML)' },
  { value: 'chronic_lymphocytic_leukemia', label: '慢性淋巴细胞白血病(CLL)' },
  { value: 'myelodysplastic_syndrome', label: '骨髓增生异常综合征(MDS)' },
  { value: 'multiple_myeloma', label: '多发性骨髓瘤(MM)' },
  { value: 'lymphoma_hodgkin', label: '霍奇金淋巴瘤(HL)' },
  { value: 'lymphoma_non_hodgkin', label: '非霍奇金淋巴瘤(NHL)' },
  { value: 'aplastic_anemia', label: '再生障碍性贫血(AA)' },
  { value: 'iron_deficiency_anemia', label: '缺铁性贫血' },
  { value: 'thalassemia', label: '地中海贫血' },
  { value: 'itp', label: '免疫性血小板减少症(ITP)' },
  { value: 'other', label: '其他' }
]

const CHECK_TYPES = [
  { value: 'blood_routine', label: '血常规' },
  { value: 'biochemistry', label: '生化' }
]

const FREQUENCY_TYPES = [
  { value: 'daily', times: 1, label: '每日一次(QD)' },
  { value: 'daily', times: 2, label: '每日两次(BID)' },
  { value: 'daily', times: 3, label: '每日三次(TID)' },
  { value: 'weekly', times: 1, label: '每周一次(QW)' },
  { value: 'asneeded', times: 0, label: '按需服用(PRN)' }
]

const ROUTE_TYPES = [
  { value: 'oral', label: '口服' },
  { value: 'injection_iv', label: '静脉注射' },
  { value: 'injection_sc', label: '皮下注射' },
  { value: 'injection_im', label: '肌肉注射' },
  { value: 'topical', label: '外用' },
  { value: 'other', label: '其他' }
]

const WEEKDAYS = [
  { value: 1, label: '周一' },
  { value: 2, label: '周二' },
  { value: 3, label: '周三' },
  { value: 4, label: '周四' },
  { value: 5, label: '周五' },
  { value: 6, label: '周六' },
  { value: 7, label: '周日' }
]

module.exports = {
  DIAGNOSIS_TYPES,
  CHECK_TYPES,
  FREQUENCY_TYPES,
  ROUTE_TYPES,
  WEEKDAYS
}
