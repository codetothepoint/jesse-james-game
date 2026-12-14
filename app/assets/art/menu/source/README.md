# Where the menu's repainted scene came from

The menu's scene was repainted on 2026-12-14 after the owner's feedback (AR-32). These files are its record (AR-26); the game does not read them.

| File                | Holds                                                                                                                                                                                                                                                                                                                   |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `collage.py`        | The rough collage made from the earlier `wide.png` (git `56ac623`, saved as `wide-2026-12-13.png` to run it): rails and dust taken out, open prairie below the horizon, the sky's seam blended, the train and horses moved 14 px left and the depot 14 px right, Jesse untouched. Its output was then cut to 40 colours |
| `repaint-input.png` | That collage, 512 x 256 in 40 colours: the input image of the repaint request in [`../wide.json`](../wide.json)                                                                                                                                                                                                         |
