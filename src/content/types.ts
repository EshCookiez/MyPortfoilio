import type { ChoiceId } from './contact.ts';
import type { PictureName } from './pictures.ts';

/** Text in this folder is shown as it is. Write \u00a0 where a line may not break, as in 4.1\u00a0s. */

/** A picture on a page. alt says what it shows. focus is the part that stays visible when the frame cuts it. */
export type Shot = { picture: PictureName; alt: string; focus?: string };

/** The projects with a case study. Each of them has a wide stage for its top: wide-<id>-stage. */
export type CaseId = PictureName extends infer Name ? (Name extends `wide-${infer Id}-stage` ? Id : never) : never;

/** A link: a page of this site ("/work"), a file of it, or another site. */
export type LinkTo = { label: string; to: string };

type Kind = 'web' | 'mobile' | 'games';

/** One line on All work. */
export type Project = {
  id: string;
  name: string;
  what: string;
  kind: Kind;
  when: string;
  /** What JV did on it, and nothing else. Check it against the commit history. */
  mine: string;
  /** The case study or the public code. Leave it out when the code is private. */
  to?: string;
  thumb: PictureName;
  /** Show the whole picture instead of filling the frame. For the stone objects. */
  whole?: boolean;
};

/** A card under Selected work. The type asks for both sides of the credit, so neither can be forgotten. */
export type Featured = Project & {
  id: CaseId;
  /** The case study. */
  to: string;
  line: string;
  /** What its picture shows, and the part that stays visible when the frame cuts it. */
  shot: { alt: string; focus: string };
  team: string;
  myPart: string;
  builtWith: string[];
  /** The live site, like homes.ph, if people can really use it. It gets a button on the card, and two on the project’s page. */
  visit?: string;
  /** The public code. */
  code?: string;
};

export type CaseStudy = {
  name: string;
  /** Its place among the four, starting at 1. */
  number: number;
  lead: string;
  facts: { role: string; team: string; when: string; builtWith: string };
  /** What the layers in components/Scene.tsx show together. */
  shot: { alt: string; focus: string };
  problem: string;
  /** Who did what. Both lists are required. */
  team: string[];
  mine: string[];
  hard: { title: string; text: string }[];
  result: { text: string; more?: string };
  next: string;
  /** The choice that is already picked when someone presses "Tell me about it". */
  want: ChoiceId;
};
