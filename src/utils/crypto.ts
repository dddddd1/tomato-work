import md5 from 'blueimp-md5'

const SECRET_SALT = 'tomato_work_secret_salt_2024'

export function encryptData(data: string, key: string): string {
  const keyHash = md5(key + SECRET_SALT)
  let result = ''
  for (let i = 0; i < data.length; i++) {
    const charCode = data.charCodeAt(i)
    const keyCharCode = keyHash.charCodeAt(i % keyHash.length)
    result += String.fromCharCode(charCode ^ keyCharCode)
  }
  return btoa(encodeURIComponent(result))
}

export function decryptData(encryptedData: string, key: string): string {
  try {
    const decoded = decodeURIComponent(atob(encryptedData))
    const keyHash = md5(key + SECRET_SALT)
    let result = ''
    for (let i = 0; i < decoded.length; i++) {
      const charCode = decoded.charCodeAt(i)
      const keyCharCode = keyHash.charCodeAt(i % keyHash.length)
      result += String.fromCharCode(charCode ^ keyCharCode)
    }
    return result
  } catch (e) {
    console.error('Failed to decrypt data', e)
    return ''
  }
}

export function generateEncryptionKey(password: string): string {
  return md5(password + SECRET_SALT)
}

export function isEncryptedData(data: string): boolean {
  try {
    atob(data)
    return true
  } catch {
    return false
  }
}
