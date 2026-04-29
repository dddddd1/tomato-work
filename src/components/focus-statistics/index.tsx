import React, { useState, useEffect, useMemo } from 'react'
import { useAppSelector, useAppDispatch } from '@/hooks'
import { getMonthlySummary } from '@/store/focusSlice'
import { Card, DatePicker, Empty, Statistic, Row, Col, Tag, Select } from 'antd'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
} from 'recharts'
import dayjs from 'dayjs'
import './style.scss'

const { RangePicker } = DatePicker
const { Option } = Select

const FocusStatistics: React.FC = () => {
  const { dailyStats, timerDuration } = useAppSelector((state) => state.focus)
  const dispatch = useAppDispatch()
  const [selectedMonth, setSelectedMonth] = useState<number>(dayjs().month() + 1)
  const [selectedYear, setSelectedYear] = useState<number>(dayjs().year())

  const monthlySummary = useMemo(() => {
    return dispatch(getMonthlySummary(selectedYear, selectedMonth))
  }, [dispatch, selectedYear, selectedMonth, dailyStats])

  const chartData = useMemo(() => {
    return monthlySummary.dailyStats.map((stat) => ({
      date: dayjs(stat.date).format('MM-DD'),
      专注时长: Math.round(stat.totalFocusMinutes / 60 * 10) / 10,
      完成任务: stat.completedTasks,
      打卡: stat.checkIns,
    }))
  }, [monthlySummary])

  const yearOptions = useMemo(() => {
    const currentYear = dayjs().year()
    const years = []
    for (let i = currentYear - 3; i <= currentYear; i++) {
      years.push(<Option key={i} value={i}>{i}年</Option>)
    }
    return years
  }, [])

  const monthOptions = useMemo(() => {
    const months = []
    for (let i = 1; i <= 12; i++) {
      months.push(<Option key={i} value={i}>{i}月</Option>)
    }
    return months
  }, [])

  const hasData = monthlySummary.totalMinutes > 0 || monthlySummary.totalTasks > 0

  useEffect(() => {
    const el = document.documentElement
    if (el) {
      el.style.setProperty('--primary-color', '#1890ff')
    }
  }, [])

  return (
    <div className="focus-statistics">
      <Card>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-bold m-0">专注统计</h2>
          <div className="flex items-center gap-2">
            <Select
              value={selectedYear}
              onChange={(val) => setSelectedYear(val)}
              style={{ width: 100 }}
            >
              {yearOptions}
            </Select>
            <Select
              value={selectedMonth}
              onChange={(val) => setSelectedMonth(val)}
              style={{ width: 80 }}
            >
              {monthOptions}
            </Select>
          </div>
        </div>

        {hasData ? (
          <>
            <Row gutter={[16, 16]} className="mb-6">
              <Col xs={12} sm={6}>
                <Card size="small">
                  <Statistic
                    title="总专注时长"
                    value={Math.round(monthlySummary.totalMinutes / 60 * 10) / 10}
                    suffix="小时"
                    valueStyle={{ color: '#1890ff' }}
                  />
                </Card>
              </Col>
              <Col xs={12} sm={6}>
                <Card size="small">
                  <Statistic
                    title="完成任务"
                    value={monthlySummary.totalTasks}
                    suffix="个"
                    valueStyle={{ color: '#52c41a' }}
                  />
                </Card>
              </Col>
              <Col xs={12} sm={6}>
                <Card size="small">
                  <Statistic
                    title="打卡天数"
                    value={monthlySummary.totalCheckIns}
                    suffix="天"
                    valueStyle={{ color: '#faad14' }}
                  />
                </Card>
              </Col>
              <Col xs={12} sm={6}>
                <Card size="small">
                  <Statistic
                    title="日均专注"
                    value={monthlySummary.avgMinutesPerDay}
                    suffix="分钟"
                    valueStyle={{ color: '#722ed1' }}
                  />
                </Card>
              </Col>
            </Row>

            {chartData.length > 0 && (
              <>
                <div className="mb-6">
                  <h3 className="text-base font-semibold mb-3">专注时长趋势</h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart
                      data={chartData}
                      margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Line
                        type="monotone"
                        dataKey="专注时长"
                        stroke="#1890ff"
                        name="专注时长(小时)"
                        activeDot={{ r: 8 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>

                <div className="mb-6">
                  <h3 className="text-base font-semibold mb-3">每日任务完成情况</h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart
                      data={chartData}
                      margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                      barSize={20}
                    >
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" scale="point" padding={{ left: 10, right: 10 }} />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="完成任务" name="完成任务数" fill="#52c41a" />
                      <Bar dataKey="打卡" name="打卡状态" fill="#faad14" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </>
            )}

            <Card className="monthly-summary" title="月度小结">
              <div className="summary-content">
                <p>
                  <Tag color="#1890ff">{selectedYear}年{selectedMonth}月</Tag> 您共专注了{' '}
                  <span className="text-blue-500 font-semibold">
                    {Math.round(monthlySummary.totalMinutes / 60 * 10) / 10}
                  </span>{' '}
                  小时，完成了{' '}
                  <span className="text-green-500 font-semibold">{monthlySummary.totalTasks}</span>{' '}
                  个任务，打卡{' '}
                  <span className="text-orange-500 font-semibold">{monthlySummary.totalCheckIns}</span>{' '}
                  天。
                </p>
                {monthlySummary.totalCheckIns > 0 && (
                  <p className="mt-2">
                    平均每天专注{' '}
                    <span className="text-purple-500 font-semibold">
                      {monthlySummary.avgMinutesPerDay}
                    </span>{' '}
                    分钟。
                    {monthlySummary.avgMinutesPerDay >= 120 && (
                      <Tag color="#52c41a" className="ml-2">太棒了！您的专注效率非常高！</Tag>
                    )}
                    {monthlySummary.avgMinutesPerDay >= 60 && monthlySummary.avgMinutesPerDay < 120 && (
                      <Tag color="#1890ff" className="ml-2">表现不错！继续保持！</Tag>
                    )}
                    {monthlySummary.avgMinutesPerDay < 60 && (
                      <Tag color="#faad14" className="ml-2">建议增加每天的专注时间</Tag>
                    )}
                  </p>
                )}
              </div>
            </Card>
          </>
        ) : (
          <div className="no-data">
            <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="暂无专注数据" />
            <p className="mt-4 text-gray-500">
              开始您的番茄专注之旅吧！在今日待办中开始任务即可记录专注时间。
            </p>
          </div>
        )}
      </Card>
    </div>
  )
}

export default React.memo(FocusStatistics)
