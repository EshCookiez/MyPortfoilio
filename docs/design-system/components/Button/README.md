Starts something: sends, plays, or takes you to another page.

| Kind | Class | Use it for |
|---|---|---|
| Solid | `button` | The one action that matters most in a section: Send message, Play it here, Visit homes.ph |
| Solid, full width | `button wide` | The same, at the bottom of a column |
| Solid, small | `button small` | The same, in a card, beside the way to its page |
| Bracket | `bracket` | Going to another place: View work, All work, Résumé |

One solid button on a screen. If two actions compete, one of them is a bracket or a link.

**To another site.** The arrow points up and out of the page. If people can use the product, its page has a solid button to it twice: at the top, and again under What’s next, for those who read to the end. The code gets a bracket. Only a site that opens gets a button, so try it before you add one.

| State | What you see |
|---|---|
| Hover | Solid turns `action-hover`. The bracket’s corners close into a line above and below. The arrow moves 4px. 200 ms |
| Focus | A 2px `blue` ring, 3px outside |
| Pressed | Moves down 2px. 100 ms |
| Sending | “Sending…”, no arrow. The width stays the same, and a second press does nothing |

There is no disabled look. If something is missing, the button still works and the form says what to add.

**Properties.** `kind`: solid, bracket. `href` or `onClick`. `busy`: true, false. `wide`: true, false. `small`: true, false.

**Accessibility.** An `<a>` when it goes somewhere, a `<button>` when it does something. `control` (52px) high. A border appears in Windows high contrast. The arrow is hidden from screen readers.

**Words.** A verb first, then the thing: “Send message”, not “Submit”.
