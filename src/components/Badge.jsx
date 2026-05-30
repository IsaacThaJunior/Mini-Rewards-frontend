import { clsx } from '@/lib/utils'

const map = {
  pending:    'badge-pending',
  completed:  'badge-completed',
  failed:     'badge-failed',
  earn:       'badge-earn',
  redeem:     'badge-redeem',
  credit:     'badge-credit',
  debit:      'badge-debit',
  user:       'badge-user',
  admin:      'badge-admin',
  superadmin: 'badge-superadmin',
  active:     'badge-active',
  inactive:   'badge-inactive',
}

export default function Badge({ variant, children, className }) {
  return (
    <span className={clsx('badge', map[variant] ?? 'badge-user', className)}>
      {children ?? variant}
    </span>
  )
}
