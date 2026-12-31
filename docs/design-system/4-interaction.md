# Interaction and accessibility

Everything works with a mouse, a finger, a keyboard and a screen reader.

## States

| State | Rule |
|---|---|
| Rest | You can see that it can be pressed: it is filled, framed or underlined, or it has an arrow |
| Hover | The color changes in 200 ms. Only on devices that have a pointer |
| Focus | A 2px `blue` ring, 3px outside. A box you write in gets a 2px `blue` edge |
| Pressed | A button goes down 2px |
| Selected | Filled with `action` |
| Busy | The words change to “Sending…”, the width stays, and a second press does nothing |
| Error | An icon, a sentence that says what to do, and an `error` edge |

There is no disabled look. A button that can’t work yet explains why when you press it.

Nothing is only on hover. The note over a chart repeats what the table below it says.

## Keyboard

- The first stop is “Skip to content”.
- The order is the order you read in.
- A group of choices is one stop. The arrow keys move inside it.
- Escape closes the menu, and stops a game.
- An object in 3D is one stop. Enter sends it around once, and the arrow keys turn it.
- When a form has a mistake, the cursor goes to the first one.
- A picture that leads to the same place as the title beside it is not a stop.

## Touch

Anything you can press is at least `tap` (44px) high. The one exception is a link inside a sentence.

A finger that goes sideways over an object turns it. One that goes up or down scrolls the page, as it does everywhere else.

## Reading

- One `<h1>` on a page. Headings go down one level at a time.
- The parts of a page are marked: header, main, sections with a name, footer.
- What happens after you press Send is announced without moving you.
- Color never says something alone. “My part” is also written, and an error has an icon.

## Contrast

Text needs 4.5 to 1. Marks and the edges of controls need 3 to 1. Measured from the tokens, in both themes:

| Pair | Used for | Page | Lab | Needs |
|---|---|---|---|---|
| `ink` on `page` | Text | 17.7 | 16.6 | 4.5 |
| `quiet` on `page` | Second-level text | 5.7 | 9.5 | 4.5 |
| `ink` on `field` | What you write in a box, and the choices | 20.0 | 14.7 | 4.5 |
| `quiet` on `field` | The example in an empty box | 6.4 | 8.4 | 4.5 |
| `error` on `field` | The edge of a box with a mistake | 6.5 | 8.1 | 3 |
| `team` on `field` | The edge of a box | 3.9 | 4.3 | 3 |
| `blue` on `field` | The edge of the box you are in | 7.6 | 5.9 | 3 |
| `blue` on `page` | Blue words, marks, arrows, the focus ring | 6.8 | 6.7 | 4.5 |
| `on-action` on `action` | Words on a solid button | 7.6 | 6.0 | 4.5 |
| `on-action` on `action-hover` | The same, under the pointer | 10.9 | 4.8 | 4.5 |
| `error` on `page` | A form error | 5.8 | 9.2 | 4.5 |
| `page` on `ink` | The note over a chart | 17.7 | 16.6 | 4.5 |
| `team` on `page` | The team’s square and bar | 3.5 | 4.8 | 3 |
| `action` on `page` | The edge of a solid button | 6.8 | 3.1 | 3 |

`line` and `tint` are not in the table on purpose. They are quiet decoration, and nothing depends on seeing them.

## Bigger text, more contrast

- At 200% zoom the page turns into its medium or small layout. Nothing is cut off.
- In Windows high contrast mode the page uses the system’s colors. Buttons get a border and the focused field gets a frame. The team’s marks and bars become outlines, and JV’s stay filled.
