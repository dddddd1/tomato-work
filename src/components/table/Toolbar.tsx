import React from 'react'
import { Button, Popconfirm, Tag, Space } from 'antd'
import {
  DeleteOutlined,
  PlusOutlined,
  CheckCircleOutlined,
  InboxOutlined,
} from '@ant-design/icons'

interface Props {
  onDelete?: () => void
  onAdd?: () => void
  onComplete?: () => void
  onArchive?: () => void
  toolbar?: React.ReactNode
  selectedRowKeys: string[]
  selectedRows?: any[]
}

const Toolbar: React.FC<Props> = function ({
  selectedRowKeys,
  selectedRows = [],
  toolbar,
  onDelete,
  onAdd,
  onComplete,
  onArchive,
}) {
  const showToolbar = onDelete || onAdd || onComplete || onArchive
  const selectedLen = selectedRowKeys.length
  const disabled = selectedLen <= 0

  return showToolbar ? (
    <div className="table-action-panel">
      <div className="flex items-center gap-2 flex-wrap">
        {selectedLen > 0 && (
          <Tag color="blue" className="!mb-0">
            已选择 {selectedLen} 项
          </Tag>
        )}

        {onAdd && (
          <Button type="primary" onClick={onAdd} icon={<PlusOutlined />}>
            新增
          </Button>
        )}

        {onComplete && (
          <Popconfirm
            title={`确定要完成选中 ${selectedLen} 条记录吗？`}
            onConfirm={onComplete}
            placement="bottomRight"
            okType="primary"
            disabled={disabled}
          >
            <Button
              type="default"
              disabled={disabled}
              icon={<CheckCircleOutlined />}
              style={{ backgroundColor: '#52c41a', color: '#fff', borderColor: '#52c41a' }}
            >
              批量完成
            </Button>
          </Popconfirm>
        )}

        {onArchive && (
          <Popconfirm
            title={`确定要归档选中 ${selectedLen} 条记录吗？`}
            onConfirm={onArchive}
            placement="bottomRight"
            okType="primary"
            disabled={disabled}
          >
            <Button
              type="default"
              disabled={disabled}
              icon={<InboxOutlined />}
              style={{ backgroundColor: '#722ed1', color: '#fff', borderColor: '#722ed1' }}
            >
              批量归档
            </Button>
          </Popconfirm>
        )}

        {onDelete && (
          <Popconfirm
            title={`确定要删除选中 ${selectedLen} 条记录吗？`}
            onConfirm={onDelete}
            placement="bottomRight"
            okType="danger"
            disabled={disabled}
          >
            <Button type="primary" danger disabled={disabled} icon={<DeleteOutlined />}>
              批量删除
            </Button>
          </Popconfirm>
        )}
      </div>

      {toolbar}
    </div>
  ) : null
}

export default Toolbar
