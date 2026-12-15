# Keys of the Kingdom: art guide and prompts

These prompts are for an AI image tool. Every prompt is complete, so you can copy it as is. This file covers **character designs** for the main cast, **all of the Chapter 1 art**, and the start pictures for the Chapter 1 opening film (Part 4). Prompts for Chapters 2–6 will come once the Chapter 1 art shows what works.

## How to use these prompts

1. **Use one image tool for everything**, so the style stays the same.
2. **Make the character design sheets first** (Part 1). Pick the best version of each, then keep using it as the reference image for that character. Most tools let you attach an image: "add image" in ChatGPT, `--cref` in Midjourney, a reference image in Gemini.
3. **For every Chapter 1 image, attach the matching design sheet.** Also attach `leo-royal.jpg` from the arcade (in `dist/assets/`) as a style reference. It's the art style we're matching.
4. **Shape of the picture:** each prompt says *wide* (21:9) or *standard* (16:9). For characters, use whatever shape keeps the whole body in view. In Midjourney, add `--ar 21:9` or `--ar 16:9` to the end of the prompt.
5. **Character and prop backgrounds:** choose a **transparent background** if your tool offers it. Otherwise the prompt asks for a flat bright-green background, which the game removes automatically. Avoid green on the characters themselves, or it would disappear too.
6. **Saving:** save each image with the file name shown above its prompt, and put it in `dist/assets/keys/` in the project. You can also just send them to me. PNG is best for characters and props; JPG is fine for backgrounds.
7. **Lettering:** if a tool garbles lettering (like the "KH" on a shield), regenerate it, or tell me and I'll draw the letters in code.

You don't need to make everything before the game exists. Missing pictures show up in the game as labeled placeholders, so art can be added one piece at a time.

---

## Part 1: character design sheets

These pin down each character's look. Generate them on plain white. They're references only, not used in the game.

**Needed for Chapter 1:** Leo as a cub, Mom and Dad, Sir Barnabas, the lamb. **Needed later:** squire Leo, Willa, Toby, Sterling, King Aldric. Making them now keeps the whole cast in one style.

### sheet-leo-cub.png

```text
Character design sheet of young Leo, an anthropomorphic lion cub about eight years old: golden-orange fur, big bright blue eyes, a small spiky tuft of golden-orange mane on top of his head, round cheeks, a tufted tail, wearing a simple cream linen tunic with rolled sleeves, a brown rope belt, patched brown trousers and a royal blue neckerchief, bare paws. Cheerful, brave and curious. Show the same character three times in a row, evenly spaced and the same size: front view, three-quarter view and side view, standing in a relaxed pose, full body. Anime-style illustration for a children's adventure game: clean bold ink outlines, cel shading with soft gradient highlights, vibrant saturated colors with royal blue and gold accents, expressive friendly face, warm lighting from the upper left, polished key-art quality. Plain white background, no text or labels.
```

### sheet-leo-squire.png (later)

```text
Character design sheet of Leo as a teenage lion squire: lean and athletic, golden-orange fur, bright blue eyes, a short scruffy golden-orange mane that is just starting to grow in, a tufted tail, wearing a padded royal blue gambeson with a small gold crown patch on the chest, brown leather bracers, a brown belt and brown boots, carrying a wooden practice sword. Determined and kind. Show the same character three times in a row, evenly spaced and the same size: front view, three-quarter view and side view, standing in a relaxed pose, full body. Anime-style illustration for a children's adventure game: clean bold ink outlines, cel shading with soft gradient highlights, vibrant saturated colors with royal blue and gold accents, expressive friendly face, warm lighting from the upper left, polished key-art quality. Plain white background, no text or labels.
```

### sheet-parents.png

