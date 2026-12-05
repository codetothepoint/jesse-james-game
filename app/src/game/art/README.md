# Art

The parlour, drawn pixel by pixel from code ([specs/03-art-direction.md](../../../../specs/03-art-direction.md)). The look follows the spike's stills (`docs/prior-art/spike/stills/`).

| File            | What                                                                                  |
| --------------- | ------------------------------------------------------------------------------------- |
| `palette.ts`    | AR-04 ramps and single colours                                                        |
| `light.ts`      | AR-03 window light: `lightAt()`, and small easing helpers                             |
| `wall.ts`       | AR-05 moulding, wallpaper, chair rail and wainscot; drawn once                        |
| `painting.ts`   | AR-06 the picture upright as a sprite: gilt frame, landscape, horse, varnish          |
| `picture.ts`    | F02-R2, F02-R7: hanging and turning about the nail, the tap test, shadow, wire, glass |
| `reflection.ts` | AR-07 the room behind the player and Robert Ford's silhouette, in screen space        |
| `ford.ts`       | F02-R11 his 34 s loop                                                                 |
| `dust.ts`       | AR-08 motes                                                                           |
| `arm.ts`        | AR-09 your hand and sleeve                                                            |
| `parlour.ts`    | F02-R1 the whole room, back to front                                                  |

Tests: `tests/unit/parlour.test.ts`.
