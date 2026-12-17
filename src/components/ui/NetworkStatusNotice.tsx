import { WifiOff } from 'lucide-react'
import { useSyncExternalStore } from 'react'

function subscribe(callback: () => void): () => void {
  window.addEventListener('online', callback)
  window.addEventListener('offline', callback)
  return () => {
    window.removeEventListener('online', callback)
    window.removeEventListener('offline', callback)
  }
}

function getOnlineStatus(): boolean {
  return navigator.onLine
}

export function NetworkStatusNotice() {
  const isOnline = useSyncExternalStore(subscribe, getOnlineStatus, () => true)

  if (isOnline) {
    return null
  }

  return (
    <div
      aria-live="polite"
      className="fixed inset-x-0 top-0 z-[60] px-3 pt-3 sm:px-5"
      role="status"
    >
      <p className="mx-auto flex min-h-11 max-w-xl items-center justify-center gap-2 rounded-xl border border-amber-300/25 bg-[#17150e] px-4 py-2 text-center text-xs font-medium text-amber-100 shadow-xl sm:text-sm">
        <WifiOff aria-hidden="true" className="shrink-0" size={16} />
        Offline — reconnect to load your data. Changes aren&apos;t saved offline.
      </p>
    </div>
  )
}
