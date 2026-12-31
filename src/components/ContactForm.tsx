import { useLayoutEffect, useRef, useState, type FormEvent } from 'react';
import { flushSync } from 'react-dom';
import { choices, type ChoiceId } from '../content/contact.ts';
import { site } from '../content/site.ts';
import { check, draft, readForm, send, type Answers, type Missing } from '../lib/contact.ts';
import { usePull } from '../lib/pull.ts';
import { Arrow } from './Arrow.tsx';
import { Choices } from './Choices.tsx';
import { Field } from './Field.tsx';

type Props = { choice: (typeof choices)[number]; onPick: (id: ChoiceId) => void };

const fields = ['name', 'email', 'message'] as const;

/**
 * What you want, who you are, and a few words.
 * The browser keeps the answers, not React, so nothing typed before the scripts load is lost.
 */
export function ContactForm({ choice, onPick }: Props) {
  const [missing, setMissing] = useState<Missing>({});
  const [isSending, setSending] = useState(false);
  const [note, setNote] = useState(() => draft.note ?? '');
  const isBusy = useRef(false);
  const whole = useRef<HTMLFormElement>(null);
  const sendButton = usePull<HTMLButtonElement>();

  // Someone may look at a project before they send. What they typed is here again when they come back.
  useLayoutEffect(() => {
    const form = whole.current;
    if (!form) return;
    const { answers } = draft;
    for (const field of fields) {
      const box = form.querySelector<HTMLInputElement | HTMLTextAreaElement>(`#${field}`);
      if (box && answers && !box.value) box.value = answers[field];
    }
    return () => {
      const { kind, ...now } = readForm(form);
      draft.kind = choices.find(({ id }) => id === kind)?.id;
      draft.answers = now;
    };
  }, []);

  /** Says how it went. Someone may look at another page by then, and reads it when they come back. */
  function say(text: string) {
    draft.note = text;
    setNote(text);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isBusy.current) return;

    const form = event.currentTarget;
    const answers = readForm(form);
    const found = check(answers);
    flushSync(() => {
      setMissing(found);
      say('');
    });
    const first = fields.find((field) => found[field]);
    if (first) {
      form.querySelector<HTMLElement>(`#${first}`)?.focus();
      return;
    }

    isBusy.current = true;
    setSending(true);
    try {
      await send(choice.label, answers);
      say(`Sent. I’ll reply to ${answers.email.trim()}.`);
      // The box is empty again, so a second press can't send this message twice. New words in it stay.
      const box = form.querySelector<HTMLTextAreaElement>('#message');
      if (box?.value === answers.message) box.value = '';
      if (!whole.current && draft.answers?.message === answers.message) draft.answers.message = '';
    } catch {
      say(`That didn’t send, but your message is still here. Try again, or email me at ${site.email}.`);
    } finally {
      isBusy.current = false;
      setSending(false);
    }
  }

  /** A remark goes away as soon as its answer changes. */
  function forget(field: keyof Answers) {
    if (missing[field]) setMissing({ ...missing, [field]: undefined });
    if (note) say('');
  }

  function pick(id: ChoiceId) {
    say('');
    onPick(id);
  }

  return (
    // Without scripts, Send opens the visitor's own mail program with the answers in it.
    <form className="form" ref={whole} noValidate onSubmit={submit} action={`mailto:${site.email}`} method="post" encType="text/plain">
      <fieldset>
        <legend className="strong">I want</legend>
        <Choices name="kind" options={choices} picked={choice.id} onPick={pick} />
      </fieldset>
      <div className="pair">
        <Field name="name" label="Your name" type="text" autoComplete="name" error={missing.name} onChange={() => forget('name')} />
        <Field name="email" label="Your email" type="email" autoComplete="email" error={missing.email} onChange={() => forget('email')} />
      </div>
      <Field name="message" label={choice.question} example={choice.example} rows={3} error={missing.message} onChange={() => forget('message')} />
      <div className="form-end">
        <button className="button" type="submit" aria-busy={isSending} ref={sendButton}>
          <span className="either">
            <span>Send message</span>
            <span>Sending…</span>
          </span>{' '}
          <Arrow />
        </button>
        <p className="strong" role="status">
          {note}
        </p>
        {!note && <p className="quiet">I only use your details to reply.</p>}
      </div>
    </form>
  );
}
