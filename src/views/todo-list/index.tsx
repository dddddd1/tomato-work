/**
 * 活动清单
 */
import React, { useEffect, useRef, useMemo, useState } from 'react'
import { useSetState } from 'ahooks'
import Table from '@/components/table'
import CreateTodoModal from './CreateTodoModal'
import {
  serviceGetTodoList,
  serviceDeleteTodoList,
  serviceUpdateTodoList,
  serviceGetTagList,
} from '@/services'
import { STATUS, PRIORITY } from './constants'
import { DatePicker, Button, Tag, Form, Popconfirm, Select, Radio } from 'antd'
import { FORMAT_DATE, formatDateMinute, DATE_YEAR, isMobile } from '@/utils'

const noMobile = !isMobile()

const { RangePicker } = DatePicker

interface State {
  showCreateTodoModal: boolean
  currentRowData: Record<string, any> | null
}

const initState: State = {
  showCreateTodoModal: false,
  currentRowData: null,
}

const priorityOptions = [
  { label: '全部', value: 0 },
  { label: <span style={{ color: PRIORITY[3].color }}>高</span>, value: 3 },
  { label: <span style={{ color: PRIORITY[2].color }}>中</span>, value: 2 },
  { label: <span style={{ color: PRIORITY[1].color }}>低</span>, value: 1 },
]

