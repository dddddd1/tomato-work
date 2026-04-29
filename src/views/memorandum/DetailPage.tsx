import React, { FC, useEffect, useState, useMemo } from 'react'
import '@/assets/styles/markdown.css'
import './style.scss'
import { useParams, Link, useNavigate } from 'react-router'
import {
  serviceGetMemorandumById,
  serviceGetTagList,
  serviceGetUserConfig,
  serviceUpdateUserConfig,
} from '@/services'
import { defaultTitle } from './constants'
import { LeftOutlined, EditOutlined, LockOutlined } from '@ant-design/icons'
import {
  Spin,
  Modal,
  Form,
  Input,
  Button,
  Tag,
  message,
  Divider,
} from 'antd'
import config from '@/config'
import * as CryptoJS from 'crypto-js'

const DetailPage: FC = () => {
  const navigate = useNavigate()
  const { id } = useParams()
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(true)
  const [memorandum, setMemorandum] = useState<Record<string, any> | null>(null)
  const [tagList, setTagList] = useState<Record<string, any>[]>([])
  const [showPasswordModal, setShowPasswordModal] = useState(false)
  const [showResetPasswordModal, setShowResetPasswordModal] = useState(false)
  const [userConfigure, setUserConfigure] = useState<Record<string, any> | null>(null)
  const [form] = Form.useForm()
  const [resetForm] = Form.useForm()

  useEffect(() => {
    serviceGetTagList({ moduleType: 'memorandum' }).then((res: any) => {
      setTagList(res.rows || [])
    })
    serviceGetUserConfig().then((res: any) => {
      setUserConfigure(res)
    })
  }, [])

  const tagMap = useMemo(() => {
    const map = new Map<string, Record<string, any>>()
    tagList.forEach((tag) => {
      map.set(tag.id, tag)
    })
    return map
  }, [tagList])

  function hashPassword(password: string): string {
    return CryptoJS.MD5(password).toString()
  }

  function goBack() {
    navigate('/home/memorandum', { replace: true })
  }

  function handlePasswordSubmit() {
    form.validateFields().then((values) => {
      const inputHash = hashPassword(values.password)
      if (inputHash === userConfigure?.privatePasswordHash) {
        setShowPasswordModal(false)
        form.resetFields()
        loadMemorandum()
      } else {
        message.error('密码错误')
      }
    })
  }

  function handleResetPasswordSubmit() {
    resetForm.validateFields().then((values) => {
      if (values.newPassword !== values.confirmPassword) {
        message.error('两次输入的密码不一致')
        return
      }

      const inputAnswerHash = hashPassword(values.answer)
      if (inputAnswerHash === userConfigure?.privatePasswordAnswer) {
        const newPasswordHash = hashPassword(values.newPassword)
        serviceUpdateUserConfig({
          privatePasswordHash: newPasswordHash,
        })
          .then(() => {
            message.success('密码重置成功')
            setShowResetPasswordModal(false)
            setShowPasswordModal(true)
            resetForm.resetFields()
            serviceGetUserConfig().then((res: any) => {
              setUserConfigure(res)
            })
          })
          .catch(() => {
            message.error('密码重置失败')
          })
      } else {
        message.error('安全问题答案错误')
      }
    })
  }

  function loadMemorandum() {
    if (!id) return

    setLoading(true)
    serviceGetMemorandumById(id)
      .then((res) => {
        setMemorandum(res)
        const title = res.title || defaultTitle
        document.title = `${title} - ${config.title}`
        setTitle(title)
        setContent(res.html)
      })
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    if (!id) return

    setLoading(true)
    serviceGetMemorandumById(id)
      .then((res) => {
        if (res.isPrivate) {
          if (userConfigure?.privatePasswordHash) {
            setShowPasswordModal(true)
            setMemorandum(res)
            setTitle(res.title || defaultTitle)
            setLoading(false)
          } else {
            setMemorandum(res)
            const title = res.title || defaultTitle
            document.title = `${title} - ${config.title}`
            setTitle(title)
            setContent(res.html)
            setLoading(false)
          }
        } else {
          setMemorandum(res)
          const title = res.title || defaultTitle
          document.title = `${title} - ${config.title}`
          setTitle(title)
          setContent(res.html)
          setLoading(false)
        }
      })
      .catch(() => {
        setLoading(false)
      })
  }, [id])

  return (
    <>
      <Spin spinning={loading} wrapperClassName="detail-spin">
        <div className="memorandum-detail">
          <div className="tool-bar">
            <LeftOutlined className="icon-left" onClick={goBack} />
            <h1 className="title">
              {memorandum?.isPrivate && <LockOutlined className="private-icon" />}
              {title}
            </h1>
            <Link className="edit" to={`/home/memorandum/update/${id}`}>
              <EditOutlined title="编辑" />
            </Link>
          </div>

          {memorandum && memorandum.tagIds && memorandum.tagIds.length > 0 && (
            <div className="detail-tags">
              {memorandum.tagIds.map((tagId: string) => {
                const tag = tagMap.get(tagId)
                if (!tag) return null
                return (
                  <Tag key={tagId} color={tag.tagColor}>
                    {tag.tagName}
                  </Tag>
                )
              })}
            </div>
          )}

          {!showPasswordModal && (
            <div
              className="markdown-body tui-editor-contents"
              dangerouslySetInnerHTML={{ __html: content }}
            ></div>
          )}

          {showPasswordModal && (
            <div className="private-locked">
              <LockOutlined className="lock-icon" />
              <p className="lock-text">这是私密备忘录，请输入密码查看</p>
              <Button type="primary" onClick={() => setShowPasswordModal(true)}>
                输入密码
              </Button>
            </div>
          )}
        </div>
      </Spin>

      <Modal
        title="输入密码"
        open={showPasswordModal}
        onCancel={() => {
          setShowPasswordModal(false)
          form.resetFields()
        }}
        footer={null}
        destroyOnHidden
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="password"
            label="密码"
            rules={[
              { required: true, message: '请输入密码' },
            ]}
          >
            <Input.Password placeholder="请输入密码" />
          </Form.Item>
          <Form.Item>
            <Button type="primary" onClick={handlePasswordSubmit} block>
              确认
            </Button>
          </Form.Item>
          {userConfigure?.privatePasswordQuestion && (
            <Divider>
              <Button
                type="link"
                onClick={() => {
                  setShowPasswordModal(false)
                  setShowResetPasswordModal(true)
                }}
              >
                忘记密码？
              </Button>
            </Divider>
          )}
        </Form>
      </Modal>

      <Modal
        title="重置密码"
        open={showResetPasswordModal}
        onCancel={() => {
          setShowResetPasswordModal(false)
          resetForm.resetFields()
        }}
        footer={null}
        destroyOnHidden
      >
        <Form form={resetForm} layout="vertical">
          <Form.Item
            label="安全问题"
            extra={userConfigure?.privatePasswordQuestion}
          >
            <Input disabled value={userConfigure?.privatePasswordQuestion} />
          </Form.Item>
          <Form.Item
            name="answer"
            label="答案"
            rules={[
              { required: true, message: '请输入安全问题答案' },
            ]}
          >
            <Input placeholder="请输入安全问题答案" />
          </Form.Item>
          <Form.Item
            name="newPassword"
            label="新密码"
            rules={[
              { required: true, message: '请输入新密码' },
              { min: 6, message: '密码至少6位' },
            ]}
          >
            <Input.Password placeholder="请输入新密码（至少6位）" />
          </Form.Item>
          <Form.Item
            name="confirmPassword"
            label="确认密码"
            rules={[
              { required: true, message: '请再次输入新密码' },
            ]}
          >
            <Input.Password placeholder="请再次输入新密码" />
          </Form.Item>
          <Form.Item>
            <Button type="primary" onClick={handleResetPasswordSubmit} block>
              重置密码
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </>
  )
}

export default DetailPage
