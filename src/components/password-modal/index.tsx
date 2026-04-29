import React, { useState, useEffect, useRef } from 'react'
import { Modal, Input, Form, Button, message } from 'antd'
import type { InputRef } from 'antd'
import { LockOutlined, EyeInvisibleOutlined } from '@ant-design/icons'
import { useAppDispatch, useAppSelector } from '@/hooks'
import { verifyPassword } from '@/store/passwordSlice'
import './style.scss'

export interface PasswordModalProps {
  visible: boolean
  onSuccess: () => void
  onCancel: () => void
  title?: string
  description?: string
}

const PasswordModal: React.FC<PasswordModalProps> = ({
  visible,
  onSuccess,
  onCancel,
  title = '请输入密码',
  description = '验证密码后查看私密内容',
}) => {
  const [form] = Form.useForm()
  const dispatch = useAppDispatch()
  const { isPasswordSet, isVerified } = useAppSelector((state) => state.password)
  const [loading, setLoading] = useState(false)
  const [errorCount, setErrorCount] = useState(0)
  const inputRef = useRef<InputRef>(null)

  useEffect(() => {
    if (visible && inputRef.current) {
      setTimeout(() => {
        inputRef.current?.focus()
      }, 100)
    }
  }, [visible])

  useEffect(() => {
    if (isVerified) {
      onSuccess()
      form.resetFields()
      setErrorCount(0)
    }
  }, [isVerified, onSuccess, form])

  const handleOk = async () => {
    try {
      const values = await form.validateFields()
      const password = values.password

      setLoading(true)
      const isValid = dispatch(verifyPassword(password))
      setLoading(false)

      if (!isValid) {
        setErrorCount((prev) => prev + 1)
        if (errorCount >= 2) {
          message.error('密码错误次数过多，请稍后再试')
        } else {
          message.error('密码错误，请重试')
        }
        form.setFields([
          {
            name: 'password',
            errors: ['密码错误'],
          },
        ])
      }
    } catch (error) {
      console.error('Validation failed:', error)
    }
  }

  const handleCancel = () => {
    form.resetFields()
    setErrorCount(0)
    onCancel()
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleOk()
    }
  }

  if (!isPasswordSet) {
    return (
      <Modal
        title={<><LockOutlined className="mr-2" />需要设置密码</>}
        open={visible}
        onCancel={handleCancel}
        footer={null}
        centered
        className="password-modal"
      >
        <div className="password-modal-content">
          <div className="icon-wrapper">
            <EyeInvisibleOutlined className="text-6xl text-gray-400" />
          </div>
          <p className="text-center text-gray-600 mb-4">
            您还没有设置密码锁密码。
          </p>
          <p className="text-center text-gray-500 text-sm">
            请前往「设置」→「密码锁」设置密码后再使用私密备忘录功能。
          </p>
          <div className="mt-6 flex justify-center">
            <Button type="primary" onClick={handleCancel}>
              知道了
            </Button>
          </div>
        </div>
      </Modal>
    )
  }

  return (
    <Modal
      title={<><LockOutlined className="mr-2" />{title}</>}
      open={visible}
      onOk={handleOk}
      onCancel={handleCancel}
      confirmLoading={loading}
      okText="确认"
      cancelText="取消"
      centered
      className="password-modal"
    >
      <div className="password-modal-content">
        <p className="text-gray-600 mb-4">{description}</p>
        <Form form={form} layout="vertical">
          <Form.Item
            name="password"
            rules={[{ required: true, message: '请输入密码' }]}
          >
            <Input.Password
              ref={inputRef}
              placeholder="请输入密码"
              prefix={<LockOutlined className="text-gray-400" />}
              size="large"
              onKeyPress={handleKeyPress}
            />
          </Form.Item>
        </Form>
        {errorCount > 0 && (
          <p className="text-sm text-red-500 mt-2">
            已错误 {errorCount} 次，多次错误会增加等待时间
          </p>
        )}
      </div>
    </Modal>
  )
}

export default PasswordModal
