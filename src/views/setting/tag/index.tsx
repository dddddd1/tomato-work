import React, { useState, useEffect, useMemo } from 'react'
import {
  Table,
  Button,
  Modal,
  Form,
  Input,
  Select,
  Popconfirm,
  Tag,
  message,
  Divider,
} from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons'
import {
  serviceGetTagList,
  serviceCreateTag,
  serviceUpdateTag,
  serviceDeleteTag,
} from '@/services'

const MODULE_TYPES: Record<string, string> = {
  todo: '活动清单',
  task: '今日待办',
  log: '日志管理',
  memorandum: '备忘录',
}

const COLOR_OPTIONS = [
  '#f5222d',
  '#fa8c16',
  '#faad14',
  '#52c41a',
  '#1890ff',
  '#722ed1',
  '#eb2f96',
  '#8c8c8c',
]

const TagSettingPage: React.FC = () => {
  const [form] = Form.useForm()
  const [list, setList] = useState<Record<string, any>[]>([])
  const [loading, setLoading] = useState(false)
  const [showModal, setShowModal] = useState(false)
  const [editingTag, setEditingTag] = useState<Record<string, any> | null>(null)
  const [selectedModule, setSelectedModule] = useState<string>('')

  const moduleOptions = useMemo(() => {
    return Object.entries(MODULE_TYPES).map(([key, value]) => ({
      label: value,
      value: key,
    }))
  }, [])

  function getData() {
    setLoading(true)
    const params: any = {}
    if (selectedModule) {
      params.moduleType = selectedModule
    }
    serviceGetTagList(params)
      .then((res: any) => {
        setList(res.rows || [])
      })
      .finally(() => {
        setLoading(false)
      })
  }

  function handleAdd() {
    setEditingTag(null)
    form.resetFields()
    setShowModal(true)
  }

  function handleEdit(record: Record<string, any>) {
    setEditingTag(record)
    form.setFieldsValue({
      tagName: record.tagName,
      tagColor: record.tagColor,
      moduleType: record.moduleType,
    })
    setShowModal(true)
  }

  function handleDelete(id: string) {
    serviceDeleteTag(id).then(() => {
      message.success('删除成功')
      getData()
    })
  }

  async function handleSubmit() {
    try {
      const values = await form.validateFields()
      if (editingTag) {
        await serviceUpdateTag(editingTag.id, values)
        message.success('更新成功')
      } else {
        await serviceCreateTag(values)
        message.success('创建成功')
      }
      setShowModal(false)
      getData()
    } catch (error) {
      console.log(error)
    }
  }

  const columns = [
    {
      title: '标签名称',
      dataIndex: 'tagName',
      key: 'tagName',
    },
    {
      title: '标签颜色',
      dataIndex: 'tagColor',
      key: 'tagColor',
      render: (color: string) => (
        <Tag color={color}>{color}</Tag>
      ),
    },
    {
      title: '所属模块',
      dataIndex: 'moduleType',
      key: 'moduleType',
      render: (type: string) => MODULE_TYPES[type] || type,
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: Record<string, any>) => (
        <>
          <Button
            type="link"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
          >
            编辑
          </Button>
          <Popconfirm
            title="确定删除此标签吗？"
            onConfirm={() => handleDelete(record.id)}
            okText="确定"
            cancelText="取消"
          >
            <Button type="link" danger icon={<DeleteOutlined />}>
              删除
            </Button>
          </Popconfirm>
        </>
      ),
    },
  ]

  useEffect(() => {
    getData()
  }, [selectedModule])

  return (
    <div style={{ padding: '16px' }}>
      <div style={{ marginBottom: '16px' }}>
        <Select
          placeholder="筛选模块"
          style={{ width: 180, marginRight: 16 }}
          value={selectedModule || undefined}
          onChange={(value) => setSelectedModule(value)}
          allowClear
          options={moduleOptions}
        />
        <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
          新建标签
        </Button>
      </div>

      <Table
        columns={columns}
        dataSource={list}
        rowKey="id"
        loading={loading}
      />

      <Modal
        title={editingTag ? '编辑标签' : '新建标签'}
        open={showModal}
        onOk={handleSubmit}
        onCancel={() => setShowModal(false)}
        destroyOnHidden
      >
        <Form form={form} layout="vertical" preserve={false}>
          <Form.Item
            name="tagName"
            label="标签名称"
            rules={[{ required: true, message: '请输入标签名称' }]}
          >
            <Input placeholder="请输入标签名称" maxLength={20} />
          </Form.Item>

          <Form.Item
            name="tagColor"
            label="标签颜色"
            initialValue="#1890ff"
          >
            <Select>
              {COLOR_OPTIONS.map((color) => (
                <Select.Option key={color} value={color}>
                  <Tag color={color}>{color}</Tag>
                </Select.Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            name="moduleType"
            label="所属模块"
            rules={[{ required: true, message: '请选择所属模块' }]}
          >
            <Select options={moduleOptions} placeholder="请选择所属模块" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}

export default TagSettingPage
