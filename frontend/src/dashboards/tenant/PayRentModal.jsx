import { useState } from 'react'
import { CreditCard, Landmark, Smartphone } from 'lucide-react'
import Modal from '@/components/ui/Modal'
import Button from '@/components/ui/Button'
import DemoNotice from '@/components/common/DemoNotice'
import { cx } from '@/components/ui/cx'
import useToast from '@/hooks/useToast'
import { tenantService } from '@/services/tenantService'
import { formatCurrency, formatDate } from '@/services/format'

const METHODS = [
  { value: 'UPI', icon: Smartphone },
  { value: 'Card', icon: CreditCard },
  { value: 'Net banking', icon: Landmark },
]

/** Simulated rent payment. Calls the service layer so Phase 2 can swap in a real gateway. */
export default function PayRentModal({ items, onClose, onPaid }) {
  const toast = useToast()
  const [method, setMethod] = useState('UPI')
  const [paying, setPaying] = useState(false)
  const total = items.reduce((sum, i) => sum + i.amount, 0)

  const pay = async () => {
    setPaying(true)
    const result = await tenantService.pay(
      items.map((i) => i.id),
      method,
    )
    setPaying(false)
    toast({ title: 'Payment recorded (demo)', description: `${formatCurrency(total)} marked as paid via ${method}. No money was transferred.` })
    onPaid(result)
  }

  return (
    <Modal
      open
      onClose={onClose}
      title="Pay rent & dues"
      description="Review the items below and choose a payment method."
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={pay} loading={paying}>
            Pay {formatCurrency(total)}
          </Button>
        </>
      }
    >
      <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200">
        {items.map((item) => (
          <li key={item.id} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
            <div>
              <p className="font-medium text-slate-900">{item.description}</p>
              <p className="text-xs text-slate-500">Due {formatDate(item.dueDate)}</p>
            </div>
            <span className="font-semibold text-slate-900">{formatCurrency(item.amount)}</span>
          </li>
        ))}
        <li className="flex items-center justify-between bg-slate-50 px-4 py-3 text-sm">
          <span className="font-semibold text-slate-900">Total</span>
          <span className="text-base font-semibold text-brand-800">{formatCurrency(total)}</span>
        </li>
      </ul>

      <p className="mt-5 mb-2 text-sm font-medium text-slate-700">Payment method</p>
      <div className="grid grid-cols-3 gap-2">
        {METHODS.map(({ value, icon: Icon }) => (
          <button
            key={value}
            type="button"
            onClick={() => setMethod(value)}
            aria-pressed={method === value}
            className={cx(
              'flex flex-col items-center gap-1.5 rounded-xl border px-2 py-3 text-xs font-medium transition',
              method === value ? 'border-brand-600 bg-brand-50 text-brand-900 ring-3 ring-brand-100' : 'border-slate-200 text-slate-600 hover:border-slate-300',
            )}
          >
            <Icon className="size-5" />
            {value}
          </button>
        ))}
      </div>
      <DemoNotice className="mt-5">No payment gateway is connected in Phase 1. Confirming only marks these items as paid in this browser.</DemoNotice>
    </Modal>
  )
}
