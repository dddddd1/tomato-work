/**
 * 安全设置
 */
import React, { useState, useMemo } from 'react'
import './style.scss'
import { Card, Button, Descriptions, Divider, message, Popconfirm } from 'antd'
import {
  hasAppPassword,
  hasMemorandumPassword,
  getAppPasswordHint,
  getMemorandumPasswordHint,
  resetAppPassword,
  resetMemorandumPassword,
} from '@/utils/crypto'
import PasswordModal from '@/components/password-modal'

const SecurityPage: React.FC = function () {
  const [showAppPasswordModal, setShowAppPasswordModal] = useState(false)
  const [showMemorandumPasswordModal, setShowMemorandumPasswordModal] = useState(false)
  const [passwordMode, setPasswordMode] = useState<'verify' | 'set'>('verify')
  const [refreshFlag, setRefreshFlag] = useState(0)

  const appHasPassword = useMemo(() => hasAppPassword(), [refreshFlag])
  const memorandumHasPassword = useMemo(() => hasMemorandumPassword(), [refreshFlag])

  const handleSetAppPassword = () => {
    if (appHasPassword) {
      setPasswordMode('verify')
    }
    setShowAppPasswordModal(true)
  }

  const handleSetMemorandumPassword = () => {
    if (memorandumHasPassword) {
      setPasswordMode('verify')
    }
    setShowMemorandumPasswordModal(true)
  }

  const handleResetAppPassword = () => {
    resetAppPassword()
    setRefreshFlag((prev) => prev + 1)
    message.success('应用密码已重置')
  }

  const handleResetMemorandumPassword = () => {
    resetMemorandumPassword()
    setRefreshFlag((prev) => prev + 1)
    message.success('备忘录密码已重置')
  }

  const handlePasswordSuccess = () => {
    setRefreshFlag((prev) => prev + 1)
    message.success('操作成功')
  }

  return (
    <div className="security-setting">
      <Divider titlePlacement="left" plain>
        密码设置
      </Divider>

      <Card title="应用密码锁" className="password-card">
        <Descriptions column={1} bordered size="small">
          <Descriptions.Item label="状态">
            {appHasPassword ? '已设置' : '未设置'}
          </Descriptions.Item>
          {appHasPassword && (
            <Descriptions.Item label="密码提示">
              {getAppPasswordHint() || '无'}
            </Descriptions.Item>
          )}
        </Descriptions>
        <div className="action-buttons">
          <Button
            type="primary"
            onClick={handleSetAppPassword}
          >
            {appHasPassword ? '修改密码' : '设置密码'}
          </Button>
          {appHasPassword && (
            <Popconfirm
              title="确定要重置应用密码吗？重置后需要重新设置密码。"
              onConfirm={handleResetAppPassword}
              okText="确定"
              cancelText="取消"
            >
              <Button danger>重置密码</Button>
            </Popconfirm>
          )}
        </div>
      </Card>

      <Card title="私密备忘录密码" className="password-card">
        <Descriptions column={1} bordered size="small">
          <Descriptions.Item label="状态">
            {memorandumHasPassword ? '已设置' : '未设置'}
          </Descriptions.Item>
          {memorandumHasPassword && (
            <Descriptions.Item label="密码提示">
              {getMemorandumPasswordHint() || '无'}
            </Descriptions.Item>
          )}
        </Descriptions>
        <div className="action-buttons">
          <Button
            type="primary"
            onClick={handleSetMemorandumPassword}
          >
            {memorandumHasPassword ? '修改密码' : '设置密码'}
          </Button>
          {memorandumHasPassword && (
            <Popconfirm
              title="确定要重置备忘录密码吗？重置后需要重新设置密码。"
              onConfirm={handleResetMemorandumPassword}
              okText="确定"
              cancelText="取消"
            >
              <Button danger>重置密码</Button>
            </Popconfirm>
          )}
        </div>
      </Card>

      <PasswordModal
        visible={showAppPasswordModal}
        onClose={() => setShowAppPasswordModal(false)}
        onSuccess={handlePasswordSuccess}
        type="app"
        mode={passwordMode}
      />

      <PasswordModal
        visible={showMemorandumPasswordModal}
        onClose={() => setShowMemorandumPasswordModal(false)}
        onSuccess={handlePasswordSuccess}
        type="memorandum"
        mode={passwordMode}
      />
    </div>
  )
}

export default SecurityPage
