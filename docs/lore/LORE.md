# The world of Kingdom Heights

The rules every Royals Arcade game follows, so the games feel like one world. This is a **draft**. The first section is decided. Everything after it is a proposal until it's marked as decided.

## Decided

1. **Every animal is somebody.** Animals think, talk, walk on two legs and wear clothes. Nobody is a pet, livestock or a meal.
2. **There are no humans.** There never were any, so there are no ruins, portraits or legends of them either.
3. **Food comes from croplings**, creatures that are half bug, half fruit or vegetable. They're farmed, harvested and eaten.
4. **Monsters stay as they are.** The bats, moles, wolves, goblins, skeletons, golems, dragons and bosses keep their art and names.

Already in place from [Keys of the Kingdom](../keys-of-the-kingdom/design.md) and kept: Leo and his parents, Sir Barnabas the bear, Willa the barn owl, Toby the badger, Sterling the fox, the Bramble Boars, and King Aldric, the wise old eagle who rules Kingdom Heights.

## The story behind it all

> Long ago, before there was a castle, there was the Hungry Winter. The big folk eyed the small folk, the small folk hid from the big folk, and nobody slept well.
>
> Then, on the first morning of spring, a lamb found something wriggling up through the snow. It had six legs, two leaves, and a strawberry for a back. The lamb followed it for weeks. Then one day it stopped, tucked in its legs and turned a deep, ripe red. The lamb took a bite. It was delicious.
>
> The lamb could have kept it a secret. Instead the lamb carried the rest to the hungriest creature in the valley, who was a lion, and they shared it.
>
> That was the First Harvest. They planted the seeds, and by the next summer there were croplings in every field and supper on every table. The lion and the lamb made a promise in front of the whole valley: *Folk are never food.* They built a castle on the hill so that everyone would remember. The crown on its flag has kept that promise ever since.

This gives the arcade three things:

- **A reason lions and lambs are friends.** Leo and the lamb are the promise, walking around.
- **A reason for the knights.** They guard the promise.
- **A holiday.** The Harvest Fair in The Great Goose Chase is the day the First Harvest is remembered.

## Folk

"Folk" is the word for everybody: lions, owls, sheep, geese, turtles, mice. Use *folk*, *neighbor*, *villager* or *everyone*. *Somebody* and *nobody* are fine. Avoid *human*, *man*, *woman*, *mankind*.

- **They stand on two legs and wear something**, even if it's only a scarf. Birds use their wings as arms, and owls may still fly.
- **They keep what makes them that animal.** Hedgehogs are prickly, tortoises are slow, and baby birds hatch from eggs. A hatching is a birthday party.
- **What an animal eats in real life doesn't matter here.** Lions, foxes and owls eat at the same table as mice and lambs.
- **Nobody eats anybody, rides anybody, pens anybody up, or takes anybody's wool, milk or eggs.** That's what croplings are for.

## Croplings

![First sketches of twelve croplings](croplings-sketch.jpg)

**Croplings** are what this world farms and eats: half bug, half fruit or vegetable.

**How they grow**

1. **Sprout.** A cropling grows from a seed. It pushes up out of the soil in spring and pulls its legs free.
2. **Wander.** It walks, hops or flies around the field all summer, soaking up the sun. This is why farms need fences, and farmers need to count.
3. **Ripen.** When it's ready it settles down, tucks in its legs and goes still. From then on it's a crop, like any pumpkin in a patch.
4. **Harvest.** Farmers gather the ripe ones, and cooks turn them into pies, soups, bread and jam. The seeds are saved and planted again.

**What they are and aren't**

- **They're closer to plants than to folk.** They don't talk, think, plan or have names, and they don't feel fear or pain. A cropling follows the sun the way a sunflower does.
- **They look like it, too.** Plain bead eyes, no smiles, no eyebrows, no expressions, no clothes. If one looks like a friend, it's drawn wrong.
- **How to tell them apart at a glance:** two legs, clothes and a face with feelings means it's somebody. Six or more legs and some leaves means it's a cropling.
- **A few are kept working as well as eaten.** Cottonmoths are combed for fluff, Cocobeetles give milk, Glowpeppers light lanterns, and Gourdhorns pull carts.
- **Plain plants still grow.** Trees, apples, acorns, wheat and flowers are ordinary.

**What the games show.** Show the field, the harvest, the basket and the finished dish. Don't show a cropling being chased to be eaten, cut up, cooked or bitten while it's still moving.

