import React, { useState } from 'react'
import './style.scss'
import { Card, Form, Input, Button, message, Modal, Divider, Tag } from 'antd'
import { LockOutlined, SafetyOutlined, ReloadOutlined } from '@ant-design/icons'
import { useAppDispatch, useAppSelector } from '@/hooks'
import { setPassword, resetPassword, verifyPassword } from '@/store/passwordSlice'

const PasswordSettingPage: React.FC = () => {
  const [form] = Form.useForm()
  const [resetForm] = Form.useForm()
  const dispatch = useAppDispatch()
  const { isPasswordSet, isVerified } = useAppSelector((state) => state.password)
  const [loading, setLoading] = useState(false)
  const [showResetConfirm, setShowResetConfirm] = useState(false)
  const [mode, setMode] = useState<'set' | 'change'>('set')

  const handleSetPassword = async () => {
    try {
      const values = await form.validateFields()

      if (values.password !== values.confirmPassword) {
        message.error('两次输入的密码不一致')
        return
      }

      if (values.password.length < 4) {
        message.error('密码长度至少为4位')
        return
      }

      setLoading(true)
      dispatch(setPassword(values.password))
      message.success('密码设置成功')
      form.resetFields()
      setLoading(false)
    } catch (error) {
      console.error('Validation failed:', error)
    }
  }

  const handleChangePassword = async () => {
    try {
      const values = await form.validateFields()

      if (values.newPassword !== values.confirmPassword) {
        message.error('两次输入的新密码不一致')
        return
      }

      if (values.newPassword.length < 4) {
        message.error('密码长度至少为4位')
        return
      }

      setLoading(true)
      const isValid = dispatch(verifyPassword(values.oldPassword))

      if (!isValid) {
        message.error('原密码错误')
        setLoading(false)
        return
      }

      dispatch(setPassword(values.newPassword))
      message.success('密码修改成功')
      form.resetFields()
      setLoading(false)
    } catch (error) {
      console.error('Validation failed:', error)
    }
  }

  const handleResetPassword = async () => {
    try {
      const values = await resetForm.validateFields()

      if (values.confirm !== 'RESET') {
        message.error('请输入 RESET 确认重置')
        return
      }

      setLoading(true)
      dispatch(resetPassword())
      message.success('密码已重置')
      setShowResetConfirm(false)
      resetForm.resetFields()
      setMode('set')
      setLoading(false)
    } catch (error) {
      console.error('Validation failed:', error)
    }
  }

  return (
    <div className="password-setting">
      <Card title={<><SafetyOutlined className="mr-2" />密码锁设置</>} className="setting-card">
        <div className="setting-info mb-6">
          <p className="text-gray-600">
            <LockOutlined className="mr-2 text-blue-500" />
            密码锁用于保护您的私密备忘录。设置密码后，私密备忘录将被加密存储，查看时需要输入密码。
          </p>
          <div className="mt-2">
            <Tag color={isPasswordSet ? 'success' : 'warning'}>
              当前状态：{isPasswordSet ? '已设置密码' : '未设置密码'}
            </Tag>
            {isVerified && (
              <Tag color="green" className="ml-2">
                已验证
              </Tag>
            )}
          </div>
        </div>

        <Divider />

        {!isPasswordSet ? (
          <div className="set-password-section">
            <h3 className="text-lg font-semibold mb-4">设置密码</h3>
            <Form form={form} layout="vertical" className="max-w-md">
              <Form.Item
                name="password"
                label="新密码"
                rules={[
                  { required: true, message: '请输入密码' },
                  { min: 4, message: '密码至少4位' },
                ]}
              >
                <Input.Password
                  placeholder="请输入密码"
                  prefix={<LockOutlined className="text-gray-400" />}
                  size="large"
                />
              </Form.Item>

              <Form.Item
                name="confirmPassword"
                label="确认密码"
                rules={[
                  { required: true, message: '请确认密码' },
                  { min: 4, message: '密码至少4位' },
                ]}
              >
                <Input.Password
                  placeholder="请再次输入密码"
                  prefix={<LockOutlined className="text-gray-400" />}
                  size="large"
                />
              </Form.Item>

              <Form.Item>
                <Button type="primary" onClick={handleSetPassword} loading={loading} size="large">
                  设置密码
                </Button>
              </Form.Item>
            </Form>
          </div>
        ) : (
          <div className="change-password-section">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">修改密码</h3>
              <Button
                danger
                icon={<ReloadOutlined />}
                onClick={() => setShowResetConfirm(true)}
              >
                重置密码
              </Button>
            </div>

            <Form form={form} layout="vertical" className="max-w-md">
              <Form.Item
                name="oldPassword"
                label="原密码"
                rules={[{ required: true, message: '请输入原密码' }]}
              >
                <Input.Password
                  placeholder="请输入原密码"
                  prefix={<LockOutlined className="text-gray-400" />}
                  size="large"
                />
              </Form.Item>

              <Form.Item
                name="newPassword"
                label="新密码"
                rules={[
                  { required: true, message: '请输入新密码' },
                  { min: 4, message: '密码至少4位' },
                ]}
              >
                <Input.Password
                  placeholder="请输入新密码"
                  prefix={<LockOutlined className="text-gray-400" />}
                  size="large"
                />
              </Form.Item>

              <Form.Item
                name="confirmPassword"
                label="确认新密码"
                rules={[
                  { required: true, message: '请确认新密码' },
                  { min: 4, message: '密码至少4位' },
                ]}
              >
                <Input.Password
                  placeholder="请再次输入新密码"
                  prefix={<LockOutlined className="text-gray-400" />}
                  size="large"
                />
              </Form.Item>

              <Form.Item>
                <Button type="primary" onClick={handleChangePassword} loading={loading} size="large">
                  修改密码
                </Button>
              </Form.Item>
            </Form>
          </div>
        )}
      </Card>

      <Modal
        title="确认重置密码"
        open={showResetConfirm}
        onOk={handleResetPassword}
        onCancel={() => setShowResetConfirm(false)}
        okText="确认重置"
        cancelText="取消"
        okButtonProps={{ danger: true, loading }}
      >
        <div className="reset-warning">
          <p className="text-red-500 font-semibold mb-4">
            警告：重置密码将删除当前密码，所有私密备忘录将无法解密！
          </p>
          <p className="text-gray-600 mb-4">
            此操作不可恢复。如果您忘记了密码，重置后将无法查看之前的私密备忘录内容。
          </p>
          <Form form={resetForm} layout="vertical">
            <Form.Item
              name="confirm"
              label="请输入 RESET 确认重置"
              rules={[{ required: true, message: '请输入 RESET 确认' }]}
            >
              <Input placeholder="输入 RESET" />
            </Form.Item>
          </Form>
        </div>
      </Modal>
    </div>
  )
}

export default PasswordSettingPage
