import http from '@/utils/http'

export function serviceCreateTag(data: object) {
  return http.post('/tag/add', data, {
    headers: { successAlert: 'true' },
  })
}

export function serviceGetTagList(params?: object) {
  return http.post('/tag/getAll', { ...params })
}

export function serviceGetTagById(id: unknown) {
  return http.post('/tag/get', { id })
}

export function serviceUpdateTag(id: unknown, data: object) {
  return http.post(
    '/tag/update',
    { id, ...data },
    {
      headers: { successAlert: 'true' },
    },
  )
}

export function serviceDeleteTag(id: unknown) {
  return http.post('/tag/delete', { id }, {
    headers: { successAlert: 'true' },
  })
}
