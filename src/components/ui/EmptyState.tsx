import Link from 'next/link'
import { LucideIcon, Sparkles } from 'lucide-react'

interface EmptyStateProps {
  icon: LucideIcon
  title: string
  description: string
  actionLabel?: string
  actionHref?: string
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  actionHref,
}: EmptyStateProps) {
  return (
    <div className="w-full text-center py-12 px-6 rounded-2xl border border-dashed border-border-subtle bg-surface/50 space-y-3 font-sans">
      <div className="w-10 h-10 rounded-2xl bg-aryavamsa-gold-pale text-buddha-bronze flex items-center justify-center mx-auto border border-aryavamsa-gold/30 shadow-2xs">
        <Icon className="w-5 h-5 text-aryavamsa-gold-dark" />
      </div>
      <div className="space-y-1 max-w-md mx-auto">
        <h4 className="font-serif font-bold text-base text-cetiya-blue-dark">
          {title}
        </h4>
        <p className="text-xs text-foreground/65 leading-relaxed">
          {description}
        </p>
      </div>
      {actionLabel && actionHref && (
        <div className="pt-1">
          <Link
            href={actionHref}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-cetiya-blue hover:text-cetiya-blue-dark transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5 text-aryavamsa-gold-dark" />
            <span>{actionLabel}</span>
          </Link>
        </div>
      )}
    </div>
  )
}
