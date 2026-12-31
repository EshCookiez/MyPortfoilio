One idea runs through the whole site: **a blue part fits into something gray.** Gray is what people already have, or what a team built. Blue is what JV adds. Build every screen so a stranger sees that at a glance.

## The five rules

1. **Blue means two things:** what JV made, and your next step. Never use it as decoration.
2. **Lines, not boxes.** Separate things with a 1px `line` on the twelve-column grid. No cards, shadows, gradients or rounded corners.
3. **One big headline on a screen.** Keep everything near it quiet.
4. **Real before pretty.** Show the real product, name the team, and give a number only with how it was measured.
5. **One short move, then still.** Things move when you reach them, press them or point at them. Nothing loops.

## Color

- Set text in `ink` on `page`. Headlines are `ink` too.
- Put second-level text in `quiet`: descriptions, dates, the team’s part. It reads on `page` and on `tint`.
- Use `blue` for the “My part” mark, arrows, the focus ring, and one phrase in a headline.
- Fill the main button and the selected choice with `action`, and set their words in `on-action`. Under the pointer the button turns `action-hover`.
- Mark the team’s work, and “before” in a chart, with `team`. Never set text in it: it is too light to read.
- Draw the rules between things in `line`. When a line shows that something can be pressed or filled in, draw it in `ink`.
- Fill the space of a picture that is still loading with `tint`.
- Keep `error` for form errors, always with an icon and a sentence.
- Blue is the color of a thing, never a light. Nothing glows blue, and no blue falls on stone, on the floor or on a person.

The Lab is the one dark section. Put `data-theme="dark"` on it and every color follows. In the dark, `blue` and `action` are lighter, so marks and buttons still stand out.

## Type

Two families. **Inter Tight** is for everything you read. **IBM Plex Mono** is for facts that stand beside the content: numbers, dates and categories. It also sets the words in a bracket button.

- Use `text-hero` once, on the home page. Use `text-display` once on every other page.
- Then work down in order: `text-section`, `text-heading`, `text-title`.
- Give a section one `text-lead` paragraph at most. The rest is `text-body`.
- Set labels in `text-label`. CSS makes the capitals, so write the words in normal case. Screen readers then read words, not letters.
- Weight 600 is for headlines, 500 for buttons and for a word that matters, 400 for reading.
- The bigger the headline, the closer its letters: -0.03em at 28px, -0.055em at 112px. Leave text under 25px alone.
- Balance headlines, so no word is left alone on the last line. Keep a number with its unit and a day with its month.

Every size shrinks with the page. The samples in Typography show a 1440px page, and the last group shows the same headlines on a phone.

## Shape and space

- Corners are square. Only phone screenshots are rounded, with `radius-phone` and `radius-screen`. The status dot is round.
- Use the nine `space-` steps and nothing between them. Inside a group, use `space-4` to `space-16`. Between groups, use `space-24` to `space-64`.
- Let `section-gap` and `block-gap` set the space around sections. They shrink with the page.
- Anything you can press is at least `tap` high. A button is `control` high.

## Voice

Write the way JV talks about work: first person, short, and easy to check.

- Say what a thing does for the person who uses it. “Find a pickleball court in the Philippines, book it, and join tournaments.”
- Name the team first, then JV’s part. “Five developers. The player’s booking page is mostly a teammate’s.”
- Give the number before and after, and how it was measured. “17.9 seconds until the main content showed in a phone test. After the changes, 4.1.”
- Start a button with a verb: “Send message”, “Tell me about it”.
- When something is wrong, say what to do: “Add your email so I can reply.”
- End a headline that is a sentence with a period. A name gets none.
- No slogans, no “passionate” or “cutting-edge”, no exclamation marks, no emoji.

Only claim what the project’s history shows. If a fact is missing, ask for it, or leave the sentence out.

## Icons

There is one icon: the arrow. It means “this takes you somewhere”. It comes in three lengths: `arrow short` in a list, `arrow` in a button, `arrow long` beside a headline. When it leads to another site, it points up and out: `arrow out`. The only other sign is the circle in front of a form error.

Don’t add an icon set, emoji, or the logos of tools. Write the tool’s name.

## Use it in code

1. Load `tokens.css`, then `components/bundle.css`.
2. Wrap the page in `<div class="site">`. Sizes follow that wrapper, not the screen, so a component also works in a narrow column.
3. Load the two families: Inter Tight in 400, 500 and 600, and IBM Plex Mono in 500. A live site should serve its own copies.
4. Put `data-theme="dark"` on a section to make it dark.

Everything is plain HTML and CSS. Each component’s preview holds the markup to copy.
