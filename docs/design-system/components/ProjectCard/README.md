Introduces a project and says, before anything else, what the team built and what JV built.

| Part | Rule |
|---|---|
| Name and kind | `text-heading`, then a `text-label` |
| Description | One sentence about what the product does for its users. Two lines at most |
| Picture | The real product, standing in a gray room with one blue object |
| Team | Gray square, `quiet` text. Says who else worked on it, or what is a teammate’s |
| My part | Blue square, `ink` text. Only things found in the project’s commit history |
| Tools | `text-label`, at most five |
| Links | “Read the case study”. If people can use the product, a small solid button to it. If the code is public, a link to it |

Two cards share a row: seven columns and five, then five and seven. Under 1120px they stack.

**When you see it,** the picture sets itself up: its screens lie on their backs, and stand up one after the other. The blue object drops in last. After two seconds it is exactly the picture. For this, a picture has layers: the empty room, each screen, the blue object and the shadows. `docs/design-preview/models/open-layers.py` cuts them.

**Hover** on the picture or the title makes the picture grow 3%, inside its frame.

**Press** it, and the picture grows into the top of the case study, in 350 ms.

**Accessibility.** The title and “Read the case study” are links. The picture is a third way in for the mouse only.

**Don’t** leave out Team. If JV built it alone, say so there.
