import React, { useState, useEffect, useMemo } from 'react'
import { serviceCreateTodoList, serviceUpdateTodoList, serviceGetTagList } from '@/services'
import { Modal, Form, Input, Select, Radio } from 'antd'
import { PRIORITY } from './constants'

type Props = {
  visible: boolean
  rowData?: Record<string, any> | null
  onSuccess: () => void
  onCancel: () => void
}

const { TextArea } = Input

const priorityOptions = Object.entries(PRIORITY).map(([key, value]) => ({
  label: <span style={{ color: value.color }}>{value.text}</span>,
  value: Number(key),
}))

const CreateTodoModal: React.FC<Props> = function ({
  visible,
  onSuccess,
  onCancel,
  rowData,
}) {
  const [form] = Form.useForm()
  const [submitting, setSubmitting] = useState(false)
  const [tagList, setTagList] = useState<Record<string, any>[]>([])

  useEffect(() => {
    if (visible) {
      serviceGetTagList({ moduleType: 'todo' }).then((res: any) => {
        setTagList(res.rows || [])
      })
    }
  }, [visible])

  const tagOptions = useMemo(() => {
    return tagList.map((tag) => ({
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
    }))
  }, [tagList])

  async function handleSubmitForm() {
    try {
      setSubmitting(true)
      const values = await form.validateFields()
      const params = {
        content: values.content.trim(),
        priority: values.priority !== undefined ? values.priority : 2,
        tagIds: values.tagIds || [],
      }

      ;(!rowData
        ? serviceCreateTodoList(params)
        : serviceUpdateTodoList(rowData.id, params)
      )
        .then(() => {
          onSuccess()
        })
        .finally(() => {
          setSubmitting(false)
        })
    } catch (error) {
      console.log(error)
    }
  }

  return (
    <Modal
      title={rowData ? '编辑待办' : '新增待办'}
      open={visible}
      onOk={handleSubmitForm}
      onCancel={onCancel}
      confirmLoading={submitting}
      destroyOnHidden
    >
      <Form form={form} preserve={false} layout="vertical">
        <Form.Item
          label="活动内容"
          name="content"
          initialValue={rowData?.content || ''}
          rules={[
            {
              required: true,
              message: '请输入内容',
            },
          ]}
        >
          <TextArea rows={6} maxLength={250} placeholder="请输入内容" />
        </Form.Item>

        <Form.Item
          label="优先级"
          name="priority"
          initialValue={rowData?.priority || 2}
        >
          <Radio.Group options={priorityOptions} optionType="button" />
        </Form.Item>

        <Form.Item
          label="标签"
          name="tagIds"
          initialValue={rowData?.tagIds || []}
        >
          <Select
            mode="multiple"
            placeholder="选择标签"
            options={tagOptions}
            allowClear
            style={{ width: '100%' }}
          />
        </Form.Item>
      </Form>
    </Modal>
  )
}

export default React.memo(CreateTodoModal)
