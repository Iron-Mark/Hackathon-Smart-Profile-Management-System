import { Eye, EyeOff } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface PasswordVisibilityToggleProps {
  visible: boolean
  onToggle: () => void
  showLabel: string
  hideLabel: string
  iconSize: number
  className: string
}

export function PasswordVisibilityToggle ({
  visible,
  onToggle,
  showLabel,
  hideLabel,
  iconSize,
  className
}: PasswordVisibilityToggleProps) {
  return (
    <Button
      type='button'
      variant='ghost'
      size='icon'
      onClick={onToggle}
      className={`${className} transition-none hover:bg-transparent dark:hover:bg-transparent`}
      aria-label={visible ? hideLabel : showLabel}
    >
      {visible ? <EyeOff size={iconSize} /> : <Eye size={iconSize} />}
    </Button>
  )
}
