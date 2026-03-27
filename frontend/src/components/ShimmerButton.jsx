import { Headphones } from 'lucide-react'

export default function ShimmerButton({ onClick, children, className = '' }) {
  return (
    <button
      onClick={onClick}
      className={`shimmer-btn ${className}`}
    >
      <Headphones size={16} />
      <span>{children || 'Support'}</span>
    </button>
  )
}
