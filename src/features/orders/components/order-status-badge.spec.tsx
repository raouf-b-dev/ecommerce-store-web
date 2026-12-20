import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { StatusBadgeVariant } from '@/components/ui/status-badge';
import {
  OrderStatusBadge,
  orderStatusVariant,
} from '@/features/orders/components/order-status-badge';
import type { OrderStatus } from '@/features/orders/types';

const CASES: ReadonlyArray<readonly [OrderStatus, string, StatusBadgeVariant]> =
  [
    ['pending_payment', 'Pending Payment', 'warning'],
    ['processing', 'Processing', 'warning'],
    ['confirmed', 'Confirmed', 'info'],
    ['shipped', 'Shipped', 'positive'],
    ['delivered', 'Delivered', 'positive'],
    ['payment_failed', 'Payment Failed', 'negative'],
    ['cancelled', 'Cancelled', 'negative'],
    ['refunded', 'Refunded', 'neutral'],
  ];

describe('orderStatusVariant', () => {
  it.each(CASES)(
    'maps %s to the %s label and %s tone',
    (status, _label, variant) => {
      expect(orderStatusVariant(status)).toBe(variant);
    },
  );
});

describe('OrderStatusBadge', () => {
  it.each(CASES)(
    'renders %s with its label and %s tone',
    (status, label, variant) => {
      render(<OrderStatusBadge status={status} />);

      const badge = screen.getByRole('status');
      expect(badge).toHaveTextContent(label);
      expect(badge).toHaveAttribute('data-status', status);
      expect(badge).toHaveAttribute('data-variant', variant);
    },
  );

  it('pulses only while payment is pending', () => {
    const { rerender } = render(<OrderStatusBadge status="pending_payment" />);
    const dot = (): Element | null =>
      screen.getByRole('status').querySelector('[aria-hidden="true"]');
    expect(dot()).toHaveClass('animate-pulse');

    rerender(<OrderStatusBadge status="delivered" />);
    expect(dot()).not.toHaveClass('animate-pulse');
  });

  it('can hide the dot', () => {
    render(<OrderStatusBadge status="confirmed" showDot={false} />);

    expect(
      screen.getByRole('status').querySelector('[aria-hidden="true"]'),
    ).toBeNull();
  });
});
