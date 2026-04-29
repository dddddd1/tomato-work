import React, { useState, useEffect } from 'react'
import {
  Card,
  Form,
  Input,
  Button,
  message,
  Divider,
  Alert,
} from 'antd'
import { LockOutlined, SafetyOutlined } from '@ant-design/icons'
import { serviceGetUserConfig, serviceUpdateUserConfig } from '@/services'
import * as CryptoJS from 'crypto-js'

const PrivacySettingPage: React.FC = () => {
  const [form] = Form.useForm()
  const [hasPassword, setHasPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [userConfig, setUserConfig] = useState<Record<string, any> | null>(null)

  useEffect(() => {
    serviceGetUserConfig().then((res: any) => {
      setUserConfig(res)
      setHasPassword(!!res.privatePasswordHash)
    })
  }, [])

  function hashPassword(password: string): string {
    return CryptoJS.MD5(password).toString()
  }

  async function handleSetPassword() {
    try {
      const values = await form.validateFields()

      if (values.newPassword !== values.confirmPassword) {
        message.error('两次输入的密码不一致')
        return
      }

      setLoading(true)

      const passwordHash = hashPassword(values.newPassword)
      const questionHash = values.securityQuestion
      const answerHash = values.securityAnswer
        ? hashPassword(values.securityAnswer)
        : ''

      serviceUpdateUserConfig({
        privatePasswordHash: passwordHash,
        privatePasswordQuestion: questionHash || '',
        privatePasswordAnswer: answerHash,
      })
        .then(() => {
          message.success('密码设置成功')
          setHasPassword(true)
          form.resetFields()
          serviceGetUserConfig().then((res: any) => {
            setUserConfig(res)
          })
        })
        .catch(() => {
          message.error('密码设置失败')
        })
        .finally(() => {
          setLoading(false)
        })
    } catch (error) {
      console.log(error)
    }
  }

  async function handleChangePassword() {
    try {
      const values = await form.validateFields()

      if (values.newPassword !== values.confirmPassword) {
        message.error('两次输入的密码不一致')
        return
      }

      const currentHash = hashPassword(values.currentPassword)
      if (currentHash !== userConfig?.privatePasswordHash) {
        message.error('当前密码错误')
        return
      }

      setLoading(true)

      const newPasswordHash = hashPassword(values.newPassword)

      serviceUpdateUserConfig({
        privatePasswordHash: newPasswordHash,
      })
        .then(() => {
          message.success('密码修改成功')
          form.resetFields()
        })
        .catch(() => {
          message.error('密码修改失败')
        })
        .finally(() => {
          setLoading(false)
        })
    } catch (error) {
      console.log(error)
    }
  }

  async function handleResetPassword() {
    try {
      const values = await form.validateFields()

      if (values.newPassword !== values.confirmPassword) {
        message.error('两次输入的密码不一致')
        return
      }

      const answerHash = hashPassword(values.securityAnswer)
      if (answerHash !== userConfig?.privatePasswordAnswer) {
        message.error('安全问题答案错误')
        return
      }

      setLoading(true)

      const newPasswordHash = hashPassword(values.newPassword)

      serviceUpdateUserConfig({
        privatePasswordHash: newPasswordHash,
      })
        .then(() => {
          message.success('密码重置成功')
          form.resetFields()
        })
        .catch(() => {
          message.error('密码重置失败')
        })
        .finally(() => {
          setLoading(false)
        })
    } catch (error) {
      console.log(error)
    }
  }

  return (
    <div style={{ padding: '16px' }}>
      <Card title={
        <span>
          <SafetyOutlined style={{ marginRight: 8 }} />
          私密备忘录设置
        </span>
      }>
        <Alert
          message="私密备忘录密码说明"
          description="设置密码后，所有标记为私密的备忘录在查看时都需要输入密码。建议同时设置安全问题，以便在忘记密码时可以通过安全问题重置密码。"
          type="info"
          showIcon
          style={{ marginBottom: 24 }}
        />

        {!hasPassword ? (
          <Form
            form={form}
            layout="vertical"
            style={{ maxWidth: 500 }}
          >
            <Form.Item
              name="newPassword"
              label="设置密码"
              rules={[
                { required: true, message: '请输入密码' },
                { min: 6, message: '密码至少6位' },
              ]}
            >
              <Input.Password placeholder="请输入密码（至少6位）" />
            </Form.Item>

            <Form.Item
              name="confirmPassword"
              label="确认密码"
              rules={[
                { required: true, message: '请再次输入密码' },
              ]}
            >
              <Input.Password placeholder="请再次输入密码" />
            </Form.Item>

            <Divider>可选：设置安全问题（用于找回密码）</Divider>

            <Form.Item
              name="securityQuestion"
              label="安全问题"
            >
              <Input placeholder="例如：我的宠物叫什么名字？" />
            </Form.Item>

            <Form.Item
              name="securityAnswer"
              label="安全问题答案"
            >
              <Input placeholder="请输入安全问题的答案" />
            </Form.Item>

            <Form.Item>
              <Button
                type="primary"
                onClick={handleSetPassword}
                loading={loading}
                icon={<LockOutlined />}
              >
                设置密码
              </Button>
            </Form.Item>
          </Form>
        ) : (
          <div>
            <Alert
              message="已设置密码"
              description="您已设置私密备忘录密码，可以修改密码或通过安全问题重置密码。"
              type="success"
              showIcon
              style={{ marginBottom: 24 }}
            />

            <Card type="inner" title="修改密码" style={{ marginBottom: 16 }}>
              <Form
                form={form}
                layout="vertical"
                style={{ maxWidth: 500 }}
              >
                <Form.Item
                  name="currentPassword"
                  label="当前密码"
                  rules={[
                    { required: true, message: '请输入当前密码' },
                  ]}
                >
                  <Input.Password placeholder="请输入当前密码" />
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
                  <Button
                    type="primary"
                    onClick={handleChangePassword}
                    loading={loading}
                  >
                    修改密码
                  </Button>
                </Form.Item>
              </Form>
            </Card>

            {userConfig?.privatePasswordQuestion && (
              <Card type="inner" title="通过安全问题重置密码">
                <Alert
                  message={`安全问题：${userConfig.privatePasswordQuestion}`}
                  type="info"
                  style={{ marginBottom: 16 }}
                />
                <Form
                  form={form}
                  layout="vertical"
                  style={{ maxWidth: 500 }}
                >
                  <Form.Item
                    name="securityAnswer"
                    label="安全问题答案"
                    rules={[
                      { required: true, message: '请输入安全问题的答案' },
                    ]}
                  >
                    <Input placeholder="请输入安全问题的答案" />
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
                    <Button
                      type="primary"
                      onClick={handleResetPassword}
                      loading={loading}
                    >
                      重置密码
                    </Button>
                  </Form.Item>
                </Form>
              </Card>
            )}
          </div>
        )}
      </Card>
    </div>
  )
}

export default PrivacySettingPage