```text
Character design sheet of Leo's parents, two kind anthropomorphic lion farmers standing side by side. The father has golden-brown fur, a medium golden-brown mane and blue eyes, and wears a cream shirt with rolled sleeves, a brown leather work vest and brown trousers. The mother has golden fur and blue eyes, and wears a cream headscarf, a soft rose-red dress and a white apron. Warm, proud smiles. Show the pair twice: once from the front and once from a three-quarter view, full body, the same size. Anime-style illustration for a children's adventure game: clean bold ink outlines, cel shading with soft gradient highlights, vibrant saturated colors, expressive friendly faces, warm lighting from the upper left, polished key-art quality. Plain white background, no text or labels.
```

### sheet-barnabas.png

```text
Character design sheet of Sir Barnabas, a huge, kind, older anthropomorphic brown bear knight: a graying muzzle, warm amber eyes and a small scar over one eyebrow, wearing well-worn silver plate armor with gold trim, a royal blue surcoat with a gold crown on the chest and a deep blue cape, with a battered royal blue round shield bearing a gold crown on his back. Strong but grandfatherly, with a gentle, encouraging smile. Show the same character three times in a row, evenly spaced and the same size: front view, three-quarter view and side view, standing tall, full body. Anime-style illustration for a children's adventure game: clean bold ink outlines, cel shading with soft gradient highlights, vibrant saturated colors with royal blue and gold accents, expressive friendly face, warm lighting from the upper left, polished key-art quality. Plain white background, no text or labels.
```

### sheet-lamb.png

```text
Character design sheet of a fluffy white lamb with a cream-colored face, tiny pink ears and big shiny dark eyes, cute and round like a cotton ball. Show it three times: standing calmly facing left, standing facing right, and huddled and frightened with its ears back. Anime-style illustration for a children's adventure game: clean bold ink outlines, cel shading with soft gradient highlights, expressive face, warm lighting from the upper left, polished key-art quality. Plain white background, no text or labels.
```

### sheet-willa.png (later)

```text
Character design sheet of Willa, a young anthropomorphic barn owl page: a heart-shaped white face, big round dark eyes behind round gold spectacles, tawny gold and white feathers, wearing a royal blue page's tabard with a small gold crown, with a leather satchel stuffed with scrolls and books. Clever, kind and a little shy. Show the same character three times in a row, evenly spaced and the same size: front view, three-quarter view and side view, full body. Anime-style illustration for a children's adventure game: clean bold ink outlines, cel shading with soft gradient highlights, vibrant saturated colors with royal blue and gold accents, expressive friendly face, warm lighting from the upper left, polished key-art quality. Plain white background, no text or labels.
```

### sheet-toby.png (later)

```text
Character design sheet of Toby, a stocky young anthropomorphic badger page: a black-and-white striped face, gray fur, a big friendly grin, wearing a royal blue page's tabard with a small gold crown that is a little too small for him, a brown belt and brown boots. Loyal, strong, a bit clumsy and funny. Show the same character three times in a row, evenly spaced and the same size: front view, three-quarter view and side view, full body. Anime-style illustration for a children's adventure game: clean bold ink outlines, cel shading with soft gradient highlights, vibrant saturated colors with royal blue and gold accents, expressive friendly face, warm lighting from the upper left, polished key-art quality. Plain white background, no text or labels.
```

### sheet-sterling.png (later)

```text
Character design sheet of Sterling, a young anthropomorphic red fox squire: sleek red-orange fur with a white chest and tail tip, sharp amber eyes, a proud smirk, a neatly brushed tail, wearing shiny, slightly showy polished armor pieces over a royal blue squire's gambeson, with a fancy silver practice sword. Proud and competitive, but not scary. Show the same character three times in a row, evenly spaced and the same size: front view, three-quarter view and side view, full body. Anime-style illustration for a children's adventure game: clean bold ink outlines, cel shading with soft gradient highlights, vibrant saturated colors with royal blue and gold accents, expressive face, warm lighting from the upper left, polished key-art quality. Plain white background, no text or labels.
```

### sheet-aldric.png (later)

