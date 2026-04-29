/**
 * 我的备忘
 */
import React, { useState, useEffect } from 'react'
import './style.scss'
import dayjs from 'dayjs'
import NoData from '@/components/no-data/index'
import PasswordModal from '@/components/password-modal'
import { Card, Button, Popconfirm, Spin, Tag } from 'antd'
import { useNavigate } from 'react-router'
import { serviceGetMemorandum, serviceDeleteMemorandum } from '@/services'
import { defaultTitle } from './constants'
import { LockOutlined } from '@ant-design/icons'
import { hasMemorandumPassword } from '@/utils/crypto'

const MemorandumPage: React.FC = () => {
  const navigate = useNavigate()
  const [list, setList] = useState([])
  const [loading, setLoading] = useState(true)
  const [showPasswordModal, setShowPasswordModal] = useState(false)
  const [pendingAction, setPendingAction] = useState<{
    type: 'detail' | 'edit'
    id: string
  } | null>(null)

  function handleButton(
    buttonType: 0 | 1 | 2,
    item: any,
    e?: React.MouseEvent,
  ) {
    e?.stopPropagation()
    e?.preventDefault()

    if (buttonType === 0) {
      setLoading(true)
      serviceDeleteMemorandum(item.id)
        .then(() => {
          getData()
        })
        .finally(() => {
          setLoading(false)
        })
      return
    }

    if (buttonType === 2) {
      navigate('/home/memorandum/create')
      return
    }

    if (item.isPrivate && hasMemorandumPassword()) {
      setPendingAction({ type: 'edit', id: item.id })
      setShowPasswordModal(true)
      return
    }

    navigate(`/home/memorandum/update/${item.id}`)
  }

  function getData() {
    serviceGetMemorandum()
      .then((res) => {
        const data = res.rows.map((item: any) => {
          const format = 'YYYY.M.D HH:mm'
          item.createdAt = dayjs(item.createdAt).format(format)
          item.updatedAt = dayjs(item.updatedAt).format(format)
          item.title = item.title || defaultTitle
          return item
        })
        setList(data)
      })
      .finally(() => setLoading(false))
  }

  function goDetail(item: any, e?: React.MouseEvent) {
    e?.stopPropagation()

    if (item.isPrivate && hasMemorandumPassword()) {
      setPendingAction({ type: 'detail', id: item.id })
      setShowPasswordModal(true)
      return
    }

    navigate(`/home/memorandum/detail/${item.id}`)
  }

  function handlePasswordSuccess() {
    if (pendingAction) {
      if (pendingAction.type === 'detail') {
        navigate(`/home/memorandum/detail/${pendingAction.id}`)
      } else {
        navigate(`/home/memorandum/update/${pendingAction.id}`)
      }
    }
    setShowPasswordModal(false)
    setPendingAction(null)
  }

  function handlePasswordClose() {
    setShowPasswordModal(false)
    setPendingAction(null)
  }

  useEffect(() => {
    getData()
  }, [])

  return (
    <Spin spinning={loading} wrapperClassName="memorandum-spin">
      <div className="memorandum">
        {list.length > 0 ? (
          <div className="grid gap-3 grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {list.map((item: any) => (
              <Card
                onClick={(e) => goDetail(item, e)}
                title={
                  <span className="card-title">
                    {item.isPrivate && <LockOutlined className="private-icon" />}
                    {item.title}
                    {item.isPrivate && (
                      <Tag color="red" className="private-tag">
                        私密
                      </Tag>
                    )}
                  </span>
                }
                hoverable
                key={item.id}
                className={item.isPrivate ? 'private-memorandum' : ''}
              >
                {item.updatedAt}
                <div
                  className="content"
                  dangerouslySetInnerHTML={{
                    __html:
                      item.isPrivate && hasMemorandumPassword()
                        ? '<span class="private-content">私密内容，请输入密码查看</span>'
                        : item.html,
                  }}
                ></div>
                <div className="button-group">
                  <Popconfirm
                    title="您确定要删除吗？"
                    onConfirm={(e) => {
                      e?.stopPropagation()
                      handleButton(0, item)
                    }}
                    onCancel={(e) => {
                      e?.stopPropagation()
                    }}
                    placement="bottomRight"
                    okType="danger"
                  >
                    <Button size="small" onClick={(e) => e?.stopPropagation()}>
                      删除
                    </Button>
                  </Popconfirm>
                  <Button
                    size="small"
                    onClick={handleButton.bind(null, 1, item)}
                  >
                    编辑
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          !loading && (
            <NoData
              message="还没有备忘录，是否马上创建？"
              onClick={handleButton.bind(null, 2, null)}
            />
          )
        )}
      </div>

      <PasswordModal
        visible={showPasswordModal}
        onClose={handlePasswordClose}
        onSuccess={handlePasswordSuccess}
        type="memorandum"
      />
    </Spin>
  )
}

export default MemorandumPage
