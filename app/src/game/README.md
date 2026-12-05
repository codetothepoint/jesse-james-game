# Game

Scenes and the rules the spec describes. Imports only `game/` and `engine/`, so everything here runs in Node tests.

| File                        | What                                                                       |
| --------------------------- | -------------------------------------------------------------------------- |
| `scene.ts`                  | The `Scene` interface: `update`, `draw`, `tap`                             |
| `placeholder.ts`            | Pass 0 placeholder scene; replaced in Pass 1                               |
| `screen.ts`                 | The screen size in game pixels (G-06)                                      |
| [`art/`](art/README.md)     | The parlour's pixel art (specs/03-art-direction.md)                        |
| [`music/`](music/README.md) | The two pieces as scores ([specs/04-audio.md](../../../specs/04-audio.md)) |

Each scene file names the feature spec it implements ([specs/features/](../../../specs/features/README.md)).
