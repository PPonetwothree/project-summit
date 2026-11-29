# Project Summit: learning roadmap

Source: *Personality Development*, Swami Vivekananda (compiled from *The Complete Works*, Advaita Ashrama). The PDF stays local and out of git: the compilation is copyrighted.

**Goal:** a player who finishes the climb understands the book's core ideas, because they *did* each one in the game rather than read it.

## Rules for every level

1. **One idea, one mechanic.** Each level turns its main concept into something the player does. The lesson is felt first and named after.
2. **Teach in our own words.** Explain ideas in plain language. Quotes from Vivekananda himself (public domain) are allowed, kept short, attributed with the chapter and *Complete Works* reference. Nothing from the compiler's introduction is copied word for word.
3. **Name the idea after the player feels it.** At the end of each quest, a *Teaching* page is added to a new **Wisdom** tab in the journal: the idea in 2–3 sentences, the chapter it comes from, one short quote, and "where you saw it in the game".
4. **Bring it into real life.** Every quest keeps its optional real-life challenge and reflection prompts (the journal system already does this).
5. **Plain terms first.** Sanskrit terms appear next to an English name, e.g. *buddhi (the charioteer: judgement and will)*.
6. **No grading of the person.** Checks test understanding of the idea, never the player's worth. Wrong answers explain and let you try again.

## The mountain, level by level

The book moves from *what personality is*, to *how the mind works*, to *how character changes*, to *how to act*, to *strength and the ideal*, to *freedom*. The climb follows the same order.

| # | Level | Book chapters | Core idea | Signature mechanic |
|---|---|---|---|---|
| 1 | **Valley of Identity** *(built)* | 1 It Is Personality That Matters, 3 Layers of Personality, 4 Man Is Divine, 20 Imitation Is Bad | Personality is the whole person: head, heart and hand. You are more than other people's labels. | Existing quests, tagged **Head** (mirror), **Heart** (people), **Hand** (bridge). The mirror scene teaches "labels are not you". |
| 2 | **Forest of Doubt** *(built)* | 16 Weakness Is Death, 17 Be Brave, 18 Heroism, 19 Faith in Oneself | Weakness lets misery in; faith in yourself is the light. "Whenever darkness comes, assert the reality." | Darkness and doubt wisps (built). Rewrite the waystone answers to carry the book's ideas; add a Faith-in-oneself lantern upgrade. |
| 3 | **The Chariot Pass** *(built)* | Introduction (four functions of the mind, chariot allegory, five layers), 2 Laws of Personality Development, 23 The Power of Concentration | The mind has four functions: **manas** (weighing options), **buddhi** (decision and will), **chitta** (stored impressions), **ahamkara** (the "I"). An awake charioteer with trained horses reaches the goal. | **Drive a cart up a switchback road.** Five horses (the senses) pull toward roadside temptations. You steer with the reins (manas), and a Focus meter (buddhi) holds them straight. Losing focus means the cart drifts. Shrines teach one function of the mind each. A concentration mini-game: keep a flame steady while distractions pop up. |
| 4 | **Lake of Impressions** *(built)* | 6 How to Change Our Character, 7 Influence of Thought, 8 Control Your Negative Emotions, 9 Change Yourself First | Every act leaves an impression; character is the sum of them; repeated habits reform character. Meet others with friendliness, compassion, gladness, or calm indifference. | **Habit grooves:** paths you walk repeatedly wear into roads that speed you up (and old, bad shortcuts slowly grow over). **Mood villagers:** each has a state (happy, suffering, doing good, doing harm); answer with the matching attitude from Ch. 8 to calm the lake's storm. |
| 5 | **Terraces of Work** *(built)* | 10 Take the Whole Responsibility, 11 How to Work, 12 Work Like a Master, 13 Doing Good, 14 Unselfishness, 15 It Is Love That Pays | Work for its own sake, as a master, not a slave to results. Take responsibility instead of blaming. Helping others strengthens you. | **Rewards are hidden.** Terrace tasks never show a score while you work. Checking "what do I get?" drains stamina (attachment). Crops ripen only after you leave. **Blame puzzles:** when something breaks, only "this is mine to fix" unlocks the repair. |
| 6 | **Ridge of the Ideal** *(built)* | 22 Hold On to the Ideal, 5 Pleasure Is Not the Goal, 21 What Is Ethics, 24 Develop the Sense of Equality | Hold the ideal even after a thousand falls; pain teaches as much as pleasure; ethics is the feeling of sameness with others. | **Wind ridge with learning falls:** every fall leaves a marker showing what went wrong, so retries get easier. **Comfort huts:** resting is good, but lingering drains will. **Rope team:** another climber is slower; you only progress together. |
| 7 | **The Summit** *(built)* | 25 Be Free, 26 March On, 4 Man Is Divine | Don't brood over past deeds, good or bad; be free, and keep marching. | **Put the pack down.** At the top the player sets down items one by one (each recalls its lesson). There is no trophy: the view, and a choice to begin again (New Game+ with the Wisdom tab kept) or keep the daily practice going. |

