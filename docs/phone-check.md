# Phone check

The owner's check on each phone at the end of a pass, after the deploy. Record the device model, OS version, and pass or fail for each item in the pass file. Nothing else from the phone goes into the repository.

The pass file lists any extra items for that pass.

## Every pass

1. **Install.** Open `https://codetothepoint.github.io/jesse-james-game/` in Chrome (Android) or Safari (iPhone) and add it to the home screen. It opens full screen, with no browser bar.
2. **Sharp pixels.** The game screen is centred on the dark housing, and its pixels look square and crisp, not blurry.
3. **Tap.** Taps land where you touch.
4. **Offline.** Turn on airplane mode, close the game fully, and open it from the home screen. It starts and plays. Turn airplane mode off.
5. **Update.** After a new deploy: open the game and leave it on the first card without tapping for about 15 seconds. It reloads once, onto the new version (A-03). Or leave it on the main menu, switch to another app, then come back.
6. **Sideways.** Hold the phone sideways: the game shows as large as a whole-number scale allows, centred on black, with no prompt to turn it. Turn it upright: the same landscape screen shows smaller, letterboxed across the phone's width, and play carries on where it was, not reset or paused ([A-02](../specs/06-architecture.md), [ADR-0005](../specs/adr/0005-landscape.md)).
