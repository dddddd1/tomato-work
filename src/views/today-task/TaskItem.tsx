import React from 'react'
import './style.scss'
import { serviceDeleteTask, serviceUpdateTask } from '@/services'
import { Card, Button, Rate, Popconfirm, Tag, Tooltip } from 'antd'
import { formatDateTime } from '@/utils'
import {
  PushpinOutlined,
  PushpinFilled,
  ArrowUpOutlined,
  ArrowDownOutlined,
} from '@ant-design/icons'

interface Props {
  data: Record<string, any>
  onOk(): void
}

const PRIORITY_COLORS = {
  1: 'green',
  2: 'blue',
  3: 'red',
}

const PRIORITY_LABELS = {
  1: '低',
  2: '中',
  3: '高',
}

const TaskItem: React.FC<Props> = ({ data, onOk }) => {
  function handleDelete() {
    serviceDeleteTask(data.id).then(() => {
      onOk()
    })
  }

  function handleNextAction() {
    serviceUpdateTask(data.id, {
      type: data.type + 1,
    }).then(() => {
      onOk()
    })
  }

  function handleBackAction() {
    serviceUpdateTask(data.id, {
      type: data.type - 1,
    }).then(() => {
      onOk()
    })
  }

  function handleTogglePin() {
    serviceUpdateTask(data.id, {
      isPinned: !data.isPinned,
    }).then(() => {
      onOk()
    })
  }

  const priority = data.priority || 2
  const priorityColor = PRIORITY_COLORS[priority as keyof typeof PRIORITY_COLORS]
  const priorityLabel = PRIORITY_LABELS[priority as keyof typeof PRIORITY_LABELS]

  return (
    <Card
      title={
        <div className="card-title">
          <span>我的待办</span>
          <div className="task-tags">
            <Tag color={priorityColor}>
              {priority === 3 ? (
                <ArrowUpOutlined />
              ) : priority === 1 ? (
                <ArrowDownOutlined />
              ) : null}
              {priorityLabel}优先级
            </Tag>
            {data.isPinned && (
              <Tag color="orange" icon={<PushpinFilled />}>
                已置顶
              </Tag>
            )}
          </div>
        </div>
      }
      hoverable
      className={`task-component ${data.isPinned ? 'pinned-task' : ''}`}
    >
      <p className="content">{data.content}</p>
      <div className="level">
        <span>优先级别：</span>
        <Rate value={data.count} disabled></Rate>
        <p className="!mt-2.5">创建时间: {formatDateTime(data.date)}</p>
      </div>

      <div className="button-wrapper">
        <Tooltip title={data.isPinned ? '取消置顶' : '置顶'}>
          <Button
            size="small"
            onClick={handleTogglePin}
            type={data.isPinned ? 'primary' : 'default'}
          >
            {data.isPinned ? <PushpinFilled /> : <PushpinOutlined />}
            {data.isPinned ? '取消置顶' : '置顶'}
          </Button>
        </Tooltip>

        <Popconfirm
          title="您确定要删除吗？"
          onConfirm={handleDelete}
          placement="bottomRight"
          okType="danger"
        >
          <Button type="primary" danger size="small">
            删除
          </Button>
        </Popconfirm>

        {data.type === 1 && (
          <Button type="primary" size="small" onClick={handleNextAction}>
            开始
          </Button>
        )}
        {[2, 3].includes(data.type) && (
          <Button type="primary" size="small" onClick={handleBackAction}>
            回退
          </Button>
        )}
        {data.type === 2 && (
          <Button type="primary" size="small" onClick={handleNextAction}>
            完成
          </Button>
        )}
      </div>
    </Card>
  )
}

export default React.memo(TaskItem)