## Phases

Each phase ends deployed, playable, and committed.

### Phase 1: Learning foundation (done)
Built: Wisdom tab with 10 Teaching pages (6 valley, 4 forest), Maren's and Sela's questions (retakeable from the Wisdom tab), Head/Heart/Hand tags in the quest log, challenges and profile, forest whispers and Sela rewritten around Ch. 16–19 (plus a brighter lantern after the clearing), engine split into `core / levels / ui / game`, save v2 with migration from v1, Travel at Base Camp, and `tests/playthrough.js`.
Not yet: a Faith-in-oneself lantern *upgrade* beyond the brightness boost; region select from the main menu (Travel works only during a climb, once a region is reached).

Original scope:
- **Wisdom tab** in the journal: Teaching pages unlocked per quest (idea, chapter, short quote, where you saw it).
- **Understanding check**: 2–3 questions at each region's end, answered through an NPC, with explanations.
- **Map the built content** to the book: tag valley quests Head/Heart/Hand; rewrite forest whispers and Sela's lines around Ch. 16–19.
- **Engine split** for growth: move from one 70 KB file to `public/js/engine.js` plus one file per level in `public/js/levels/`. No build step, still Netlify drag-and-drop.
- **Save migration** (`summit.save.v2`) so existing players keep progress.
- **Region select** at Base Camp for completed regions (lets teachers jump to a lesson).

### Phase 2: The Chariot Pass (done)
Built (`public/js/levels/pass.js`): the road north from the clearing; Ved the charioteer explains the chariot picture and hands over the reins; a cart with five horses on a 9-bend switchback road; five roadside lures, one per sense, that pull the cart (hold Shift / RUN to tighten the reins, spending focus; let them drag you in and you are walked back to the last bend); the Stone of Many Roads (manas: options without end until you choose), the Well of Impressions (chitta: gives back your own earlier choices from the climb), the Ledge of One Point (concentration scene: notice a thought, let it go, the flame grows), the stone seat WHO IS RIDING? (ahamkara), Ila's four questions; 7 Teaching pages (17 in all), 2 quests with real-life challenges (a screen-free meal, a 20-minute focus block). Engine gained full-screen scenes, map speed / player-art / HUD hooks, and a memory of notable choices.
Balance is checked by the playthrough test: an autopilot holding the reins only near lures must drive the pass without a balk.

### Phase 3: Lake of Impressions (done)
Built (`public/js/levels/lake.js`): a path north from the top of the pass; a lakeside village, a marsh and an island. **Habit grooves:** every meadow tile you walk wears in (trail, path, road; roads are faster) and grows back if left alone for a while. An old deep rut everyone follows leads into the slow marsh; Moss asks you to wear a road of your own round it to Pell's landing, walking it until it holds unbroken. **Four villagers:** Wren (happy), Tam (grieving), Juni (doing good), Crake (cheating and sneering), each met with one of four attitudes; wrong answers explain what that wave does to you and leave the lake rough, right ones calm it, and kindness visibly spreads between villagers. When the lake is still and your road holds, Pell rows you to the island's still pool (change yourself first) and Oda's five questions. 7 Teaching pages (24 in all), 2 quests with real-life challenges (the four attitudes, a two-minute daily habit).
Engine: compass routing by climb order (`exits.up / down`), and a load-time error if two levels claim the same tile character.

