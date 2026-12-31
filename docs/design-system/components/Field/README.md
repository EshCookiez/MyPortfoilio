One question, one box to answer in, and room for one message.

| State | What you see |
|---|---|
| Empty | The label above a light box with a 1px `team` edge. It looks like a box, so nobody has to guess where to write |
| Empty, with an example | Only in a box for a long answer. It starts with “For example”, is in `quiet`, and goes away with the first letter. Three lines at most on a small phone |
| Hover | The edge turns `blue` |
| Focus | The edge turns `blue` and 2px thick |
| Error | The edge turns `error` and 2px thick. An icon and a sentence appear below |

The label is as large as the text around it, and never moves or shrinks. An example never takes its place: the question stays above the box while you write. Space for the message is always there, so nothing jumps when it appears. A long answer starts with three lines, and the box grows with it.

**When it speaks.** Only after you press Send, never while you type. The message goes away as soon as you change the answer.

**Properties.** `label`, `name`, `type`: text, email, long. `autocomplete`, `value`, `error`, `example`.

**Accessibility.** The label is a real `<label>`. The message is tied to the field with `aria-describedby`, and `aria-invalid` marks it. An error is always an icon and words, never color alone. In Windows high contrast the focused field gets an outline.

**Words.** Say what to do: “Add your email so I can reply.” Not “Invalid input”.
