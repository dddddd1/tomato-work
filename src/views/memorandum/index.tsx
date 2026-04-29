/**
 * 我的备忘
 */
import React, { useState, useEffect } from 'react'
import './style.scss'
import dayjs from 'dayjs'
import NoData from '@/components/no-data/index'
import { Card, Button, Popconfirm, Spin, Tag, Modal } from 'antd'
import { useNavigate } from 'react-router'
import { serviceGetMemorandum, serviceDeleteMemorandum } from '@/services'
import { defaultTitle } from './constants'
import { LockOutlined, EyeInvisibleOutlined } from '@ant-design/icons'
import { useAppSelector } from '@/hooks'
import PasswordModal from '@/components/password-modal'

const MemorandumPage: React.FC = () => {
  const navigate = useNavigate()
  const [list, setList] = useState([])
  const [loading, setLoading] = useState(true)
  const [showPasswordModal, setShowPasswordModal] = useState(false)
  const [pendingMemorandumId, setPendingMemorandumId] = useState<string | null>(null)
  const { isVerified } = useAppSelector((state) => state.password)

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

    if (item.isPrivate && !isVerified) {
      setPendingMemorandumId(item.id)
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

  function goDetail(id: string, isPrivate: boolean) {
    if (isPrivate && !isVerified) {
      setPendingMemorandumId(id)
      setShowPasswordModal(true)
      return
    }
    navigate(`/home/memorandum/detail/${id}`)
  }

  function handlePasswordSuccess() {
    setShowPasswordModal(false)
    if (pendingMemorandumId) {
      navigate(`/home/memorandum/detail/${pendingMemorandumId}`)
    }
    setPendingMemorandumId(null)
  }

  function handlePasswordCancel() {
    setShowPasswordModal(false)
    setPendingMemorandumId(null)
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
                onClick={() => goDetail(item.id, item.isPrivate)}
                title={
                  <span className="flex items-center gap-2">
                    {item.title}
                    {item.isPrivate && (
                      <Tag color="orange">
                        <LockOutlined className="mr-1" />
                        私密
                      </Tag>
                    )}
                  </span>
                }
                hoverable
                key={item.id}
              >
                {item.updatedAt}
                <div
                  className="content"
                  dangerouslySetInnerHTML={{
                    __html: item.isPrivate && !isVerified
                      ? '<div class="private-content"><EyeInvisibleOutlined class="mr-1" />此内容为私密备忘录，需输入密码查看</div>'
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
        onSuccess={handlePasswordSuccess}
        onCancel={handlePasswordCancel}
        title="查看私密备忘录"
        description="请输入密码以查看私密备忘录内容"
      />
    </Spin>
  )
}

export default MemorandumPage
