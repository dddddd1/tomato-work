import React, { useState } from 'react'
import './style.scss'
import { Modal, Input, Form, Button, message, Typography } from 'antd'
import {
  hasAppPassword,
  verifyAppPassword,
  setAppPassword,
  getAppPasswordHint,
  hasMemorandumPassword,
  verifyMemorandumPassword,
  setMemorandumPassword,
  getMemorandumPasswordHint,
} from '@/utils/crypto'

const { Text } = Typography

interface PasswordModalProps {
  visible: boolean
  onClose: () => void
  onSuccess: () => void
  type: 'app' | 'memorandum'
  mode?: 'verify' | 'set'
}

const PasswordModal: React.FC<PasswordModalProps> = ({
  visible,
  onClose,
  onSuccess,
  type,
  mode = 'verify',
}) => {
  const [form] = Form.useForm()
  const [isSetting, setIsSetting] = useState(false)
  const [passwordHint, setPasswordHint] = useState<string | null>(null)

  React.useEffect(() => {
    if (visible) {
      const hasPassword =
        type === 'app' ? hasAppPassword() : hasMemorandumPassword()
      const hint =
        type === 'app' ? getAppPasswordHint() : getMemorandumPasswordHint()

      setPasswordHint(hint)

      if (!hasPassword) {
        setIsSetting(true)
      } else {
        setIsSetting(mode === 'set')
      }

      form.resetFields()
    }
  }, [visible, type, mode, form])

  const handleVerify = (values: { password: string }) => {
    const isVerified =
      type === 'app'
        ? verifyAppPassword(values.password)
        : verifyMemorandumPassword(values.password)

    if (isVerified) {
      onSuccess()
      onClose()
    } else {
      message.error('密码错误，请重试')
    }
  }

  const handleSetPassword = (values: {
    password: string
    confirmPassword: string
    hint?: string
  }) => {
    if (values.password !== values.confirmPassword) {
      message.error('两次输入的密码不一致')
      return
    }

    if (values.password.length < 4) {
      message.error('密码长度至少4位')
      return
    }

    if (type === 'app') {
      setAppPassword(values.password, values.hint)
    } else {
      setMemorandumPassword(values.password, values.hint)
    }

    message.success('密码设置成功')
    onSuccess()
    onClose()
  }

  const handleReset = () => {
    setIsSetting(true)
    form.resetFields()
  }

  const getTitle = () => {
    if (isSetting) {
      return '设置密码'
    }
    return type === 'app' ? '输入应用密码' : '输入备忘录密码'
  }

  return (
    <Modal
      title={getTitle()}
      open={visible}
      onCancel={onClose}
      footer={null}
      className="password-modal"
      destroyOnClose
    >
      <Form form={form} layout="vertical" onFinish={isSetting ? handleSetPassword : handleVerify}>
        {!isSetting && (
          <>
            <Form.Item
              name="password"
              label="密码"
              rules={[{ required: true, message: '请输入密码' }]}
            >
              <Input.Password
                placeholder="请输入密码"
                onPressEnter={(e) => {
                  e.preventDefault()
                  form.submit()
                }}
              />
            </Form.Item>

            {passwordHint && (
              <Text type="secondary" className="password-hint">
                密码提示：{passwordHint}
              </Text>
            )}

            <div className="action-buttons">
              <Button type="primary" onClick={() => form.submit()}>
                验证
              </Button>
              {hasMemorandumPassword() || hasAppPassword() ? (
                <Button onClick={handleReset}>忘记密码，重新设置</Button>
              ) : null}
            </div>
          </>
        )}

        {isSetting && (
          <>
            <Form.Item
              name="password"
              label="新密码"
              rules={[{ required: true, message: '请输入新密码' }]}
            >
              <Input.Password placeholder="请输入新密码" />
            </Form.Item>

            <Form.Item
              name="confirmPassword"
              label="确认密码"
              dependencies={['password']}
              rules={[
                { required: true, message: '请确认密码' },
                ({ getFieldValue }) => ({
                  validator(_, value) {
                    if (!value || getFieldValue('password') === value) {
                      return Promise.resolve()
                    }
                    return Promise.reject(new Error('两次输入的密码不一致'))
                  },
                }),
              ]}
            >
              <Input.Password placeholder="请再次输入密码" />
            </Form.Item>

            <Form.Item name="hint" label="密码提示（可选）">
              <Input placeholder="设置一个密码提示，帮助您回忆密码" />
            </Form.Item>

            <div className="action-buttons">
              <Button type="primary" onClick={() => form.submit()}>
                设置密码
              </Button>
              {hasAppPassword() && mode === 'set' && (
                <Button onClick={() => setIsSetting(false)}>取消</Button>
              )}
            </div>
          </>
        )}
      </Form>
    </Modal>
  )
}

export default PasswordModal
