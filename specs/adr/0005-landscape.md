# ADR-0005 Landscape screen

Status: Accepted (2026-12-06, by the owner): the game is landscape. The screen size below is proposed with it; the owner may change it. Built in P02 ([P02-W1](../passes/P02-game-frame.md)); the upright view is [06-architecture.md](../06-architecture.md) A-02.

## Context

- The owner (2026-12-06): "Let's commit to a landscape form factor."
- Pass 1 is built portrait: a 180 x 320 framebuffer ([ADR-0001](0001-app-stack.md), G-06, AR-01), with every scene laid out for it, and a web app manifest that asks for portrait.
- The whole game is levels between cut scenes ([02-game-flow.md](../02-game-flow.md), The whole game). Action levels and filmic cut scenes suit a wide screen, as the film itself does.
- Phones in landscape are about 19.5 : 9 to 20 : 9; tablets nearer 4 : 3. A home-screen web app can ask for an orientation, and Android honours it once installed; iPhone does not lock a home-screen web app's orientation, so the game must handle a phone held upright.

## Decision

- **Landscape.** The game is played with the phone held sideways. Every screen is laid out for landscape.
- **Screen size (proposed): 320 x 180 game pixels.** The same pixels as Pass 1 turned on their side, 16 : 9, so the spike's pixel scale, fonts and art carry over. Still enlarged by whole numbers and letterboxed on the housing colour (G-06; ADR-0001 otherwise stands). On a 20 : 9 phone the screen fills the height, with housing at the sides.
- **Manifest:** `orientation: 'landscape'`, display mode `fullscreen` as before.
- **Held upright:** what the game shows on a phone held upright (for example the landscape screen letterboxed small, or a screen that asks to turn the phone) is specified in the pass that does this work, with any words in [05-text.md](../05-text.md). It never loses the player's place.

This replaces the portrait screen and portrait orientation in ADR-0001. The rest of ADR-0001 stands.

## Alternatives considered

- **Keep portrait.** The owner chose landscape.
- **A wider screen (for example 384 x 180 or 400 x 180) to fill a 20 : 9 phone.** Fills more of a modern phone, but tablets and older phones letterbox more, and every layout gets wider than the art was drawn for. 16 : 9 is the middle of the shapes the game meets; a wider screen can replace it in a later ADR if the phone check shows the side bars bother the owner.
- **A bigger framebuffer (for example 480 x 270).** More detail, but fatter fonts and art no longer match the spike the owner liked, and each frame costs more on a phone.

## Consequences

- **The build no longer matches the spec.** Until the landscape work lands, the game on `main` is Pass 1's portrait build. That work is the first part of [P02](../passes/P02-game-frame.md) and does not wait on P02's open questions: it changes the screen size, the manifest, and the layout of every P01 screen (title, the parlour, the cards, the ending and the credits), and the browser tests' phone profiles turn sideways.
- **Every P01 spec with positions is rewritten for 320 x 180:** G-06, AR-01 and the coordinates in [03-art-direction.md](../03-art-direction.md), [F01](../features/F01-title.md) to [F04](../features/F04-ending.md). The parlour scene is recomposed for a wide frame (the picture, the glass and Robert Ford, the sofa, the arm), so its art spec changes most.
- The [phone check](../../docs/phone-check.md)'s landscape item becomes a check that the game plays sideways, and how it behaves held upright.
- Every level and cut scene from now on is designed for 320 x 180.
