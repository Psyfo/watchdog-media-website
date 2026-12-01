/**
 * Branded HTML for the two contact-form emails: the notification to the
 * studio, and the receipt sent back to the person who wrote in.
 */

export interface EnquiryEmailData {
  name: string;
  email: string;
  project?: string | null;
  message: string;
}

export function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const row = (label: string, value: string, last = false) =>
  `<tr><td style="padding:16px;${last ? '' : 'border-bottom:1px solid #1c1c22;'}width:120px;color:#6f6c75;font-size:11px;text-transform:uppercase;letter-spacing:.1em;vertical-align:top;">${label}</td><td style="padding:16px;${last ? '' : 'border-bottom:1px solid #1c1c22;'}color:#eceaef;white-space:pre-line;line-height:1.6;">${value}</td></tr>`;

export function notificationEmail(e: EnquiryEmailData, adminUrl: string): string {
  const received = new Date().toLocaleString('en-ZA', { timeZone: 'Africa/Johannesburg' });
  return `
  <div style="background:#08080a;padding:32px;font-family:Helvetica,Arial,sans-serif;color:#eceaef;">
    <div style="max-width:560px;margin:0 auto;">
      <p style="font-size:11px;letter-spacing:.28em;text-transform:uppercase;color:#ec008c;margin:0 0 6px;">New enquiry</p>
      <h1 style="font-family:Georgia,serif;font-size:30px;color:#ffffff;margin:0 0 24px;">Watchdog Media</h1>
      <table style="width:100%;border-collapse:collapse;background:#0d0d11;border:1px solid #222;">
        ${row('Name', escapeHtml(e.name))}
        ${row('Email', `<a href="mailto:${encodeURIComponent(e.email)}" style="color:#ec008c;">${escapeHtml(e.email)}</a>`)}
        ${row('Interest', escapeHtml(e.project || 'Not specified'))}
        ${row('Message', escapeHtml(e.message), true)}
      </table>
      <p style="color:#6f6c75;font-size:12px;margin-top:16px;">Received ${received} (SAST). Reply to this email to answer ${escapeHtml(e.name)} directly, or <a href="${adminUrl}" style="color:#ec008c;">open it in the admin</a>.</p>
    </div>
  </div>`;
}

export function confirmationEmail(name: string, address: string): string {
  return `
  <div style="background:#08080a;padding:32px;font-family:Helvetica,Arial,sans-serif;color:#eceaef;">
    <div style="max-width:560px;margin:0 auto;">
      <h1 style="font-family:Georgia,serif;font-size:30px;color:#ffffff;margin:0 0 8px;">Watchdog Media</h1>
      <p style="font-size:11px;letter-spacing:.28em;text-transform:uppercase;color:#ec008c;margin:0 0 24px;">Corporate-grade reliability. Artist-grade vision.</p>
      <div style="background:#0d0d11;border:1px solid #222;padding:28px;">
        <p style="margin:0 0 16px;line-height:1.6;">Hi ${escapeHtml(name)},</p>
        <p style="margin:0 0 16px;line-height:1.6;color:#a4a1aa;">Thank you for reaching out. Your message has landed with our team and we typically reply within one business day.</p>
        <p style="margin:0;line-height:1.6;color:#a4a1aa;">In the meantime, if anything is time-sensitive, just call the studio.</p>
      </div>
      <p style="color:#6f6c75;font-size:12px;margin-top:20px;">${escapeHtml(address)}</p>
    </div>
  </div>`;
}
