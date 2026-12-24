export interface ToastNotification {
  severity: 'success' | 'info'
  summary: string
  detail?: string
}
