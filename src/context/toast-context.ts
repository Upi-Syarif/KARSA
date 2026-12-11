import { createContext, useContext } from 'react'

export type JenisToast = 'sukses' | 'galat' | 'info'

export interface ToastContextValue {
  tampilkan: (pesan: string, jenis?: JenisToast) => void
}

export const ToastContext = createContext<ToastContextValue | null>(null)

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast harus dipakai di dalam <ToastProvider>')
  return ctx
}