### Phase 4: Terraces of Work (done)
Built (`public/js/levels/terraces.js`): a track up from the lake's north shore to terraced fields. **The wall:** Hira pays by the stone and keeps a tally; carrying while counting is slower, drains stamina and interrupts every delivery with sums, until Bao suggests putting the tally down, and the next three stones go in faster with no drain (the test times both). **The broken channel:** three villagers argue over whose fault the flood is; blaming the rain, someone else or yourself changes nothing, and only "fixing it can be mine" unlocks mending three breaches, after which the terrace drains (the rain did half, we did the other half). **The orchard:** plant four apricot saplings with Nima; they grow while you are away. Small choices: going last in the soup line (Bao shares his bowl), and giving Kel your bread with no thanks expected. Bao on why the stones are light (love). Hira's five questions; 7 Teaching pages (31 in all); 3 quests with real-life challenges (a task without checking progress, owning your half of a problem, an anonymous kindness).

### Phase 5: Ridge of the Ideal (done)
Built (`public/js/levels/ridge.js`): a path up from the top terrace (opens once all three terrace jobs are done) to a narrow ridge with drops on both sides. **The ideal:** Ansel asks you to choose one ideal (shown on the HUD, recalled when you fall). **Wind:** gusts keep a steady rhythm along the ridge; each is announced, then out-pushes walking speed on the exposed stretches, so you hold Shift / RUN to brace. **Falls teach:** going over the edge slides you back to the last cairn (no hearts lost) and leaves a stake marked with what went wrong, shown on later attempts. **The warm hut:** resting refills you; staying on and on leaves you stiff. **The rope team:** Tova has a twisted ankle; pity or leaving her gets nowhere, going as equals ropes you together; she follows your trail, the rope goes tight if you race ahead, and the Step can only be climbed with her close behind, each holding the rope for the other. Tova's five questions at the top; 7 Teaching pages (38 in all); 2 quests with real-life challenges (one written ideal and a log of slips, asking for and giving help).
The playthrough test climbs by autopilot: unbraced it falls (and a stake records why), braced it crosses every windy stretch without a fall.

### Phase 6: Summit and release (done)
Built (`public/js/levels/summit.js`): a snow path north from the top of the ridge (opens once the ridge is crossed) to the summit snowfield. **Echoes:** six memories of your own climb, taken from what you actually did (holding the rope for Tova, the falls on the ridge, the warm hut...), three proud and three regretful, stand in the gaps between the rocks. Hold on to one and it comes with you and slows you; let it go and it fades. **The last pitch** cannot be climbed carrying anything, good or bad: you slide back until you let it all go. **The summit stone:** you set down your pack item by item, each recalling what it stood for, then see **the view** of the whole climb as one mountain. There is no trophy. **The choice:** begin again (New Game+: journal, Wisdom pages and summit count kept), look at the view again, read the credits, or stay. Tova's five last questions; 7 Teaching pages (45 in all); 2 quests with real-life challenges (write a pride and a regret and let the page go; keep one small practice for seven days).
Release work: Credits screen (source attribution, palette), main menu summit count, text size setting (dialogue, journal, menus), reduced-motion setting (menu snow, wind streaks become still arrows, no hurt flashing, still summit snow), gamepad support, and a phone layout fix (the stage now fits the real viewport width and scales smoothly on touch screens instead of rounding down).
Not yet: a playtest on a real phone and with a real gamepad (both checked only in an emulated browser and by the headless test).

## Concept coverage

All 26 chapters and the introduction are assigned to a level above. The table is the checklist: a chapter is "covered" when it has a mechanic, a Teaching page, and a real-life challenge.
