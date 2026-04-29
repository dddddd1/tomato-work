export const defaultTitle = '无标题'

export const PRIORITY: Record<number, { text: string; color: string }> = {
  1: { text: '低', color: '#8c8c8c' },
  2: { text: '中', color: '#1890ff' },
  3: { text: '高', color: '#f5222d' },
}

export const MODULE_TYPES: Record<string, string> = {
  todo: '活动清单',
  task: '今日待办',
  log: '日志管理',
  memorandum: '备忘录',
}
