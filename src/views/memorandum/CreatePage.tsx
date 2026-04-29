// https://ui.toast.com/tui-editor/
import React, { useState, useEffect } from 'react'
import './style.scss'
import Editor from '@toast-ui/editor'
import { Input, Button, message, Switch, Form, Checkbox } from 'antd'
import { useNavigate, useParams } from 'react-router'
import { defaultTitle } from './constants'
import {
  serviceCreateMemorandum,
  serviceGetMemorandumById,
  serviceUpdateMemorandum,
} from '@/services'
import { LockOutlined } from '@ant-design/icons'
import { useAppSelector } from '@/hooks'
import { encryptData } from '@/utils'

let editor: Editor

const CreatePage: React.FC = () => {
  const navigate = useNavigate()
  const { id } = useParams()
  const [title, setTitle] = useState(defaultTitle)
  const [loading, setLoading] = useState(false)
  const [isPrivate, setIsPrivate] = useState(false)
  const { isPasswordSet, isVerified, passwordHash } = useAppSelector((state) => state.password)

  function goBack() {
    navigate('/home/memorandum', { replace: true })
  }

  function handleSubmit() {
    if (loading) return

    const markdown = editor.getMarkdown()
    if (!markdown) {
      message.warning('实体内容不能为空')
      return
    }

    let processedMarkdown = markdown
    if (isPrivate && passwordHash) {
      processedMarkdown = encryptData(markdown, passwordHash)
    }

    const params = {
      markdown: processedMarkdown,
      title,
      isPrivate,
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
      editor?.destroy()
    }
  }, [])

  const handlePrivateChange = (checked: boolean) => {
    if (checked && !isPasswordSet) {
      message.warning('请先在设置中设置密码锁密码')
      return
    }
    if (checked && !isVerified) {
      message.warning('请先验证密码后再创建私密备忘录')
      return
    }
    setIsPrivate(checked)
  }

  return (
    <div className="editor-page">
      <div className="editor-header">
        <Input
          className="input-title"
          placeholder={defaultTitle}
          maxLength={50}
          size="large"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onBlur={() => !title && setTitle(defaultTitle)}
        />
        <div className="private-option">
          <Checkbox
            checked={isPrivate}
            onChange={(e) => handlePrivateChange(e.target.checked)}
          >
            <LockOutlined className="mr-1" />
            设为私密备忘录
          </Checkbox>
          {isPrivate && (
            <span className="text-xs text-gray-500 ml-2">
              （内容将加密存储，查看需输入密码）
            </span>
          )}
        </div>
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