| Cropling | Made of | Becomes | Replaces | Good for teaching |
|---|---|---|---|---|
| **Cornipede** | corn + centipede | corn, flour and bread | | rows and times tables |
| **Peapillar** | pea pod + caterpillar | peas, always ten to a pod | | tens and ones |
| **Ladyberry** | strawberry + ladybug | berries and jam | | doubles and halves |
| **Rollymelon** | watermelon + pill bug | melon slices | pigs in pens | fractions |
| **Bumblebeet** | beet + bumblebee | sugar and syrup | honey bees | maps and directions |
| **Leekhopper** | leek + grasshopper | leek soup | goats in pens | skip counting on a number line |
| **Cottonmoth** | cotton + moth | cotton for cloth | sheep and wool | weight and measuring |
| **Eggplant Ant** | eggplant + ant | roast eggplant, and "eggs" for baking | geese in pens | patterns, odd and even |
| **Cocobeetle** | coconut + beetle | coconut, milk, butter and cheese | cows | cups and liters |
| **Cukeskater** | cucumber + pond skater | pond cucumbers and pickles | fish | speed and distance |
| **Gourdhorn** | pumpkin + rhino beetle | pumpkin pie, and it pulls carts | ponies | big numbers |
| **Glowpepper** | chili pepper + firefly | spice, and light for lanterns | | on, off and codes |

**Painted so far:** the Cottonmoth, Leekhopper, Rollymelon, Gourdhorn and Eggplant Ant. `docs/art-brief/cut/croplings.py` paints their bodies, heads and wings into `dist/assets/croplings/`. `dist/croplings.mjs` draws their legs, hip to knee to foot, and moves them, so any game can use `cropling(c, 'gourdhorn', x, y, size, {t})`, and `patrol('gourdhorn', size, span, t)` to have one wander to and fro in a pen. `docs/art-brief/check-croplings.mjs` makes sure their feet don't slide.

**Keep it our own.** The 2020 game *Bugsnax* is about creatures that are half bug, half snack, and its characters eat them. Now that croplings are eaten too, the two ideas sit closer together, so these differences matter:

- Croplings are **farm crops**: raw fruit and vegetables only, never creatures made of snacks, cooked dishes or packaged food.
- They're **grown and harvested**, never hunted, trapped or caught.
- They have **no faces with feelings, no voices and no names of their own**.
- **Eating one never changes the eater.**
- None of that game's names or looks.

"Croplings" didn't turn up as another game, book or cartoon in a quick web search. That isn't a trademark check.

## From farm animals to folk

![First sketches of the lamb, sheep, goat, pig, pony, goose, goslings and fox as folk](folk-sketch.jpg)

| Now | Becomes |
|---|---|
| The lamb: four legs, says "Baa!", locked in cages | **Dot**, a small, brave page in a blue tunic. Dot was the littlest one Leo carried off the ledge in the storm, and has followed him ever since. Dot talks, has ideas, and sometimes does the rescuing. |
| The lambs Leo feeds and herds in Keys of the Kingdom | Leo's schoolmates at Meadowbrook: **Clover** (green tunic), **Sunny** (gold), **Plum** (purple) and Dot. Leo looks out for them before he becomes a page. |
| Sheep in a pen | **Miss Fleece**, their teacher |
| Goat in a pen | **Old Gruffin**, the mountain guide |
| Pig in a pen | **Cook Truffle**, the castle cook |
| Pony in a paddock | **Postmaster Clip**, head of the Royal Post |
| Marigold, a golden goose missing from her pen | **Marigold**, who runs the Harvest Fair and vanishes the day before it |
| The goslings | Marigold's five little ones, in bibs |
| Fennel, a fox on four paws | **Fennel**, a shy neighbor in a green scarf who does kind things in secret |

Four villagers keep their pictures and get a new job title:

| Now | Becomes |
|---|---|
| Goatherd Nell (rabbit) | **Hopperherd Nell**, who keeps Leekhoppers |
| Fishmonger Finn (otter) | **Pondkeeper Finn**, who keeps Cukeskaters |
| Farmer Bramble, Old Tom, Little Pip | The same names, now keeping Cottonmoths, Rollymelons and Eggplant Ants |
| Stablemaster Quill | The same name, now looking after Gourdhorns |

## What changes in each game

