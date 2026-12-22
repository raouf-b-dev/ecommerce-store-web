import { render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { RouteError } from '@/components/layout/route-error';
import { reportClientError } from '@/lib/error-tracking/browser';

vi.mock('@/lib/error-tracking/browser', () => ({ reportClientError: vi.fn() }));

describe('RouteError', () => {
  beforeEach(() => {
    vi.mocked(reportClientError).mockResolvedValue(undefined);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('reports the error it shows, with the Next digest', () => {
    const error = Object.assign(new Error('boom'), { digest: 'digest-1' });

    render(<RouteError error={error} retry={vi.fn()} />);

    expect(
      screen.getByRole('heading', { name: 'Something went wrong' }),
    ).toBeInTheDocument();
    expect(reportClientError).toHaveBeenCalledExactlyOnceWith(
      error,
      'digest-1',
    );
  });
});