```text
Character design sheet of King Aldric, a wise old anthropomorphic bald eagle king: white head feathers, deep brown wing feathers, kind golden eyes, wearing a gold crown set with blue jewels and long royal blue robes with gold embroidery and white fur trim, holding a tall golden scepter. Regal, gentle and warm. Show the same character three times in a row, evenly spaced and the same size: front view, three-quarter view and side view, full body. Anime-style illustration for a children's adventure game: clean bold ink outlines, cel shading with soft gradient highlights, vibrant saturated colors with royal blue and gold accents, expressive kind face, warm lighting from the upper left, polished key-art quality. Plain white background, no text or labels.
```

---

## Part 2: Chapter 1 backgrounds

Backgrounds have no characters in them. The characters are separate pictures placed on top in the game.

### ch1-farm-dawn.jpg (wide, 21:9)

```text
Wide panoramic background of Meadowbrook Farm at sunrise: rolling green hills, a winding dirt road running along the front of the scene, a small cozy stone farmhouse with a thatched roof and a red barn on the left, a wooden sheep fence and a pasture full of wildflowers, and far away on the right a tall mountain with the castle of Kingdom Heights on its peak, white stone towers with royal blue roofs and gold banners catching the first golden sunlight. Soft pink and gold dawn sky with a few small clouds. Background only: no characters or animals, no text, border or watermark. Keep the bottom fifth of the image as open, fairly flat ground where characters can stand. Anime-style background art for a children's adventure game: clean outlines, cel shading with soft gradients, vibrant saturated colors, warm cinematic morning light, polished and detailed.
```

### ch1-farm-storm.jpg (wide, 21:9)

Attach `ch1-farm-dawn.jpg` as a reference so the layout matches.

```text
The same wide panoramic view of Meadowbrook Farm as the reference image, now during a sudden storm: dark purple-gray storm clouds filling the sky, slanting rain, strong wind bending the grass and wildflowers, puddles on the dirt road, the farmhouse windows glowing warm yellow, and the castle on the distant mountain barely visible through the rain. No lightning bolts. Background only: no characters or animals, no text, border or watermark. Keep the bottom fifth of the image as open, fairly flat ground where characters can stand. Anime-style background art for a children's adventure game: clean outlines, cel shading with soft gradients, moody but kid-friendly colors, polished and detailed.
```

### ch1-ravine-storm.jpg (standard, 16:9)

```text
Background of a rocky ravine at the edge of a farm pasture during a rainstorm: a muddy grass ledge across the left side, a narrow crumbling rock outcrop sticking out over a deep misty ravine on the right, a twisted old tree clinging to the rocks, dark storm clouds and slanting rain. Dramatic and a little scary, but safe for young children. No lightning bolts. Background only: no characters or animals, no text, border or watermark. Keep the bottom fifth of the image as open ground on the left where characters can stand. Anime-style background art for a children's adventure game: clean outlines, cel shading with soft gradients, moody but kid-friendly colors, polished and detailed.
```

### ch1-farm-sunset.jpg (standard, 16:9)

```text
Background of a cozy stone farmhouse at sunset right after a storm: the wooden front porch with steps in the foreground on the left, wet grass sparkling, the storm clouds breaking apart into a glowing golden-orange sunset, and on a distant mountain to the right the castle of Kingdom Heights glowing in the last sunlight, with white towers, royal blue roofs and gold banners. Hopeful and peaceful. Background only: no characters or animals, no text, border or watermark. Keep the bottom fifth of the image as open ground where characters can stand. Anime-style background art for a children's adventure game: clean outlines, cel shading with soft gradients, vibrant warm colors, cinematic sunset light, polished and detailed.
```

---

## Part 3: Chapter 1 characters and props

Attach the matching design sheet to every prompt. In the game, these pictures are placed on top of the backgrounds.

### leo-cub-idle.png

