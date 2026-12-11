import { beforeEach, describe, expect, it, vi } from 'vitest';

import { sendSampleEmail } from '@/app/utils/email';

import type { Route } from './+types/email-template';

import { action } from './email-template';

// Never send real email from a test.
vi.mock('@/app/utils/email', () => ({
  sendSampleEmail: vi.fn(),
}));

function submit(email: string) {
  const request = new Request('http://localhost/demos/email-template', {
    method: 'POST',
    body: new URLSearchParams({ email }),
  });

  return action({ request } as Route.ActionArgs);
}

describe('email template action', () => {
  beforeEach(() => {
    vi.mocked(sendSampleEmail).mockResolvedValue({ ok: true });
  });

  it('sends the sample email to a valid address', async () => {
    await expect(submit('someone@example.com')).resolves.toEqual({ ok: true });
    expect(sendSampleEmail).toHaveBeenCalledWith({ email: 'someone@example.com' });
  });

  it('rejects an invalid address without sending', async () => {
    await expect(submit('not-an-email')).resolves.toEqual({ ok: false });
    expect(sendSampleEmail).not.toHaveBeenCalled();
  });

  it('reports failure when sending throws', async () => {
    vi.mocked(sendSampleEmail).mockRejectedValue(new Error('SMTP down'));
    vi.spyOn(console, 'error').mockImplementation(() => {});

    await expect(submit('someone@example.com')).resolves.toEqual({ ok: false });
  });
});
