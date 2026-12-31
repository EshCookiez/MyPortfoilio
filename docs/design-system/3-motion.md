# Motion

Everything opens, by itself, as soon as you see it.

The page starts closed: a laptop with its lid down, a folded phone, gray stone without its blue part, titles lying flat on their lines. When one of them comes into view, it opens. You only have to look. It says the same as the words do: you bring something that is still closed, and JV opens it.

A move earns its place by doing one of five jobs. If it does none of them, take it out.

1. It answers you: this can be pressed, this was pressed.
2. It shows what changed.
3. It shows where you are, and where you went.
4. It brings in what comes next, and sets apart what matters.
5. It shows what JV adds.

## The rules of opening

- **Wherever you stop, something opens.** Every part of every page has a move of its own.
- **It plays by itself.** A move starts when you see enough of the thing, and plays to its end. Your scroll only brings you there. It doesn’t push a move, hold it or turn it back.
- **It takes its time, and then it rests.** A title takes about a second, a picture two, an object in 3D up to four. Nothing takes five, and nothing repeats while you look at it.
- **It waits for you.** What is further down waits until you get there. A page in a tab behind this one waits until you come to it.
- **One after the other.** Things that come into view together start a tenth of a second apart.
- **Once is enough.** Words and pictures open once and stay open. An object in 3D closes when it is out of view, and opens again when you come back.
- **It opens like the real thing.** A lid turns on its hinge, tips over a little and settles. A phone unfolds. A row hangs from the line above it. Nothing just fades in from below: that says nothing about the thing itself.
- **What is inside is there at once.** A laptop opens, and the app is already on its screen. No dark screen first, no blue one, no flash.
- **Nothing glows.** A thing that opens throws a gray shadow. Its blue part stays as blue as it is, and shines on nothing.
- **Gray first, blue last.** The blue part comes at the end, because it is the part JV adds.

## What opens

| Where | What happens | In seconds |
|---|---|---|
| The hero | When the home page opens, the portrait rises from behind its lower edge, the ribbon opens out from behind the head and turns into place, and the last word of the headline turns blue | 1.6 |
| A title | Stands up from its line, like the lid of a laptop. So do the names of the projects | 0.9 |
| Websites and web apps | A stone laptop opens, with PicklePlay’s home page on its screen | 3 |
| Mobile apps | A folded phone jumps up, spins, flips open in the air and lands on its base, with three screens of FitQuest one after the other | 4.2 |
| APIs and integrations | A block of stone comes apart, and shows the three blue rods inside | 2.4 |
| Internal tools | A small blue gear slides in, and the big one turns | 3.2 |
| Testing and speed | An arch has slumped. The blue stone gets up from the floor and drops into the gap, and the arch stands | 3 |
| Yours | An idea, still only blue lines, comes up out of the stone. It is a box, and it opens | 2.8 |
| The picture of a project | Its screens stand up, one after the other. The blue object drops in last. The picture at the top of a case study does the same | 2.1 |
| Screenshots of an app | The phones are folded, with their back to you. They swing around and flip open, with the app on the screen | 1.7 |
| A list or a table | Each row hangs from its line, and swings until it rests | 1.1 |
| Words you came to read | They darken, one after the other | 1.9 |
| The part JV did | Turns from the gray of the team to blue | 1.4 |
| A bar in a chart | Grows to its length: first how it was, then how it is | 1.3 |
| The Lab | Opens to the full width of the page. Its pictures open from a line | 1.1 |
| Contact | The laptop opens under the question, with a drawing of what you want to build on its screen. Choose something else, and the drawing changes | 3 |
| The form | Each question stands up from its box, and what you can choose stands up one by one | 0.9 |
| The screen of the website builder | Opens from a line | 1.1 |
| The squat counter | The figure does one squat, and the app counts it. Move the slider or press the button, and it is yours | 2.2 |
| The last line of a page | Swings down | 1.1 |

One thing goes along with your scroll: the blue line on the left edge. It shows how far you are.

## What answers you

