export const PRIORITY = {
  1: { text: '低', color: 'green', value: 1 },
  2: { text: '中', color: 'blue', value: 2 },
  3: { text: '高', color: 'red', value: 3 },
}

export const SORT_ORDER = {
  priorityDesc: { text: '优先级降序', value: 'priorityDesc' },
  priorityAsc: { text: '优先级升序', value: 'priorityAsc' },
  createTimeDesc: { text: '创建时间降序', value: 'createTimeDesc' },
  createTimeAsc: { text: '创建时间升序', value: 'createTimeAsc' },
}

export const PRIORITY_FILTER = {
  all: { text: '全部', value: 'all' },
  high: { text: '高优先级', value: 3 },
  medium: { text: '中优先级', value: 2 },
  low: { text: '低优先级', value: 1 },
}
