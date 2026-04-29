import React, { FC, useEffect, useImperativeHandle, useState } from 'react'
import './style.scss'
import { Table } from 'antd'
import type { TableProps } from 'antd'
import Toolbar from './Toolbar'
import useDebounceFn from '@/hooks/useDebounceFn'

interface Props extends TableProps<any> {
  getTableData: (data: any) => Promise<any>
  onDelete?: (id: string) => Promise<any>
  onAdd?: () => void
  onComplete?: (ids: string[]) => Promise<any>
  onArchive?: (ids: string[]) => Promise<any>
  onRowSelectionChange?: (selectedRowKeys: string[], rows: any[]) => void
  toolbar?: React.ReactNode
  [key: string]: any
}

interface State {
  tableHeight: number
  tableDataSource: any[]
  isLoading: boolean
  pagination: Record<string, any>
  selectedRowKeys: string[]
  columns: any[]
  filters: Record<string, any> | null
  sorter: Record<string, any> | null
}

const DEFAULT_PAGE_SIZE = 50

const initialState: State = {
  tableHeight: 0,
  tableDataSource: [],
  isLoading: false,
  pagination: {
    pageNo: 1,
    pageSize: DEFAULT_PAGE_SIZE,
    showSizeChanger: true,
    total: 0,
    pageSizeOptions: ['5', '30', '50', '70', '100', '200', '1000'],
  },
  selectedRowKeys: [],
  columns: [],
  filters: null,
  sorter: null,
}

function showTotal(total: number) {
  return `共有 ${total} 条`
}

const TableFC: FC<Props> = ({
  getTableData,
  onDelete,
  onAdd,
  onComplete,
  onArchive,
  onRowSelectionChange,
  ref: tableRef,
  columns,
  toolbar,
  ...props
}) => {
  let rowSelection
  const showRowSelection = onDelete || onComplete || onArchive
  const [state, setState] = useState<State>(initialState)

  const { run: getData } = useDebounceFn(
    (params?: any) => {
      params = {
        ...state,
        ...params,
      }
      setState((state) => ({ ...state, isLoading: true }))

      const sortMap: any = {
        descend: 'desc',
        ascend: 'asc',
      }

      const payload: Record<string, any> = {
        pageNo: params.pagination.current - 1,
        pageSize: params.pagination.pageSize,
      }
      if (params.sorter?.order) {
        payload.sort = `${params.sorter.field}-${sortMap[params.sorter.order]}`
      }
      getTableData(payload)
        .then((res) => {
          setState((state) => ({
            ...state,
            pagination: {
              ...state.pagination,
              total: res.count,
            },
            tableDataSource: res.rows,
          }))
        })
        .finally(() => {
          setState((state) => ({ ...state, isLoading: false }))
        })
    },
    { wait: 500, leading: true },
  )

  function onChange(pagination: any, filters: any, sorter: any) {
    const pageNo = pagination.current
    const pageSize = pagination.pageSize
    setState((state) => ({
      ...state,
      pagination: {
        ...state.pagination,
        pageNo,
        pageSize,
      },
      filters,
      sorter,
    }))
    getData({
      pagination: {
        ...pagination,
      },
      filters: {
        ...filters,
      },
      sorter: {
        ...sorter,
      },
    })
  }

  function reset() {
    setState({ ...state, selectedRowKeys: [] })
    onRowSelectionChange?.([], [])
  }

  useImperativeHandle(tableRef, () => ({
    getTableData: getData,
    reset,
    pageNo: state.pagination.pageNo,
    pageSize: state.pagination.pageSize,
    filters: state.filters,
    sorter: state.sorter,
    selectedRowKeys: state.selectedRowKeys,
  }))

  useEffect(() => {
    if (Array.isArray(columns)) {
      setState((state) => ({
        ...state,
        columns: [
          {
            title: '序号',
            width: 60,
            render: (_: any, $: any, i: number) => i + 1,
            align: 'center',
          },
        ].concat(columns as [])
      }))
    }
  }, [columns])

  function handleDelete() {
    if (!onDelete || state.selectedRowKeys.length === 0) return null
    const selectedRowKeys = state.selectedRowKeys.join(',')
    onDelete(selectedRowKeys).then(() => {
      setState({ ...state, selectedRowKeys: [] })
      getData()
    })
  }

  function handleComplete() {
    if (!onComplete || state.selectedRowKeys.length === 0) return
    onComplete(state.selectedRowKeys).then(() => {
      setState({ ...state, selectedRowKeys: [] })
      getData()
    })
  }

  function handleArchive() {
    if (!onArchive || state.selectedRowKeys.length === 0) return
    onArchive(state.selectedRowKeys).then(() => {
      setState({ ...state, selectedRowKeys: [] })
      getData()
    })
  }

  if (showRowSelection) {
    rowSelection = {
      selectedRowKeys: state.selectedRowKeys,
      onChange(selectedRowKeys: string[]) {
        setState((state) => ({ ...state, selectedRowKeys }))
        onRowSelectionChange?.(selectedRowKeys, state.tableDataSource)
      },
    }
  }

  return (
    <React.Fragment>
      <Toolbar
        selectedRowKeys={state.selectedRowKeys}
        selectedRows={state.tableDataSource.filter((row) =>
          state.selectedRowKeys.includes(row.id),
        )}
        toolbar={toolbar}
        onDelete={onDelete && handleDelete}
        onAdd={onAdd}
        onComplete={onComplete && handleComplete}
        onArchive={onArchive && handleArchive}
      />

      <Table
        {...(props as any)}
        rowKey="id"
        loading={state.isLoading}
        columns={state.columns}
        dataSource={state.tableDataSource}
        scroll={{ x: 1200 }}
        showHeader={state.tableDataSource.length}
        onChange={onChange}
        rowSelection={rowSelection}
        pagination={{
          ...state.pagination,
          size: 'small',
          showTotal,
        }}
      />
    </React.Fragment>
  )
}

export default React.memo(TableFC)
