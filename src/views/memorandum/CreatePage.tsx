// https://ui.toast.com/tui-editor/
import React, { useState, useEffect } from 'react'
import './style.scss'
import Editor from '@toast-ui/editor'
import { Input, Button, message, Switch, Form } from 'antd'
import { useNavigate, useParams } from 'react-router'
import { defaultTitle } from './constants'
import {
  serviceCreateMemorandum,
  serviceGetMemorandumById,
  serviceUpdateMemorandum,
} from '@/services'

let editor: Editor

const CreatePage: React.FC = () => {
  const navigate = useNavigate()
  const { id } = useParams()
  const [title, setTitle] = useState(defaultTitle)
  const [isPrivate, setIsPrivate] = useState(false)
  const [loading, setLoading] = useState(false)

  function goBack() {
    navigate('/home/memorandum', { replace: true })
  }

  function handleSubmit() {
    if (loading) return

    // 创建或更新
    const params = {
      markdown: editor.getMarkdown(),
      title,
      isPrivate,
    }
    if (!params.markdown) {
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
      // 销毁实例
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
      <div className="private-toggle">
        <Form.Item label="设为私密" className="mb-0">
          <Switch
            checked={isPrivate}
            onChange={(checked) => setIsPrivate(checked)}
          />
          <span className="ml-2 text-gray-500 text-sm">
            私密备忘录需要输入密码才能查看
          </span>
        </Form.Item>
      </div>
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
