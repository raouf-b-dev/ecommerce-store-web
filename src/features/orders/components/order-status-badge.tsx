import type { StatusBadgeVariant } from '@/components/ui/status-badge';
import { StatusBadge } from '@/components/ui/status-badge';
import { ORDER_STATUS_LABELS } from '@/features/orders/lib/order-status';
import type { OrderStatus } from '@/features/orders/types';

const ORDER_STATUS_VARIANTS: Record<OrderStatus, StatusBadgeVariant> = {
  pending_payment: 'warning',
  processing: 'warning',
  confirmed: 'info',
  shipped: 'positive',
  delivered: 'positive',
  payment_failed: 'negative',
  cancelled: 'negative',
  refunded: 'neutral',
};

/** Same tones as the admin dashboard, so one status reads the same in both apps. */
export function orderStatusVariant(status: OrderStatus): StatusBadgeVariant {
  return ORDER_STATUS_VARIANTS[status];
}

type OrderStatusBadgeProps = {
  status: OrderStatus;
  showDot?: boolean;
  className?: string;
};

export function OrderStatusBadge({
  status,
  showDot,
  className,
}: OrderStatusBadgeProps) {
  return (
    <StatusBadge
      variant={orderStatusVariant(status)}
      label={ORDER_STATUS_LABELS[status]}
      showDot={showDot}
      pulse={status === 'pending_payment'}
      data-status={status}
      className={className}
    />
  );
}
