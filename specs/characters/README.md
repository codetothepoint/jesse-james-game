# Characters

Status: Draft (2026-12-13)

Who appears in the game and what each person looks like: one file per character, `CH-nn` (see [../README.md](../README.md), Conventions). Every portrait, sprite and pose is made from these descriptions, so the same man looks the same in every level.

## Where the looks come from

The owner (2026-12-13): "Let's use historical references as a basis for the characters." Then: "Gather relevant historical photos for the whole cast and write the character descriptions accordingly. Let's not use the family photos for now." And: "Let's save all this stuff in the specs folder for reference."

So ([AR-25](../03-art-direction.md)):

- A character who was a real person is based on public-domain period photographs of him, kept in [refs/](refs/README.md) with their sources. These men died long ago and their photographs are public domain in the United States.
- Never the film's actors (G-02, AR-22, AR-23).
- Where no reliable photograph exists, the look comes from written descriptions and period dress (AR-24).
- Every line of a description says where it comes from: **Photo** (the reference photo in refs/), **Written** (the source named), **Costume** (the film's costume as recorded in AR-23 and the [period references](../03-art-direction.md#period-references)), or **Ours** (our design, period-checked).
- Every outfit is slightly worn or used (AR-27; the owner, 2026-12-13: "Everyone's outfits should be slightly worn or used").
- Hats and clothes stay as AR-23 and AR-24 set them: what was worn in Missouri about 1881, city hats rather than cowboy hats. A photo shows a man's face; most were taken in a studio without a hat.
- The owner's family photos (used for Bob's and Jesse's faces in P03 round 5) are set aside for now. They stay in the project's private folder and never enter this repository.

## The image set for each character

Made one character at a time, in this order, with Retro Diffusion (AR-26). The owner chose film-style dress over the photos' dress (2026-12-13: "Dress: film-style"). First tests: two portraits of Bob and a second round with a crumpled hat and worn clothes, 2026-12-13, in the [cast test samples](../../docs/samples/cast-tests/README.md). Bob's portrait was locked on 2026-12-13 and his set is in [app/assets/art/ch-01-bob/](../../app/assets/art/ch-01-bob/README.md). Jesse's portrait, the face of one test with the hat of the other, was locked the same day and his set is in [app/assets/art/ch-02-jesse/](../../app/assets/art/ch-02-jesse/README.md). Frank's second test portrait was locked the same day and his set is in [app/assets/art/ch-03-frank/](../../app/assets/art/ch-03-frank/README.md). Charley's first test portrait was locked the same day and his set is in [app/assets/art/ch-04-charley/](../../app/assets/art/ch-04-charley/README.md). Ed Miller's second test portrait, with a brown slouch hat added, was locked the same day and his set is in [app/assets/art/ch-05-ed-miller/](../../app/assets/art/ch-05-ed-miller/README.md). Dick Liddil's second test portrait was locked the same day, approving his blond hair, and his set is in [app/assets/art/ch-07-dick-liddil/](../../app/assets/art/ch-07-dick-liddil/README.md). Wood Hite's first test portrait was locked the same day and his set is in [app/assets/art/ch-06-wood-hite/](../../app/assets/art/ch-06-wood-hite/README.md). The telegraph operator's second test portrait was locked the same day and his set is in [app/assets/art/ch-08-telegraph-operator/](../../app/assets/art/ch-08-telegraph-operator/README.md), completing the cast.

1. **Description:** the character's file here.
2. **Portrait, 128 x 128 px:** head and shoulders, for title cards and cut scenes. Made with the reference photo as a reference image. The owner locks it before anything else is made.
3. **Turnaround at sprite size (about 48 to 64 px tall):** front, back and side views of the full figure, made with the locked portrait as the reference, with a rotate tool so the views agree (Retro Diffusion's rotate style; its exact name is checked when the work starts).
4. **Poses:** walking, kneeling, ladling and the rest, made in each level's own pass, only as that level needs them.

How the images are kept is set by AR-26 ([OQ-18](../open-questions.md), answered).

## The cast

| ID                                   | Character              | Who he is                                                | Levels                                                                   | Reference photo                   |
| ------------------------------------ | ---------------------- | -------------------------------------------------------- | ------------------------------------------------------------------------ | --------------------------------- |
| [CH-01](CH-01-bob-ford.md)           | Robert (Bob) Ford      | Jesse's killer, 20 in 1882                               | LV-03 (the player), LV-05, LV-08, LV-09 (his message); LV-01 (reflected) | Yes, 1882 to 1892                 |
| [CH-02](CH-02-jesse-james.md)        | Jesse James            | The outlaw, 34 in 1882                                   | LV-01, LV-02, LV-04 to LV-08                                             | Yes, 1882 (or 1876)               |
| [CH-03](CH-03-frank-james.md)        | Frank James            | Jesse's elder brother, 38 in 1881                        | LV-03, LV-04; LV-02 (proposed)                                           | Yes, 1883                         |
| [CH-04](CH-04-charley-ford.md)       | Charley Ford           | Bob's elder brother, 24 in 1881                          | LV-04                                                                    | Yes, before 1884                  |
| [CH-05](CH-05-ed-miller.md)          | Ed Miller              | A gang member Jesse visits, about 25 in 1881             | LV-06 (the player)                                                       | No reliable photo                 |
| [CH-06](CH-06-wood-hite.md)          | Wood Hite              | The James brothers' cousin, about 31 when killed in 1881 | LV-05 (only as a still shape; non-graphic, OQ-12)                        | No public-domain photo found      |
| [CH-07](CH-07-dick-liddil.md)        | Dick Liddil            | Gang member, 29 in 1881                                  | LV-05; proposed LV-04, LV-02                                             | Yes, but who it shows is in doubt |
| [CH-08](CH-08-telegraph-operator.md) | The telegraph operator | Fictional                                                | LV-09 (the player)                                                       | None (not a real person)          |

"Proposed" means the channel's draft cast placed him there; the level's own pass decides.

## Not in the cast yet

No designed level shows these people. Each gets a file if a level needs them.

- **Zee (Zerelda Mimms) James**, Jesse's wife: a public-domain photo of about 1898 exists (Wikimedia Commons, `File:Zerelda (Zee) Mimms James (cropped).jpg`, James Farm Museum). Her only mention is an unpicked level idea in [OQ-06](../open-questions.md).
- **Martha Bolton**, the widow whose house the snow burial follows: the intro may tell the shooting in title cards (OQ-12). No photo looked for.

## Sources read

Read 2026-12-13. Photo sources are in [refs/README.md](refs/README.md).

- Wikipedia: [Jesse James](https://en.wikipedia.org/wiki/Jesse_James), [Robert Ford (outlaw)](<https://en.wikipedia.org/wiki/Robert_Ford_(outlaw)>), [Frank James](https://en.wikipedia.org/wiki/Frank_James), [Charles Ford (outlaw)](<https://en.wikipedia.org/wiki/Charles_Ford_(outlaw)>), [Dick Liddil](https://en.wikipedia.org/wiki/Dick_Liddil), [Wood Hite](https://en.wikipedia.org/wiki/Wood_Hite), [Edward T. Miller (outlaw)](<https://en.wikipedia.org/wiki/Edward_T._Miller_(outlaw)>): dates of birth and death, and Wood Hite's description (citing Bill O'Neal).
- PBS American Experience, [Frank James](https://www.pbs.org/wgbh/americanexperience/features/james-frank): born 10 January 1843; "shy, studious, a lover of Shakespeare".
- History Hit, [10 facts about Jesse James](https://www.historyhit.com/facts-about-jesse-james/): the tip of a finger shot off while cleaning a pistol.
- HistoryNet, [Liddil rode beside the James brothers](https://historynet.com/liddil-rode-beside-james-brothers/): Liddil was "blond-haired"; he and Bob Ford killed Hite in December 1881.
- Legends of America, [Robert Woodson Hite](https://www.legendsofamerica.com/robert-woodson-hite/): the same description of Hite as Wikipedia; shows a photo labelled as Hite, with no source or date given, so it is not used.
