import type { PictureName } from './pictures.ts';

type Choice = {
  id: string;
  label: string;
  /** What the message box asks. */
  question: string;
  /** An answer someone could give. It stands in the empty box, so keep it to three lines on a small phone: about 75 letters. */
  example: string;
  picture: PictureName;
};

const does = 'What should it do?';

/** "I want", in the contact form. The first one is picked when the page opens. */
export const choices = [
  {
    id: 'website',
    label: 'A website',
    question: does,
    example: 'For example: show our menu and photos, and let people book a table.',
    picture: 'object-website',
  },
  {
    id: 'web-app',
    label: 'A web app',
    question: does,
    example: 'For example: customers pick a time, and my staff see all bookings of the day.',
    picture: 'object-web-app',
  },
  {
    id: 'mobile-app',
    label: 'A mobile app',
    question: does,
    example: 'For example: members book a class and get a reminder on their phone.',
    picture: 'object-mobile',
  },
  {
    id: 'team-tool',
    label: 'A tool for my team',
    question: does,
    example: 'For example: collect the orders from chat, so nobody copies them by hand.',
    picture: 'object-tools',
  },
  {
    id: 'fix',
    label: 'Something fixed',
    question: 'What is slow or broken?',
    example: 'For example: our shop takes ten seconds to open on a phone.',
    picture: 'object-arch',
  },
  {
    id: 'hire',
    label: 'To hire you',
    question: 'What’s the role?',
    example: 'For example: front-end developer, remote, full-time, from March.',
    picture: 'portrait',
  },
  {
    id: 'not-sure',
    label: 'Not sure yet',
    question: 'What’s the idea?',
    example: 'For example: people keep asking me the same things. Can an app help?',
    picture: 'object-plinth',
  },
] as const satisfies Choice[];

export type ChoiceId = (typeof choices)[number]['id'];

/** The EmailJS account that delivers the form. These three values are public by design. */
export const mail = { publicKey: 'PlJ0hLQZWnOGuG4CH', service: 'service_3xz0frw', template: 'template_4dr3tcv' };