```text
Young Leo, an anthropomorphic lion cub about eight years old: golden-orange fur, big bright blue eyes, a small spiky tuft of golden-orange mane on top of his head, round cheeks, a tufted tail, wearing a simple cream linen tunic with rolled sleeves, a brown rope belt, patched brown trousers and a royal blue neckerchief, bare paws. He stands in a relaxed, happy pose with a gentle smile, facing three-quarters to the right. Full body, centered, nothing cropped, on a transparent background (or, if transparency isn't available, a flat solid pure green #00FF00 background with no shadow, gradient or ground). No text, border or watermark. Anime-style illustration for a children's adventure game: clean bold ink outlines, cel shading with soft gradient highlights, vibrant saturated colors, expressive face, warm lighting from the upper left, polished key-art quality.
```

### leo-cub-run.png

```text
Young Leo, an anthropomorphic lion cub about eight years old: golden-orange fur, big bright blue eyes, a small spiky tuft of golden-orange mane on top of his head, round cheeks, a tufted tail, wearing a simple cream linen tunic with rolled sleeves, a brown rope belt, patched brown trousers and a royal blue neckerchief, bare paws. He is running fast toward the right, mid-stride with both feet off the ground, arms pumping, determined expression, tail streaming behind him. Full body, centered, nothing cropped, on a transparent background (or, if transparency isn't available, a flat solid pure green #00FF00 background with no shadow, gradient or ground). No text, border or watermark. Anime-style illustration for a children's adventure game: clean bold ink outlines, cel shading with soft gradient highlights, vibrant saturated colors, expressive face, warm lighting from the upper left, polished key-art quality.
```

### leo-cub-wave.png

```text
Young Leo, an anthropomorphic lion cub about eight years old: golden-orange fur, big bright blue eyes, a small spiky tuft of golden-orange mane on top of his head, round cheeks, a tufted tail, wearing a simple cream linen tunic with rolled sleeves, a brown rope belt, patched brown trousers and a royal blue neckerchief, bare paws. He stands on tiptoe, excitedly waving a small royal blue flag with a gold crown on it, on a wooden stick held high over his head, with a big open-mouthed smile, facing right. Full body, centered, nothing cropped, on a transparent background (or, if transparency isn't available, a flat solid pure green #00FF00 background with no shadow, gradient or ground). No text, border or watermark. Anime-style illustration for a children's adventure game: clean bold ink outlines, cel shading with soft gradient highlights, vibrant saturated colors, expressive face, warm lighting from the upper left, polished key-art quality.
```

### leo-cub-reach.png

```text
Young Leo, an anthropomorphic lion cub about eight years old: golden-orange fur, big bright blue eyes, a small spiky tuft of golden-orange mane on top of his head, round cheeks, a tufted tail, wearing a simple cream linen tunic with rolled sleeves, a brown rope belt, patched brown trousers and a royal blue neckerchief, bare paws. He lies flat on his belly, seen from the side, stretching one arm out to the right as far as he can to grab something, with a determined, brave expression and rain-soaked fur. Full body, centered, nothing cropped, on a transparent background (or, if transparency isn't available, a flat solid pure green #00FF00 background with no shadow, gradient or ground). No text, border or watermark. Anime-style illustration for a children's adventure game: clean bold ink outlines, cel shading with soft gradient highlights, vibrant saturated colors, expressive face, polished key-art quality.
```

### leo-cub-carry.png

```text
Young Leo, an anthropomorphic lion cub about eight years old: golden-orange fur, big bright blue eyes, a small spiky tuft of golden-orange mane on top of his head, round cheeks, a tufted tail, wearing a simple cream linen tunic with rolled sleeves, a brown rope belt, patched brown trousers and a royal blue neckerchief, bare paws. He walks toward the right carrying a fluffy white lamb safely in both arms, his fur soaked from the rain, with a relieved, brave smile. Full body, centered, nothing cropped, on a transparent background (or, if transparency isn't available, a flat solid pure green #00FF00 background with no shadow, gradient or ground). No text, border or watermark. Anime-style illustration for a children's adventure game: clean bold ink outlines, cel shading with soft gradient highlights, vibrant saturated colors, expressive face, polished key-art quality.
```

### leo-cub-awe.png

