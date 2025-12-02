export default function Loading() {
  return (
    <div className="min-h-screen bg-secondary-50 flex items-center justify-center">
      <div className="flex flex-col items-center space-y-4">
        <div className="relative">
          <div className="w-12 h-12 border-4 border-secondary-200 border-t-primary-600 rounded-full animate-spin"></div>
        </div>
        <p className="text-secondary-600 text-sm">Loading...</p>
      </div>
    </div>
  )
}