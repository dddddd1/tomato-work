/**
 * 我的备忘
 */
import React, { useState, useEffect, useMemo } from 'react'
import './style.scss'
import dayjs from 'dayjs'
import NoData from '@/components/no-data/index'
import { Card, Button, Popconfirm, Spin, Tag, Select, Form } from 'antd'
import { useNavigate } from 'react-router'
import { LockOutlined } from '@ant-design/icons'
import { serviceGetMemorandum, serviceDeleteMemorandum, serviceGetTagList } from '@/services'
import { defaultTitle } from './constants'

const MemorandumPage: React.FC = () => {
  const navigate = useNavigate()
  const [list, setList] = useState([])
  const [loading, setLoading] = useState(true)
  const [tagList, setTagList] = useState<Record<string, any>[]>([])
  const [selectedTagIds, setSelectedTagIds] = useState<string[]>([])
  const [form] = Form.useForm()

  useEffect(() => {
    serviceGetTagList({ moduleType: 'memorandum' }).then((res: any) => {
      setTagList(res.rows || [])
    })
  }, [])

  const tagMap = useMemo(() => {
    const map = new Map<string, Record<string, any>>()
    tagList.forEach((tag) => {
      map.set(tag.id, tag)
    })
    return map
  }, [tagList])

  const filteredList = useMemo(() => {
    if (selectedTagIds.length === 0) {
      return list
    }
    return (list as any[]).filter((item) => {
      const itemTagIds = item.tagIds || []
      return selectedTagIds.some((tagId) => itemTagIds.includes(tagId))
    })
  }, [list, selectedTagIds])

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

  function goDetail(id: string) {
    navigate(`/home/memorandum/detail/${id}`)
  }

  useEffect(() => {
    getData()
  }, [])

  const tagOptions = useMemo(() => {
    return tagList.map((tag) => ({
      label: (
        <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span
            style={{
              width: '12px',
              height: '12px',
              borderRadius: '50%',
              backgroundColor: tag.tagColor,
            }}
          />
          {tag.tagName}
        </span>
      ),
      value: tag.id,
    }))
  }, [tagList])

  return (
    <Spin spinning={loading} wrapperClassName="memorandum-spin">
      <div className="memorandum">
        <Form form={form} layout="inline" className="filter-form">
          <Form.Item label="标签筛选" name="tagIds">
            <Select
              mode="multiple"
              placeholder="选择标签筛选"
              style={{ width: 300 }}
              value={selectedTagIds}
              onChange={(value) => setSelectedTagIds(value)}
              options={tagOptions}
              allowClear
            />
          </Form.Item>
          <Form.Item>
            <Button type="primary" onClick={handleButton.bind(null, 2, null)}>
              新增备忘录
            </Button>
          </Form.Item>
        </Form>

        {filteredList.length > 0 ? (
          <div className="grid gap-3 grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredList.map((item: any) => (
              <Card
                onClick={() => goDetail(item.id)}
                title={
                  <span className="card-title">
                    {item.isPrivate && <LockOutlined className="private-icon" />}
                    {item.title}
                  </span>
                }
                hoverable
                key={item.id}
              >
                {item.updatedAt}
                <div className="tag-list">
                  {(item.tagIds || []).map((tagId: string) => {
                    const tag = tagMap.get(tagId)
                    if (!tag) return null
                    return (
                      <Tag key={tagId} color={tag.tagColor} style={{ marginRight: 4 }}>
                        {tag.tagName}
                      </Tag>
                    )
                  })}
                </div>
                <div
                  className="content"
                  dangerouslySetInnerHTML={{ __html: item.html }}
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
    </Spin>
  )
}

export default MemorandumPage
