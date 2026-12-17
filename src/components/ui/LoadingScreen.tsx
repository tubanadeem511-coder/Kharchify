export function LoadingScreen() {
  return (
    <main
      aria-label="Loading"
      className="flex min-h-screen items-center justify-center bg-background text-emerald"
    >
      <span className="size-6 animate-spin rounded-full border-2 border-emerald/25 border-t-emerald" />
    </main>
  )
}