**Done:** the lamb is Dot in every game. Dot walks on two legs, wears clothes, talks and shows how Dot feels. The pictures live in `dist/assets/crew/` and the joints in `dist/dot-skin.mjs` ([how Dot is built](../art-brief/LEO.md#his-friends)).

- **The Clockwork Workshop:** Dot walks home to a front door, not a barn. The wolf is a monster, so it stays.
- **Castle Climb, Royal Orders and The Jester's Mix-up:** "Free the lamb" is now "Rescue Dot", and the birdcage is a locked tower room.
- **Keys of the Kingdom, Chapter 1:** Clover, Sunny, Plum and Dot are Leo's schoolmates, and they speak in words. The knights march in with Sir Barnabas in front.
- **Royal Codebreaker:** the code word LAMB is now PAGE, and "SAVE THE LAMB" is now "DOT HAS A PLAN".
- **Library covers:** The Clockwork Workshop, The Cloud Isles, The Sleeping City and The Great Goose Chase show Dot.

**Done:** The Great Goose Chase. Fennel, Marigold and the goslings walk on two legs, wear clothes and show how they feel. The pictures live in `dist/assets/crew/` and the way they move in `dist/goose-folk.mjs` ([how they're built](../art-brief/LEO.md#his-friends)).

- **The story:** Marigold runs the Harvest Fair. She's missing from her cottage, not a pen, and nobody took her: her eggs began to wobble while she was fetching the fair flags. Fennel is a shy neighbor who brought her everything she needed.
- **The river:** a Cukeskater glides across where a fish used to jump. It's the first cropling in a game.
- **The garden:** the scarecrow looked human, so it's now the fair's straw lion. The straw Fennel borrows is its mane.
- **The library cover** shows Fennel hurrying away with his lantern.

**Done:** Leo's Letter Run and Royal Codebreaker.

- **The fields beside the road** have wandering croplings where a sheep, goat, pig, pony and goose used to stand: a Cottonmoth, a Leekhopper, a Rollymelon, a Gourdhorn and an Eggplant Ant.
- **Market Street** has Hopperherd Nell and Pondkeeper Finn. Finn & Pip sell pickles, Nell sells leeks, and Stablemaster Quill brags about Gourdhorns.
- **Sentences to type:** nobody rides a tiger, owls don't hunt, and the cat knits. `docs/letter-run/check-letters.mjs` now stops lines like those.
- **Royal Codebreaker:** the code word HORSE is now TORCH, and "FEED THE OWL" is now "MEET THE OWL".

**Done:** Royal Architect. The math is exactly the same: every day gives the same numbers as before.

- **The pens** hold wandering croplings: Farmer Bramble's Cottonmoths, Hopperherd Nell's Leekhoppers, Old Tom's Rollymelons and Little Pip's Eggplant Ants. They walk to and fro inside the fence.
- **The paddock** holds one big Gourdhorn, which Stablemaster Quill looks after.
- **The cucumber stall** is Pondkeeper Finn's. Its tray holds ripe pond cucumbers on ice, where a fish used to lie.
- **The first chapter's opening line** tells new players what croplings are: "the crops that walk about until they're ripe".
- `docs/art-brief/batch-2/check-art.mjs` stops the old farm words coming back.

"Lamb" is still a fine word for what Dot *is*, the way Leo is a lion. The wind-up toy lambs in Toymaker's Row are toys, so they stay.

**Still to do:**

| Game | What changes | Size |
|---|---|---|
| **Keys of the Kingdom, Chapter 1** | 19 of its 28 films need making again (see below). The story, words and drawn scenes are done. | Large |

**No change needed:** Number Slasher, Crown Count, Tally's Treasury, Drawbridge Logic, The Royal Parade and Equation Forge have no farm animals or fish.

### Films to make again

These Chapter 1 films show lambs on four legs, so the game no longer plays them. It draws those scenes live instead:

- `ch1-intro-4`: Leo steps out of the front door to meet his friends
- `ch1-b01` to `ch1-b18`: dawn, breakfast, the knights, the storm, the ravine and the walk home

The files are still in `dist/assets/keys/clips/`. When a new one is ready, give its beat `clip:'ch1-b01'` (or add `'ch1-intro-4'` to `film`) in `dist/keys-story.mjs`. `ch1-intro-1` to `ch1-intro-3` and `ch1-b19` to `ch1-b24` have no lambs in them and still play.

### The art brief

Every entry in [Batch 2](../art-brief/batch-2/ART-BRIEF-BATCH-2.md) that showed the old lamb now has Dot, so nothing there is on hold for it:

- **#228–229:** the barn and starting pen in The Clockwork Workshop are now Dot's house and a starting flag, as the game draws them.
- **#213, #273 and #332:** the library covers of The Clockwork Workshop, The Cloud Isles and The Sleeping City show Dot on two legs.
- **#205:** the cheering lamb is now Dot jumping for joy. It's optional, because Royal Orders already draws Dot cheering.
- **`current-dot.jpg`** in its `reference` folder shows Dot standing, walking, cheering and worried. Send it along with every picture that has Dot in it.

The Great Goose Chase's entries (#455–531) are rewritten and ready to paint.

Royal Architect's farm animals and fish tray (#157–161 and #163) are now croplings and pond cucumbers.

No longer used, and kept only as the source for Dot's pieces or as spares: `keys/lamb-stand.png`, `keys/lamb-scared.png`, `orders/lamb-cheer.png` and `climb/props/cage.png`.

## Rules for new games

1. Is every animal in it somebody, on two legs, with something to wear?
2. If something is herded, penned, ridden or harvested, is it a cropling?
3. Is there any sign of a human: a hand, a face, a statue, a skeleton that isn't one of the arcade's monsters?
4. Does the food come from a cropling or a plain plant, and does the cropling look like a crop and not a character?
5. Does it fit the promise? Folk can be greedy, grumpy or wrong, but they can be friends by the end.

Lessons about the real world stay true. A typing sentence can still say that penguins can't fly, because facts are facts.

## Still to decide

1. **The jester** is an elf, not a human or an animal. He stays for now.
2. **History and Latin.** Those subjects aren't built yet, and both are about real people. They need a way in, such as books in King Aldric's library from "a faraway world".
