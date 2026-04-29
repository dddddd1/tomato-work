import md5 from 'blueimp-md5'
import { LOCAL_STORAGE } from '@/constants'

const PASSWORD_SALT = 'tomato-work-memorandum-salt-2024'

export function encryptPassword(password: string): string {
  return md5(password + PASSWORD_SALT)
}

export function verifyMemorandumPassword(password: string): boolean {
  const storedPassword = localStorage.getItem(LOCAL_STORAGE.MEMORANDUM_PASSWORD)
  if (!storedPassword) {
    return false
  }
  const encryptedPassword = encryptPassword(password)
  return encryptedPassword === storedPassword
}

export function hasMemorandumPassword(): boolean {
  return !!localStorage.getItem(LOCAL_STORAGE.MEMORANDUM_PASSWORD)
}

export function setMemorandumPassword(password: string, hint?: string): void {
  const encryptedPassword = encryptPassword(password)
  localStorage.setItem(LOCAL_STORAGE.MEMORANDUM_PASSWORD, encryptedPassword)
  if (hint) {
    localStorage.setItem(LOCAL_STORAGE.MEMORANDUM_PASSWORD_HINT, hint)
  }
}

export function getMemorandumPasswordHint(): string | null {
  return localStorage.getItem(LOCAL_STORAGE.MEMORANDUM_PASSWORD_HINT)
}

export function resetMemorandumPassword(): void {
  localStorage.removeItem(LOCAL_STORAGE.MEMORANDUM_PASSWORD)
  localStorage.removeItem(LOCAL_STORAGE.MEMORANDUM_PASSWORD_HINT)
}

export function verifyAppPassword(password: string): boolean {
  const storedPassword = localStorage.getItem(LOCAL_STORAGE.APP_PASSWORD)
  if (!storedPassword) {
    return false
  }
  const encryptedPassword = encryptPassword(password)
  return encryptedPassword === storedPassword
}

export function hasAppPassword(): boolean {
  return !!localStorage.getItem(LOCAL_STORAGE.APP_PASSWORD)
}

export function setAppPassword(password: string, hint?: string): void {
  const encryptedPassword = encryptPassword(password)
  localStorage.setItem(LOCAL_STORAGE.APP_PASSWORD, encryptedPassword)
  if (hint) {
    localStorage.setItem(LOCAL_STORAGE.APP_PASSWORD_HINT, hint)
  }
}

export function getAppPasswordHint(): string | null {
  return localStorage.getItem(LOCAL_STORAGE.APP_PASSWORD_HINT)
}

export function resetAppPassword(): void {
  localStorage.removeItem(LOCAL_STORAGE.APP_PASSWORD)
  localStorage.removeItem(LOCAL_STORAGE.APP_PASSWORD_HINT)
}
