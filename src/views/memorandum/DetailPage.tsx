import React, { FC, useEffect, useState } from 'react'
import '@/assets/styles/markdown.css'
import './style.scss'
import { useParams, Link, useNavigate } from 'react-router'
import { serviceGetMemorandumById } from '@/services'
import { defaultTitle } from './constants'
import { LeftOutlined, EditOutlined, LockOutlined } from '@ant-design/icons'
import { Spin, Tag, message } from 'antd'
import config from '@/config'
import { useAppSelector } from '@/hooks'
import PasswordModal from '@/components/password-modal'
import { decryptData } from '@/utils'

function renderSimpleMarkdown(text: string): string {
  let html = text
    .replace(/^### (.*$)/gim, '<h3>$1</h3>')
    .replace(/^## (.*$)/gim, '<h2>$1</h2>')
    .replace(/^# (.*$)/gim, '<h1>$1</h1>')
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/`(.*?)`/g, '<code>$1</code>')
    .replace(/\n/g, '<br>')

  return html
}

const DetailPage: FC = () => {
  const navigate = useNavigate()
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(true)
  const [isPrivate, setIsPrivate] = useState(false)
  const [showPasswordModal, setShowPasswordModal] = useState(false)
  const [memorandumData, setMemorandumData] = useState<any>(null)
  const { id } = useParams()
  const { isVerified, passwordHash } = useAppSelector((state) => state.password)

  function processAndSetContent(data: any) {
    let processedHtml = data.html
    let processedMarkdown = data.markdown

    if (data.isPrivate && passwordHash) {
      try {
        processedMarkdown = decryptData(data.markdown, passwordHash)
        processedHtml = renderSimpleMarkdown(processedMarkdown)
      } catch (e) {
        console.error('Failed to decrypt memorandum:', e)
        message.error('解密失败，请检查密码是否正确')
        processedHtml = '<p>内容解密失败</p>'
      }
    }

    setTitle(data.title || defaultTitle)
    setContent(processedHtml)
    setIsPrivate(data.isPrivate || false)
    document.title = `${data.title || defaultTitle} - ${config.title}`
  }

  useEffect(() => {
    if (!id) return

    setLoading(true)
    serviceGetMemorandumById(id)
      .then((res) => {
        setMemorandumData(res)

        if (res.isPrivate && !isVerified) {
          setShowPasswordModal(true)
          setTitle(res.title || defaultTitle)
          setIsPrivate(true)
          setContent('')
        } else {
          processAndSetContent(res)
        }
      })
      .finally(() => setLoading(false))
  }, [id])

  useEffect(() => {
    if (isVerified && memorandumData) {
      processAndSetContent(memorandumData)
      setShowPasswordModal(false)
    }
  }, [isVerified, memorandumData])

  function goBack() {
    navigate('/home/memorandum', { replace: true })
  }

  function handlePasswordSuccess() {
    setShowPasswordModal(false)
  }

  function handlePasswordCancel() {
    setShowPasswordModal(false)
    goBack()
  }

  return (
    <Spin spinning={loading} wrapperClassName="detail-spin">
      <div className="memorandum-detail">
        <div className="tool-bar">
          <LeftOutlined className="icon-left" onClick={goBack} />
          <h1 className="title flex items-center gap-2">
            {title}
            {isPrivate && (
              <Tag color="orange">
                <LockOutlined className="mr-1" />
                私密
              </Tag>
            )}
          </h1>
          {(!isPrivate || isVerified) && id && (
            <Link className="edit" to={`/home/memorandum/update/${id}`}>
              <EditOutlined title="编辑" />
            </Link>
          )}
        </div>

        {isPrivate && !isVerified ? (
          <div className="private-placeholder">
            <LockOutlined className="text-6xl text-gray-400 mb-4" />
            <p className="text-gray-500 text-lg">此备忘录为私密内容</p>
            <p className="text-gray-400 mt-2">请输入密码以查看内容</p>
          </div>
        ) : (
          <div
            className="markdown-body tui-editor-contents"
            dangerouslySetInnerHTML={{ __html: content }}
          ></div>
        )}
      </div>

      <PasswordModal
        visible={showPasswordModal}
        onSuccess={handlePasswordSuccess}
        onCancel={handlePasswordCancel}
        title="查看私密备忘录"
        description="请输入密码以查看私密备忘录内容"
      />
    </Spin>
  )
}

export default DetailPage
