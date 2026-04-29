import React, { FC, useEffect, useState } from 'react'
import '@/assets/styles/markdown.css'
import './style.scss'
import { useParams, Link, useNavigate } from 'react-router'
import { serviceGetMemorandumById } from '@/services'
import PasswordModal from '@/components/password-modal'
import { defaultTitle } from './constants'
import { LeftOutlined, EditOutlined, LockOutlined } from '@ant-design/icons'
import { Spin, Tag } from 'antd'
import config from '@/config'
import { hasMemorandumPassword } from '@/utils/crypto'

const DetailPage: FC = () => {
  const navigate = useNavigate()
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(true)
  const [isPrivate, setIsPrivate] = useState(false)
  const [showPasswordModal, setShowPasswordModal] = useState(false)
  const [passwordVerified, setPasswordVerified] = useState(false)
  const { id } = useParams()

  useEffect(() => {
    if (!id) return

    setLoading(true)
    serviceGetMemorandumById(id)
      .then((res) => {
        const title = res.title || defaultTitle
        document.title = `${title} - ${config.title}`
        setTitle(title)
        setContent(res.html)
        setIsPrivate(res.isPrivate || false)

        if (res.isPrivate && hasMemorandumPassword()) {
          setShowPasswordModal(true)
        }
      })
      .finally(() => setLoading(false))
  }, [id])

  function goBack() {
    navigate('/home/memorandum', { replace: true })
  }

  function handlePasswordSuccess() {
    setPasswordVerified(true)
    setShowPasswordModal(false)
  }

  const canViewContent = !isPrivate || !hasMemorandumPassword() || passwordVerified

  return (
    <Spin spinning={loading} wrapperClassName="detail-spin">
      <div className="memorandum-detail">
        <div className="tool-bar">
          <LeftOutlined className="icon-left" onClick={goBack} />
          <h1 className="title">
            {isPrivate && <LockOutlined className="private-icon mr-2" />}
            {title}
            {isPrivate && (
              <Tag color="red" className="ml-2">
                私密
              </Tag>
            )}
          </h1>
          <Link className="edit" to={`/home/memorandum/update/${id}`}>
            <EditOutlined title="编辑" />
          </Link>
        </div>

        {canViewContent ? (
          <div
            className="markdown-body tui-editor-contents"
            dangerouslySetInnerHTML={{ __html: content }}
          ></div>
        ) : (
          <div className="private-content-placeholder">
            <LockOutlined className="lock-icon" />
            <p>这是一份私密备忘录，请输入密码查看</p>
          </div>
        )}
      </div>

      <PasswordModal
        visible={showPasswordModal}
        onClose={goBack}
        onSuccess={handlePasswordSuccess}
        type="memorandum"
      />
    </Spin>
  )
}

export default DetailPage