const TodoListPage = () => {
  const [form] = Form.useForm()
  const [state, setState] = useSetState(initState)
  const tableRef = useRef<any>(null)
  const [tagList, setTagList] = useState<Record<string, any>[]>([])

  useEffect(() => {
    serviceGetTagList({ moduleType: 'todo' }).then((res: any) => {
      setTagList(res.rows || [])
    })
  }, [])

  const tagMap = useMemo(() => {
    const map = new Map<string, Record<string, any>>()
    tagList.forEach((tag) => {
      map.set(tag.id, tag)
    })
    return map
  }, [tagList])

  const tagOptions = useMemo(() => {
    return [
      { label: '全部', value: '' },
      ...tagList.map((tag) => ({
        label: (
          <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span
              style={{
                width: '12px',
                height: '12px',
                borderRadius: '50%',
                backgroundColor: tag.tagColor,
              }}
            />
            {tag.tagName}
          </span>
        ),
        value: tag.id,
      })),
    ]
  }, [tagList])

  const tableColumns: any[] = [
    {
      title: '状态',
      dataIndex: 'status',
      width: 90,
      render: (status: number) => (
        <Tag color={STATUS[status].color}>{STATUS[status].text}</Tag>
      ),
    },
    {
      title: '优先级',
      dataIndex: 'priority',
      width: 80,
      render: (priority: number) => {
        const p = priority !== undefined && priority !== null ? priority : 2
        return (
          <Tag color={PRIORITY[p].color}>{PRIORITY[p].text}</Tag>
        )
      },
    },
    {
      title: '标签',
      dataIndex: 'tagIds',
      width: 180,
      render: (tagIds: string[]) => {
        if (!tagIds || tagIds.length === 0) return '-'
        return (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
            {tagIds.slice(0, 3).map((tagId: string) => {
              const tag = tagMap.get(tagId)
              if (!tag) return null
              return (
                <Tag key={tagId} color={tag.tagColor}>
                  {tag.tagName}
                </Tag>
              )
            })}
            {tagIds.length > 3 && <Tag>+{tagIds.length - 3}</Tag>}
          </div>
        )
      },
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
      width: 170,
    },
    {
      title: '活动内容',
      dataIndex: 'content',
      className: 'break-all whitespace-pre',
    },
    {
      title: '操作',
      width: 250,
      align: 'right',
      fixed: noMobile && 'right',
      render: (row: any) => (
        <>
          <Button onClick={handleActionButton.bind(null, 0, row)}>编辑</Button>
          <Popconfirm
            title="您确定要删除吗？"
            onConfirm={handleActionButton.bind(null, 1, row)}
            placement="bottomRight"
            okType="danger"
          >
            <Button>删除</Button>
          </Popconfirm>
          <Button
            onClick={handleActionButton.bind(null, 2, row)}
            disabled={row.status === 2}
          >
            完成
          </Button>
        </>
      ),
    },
  ]

  function getData() {
    tableRef.current.getTableData()
  }

  function getTodoList(params: any) {
    const values = form.getFieldsValue()

    if (values.date && values.date.length === 2) {
      params.startDate = values.date[0].format(FORMAT_DATE)
      params.endDate = values.date[1].format(FORMAT_DATE)
    }

    if (values.priority && values.priority > 0) {
      params.priority = values.priority
    }

    if (values.tagId) {
      params.tagIds = [values.tagId]
    }

    if (values.sortField) {
      params.sortField = values.sortField
      params.sortOrder = values.sortOrder || 'DESC'
    }

    return serviceGetTodoList(params).then((res) => {
      res.rows.map((item: any) => {
        item.createdAt = formatDateMinute(item.createdAt)
        return item
      })
      return res
    })
  }

  function initParams() {
    form.resetFields()
    tableRef?.current?.getTableData()
  }

  function toggleCreateTodoModal() {
    setState({ showCreateTodoModal: !state.showCreateTodoModal })
  }

  const handleSuccess = function () {
    toggleCreateTodoModal()
    tableRef.current.getTableData()
  }

  function handleActionButton(buttonType: number, row: any) {
    switch (buttonType) {
      case 0:
        setState({ showCreateTodoModal: true, currentRowData: row })
        break
      case 1:
        serviceDeleteTodoList(row.id).then(() => {
          tableRef.current.getTableData()
        })
        break
      case 2:
        serviceUpdateTodoList(row.id, { status: 2 }).then(() => {
          tableRef.current.getTableData()
        })
        break
      default:
    }
  }

  useEffect(() => {
    initParams()
  }, [])

  return (
    <div className="today-task">
      <div className="query-panel">
        <Form
          form={form}
          layout="inline"
          onValuesChange={() => tableRef?.current?.getTableData()}
        >
          <Form.Item name="date" label="查询日期" initialValue={DATE_YEAR}>
            <RangePicker allowClear />
          </Form.Item>

          <Form.Item name="priority" label="优先级" initialValue={0}>
            <Select options={priorityOptions} style={{ width: 120 }} />
          </Form.Item>

          <Form.Item name="tagId" label="标签" initialValue="">
            <Select options={tagOptions} style={{ width: 150 }} />
          </Form.Item>

          <Form.Item name="sortField" label="排序" initialValue="">
            <Select
              options={[
                { label: '默认', value: '' },
                { label: '优先级', value: 'priority' },
                { label: '创建时间', value: 'createdAt' },
              ]}
              style={{ width: 100 }}
            />
          </Form.Item>

          <Form.Item name="sortOrder" label="排序方式" initialValue="DESC">
            <Radio.Group buttonStyle="solid">
              <Radio.Button value="DESC">降序</Radio.Button>
              <Radio.Button value="ASC">升序</Radio.Button>
            </Radio.Group>
          </Form.Item>

          <Form.Item>
            <Button type="primary" onClick={getData}>
              查询
            </Button>
            <Button onClick={initParams}>重置</Button>
          </Form.Item>
        </Form>
      </div>

      <Table
        ref={tableRef}
        getTableData={getTodoList}
        columns={tableColumns}
        onDelete={serviceDeleteTodoList}
        onAdd={() =>
          setState({
            showCreateTodoModal: true,
            currentRowData: null,
          })
        }
      />

      <CreateTodoModal
        visible={state.showCreateTodoModal}
        onSuccess={handleSuccess}
        onCancel={toggleCreateTodoModal}
        rowData={state.currentRowData}
      />
    </div>
  )
}

export default TodoListPage
