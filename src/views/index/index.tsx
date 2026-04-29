import React, { useEffect } from 'react'
import './style.scss'
import PenelGroup from './PenelGroup'
import SystemInfo from './SystemInfo'
import AmountChart from './AmountChart'
import FocusStatistics from '@/components/focus-statistics'
import { getSystemInfo } from '@/store/systemSlice'
import { useAppSelector, useAppDispatch } from '@/hooks'

const HomeIndexPage: React.FC = function () {
  const systemInfo = useAppSelector((state) => state.system.info)
  const dispatch = useAppDispatch()

  useEffect(() => {
    dispatch(getSystemInfo())
  }, [])

  return (
    <div className="home-index !overflow-y-auto">
      <PenelGroup />
      <SystemInfo systemInfo={systemInfo} />
      <FocusStatistics />
      <AmountChart />
    </div>
  )
}

export default HomeIndexPage
