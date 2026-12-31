import { mail, type ChoiceId } from '../content/contact.ts';
import { site } from '../content/site.ts';

export type Answers = { name: string; email: string; message: string };
export type Missing = Partial<Record<keyof Answers, string>>;

/**
 * What someone wrote, while they look at another page of the site, and how their message went, if they left while it was on
 * its way. It comes back when they do (ContactForm.tsx). It lives in this tab only. Nothing is stored on their device.
 */
export const draft: { kind?: ChoiceId; answers?: Answers; note?: string } = {};

/** What is in the form right now. */
export function readForm(form: HTMLFormElement): Answers & { kind: string } {
  const data = new FormData(form);
  const read = (field: string) => {
    const value = data.get(field);
    return typeof value === 'string' ? value : '';
  };
  return { kind: read('kind'), name: read('name'), email: read('email'), message: read('message') };
}

/** What has to change before the form can be sent, field by field. Empty when it is ready. */
export function check({ name, email, message }: Answers): Missing {
  const missing: Missing = {};
  if (!name.trim()) missing.name = 'Add your name.';
  if (!email.trim()) missing.email = 'Add your email so I can reply.';
  else if (!/^[^@ ]+@[^@ ]+[.][^@ ]{2,}$/.test(email.trim())) missing.email = 'Check the email address. It looks incomplete.';
  if (!message.trim()) missing.message = 'Add a few words about it.';
  return missing;
}

/**
 * Sends the message through EmailJS, with the one request that its own library would make. The library stays out: it would
 * load at the moment of sending, and if the connection drops right then, a browser may never try to load it again.
 * The choice goes along twice: as `kind`, for the subject of the email, and on top of the message,
 * so JV sees it whatever the EmailJS template does.
 */
export async function send(kind: string, { name, email, message }: Answers) {
  // A lost connection shouldn't leave someone looking at "Sending…" for minutes.
  const patience = new AbortController();
  const late = setTimeout(() => patience.abort(), 20_000);
  try {
    const reply = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        user_id: mail.publicKey,
        service_id: mail.service,
        template_id: mail.template,
        template_params: { kind, from_name: name.trim(), from_email: email.trim(), message: `I want: ${kind}\n\n${message.trim()}`, to_email: site.email },
      }),
      signal: patience.signal,
    });
    if (!reply.ok) throw new Error(`The mail service answered ${reply.status}`);
  } finally {
    clearTimeout(late);
  }
}
