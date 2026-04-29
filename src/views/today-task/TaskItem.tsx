import React, { useMemo } from 'react'
import './style.scss'
import { serviceDeleteTask, serviceUpdateTask } from '@/services'
import { Card, Button, Rate, Popconfirm, Tag } from 'antd'
import { formatDateTime } from '@/utils'

const PRIORITY: Record<number, { text: string; color: string }> = {
  1: { text: '低', color: '#8c8c8c' },
  2: { text: '中', color: '#1890ff' },
  3: { text: '高', color: '#f5222d' },
}

interface Props {
  data: Record<string, any>
  onOk(): void
  tagMap?: Map<string, Record<string, any>>
}

const TaskItem: React.FC<Props> = ({ data, onOk, tagMap }) => {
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

  const priority = data.priority !== undefined && data.priority !== null ? data.priority : 2
  const priorityInfo = PRIORITY[priority]

  return (
    <Card
      title={
        <span>
          我的待办
          <Tag color={priorityInfo.color} style={{ marginLeft: 8 }}>
            {priorityInfo.text}
          </Tag>
        </span>
      }
      hoverable
      className="task-component"
    >
      <p className="content">{data.content}</p>
      <div className="level">
        <span>重要程度：</span>
        <Rate value={data.count} disabled></Rate>
        <p className="!mt-2.5">创建时间: {formatDateTime(data.date)}</p>
      </div>

      {data.tagIds && data.tagIds.length > 0 && (
        <div style={{ marginBottom: 12 }}>
          {data.tagIds.slice(0, 3).map((tagId: string) => {
            const tag = tagMap?.get(tagId)
            return (
              <Tag key={tagId} color={tag?.tagColor || undefined} style={{ marginRight: 4 }}>
                {tag?.tagName || `标签`}
              </Tag>
            )
          })}
          {data.tagIds.length > 3 && <Tag>+{data.tagIds.length - 3}</Tag>}
        </div>
      )}

      <div className="button-wrapper">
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