```text
Young Leo, an anthropomorphic lion cub about eight years old: golden-orange fur, a small spiky tuft of golden-orange mane on top of his head, a tufted tail, wearing a simple cream linen tunic with rolled sleeves, a brown rope belt, patched brown trousers and a royal blue neckerchief, bare paws. Seen from behind at a three-quarter angle, he looks up and to the right at something far away with wonder, one paw raised to shade his eyes and the other holding a rolled parchment scroll tied with a blue ribbon. Full body, centered, nothing cropped, on a transparent background (or, if transparency isn't available, a flat solid pure green #00FF00 background with no shadow, gradient or ground). No text, border or watermark. Anime-style illustration for a children's adventure game: clean bold ink outlines, cel shading with soft gradient highlights, vibrant saturated colors, warm sunset lighting from the right, polished key-art quality.
```

### lamb-stand.png

```text
A fluffy white lamb with a cream-colored face, tiny pink ears and big shiny dark eyes, cute and round like a cotton ball, standing calmly and facing left. Full body, centered, nothing cropped, on a transparent background (or, if transparency isn't available, a flat solid pure green #00FF00 background with no shadow, gradient or ground). No text, border or watermark. Anime-style illustration for a children's adventure game: clean bold ink outlines, cel shading with soft gradient highlights, expressive face, warm lighting from the upper left, polished key-art quality.
```

### lamb-scared.png

```text
A fluffy white lamb with a cream-colored face, tiny pink ears and big shiny dark eyes, cute and round like a cotton ball, huddled and trembling with its ears pressed back and a frightened expression, facing left, its wool damp from rain. Full body, centered, nothing cropped, on a transparent background (or, if transparency isn't available, a flat solid pure green #00FF00 background with no shadow, gradient or ground). No text, border or watermark. Anime-style illustration for a children's adventure game: clean bold ink outlines, cel shading with soft gradient highlights, expressive face, polished key-art quality.
```

### barnabas-stand.png

```text
Sir Barnabas, a huge, kind, older anthropomorphic brown bear knight: a graying muzzle, warm amber eyes and a small scar over one eyebrow, wearing well-worn silver plate armor with gold trim, a royal blue surcoat with a gold crown on the chest and a deep blue cape, with a battered royal blue round shield bearing a gold crown on his back. He stands tall, holding his helmet under one arm, with a gentle smile, facing left. Full body, centered, nothing cropped, on a transparent background (or, if transparency isn't available, a flat solid pure green #00FF00 background with no shadow, gradient or ground). No text, border or watermark. Anime-style illustration for a children's adventure game: clean bold ink outlines, cel shading with soft gradient highlights, vibrant saturated colors with royal blue and gold accents, expressive face, warm lighting from the upper left, polished key-art quality.
```

### barnabas-kneel.png

```text
Sir Barnabas, a huge, kind, older anthropomorphic brown bear knight: a graying muzzle, warm amber eyes and a small scar over one eyebrow, wearing well-worn silver plate armor with gold trim, a royal blue surcoat with a gold crown on the chest and a deep blue cape. He kneels on one knee, facing left, holding out a rolled parchment scroll tied with a royal blue ribbon and sealed with gold wax stamped with a crown, with a gentle, encouraging smile. Full body, centered, nothing cropped, on a transparent background (or, if transparency isn't available, a flat solid pure green #00FF00 background with no shadow, gradient or ground). No text, border or watermark. Anime-style illustration for a children's adventure game: clean bold ink outlines, cel shading with soft gradient highlights, vibrant saturated colors with royal blue and gold accents, expressive face, polished key-art quality.
```

### parents-wave.png

