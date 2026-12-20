import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { StatusBadge, type StatusBadgeVariant } from './status-badge';

const VARIANTS: ReadonlyArray<readonly [StatusBadgeVariant, string, string]> = [
  ['neutral', 'bg-secondary', 'bg-muted-foreground'],
  ['primary', 'bg-primary/10', 'bg-primary'],
  ['positive', 'bg-tint-1', 'bg-positive'],
  ['warning', 'bg-tint-2', 'bg-warning'],
  ['negative', 'bg-tint-4', 'bg-negative'],
  ['info', 'bg-tint-3', 'bg-tint-3-foreground'],
];

describe('StatusBadge', () => {
  it.each(VARIANTS)(
    'renders the %s variant with semantic tokens',
    (variant, pillClass, dotClass) => {
      render(<StatusBadge variant={variant} label={`${variant} label`} />);

      const badge = screen.getByRole('status');
      expect(badge).toHaveTextContent(`${variant} label`);
      expect(badge).toHaveAttribute('data-variant', variant);
      expect(badge).toHaveClass(pillClass);
      expect(badge.querySelector('[aria-hidden="true"]')).toHaveClass(dotClass);
    },
  );

  it('uses no raw Tailwind palette colors', () => {
    for (const [variant] of VARIANTS) {
      const { unmount } = render(
        <StatusBadge variant={variant} label={variant} />,
      );
      const classes = [
        screen.getByRole('status').className,
        screen.getByRole('status').querySelector('[aria-hidden="true"]')
          ?.className ?? '',
      ].join(' ');
      expect(classes).not.toMatch(
        /\b(?:bg|text|border)-(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\d/,
      );
      unmount();
    }
  });

  it('hides the dot when showDot is false', () => {
    render(<StatusBadge variant="info" label="Info" showDot={false} />);

    expect(
      screen.getByRole('status').querySelector('[aria-hidden="true"]'),
    ).toBeNull();
  });

  it('pulses the dot when asked', () => {
    render(<StatusBadge variant="warning" label="Waiting" pulse />);

    expect(
      screen.getByRole('status').querySelector('[aria-hidden="true"]'),
    ).toHaveClass('animate-pulse');
  });
});
