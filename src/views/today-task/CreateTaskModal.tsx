import React, { useState, useEffect, useMemo } from 'react'
import { isBefore } from '@/utils'
import { serviceCreateTask, serviceGetTagList } from '@/services'
import { Modal, Form, Input, DatePicker, Rate, Select, Radio } from 'antd'
import dayjs from 'dayjs'

type Props = {
  visible: boolean
  onOk(): void
  onCancel(): void
}

const { TextArea } = Input

const PRIORITY: Record<number, { text: string; color: string }> = {
  1: { text: '低', color: '#8c8c8c' },
  2: { text: '中', color: '#1890ff' },
  3: { text: '高', color: '#f5222d' },
}

const priorityOptions = Object.entries(PRIORITY).map(([key, value]) => ({
  label: <span style={{ color: value.color }}>{value.text}</span>,
  value: Number(key),
}))

const CreateTaskModal: React.FC<Props> = function ({
  visible,
  onOk,
  onCancel,
}) {
  const [form] = Form.useForm()
  const [submitting, setSubmitting] = useState(false)
  const [tagList, setTagList] = useState<Record<string, any>[]>([])

  useEffect(() => {
    if (visible) {
      serviceGetTagList({ moduleType: 'task' }).then((res: any) => {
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
      const values = await form.validateFields()
      const params = {
        date: dayjs(values.date).valueOf(),
        content: values.content.trim(),
        count: values.count,
        priority: values.priority !== undefined ? values.priority : 2,
        tagIds: values.tagIds || [],
      }

      setSubmitting(true)

      serviceCreateTask(params)
        .then(() => {
          onOk()
        })
        .finally(() => {
          setSubmitting(false)
        })
    } catch (err) {
      console.log(err)
    }
  }

  return (
    <Modal
      title="新增待办"
      open={visible}
      onOk={handleSubmitForm}
      onCancel={onCancel}
      confirmLoading={submitting}
      destroyOnHidden
    >
      <Form form={form} preserve={false} layout="vertical">
        <Form.Item
          label="开始日期"
          name="date"
          rules={[
            {
              required: true,
              message: '请选择日期',
            },
          ]}
        >
          <DatePicker
            allowClear={false}
            disabledDate={isBefore}
            className="!w-full"
          />
        </Form.Item>

        <Form.Item
          label="任务内容"
          name="content"
          rules={[
            {
              required: true,
              message: '请输入内容',
            },
          ]}
        >
          <TextArea rows={3} maxLength={200} placeholder="请输入内容" />
        </Form.Item>

        <Form.Item
          label="重要程度"
          name="count"
          initialValue={5}
          rules={[
            {
              required: true,
              message: '请选择优先级',
            },
          ]}
        >
          <Rate />
        </Form.Item>

        <Form.Item
          label="紧急程度"
          name="priority"
          initialValue={2}
        >
          <Radio.Group options={priorityOptions} optionType="button" />
        </Form.Item>

        <Form.Item
          label="标签"
          name="tagIds"
          initialValue={[]}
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

export default React.memo(CreateTaskModal)