```text
Leo's parents, two kind anthropomorphic lion farmers standing side by side and facing right. The father has golden-brown fur, a medium golden-brown mane and blue eyes, and wears a cream shirt with rolled sleeves, a brown leather work vest and brown trousers. He smiles proudly with one paw raised in a wave. The mother has golden fur and blue eyes, and wears a cream headscarf, a soft rose-red dress and a white apron. Her paws are clasped together and she has happy tears. Full body, centered, nothing cropped, on a transparent background (or, if transparency isn't available, a flat solid pure green #00FF00 background with no shadow, gradient or ground). No text, border or watermark. Anime-style illustration for a children's adventure game: clean bold ink outlines, cel shading with soft gradient highlights, vibrant saturated colors, expressive faces, warm sunset lighting, polished key-art quality.
```

### knights-marching.png

```text
A column of five animal knights of Kingdom Heights marching to the right along a road, seen from the side: a large brown bear knight in front, followed by a stag, a lion, a badger and an eagle, all in silver armor with royal blue surcoats bearing gold crowns, two of them carrying tall poles with royal blue and gold banners. Proud and heroic. Full bodies, nothing cropped, on a transparent background (or, if transparency isn't available, a flat solid pure green #00FF00 background with no shadow, gradient or ground). No text, border or watermark. Anime-style illustration for a children's adventure game: clean bold ink outlines, cel shading with soft gradient highlights, vibrant saturated colors with royal blue and gold accents, warm morning lighting, polished key-art quality.
```

### prop-scroll.png

```text
Close-up of a parchment scroll, partly unrolled, tied with a royal blue ribbon and sealed with gold wax stamped with a crown, glowing softly with a few golden sparkles around it. The visible parchment is blank. Centered, nothing cropped, on a transparent background (or, if transparency isn't available, a flat solid pure green #00FF00 background with no shadow or gradient). No text, border or watermark. Anime-style illustration for a children's adventure game: clean bold ink outlines, cel shading with soft gradient highlights, warm golden light, polished key-art quality.
```

---

## Part 4: Chapter 1 opening (start pictures for the opening film)

The chapter opens with a short film that plays by itself after the title: Leo's feet hit the floor, he grabs his neckerchief from the wardrobe, runs downstairs waving to Mom and Dad, and steps out the front door to meet his lambs. Each picture below is the **first frame** of one clip, which SimpliGen then animates.

The film in the game was made without these pictures: its rooms came from camera moves through the farm painting (see "Story clips" in [design.md](design.md)). These prompts are for remaking its start pictures with an image tool, for sharper rooms or a closer match to the design sheets.

These are full scenes with the characters in them, unlike the game backgrounds. Everything that moves in a clip must already be in its picture, or the animation invents it and it fades in from nothing.

**Attach to every prompt:** `sheet-leo-cub.png` and `ch1-farm-dawn.jpg` (the style to match). For the two close-ups, also attach the film's own room as a background reference: `ch1-intro-floor.png` (the floor by the bed) or `ch1-intro-wardrobe.png` (inside the wardrobe), both in `clips/plates/` next to this file. Also attach `sheet-parents.png` for the stairs picture and `sheet-lamb.png` for the front-door picture. Make all four **standard, 16:9**, and save them as JPG with these names.

### intro-1-feet.jpg (standard, 16:9)

The two close-ups (this one and the paw) matter most: the game has no drawing of Leo this close, so the film's versions are blown-up pieces of his full-body pictures and look flat. This picture is the shot's **last** frame: the clip lifts his paws up out of the picture and plays backwards, so it always ends with them on the floor.

```text
Close-up at floor level beside a small wooden bed in a cozy farmhouse attic bedroom at dawn. Only the lower legs of young Leo, the lion cub from the attached design sheet, are in view, from just above the knees down: the rolled cuffs of his patched brown trousers and his two bare golden-orange paws standing flat on a small braided rag rug, toes spread, seen straight on. Both paws are whole and fully in the picture, with a strip of floor showing below them. A patchwork quilt hangs over the edge of the bed behind him, and soft dawn light from a small window falls across the worn floorboards. Soft shading gives the fur and fabric a rounded look. No text, border or watermark. Anime-style illustration for a children's adventure game, in the same style as the attached farm painting: clean bold ink outlines, cel shading with soft gradient highlights, vibrant saturated colors, polished key-art quality.
```

