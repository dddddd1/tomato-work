/**
 * 今日待办
 * @author xiejiahe
 */
import React, { useEffect } from 'react'
import './style.scss'
import { useSetState } from 'ahooks'
import NoData from '@/components/no-data/index'
import TaskItem from './TaskItem'
import CreateTaskModal from './CreateTaskModal'
import { PRIORITY_FILTER, SORT_ORDER } from './constants'
import dayjs from 'dayjs'
import { DatePicker, Button, Tag, Form, Select, Radio } from 'antd'
import { serviceGetTask } from '@/services'
import { FORMAT_DATE } from '@/utils'
import { LOCAL_STORAGE } from '@/constants'

interface TaskProp {
  text: string
  color: string
}

const TASK_TYPE = {
  wait: { text: '待作业', color: 'orange' },
  process: { text: '作业中', color: '#108ee9' },
  finished: { text: '已完成', color: '#87d068' },
  unfinished: { text: '未完成', color: '#f50' },
} satisfies Record<string, TaskProp>

function getStoredSortOrder(): string {
  const stored = localStorage.getItem(LOCAL_STORAGE.TASK_SORT_ORDER)
  return stored || 'priorityDesc'
}

function getStoredPriorityFilter(): string | number {
  const stored = localStorage.getItem(LOCAL_STORAGE.TASK_PRIORITY_FILTER)
  if (stored === 'all' || stored === null) {
    return 'all'
  }
  return Number(stored)
}

interface State {
  data: {
    wait: any[]
    process: any[]
    finished: any[]
    unfinished: any[]
  }
  showCreateTaskModal: boolean
  sortOrder: string
  priorityFilter: string | number
}

const initialState: State = {
  data: {
    wait: [],
    process: [],
    finished: [],
    unfinished: [],
  },
  showCreateTaskModal: false,
  sortOrder: getStoredSortOrder(),
  priorityFilter: getStoredPriorityFilter(),
}

function sortTasks(tasks: any[], sortOrder: string): any[] {
  return [...tasks].sort((a, b) => {
    if (a.isPinned !== b.isPinned) {
      return a.isPinned ? -1 : 1
    }

    switch (sortOrder) {
      case 'priorityDesc':
        return (b.priority || 2) - (a.priority || 2)
      case 'priorityAsc':
        return (a.priority || 2) - (b.priority || 2)
      case 'createTimeDesc':
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      case 'createTimeAsc':
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      default:
        return (b.priority || 2) - (a.priority || 2)
    }
  })
}

function filterTasksByPriority(tasks: any[], priorityFilter: string | number): any[] {
  if (priorityFilter === 'all') {
    return tasks
  }
  return tasks.filter((task) => (task.priority || 2) === priorityFilter)
}

const TodayTaskPage = () => {
  const [form] = Form.useForm()
  const [state, setState] = useSetState(initialState)

  function processAndSetData(res: any) {
    const processedData: any = {}
    Object.keys(res).forEach((key) => {
      let tasks = res[key] || []
      tasks = filterTasksByPriority(tasks, state.priorityFilter)
      tasks = sortTasks(tasks, state.sortOrder)
      processedData[key] = tasks
    })
    setState({ data: processedData })
  }

  function getTask() {
    const values = form.getFieldsValue()
    const date = values.startDate.format(FORMAT_DATE)
    serviceGetTask({
      startDate: date,
      endDate: date,
    }).then((res: any) => {
      processAndSetData(res)
    })
  }

  function initParams() {
    form.setFieldsValue({
      startDate: dayjs(),
    })
    getTask()
  }

  function toggleCreateTaskModal() {
    setState({ showCreateTaskModal: !state.showCreateTaskModal })
  }

  function handleSuccess() {
    toggleCreateTaskModal()
    getTask()
  }

  function handlePrevDay() {
    const startDate: dayjs.Dayjs = form.getFieldValue('startDate')
    form.setFieldsValue({
      startDate: dayjs(startDate.subtract(1, 'day').format(FORMAT_DATE)),
    })
    getTask()
  }

  function handleNextDay() {
    const startDate: dayjs.Dayjs = form.getFieldValue('startDate')
    form.setFieldsValue({
      startDate: dayjs(startDate.add(1, 'day').format(FORMAT_DATE)),
    })
    getTask()
  }

  function handleSortOrderChange(value: string) {
    localStorage.setItem(LOCAL_STORAGE.TASK_SORT_ORDER, value)
    setState({ sortOrder: value }, () => {
      getTask()
    })
  }

  function handlePriorityFilterChange(value: string | number) {
    const storedValue = value === 'all' ? 'all' : String(value)
    localStorage.setItem(LOCAL_STORAGE.TASK_PRIORITY_FILTER, storedValue)
    setState({ priorityFilter: value }, () => {
      getTask()
    })
  }

  function hasData() {
    return (
      state.data.wait.length > 0 ||
      state.data.process.length > 0 ||
      state.data.finished.length > 0 ||
      state.data.unfinished.length > 0
    )
  }

  useEffect(() => {
    initParams()
  }, [])

  return (
    <div className="today-task">
      <div className="query-panel">
        <Form form={form} layout="inline" onValuesChange={getTask}>
          <Form.Item name="startDate" label="查询日期">
            <DatePicker allowClear={false} />
          </Form.Item>

          <Form.Item label="优先级筛选">
            <Select
              value={state.priorityFilter}
              onChange={handlePriorityFilterChange}
              style={{ width: 120 }}
            >
              {Object.values(PRIORITY_FILTER).map((item) => (
                <Select.Option key={item.value} value={item.value}>
                  {item.text}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item>
            <Button type="primary" onClick={getTask}>
              查询
            </Button>
            <Button onClick={handlePrevDay}>前一天</Button>
            <Button onClick={handleNextDay}>后一天</Button>
            <Button onClick={toggleCreateTaskModal}>新增</Button>
            <Button onClick={initParams}>重置</Button>
          </Form.Item>
        </Form>

        <div className="sort-panel">
          <span className="sort-label">排序方式：</span>
          <Radio.Group value={state.sortOrder} onChange={(e) => handleSortOrderChange(e.target.value)}>
            {Object.values(SORT_ORDER).map((item) => (
              <Radio.Button key={item.value} value={item.value}>
                {item.text}
              </Radio.Button>
            ))}
          </Radio.Group>
        </div>
      </div>

      <div className="wrapper">
        {hasData() ? (
          <div className="grid gap-3 grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Object.keys(state.data).map((_key: any) => {
              const key = _key as keyof typeof TASK_TYPE
              return (
                <div key={key}>
                  <div className="text-center">
                    <Tag color={TASK_TYPE[key].color}>
                      {TASK_TYPE[key].text}
                      <span className="count-badge">({state.data[key].length})</span>
                    </Tag>
                  </div>
                  {state.data[key].map((item: any) => (
                    <TaskItem key={item.id} data={item} onOk={getTask} />
                  ))}
                </div>
              )
            })}
          </div>
        ) : (
          <NoData
            message="还没有待办事项，是否马上创建？"
            onClick={toggleCreateTaskModal}
          />
        )}
      </div>

      <CreateTaskModal
        visible={state.showCreateTaskModal}
        onOk={handleSuccess}
        onCancel={toggleCreateTaskModal}
      />
    </div>
  )
}

export default TodayTaskPage
