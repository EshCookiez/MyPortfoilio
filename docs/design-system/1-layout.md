# Layout

Twelve columns inside one ruled frame. The lines stay visible, so you can see how the page is put together.

## The frame

- At most `frame` wide (1332px) and centered. The space outside it is `frame-margin`: 54px on a 1440px page, 15px on a phone.
- A 1px `line` runs down both sides, through the header and the footer.
- Columns touch. The line between two columns separates them, and text stays `space-32` from a line, or `space-20` on a phone.

## The splits

Every split lands on the same twelve lines, so a line in one section carries on in the next.

| Columns | Used for |
|---|---|
| 4 and 8 | The header, and every section of a case study |
| 7 and 5 | Section heads, the first two projects, the Lab, the 404 page |
| 5 and 7 | The next two projects, About, the squat counter, and Contact: the question, then the form |
| 4, 4 and 4 | Capabilities, challenges, lists |
| 3, 3, 3 and 3 | The facts at the top of a case study |
| 3, 4, 3 and 2 | A row on All work: picture, name, JV’s part, year |

## Four widths

| Width | What changes |
|---|---|
| Large, over 1120px | The layout as listed above |
| Medium, 861 to 1120px | Projects and games take the full width, one under the other, and a project shows its whole picture. Capabilities and facts stand two by two |
| Tablet, 737 to 860px | The same columns, with 24px beside the lines instead of 32. The rows on All work and the habits go into one column |
| Small, up to 736px | One column. The links move into the menu, the hero’s picture goes under its words, and the contact form under its question |

The page follows its own width, not the screen’s. The status line in the header is the one exception: it needs 1300px. In a narrower window you still read it in Contact, and on a phone also in the menu.

The limits are set in rem. When someone makes their browser’s text bigger, the page moves to the next smaller layout, so nothing is cut off.

**Low windows.** A phone held sideways is wide but low. There the header is 56px high, and no object or picture is higher than the window. The laptop and the phone in 3D fill a normal window, but never more than 920px.

Nothing scrolls sideways from 300 to 2560px, except a wide table, inside its own box.

## Space

| Between | Use |
|---|---|
| A label and what it names | `space-4` or `space-8` |
| A mark and its text, two choices, two rows | `space-12` or `space-16` |
| Blocks in one part, two columns | `space-24` or `space-32` |
| Groups in one section | `space-48` |
| A page title and what surrounds it | `space-64` |
| Two sections of the home page | `section-gap`, 52 to 104px |
| Two sections of a case study | `block-gap`, 48 to 80px |

## Order

Words come first and the picture second, also in the code. On a phone, where everything is one column, you know what you are looking at before you see it.
