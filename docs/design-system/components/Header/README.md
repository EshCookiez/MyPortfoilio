Shows whose site this is, the five places you can go, and that JV is open to work.

| Width | What changes |
|---|---|
| Large | Logo, five links, status line. The line beside the logo is a third of the way across, the same line the columns below use |
| Under 1300px | The status line goes |
| Up to 736px | The links move into a menu. The status line sits at the bottom of it |

**Where you are.** A 2px `blue` piece sits on the header’s own line, under the current page. On the home page it follows the section you are reading.

**When you scroll.** The header stays at the top. Over the hero it is see-through, so the head in the portrait can rise above the line. After that it is solid `page`.

**The menu.** Opens under the header, closes with Close or Escape, and puts you back on the button.

**Accessibility.** The first thing Tab reaches is “Skip to content”. The current page is marked with `aria-current`, not only with color. The menu button says whether it is open.
