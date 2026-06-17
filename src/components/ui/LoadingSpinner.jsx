export default function LoadingSpinner({ size = 'md', className = '' }) {
  const sizes = { sm: 'h-4 w-4', md: 'h-8 w-8', lg: 'h-12 w-12' }
  return (
    <div className={`flex items-center justify-center min-h-[200px] ${className}`}>
      <div className={`${sizes[size]} animate-spin rounded-full border-4 border-sky-100 border-t-sky-400`} />
    </div>
  )
}
