import config from '@payload-config';
import { NextRequest, NextResponse } from 'next/server';
import { getPayload } from 'payload';

/**
 * Contact form endpoint.
 *
 * Validates the submission, then saves it to the CMS as an Enquiry. Saving
 * is what makes a lead safe: it appears under Inbox › Enquiries in the
 * admin straight away. Emailing the studio happens afterwards in the
 * Enquiries collection's hook, and a mail failure never loses the message.
 */

function validateName(v: unknown): string | null {
  if (typeof v !== 'string') return 'Name is required';
  const t = v.trim();
  if (t.length < 2) return 'Name must be at least 2 characters';
  if (t.length > 60) return 'Name must be under 60 characters';
  if (!/^[\p{L}\s'.-]+$/u.test(t)) return 'Name contains invalid characters';
  return null;
}

function validateEmail(v: unknown): string | null {
  if (typeof v !== 'string') return 'Email is required';
  const t = v.trim();
  if (t.length > 254) return 'Email is too long';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(t)) return 'Email is invalid';
  return null;
}

function validateMessage(v: unknown): string | null {
  if (typeof v !== 'string') return 'Message is required';
  const t = v.trim();
  if (t.length < 10) return 'Message must be at least 10 characters';
  if (t.length > 1500) return 'Message must be under 1500 characters';
  return null;
}

const clean = (input: string) => input.trim().replace(/[<>]/g, '');

export async function POST(req: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ success: false, error: 'Invalid request.' }, { status: 400 });
  }

  // Honeypot: bots fill the hidden "company" field. Accept silently, store nothing.
  if (typeof body.company === 'string' && body.company.trim() !== '') {
    return NextResponse.json({ success: true });
  }

  const firstError =
    validateName(body.name) || validateEmail(body.email) || validateMessage(body.message);
  if (firstError) {
    return NextResponse.json({ success: false, error: firstError }, { status: 400 });
  }

  const data = {
    name: clean(body.name as string),
    email: (body.email as string).trim().toLowerCase(),
    project: typeof body.project === 'string' ? clean(body.project).slice(0, 80) : '',
    message: clean(body.message as string),
    status: 'new' as const,
  };

  try {
    const payload = await getPayload({ config });
    // The public API cannot create enquiries; this trusted server route can.
    await payload.create({ collection: 'enquiries', data, overrideAccess: true });
    return NextResponse.json({ success: true });
  } catch (err) {
    // Last-resort capture so the lead is recoverable from the function logs.
    console.error(
      '[contact] could not store enquiry:\n' +
        JSON.stringify({ ...data, receivedAt: new Date().toISOString() }, null, 2),
      err,
    );
    return NextResponse.json(
      {
        success: false,
        error: 'Sorry, your message could not be sent. Please email or call us instead.',
      },
      { status: 500 },
    );
  }
}