| Move | When | What happens | Time |
|---|---|---|---|
| Press | You press a button | It goes down 2px | `time-press`, 100 ms |
| Answer | The pointer is on something you can press | The color changes, a bracket’s corners close, the arrow moves 4px | `time-state`, 200 ms |
| Closer | The pointer is on a project | Its picture grows by 3%, inside its frame | `time-fit`, 600 ms |
| Pull | The mouse comes within 24px of View work or Send message | The button leans toward it, up to 6px | `time-state`, 200 ms |
| Swap | You choose something else | A picture or a number fades into the next one, in the same place | `time-swap`, 350 ms |
| Glide | You press a link to another part of the same page | The page moves there: quick to leave, gentle to arrive. The link is marked at once. What it passes stays closed, and what it leads to opens when you are there. Your wheel, your finger or a key takes over at any moment. With less motion it is there at once | 0.8 to 1.4 s, by distance |
| Roll | The pointer is on the cookie | It rolls 6px, and back | `time-swap`, 350 ms |
| Grow | You open a case study | The project’s picture grows into the top of the next page. It is open, and stays open | `time-swap`, 350 ms |
| Depth | The mouse moves over the hero | The portrait and the ribbon drift apart, by up to 8px each. The ribbon also turns toward the mouse, by up to 8 degrees | `time-fit`, 600 ms |
| Look | The mouse moves over an object in 3D | You see it from a little more to the side, by up to 4 degrees | A tenth of a second behind |
| Turn | You drag an object in 3D, with the mouse or a finger | It turns with you, as if it stood on a turntable. When you let go it turns on a little, gets slower, and stays the way you left it. The ribbon in the hero turns too, and swings back | With your hand |
| Once around | You click an object, or press an arrow key on it | It goes around once, or turns a bit | About 2 s for a whole turn |

These have one curve: `ease-fit`. It leaves quickly and arrives gently, without a swing. Their distances are small, 2 to 8px. Only what opens may go a little too far and settle, because it has weight.

## What stays yours

- **The scroll.** It is the browser’s own: not slowed, not turned sideways. Nothing holds the page while a move plays. The page only moves by itself when you press a link to another part of it.
- **The headline.** It is there from the first moment. It is what most people come for.
- **The pointer.** No custom cursor and no trail. Over an object it is the open hand your system has for things you can drag.
- **The quiet.** No loops, no slideshows, no numbers counting up. When everything you see is open, the page is still.

## Nothing waits for a move

Open is the normal state. A move only starts *from* somewhere else. When a page loads, all of it opens, and then a script closes again what nobody has seen yet, also when it comes late. If that script fails, or never runs, everything is simply open. With the keyboard, whatever you reach is open at once.

## Reduced motion

If your system asks for less motion, everything is open from the start. The titles stand, the phones are open, and each object is a picture of its last moment. Colors still change, at once.

## How it is built

**On the page.** The styles say what each thing does, and for how long. One small script keeps what you can’t see yet closed, and starts it when you see it. It uses what the browser has for this, and no library.

**In 3D.** There are six objects. Blender works out 49 moments of each move, with real light and shadow, and saves them as a recording. A small player on the page draws the moments in between, and only while something moves. A recording loads when you are a little less than a window away. Once you are as far past it, it is put away again. There is no 3D library.

**Under your hand.** Two small scripts do Pull and Depth. The browser’s own page transitions do Grow.

## Where a move can’t run

| Where | What you get |
|---|---|
| A phone or a tablet, without a mouse | No Pull, no Depth and no Look. The ribbon is a picture. Everything else opens |
| A slow connection | A picture opens when all its parts are there, or after three seconds. If an object in 3D takes longer than two, you see a picture of it until it comes, and then it is open |
| A browser without 3D, or one that would draw it slowly, or data saver | Pictures of the finished objects |
| Paper | The page, open |
| Safari, and every browser on an iPhone, until Grow has been tried on a real one | The next page opens at once |
| A slow phone | An object in 3D draws fewer pictures, but it takes no longer |
| Scripts that never arrive | Everything opens as soon as the page is there. The objects in 3D are pictures |
