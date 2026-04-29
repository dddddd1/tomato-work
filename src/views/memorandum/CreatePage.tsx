// https://ui.toast.com/tui-editor/
import React, { useState, useEffect, useMemo } from 'react'
import './style.scss'
import Editor from '@toast-ui/editor'
import { Input, Button, message, Switch, Select, Form, Divider } from 'antd'
import { useNavigate, useParams } from 'react-router'
import { defaultTitle } from './constants'
import {
  serviceCreateMemorandum,
  serviceGetMemorandumById,
  serviceUpdateMemorandum,
  serviceGetTagList,
} from '@/services'

let editor: Editor

const CreatePage: React.FC = () => {
  const navigate = useNavigate()
  const { id } = useParams()
  const [title, setTitle] = useState(defaultTitle)
  const [loading, setLoading] = useState(false)
  const [isPrivate, setIsPrivate] = useState(false)
  const [tagIds, setTagIds] = useState<string[]>([])
  const [tagList, setTagList] = useState<Record<string, any>[]>([])
  const [form] = Form.useForm()

  useEffect(() => {
    serviceGetTagList({ moduleType: 'memorandum' }).then((res: any) => {
      setTagList(res.rows || [])
    })
  }, [])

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

  function goBack() {
    navigate('/home/memorandum', { replace: true })
  }

  function handleSubmit() {
    if (loading) return

    const markdownContent = editor?.getMarkdown() || ''
    const params = {
      markdown: markdownContent,
      title,
      isPrivate,
      tagIds,
    }

    if (!markdownContent) {
      message.warning('实体内容不能为空')
      return
    }

    setLoading(true)
    ;(id
      ? serviceUpdateMemorandum(id, params)
      : serviceCreateMemorandum(params)
    )
      .then(() => {
        navigate('/home/memorandum', { replace: true })
      })
      .catch(() => {
        setLoading(false)
      })
  }

  function init() {
    editor = new Editor({
      el: document.querySelector('#edit-section') as HTMLDivElement,
      initialEditType: 'markdown',
      previewStyle: 'vertical',
      usageStatistics: false,
    })

    if (id) {
      setLoading(true)
      serviceGetMemorandumById(id)
        .then((res) => {
          setTitle(res.title)
          setIsPrivate(res.isPrivate || false)
          setTagIds(res.tagIds || [])
          form.setFieldsValue({
            isPrivate: res.isPrivate || false,
            tagIds: res.tagIds || [],
          })
          editor.setMarkdown(res.markdown)
        })
        .finally(() => {
          setLoading(false)
        })
    }
  }

  useEffect(() => {
    init()

    return () => {
      editor?.destroy()
    }
  }, [])

  return (
    <div className="editor-page">
      <Input
        className="input-title"
        placeholder={defaultTitle}
        maxLength={50}
        size="large"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        onBlur={() => !title && setTitle(defaultTitle)}
      />

      <Form form={form} layout="inline" className="options-form">
        <Form.Item label="私密备忘录" name="isPrivate" valuePropName="checked">
          <Switch
            checked={isPrivate}
            onChange={(checked) => setIsPrivate(checked)}
          />
        </Form.Item>
        <Form.Item label="标签" name="tagIds">
          <Select
            mode="multiple"
            placeholder="选择标签"
            style={{ width: 300 }}
            value={tagIds}
            onChange={(value) => setTagIds(value)}
            options={tagOptions}
            allowClear
          />
        </Form.Item>
      </Form>

      <div id="edit-section"></div>
      <div className="button-group">
        <Button onClick={goBack}>取消</Button>
        <Button type="primary" onClick={handleSubmit} loading={loading}>
          提交
        </Button>
      </div>
    </div>
  )
}

export default CreatePage