### intro-2-paw.jpg (standard, 16:9)

```text
Close-up inside an open wooden wardrobe at dawn: cream and pale blue shirts hang on wooden hangers from a wooden rail, and a royal blue neckerchief hangs folded over one hanger in the middle. The right arm of young Leo, the lion cub from the attached design sheet, reaches up into the picture from its bottom left corner: his cream tunic sleeve rolled up below the elbow, his golden-orange furry forearm, and his open paw with its soft pads showing, about to close on the neckerchief. Only the arm is in view, entering from the edge of the picture, never cut off inside it. Soft warm light, with gentle shading that makes the fur and sleeve look rounded. No text, border or watermark. Anime-style illustration for a children's adventure game, in the same style as the attached farm painting: clean bold ink outlines, cel shading with soft gradient highlights, vibrant saturated colors, polished key-art quality.
```

### intro-3-stairs.jpg (standard, 16:9)

```text
Inside a cozy stone and timber farmhouse at dawn, seen from the side so the whole room is in view. On the left, a steep wooden staircase runs down from the sleeping loft to the floor; on the right is a warm kitchen with a stone hearth and a crackling fire, copper pots, a wooden table set with bread and a jug of milk, and a window showing the first pink light of morning. Young Leo, the lion cub from the attached design sheet, now wearing his royal blue neckerchief, stands at the top of the staircase, about to run down. In the kitchen are his parents from the attached sheet: his mother stirs a pot at the hearth and his father sits at the table holding a mug. Full bodies, nothing cropped. No text, border or watermark. Anime-style illustration for a children's adventure game, in the same style as the attached farm painting: clean bold ink outlines, cel shading with soft gradient highlights, vibrant saturated colors, polished key-art quality.
```

### intro-4-door.jpg (standard, 16:9)

```text
A closer view of the small thatched stone farmhouse from the attached farm painting, at dawn: its wooden front door stands open above a stone doorstep, with flower boxes under the shuttered windows and a barrel beside the door. Young Leo, the lion cub from the attached design sheet, wearing his royal blue neckerchief, is stepping out through the doorway onto the step. On the dirt path to the right, four fluffy white lambs like the one on the attached sheet trot toward him. Soft pink and gold dawn light. Full bodies, nothing cropped. No text, border or watermark. Anime-style illustration for a children's adventure game, in the same style as the attached farm painting: clean bold ink outlines, cel shading with soft gradient highlights, vibrant saturated colors, polished key-art quality.
```

---

## Chapter 1 checklist

| File | Kind | Shape |
| --- | --- | --- |
| `ch1-farm-dawn.jpg` | Background | Wide 21:9 |
| `ch1-farm-storm.jpg` | Background | Wide 21:9 |
| `ch1-ravine-storm.jpg` | Background | 16:9 |
| `ch1-farm-sunset.jpg` | Background | 16:9 |
| `leo-cub-idle.png` | Character | Any |
| `leo-cub-run.png` | Character | Any |
| `leo-cub-wave.png` | Character | Any |
| `leo-cub-reach.png` | Character | Any |
| `leo-cub-carry.png` | Character | Any |
| `leo-cub-awe.png` | Character | Any |
| `lamb-stand.png` | Character | Any |
| `lamb-scared.png` | Character | Any |
| `barnabas-stand.png` | Character | Any |
| `barnabas-kneel.png` | Character | Any |
| `parents-wave.png` | Character | Any |
| `knights-marching.png` | Characters | Wide |
| `prop-scroll.png` | Prop | Any |
| `intro-1-feet.jpg` | Opening film start picture (close-up) | 16:9 |
| `intro-2-paw.jpg` | Opening film start picture (close-up) | 16:9 |
| `intro-3-stairs.jpg` | Opening film start picture | 16:9 |
| `intro-4-door.jpg` | Opening film start picture | 16:9 |

These are made in code, so no art is needed for them: rain, lightning, wind, sparkles, sun rays, speed lines, dust, the title lettering and the keyboard.
