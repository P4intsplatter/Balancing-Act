# Balancing-Act: Design Document

**Status:** Draft 7, for review. Items marked *(proposed)* have not been agreed yet. Numbers have been balanced with simulated players only, and will change after real students play.

**Teacher and designer document.** It explains the Resilience bar, which students are meant to work out themselves. Do not share it with students.

> **Audience: 9th grade high school biology.** Every mechanic must be explainable by a student in one or two sentences. Choose simple and accurate over realistic and complex. Crashes are welcome when students can trace the cause.

## 1. Summary

Balancing-Act is a browser game in which each student manages a small pine flatwoods ecosystem, modeled on the woods behind the school. Over several years they build a food web, keep nitrogen in balance, and face disturbances such as hurricanes, fires, floods, and droughts. Their choices determine how much of the ecosystem survives and how fast it recovers.

**The game comes first.** It should be engaging enough that students want another round.

## 2. What students should learn

After playing, a student should be able to explain that:

1. Energy **flows** through an ecosystem. It enters through producers, and only about 10% passes to each next level.
2. Nutrients **cycle**. The game uses nitrogen as its one example: decomposers return it to the soil for producers to use again.
3. Biodiversity includes both the number of species and the variety of roles (niches) they fill.
4. More nutrients are not always better.
5. Some disturbances are necessary. Regular, small fires keep pine flatwoods healthy.
6. Ecosystems with backup species in each role tend to recover better. **Students should discover this one themselves.**

## 3. How a game works

- Students play individually.
- One turn is one season. A game is 5 years, or 20 turns, and should take 20-25 minutes.

| Season | What happens |
|---|---|
| Winter | Slow growth. A good time to plan and burn. |
| Spring | Growth and reproduction. Lightning risk rises late in the season. |
| Summer | Lightning risk peaks. Hurricane season begins. |
| Fall | Peak storm risk, then the yearly report. |

Each turn, the student:

1. Reads the bars, forecast, and warnings.
2. Spends Freedom points on up to 4 actions, or saves them.
3. Ends the season and sees what changed.

## 4. Bars and resources

| Name | Type | What it tells the student |
|---|---|---|
| **Biodiversity** | Scored bar | How many species and niches are thriving |
| **Nutrient Balance** | Scored bar | How close nitrogen is to healthy levels |
| **Resilience** | Mystery bar, not scored directly | Rises and falls without explanation |
| **Energy** | Resource | How much life each trophic level can support |
| **Freedom** | Resource (action points) | How many changes the student can make |

### Biodiversity

- Half comes from the number of species present, and half from the number of niches filled.
- A species counts only if it is established (see section 5) and its population is above a minimum healthy size. This prevents "one of everything" from scoring well.

### Nutrient Balance

- Nitrogen is checked at three sampling points: **soil, plants, and animals**.
- Every reading that is too high or too low reduces the bar. Highs and lows never cancel out.
- Clicking a sampling point shows what is off and the likely cause.
- Healthy soil levels are **low**, because this is a nutrient-poor ecosystem.
- Some nitrogen is lost each season. Without enough decomposers and plants that add nitrogen, a neglected soil slowly runs short.
- Animal shortages appear as slower growth and reproduction.

### Resilience: the "aha moment"

Behind the scenes, the bar is based on:

- **Backup species:** does each niche have more than one established species?
- **Diet options:** can consumers switch foods?
- **Population buffer:** are populations comfortably above their minimum?

The bar only describes the ecosystem. It never gives a hidden bonus. Resilient ecosystems recover better because of three rules in the engine:

- **Different weaknesses:** species in the same niche are hurt by different events. A flood hits Earthworm hard but barely affects Fly.
- **Specialists starve:** a species with one food source suffers when that food crashes.
- **Small populations recover slowly:** a species reduced to a few survivors takes much longer to bounce back.

**Rule for the game:** never state this formula in the tutorial, tooltips, warnings, or final report. Students see the bar move after their choices, then see how well they recover. The final report shows the evidence, and students draw the conclusion.

### Energy

- Only producers bring energy in. Consumers never create it.
- About 10% passes to each next level, so predators need a large base beneath them.

### Freedom

- Students start with 2 points and earn 1 each season. Points should feel scarce enough that each choice matters.
- They earn 1 extra point when three niches have an established backup species, and another when four do. A complex food web can triple a student's income.
- The game says only "Your food web is opening up new options," which is a second clue about resilience.
- **Unlimited banking:** unused points never expire, so students can save toward a plan.
- **Up to 4 actions per season,** no matter how many points are banked. A student can respond to a disaster but cannot rebuild everything overnight.

## 5. Student actions *(proposed)*

| Action | Cost | Main effect | Possible downside |
|---|---|---|---|
| Introduce a species | 2 | Adds a small, delicate population, or restores a lost one | Not established for two seasons; fails without enough food or energy |
| Prescribed burn | 1 | Lowers fuel, opens the groundcover | Short-term loss of plants and some nitrogen; harms groundcover if used again within a year |
| Thin shrubs | 1 | Lowers fuel somewhat | Fewer benefits than fire |
| Add fertilizer | 1 | Raises soil nitrogen | Too much favors a few plants and lowers diversity |
| Reduce a population | 1 | Limits overgrazing | Less food for predators |

### Timing a burn

- Groundcover needs **about a year (4 seasons)** to recover from any fire, whether planned or from lightning.
- A planned burn before then sets groundcover back and gives no growth boost. The game shows a "still recovering from fire" warning first.
- Lightning soon after a planned burn is mild, because there is little fuel left. Students are never penalized for it.

### Getting established: "Don't count your squirrel"

Being present is not the same as filling a niche. A newly introduced or restored species is **delicate** at first:

- It starts with a small population and is hit harder by disturbances.
- It eats and can be eaten right away, but its effect is small.
- It does not yet count toward Biodiversity, Resilience, Survival, or extra Freedom points.
- After **two seasons with enough food and energy**, it is **established**: part of the ecosystem's processes and filling its niche.
- A season without enough food or energy does not count toward the two *(proposed)*.

The game marks delicate species with a clear label and icon, such as "Settling in: 1 of 2 seasons." Unlike Resilience, this rule is shown openly. Species present at the start of the game are already established.

## 6. Starting ecosystem: pine flatwoods

There are 16 species. Students start with 8 and can introduce 8 more. Diets are simplified.

| Species | Niche | Available | Role in the game |
|---|---|---|---|
| Pine | Producer | Start | Fire-tolerant tree; its needles add fuel |
| Wiregrass | Producer | Start | Groundcover; thrives with regular fire |
| Yaupon | Producer | Start | Shrub; spreads and adds fuel without fire |
| Partridge Pea | Producer | Introduce | Adds nitrogen through bacteria in its roots |
| Oak | Producer | Introduce | Slow-growing; acorns feed Squirrel, Deer, and Mouse; shades out groundcover if it takes over |
| Grasshopper | Primary consumer | Start | Fast-growing plant eater and prey |
| Mouse | Primary consumer | Start | Main prey for Rat Snake; also eaten by Coyote |
| Deer | Primary consumer | Start | Large, slow to reproduce; overgrazes if unchecked, and its remains feed Vulture |
| Squirrel | Primary consumer | Introduce | Eats acorns and pine seeds; food for Rat Snake and Coyote |
| Toad | Insect eater | Introduce | Controls Grasshopper and Fly |
| Rat Snake | Predator | Start | Depends mostly on Mouse, so it is vulnerable until Squirrel is added |
| Coyote | Predator | Introduce | Eats Mouse, Squirrel, and young Deer, and can scavenge |
| Fungus | Decomposer | Start | Breaks down dead plants and wood |
| Earthworm | Decomposer | Introduce | Breaks down leaf litter; sensitive to flood and drought |
| Fly | Decomposer | Introduce | Larvae break down waste and remains; food for Toad |
| Vulture | Scavenger | Introduce | Eats animal remains, which speeds up nutrient return |

The six niches are producer, primary consumer, insect eater, predator, decomposer, and scavenger. Insect eater and scavenger start empty, giving students gaps to notice.

**Balancing Deer:** without Coyote, Deer grow slowly but steadily until they strip the groundcover. This should take several seasons, so students have time to see it coming. Coyote or the "reduce a population" action can control them.

**Balancing Oak:** without regular burns, Oak slowly crowds in and shades the groundcover. Fire kills young Oak but spares most mature trees. Yaupon is the fast spreader that adds fuel; Oak is slow, helpful in small numbers, and a problem only if it takes over.

**Balancing Squirrel:** Squirrel struggles on pine seeds alone, so it does well only after Oak is established.

**Balancing Mouse and Grasshopper:** they compete for the same plants. Without enough predators, Mouse booms, groundcover shrinks, and Grasshopper starves. Scarce prey are harder to find, so hunting alone rarely wipes out a species.

**Species limit:** the first version stops at 16. Each addition makes crashes harder for students to trace.

## 7. Disturbances

| Event | Timing | What it does | What helps |
|---|---|---|---|
| **Hurricane** | Visible countdown to each year's season; strength varies | Knocks down Pine and Oak, reduces animals, adds fuel, and leaves debris that smothers groundcover until decomposers clear it | Healthy populations, decomposers |
| **Fire** | Risk meter; lightning timing varies | Low fuel: gentle groundcover fire. High fuel: severe fire | Prescribed burns, thinning |
| **Flood** | Forecast one season ahead | Washes nitrogen from soil; reduces Earthworm, Mouse, and Grasshopper | Plant cover, backup decomposers and prey |
| **Drought** | Forecast one season ahead | Slows producers, shrinks the energy supply, raises fire risk | Varied producers, not too many consumers |

The game sets when lightning strikes. The student's fuel level sets how bad the fire is.

### Making each game feel unique

- **Vary five things:** event type, timing, strength, order, and combination.
- **Use combinations:** a drought before lightning, a hurricane followed by a flood, or a flood that washes away fertilizer.
- **Vary the forecast text** so repeated events still feel different.
- **Possible later events:** hard freeze and pine beetle outbreak.

## 8. Tutorial and randomized games

| Mode | Used for | Events |
|---|---|---|
| **Tutorial** | Whole class together, led by the teacher | Same for everyone |
| **Individual game** | Every game after that | Randomized for each student |

Random events mean students cannot copy each other's moves. They can still share *ideas*, such as "burn before the fuel builds up," which is real learning.

### Keeping random games fair *(proposed)*

- **Tested scenarios:** the game picks from a pool of at least 20 pre-tested event schedules, instead of generating anything at all. Students are unlikely to notice repeats.
- **Equal difficulty:** every schedule has one major, two moderate, and two minor events.
- **Room to recover:** no major event in Year 1, and no major or moderate event in the last three seasons.
- **No hidden dice rolls:** once a schedule is picked, the same choices always give the same result.
- **Game code:** the final report shows a code so the teacher can replay that schedule. Students do not see it during play.

### Tutorial outline *(proposed)*

The tutorial is a shortened 2-year game with one mild storm and one lightning strike. It teaches the controls, bars, and forecasts. It does not explain Resilience.

## 9. Crashes

Every crash needs **a warning, a traceable cause, and a short explanation afterward**. Events can trigger a crash, but student choices determine how bad it gets.

| Cause | Warning | Result |
|---|---|---|
| Too few predators | Deer or Mouse rising, groundcover shrinking | Overgrazing, then grazers starve |
| Too few decomposers | Dead matter building up, soil nitrogen falling | Producers decline, then everything above them |
| No fire | Fuel, Yaupon, and any Oak rising | Wiregrass declines; severe fire if lightning strikes |
| Burning too often | "Still recovering from fire" showing | Groundcover never regrows, and grazers go hungry |
| Too much fertilizer | Soil nitrogen high, one plant spreading | Plant diversity falls |
| Too many predators | Prey falling, energy shortage | Predators starve |

Explanations describe the chain of events, such as "Mouse declined after the flood, and Rat Snake had little else to eat." They stop short of naming resilience or backup species as the lesson.

To prevent crashes that make no sense, the engine limits how much a population can change in one normal season. Disturbances can exceed that limit.

## 10. Scoring: 200 points *(proposed split)*

Points are earned a little at a time, with partial credit, so small improvements show up in the score.

| Part | Points | How it is earned |
|---|---|---|
| **Biodiversity: species** | 40 | Up to 2 per season for healthy species present |
| **Biodiversity: niches** | 40 | Up to 2 per season for niches filled |
| **Nutrient Balance** | 60 | Up to 1 per season at each of the three sampling points |
| **Survival** | 30 | Share of established species that make it through moderate and major events |
| **Recovery** | 30 | Populations three seasons after those events, compared with just before. Species that were already struggling are compared with a healthy level instead |

- Fractions are tracked during play and rounded only in the final score.
- Survival and Recovery average across events.
- Totals are for a full 5-year game. The tutorial is not scored.

The final report shows each part of the score and the bars over time, with events marked on the graph. It does not tell students what they should have done.

## 11. The paper worksheet

Students complete a paper worksheet alongside the game or after it. **The worksheet must never become the game.** If a student stops to ask, "What's my next step to get an A?", the worksheet has failed.

**It should:**

- Let students play a full game without stopping to write.
- Use a few open questions with many good answers.
- Ask about *their* ecosystem, so answers differ naturally.
- Reward reasoning, including from a game that collapsed.

**It should not:**

- Give step-by-step play instructions or checkpoints.
- Ask definition or fill-in-the-blank questions.
- Require a certain score or a certain move.
- Hint at how Resilience works.

**Example prompts** *(proposed)*:

- Tell the story of the biggest change in your ecosystem. What set it off?
- What do you think the Resilience bar is measuring? What did you see that makes you think so?
- Sketch your food web at its strongest. What made it strong?
- If you played again, what would you try, and what do you predict would happen?

The game itself never pauses for worksheet questions or refers to the worksheet.

## 12. Standards

NGSS guides the design. **Lesson plans and other front-facing documents use the Texas TEKS.** Descriptions below are paraphrased; check official wording before publishing lesson materials.

| Game feature | TEKS Biology | NGSS |
|---|---|---|
| Food web and species relationships | B.13(A): ecological relationships and ecosystem stability | HS-LS2-2 |
| Energy and nitrogen disruptions | B.13(B): disruptions to matter cycling and energy flow | HS-LS2-4 |
| Nutrient Balance | B.13(C): nitrogen cycle and ecosystem stability | HS-LS2-4 |
| Disturbances, biodiversity, and recovery | B.13(D): environmental change, biodiversity, and stability | HS-LS2-6 |

## 13. Misconceptions to avoid

| Avoid suggesting | Show instead |
|---|---|
| Energy cycles | Energy flows through; nutrients cycle |
| Predators add energy | Predators depend on energy from producers |
| A species matters as soon as it arrives | It must survive and fill its niche first |
| Balance means nothing changes | Healthy ecosystems change and recover |
| Fire is always bad | Regular, small fires help this ecosystem |
| If some fire is good, more is better | Plants need time to regrow between fires |
| More nutrients are always better | Too much can reduce diversity |
| More species always means more stable | Backup roles and strong food sources matter most |
| Scavengers and decomposers are the same | Scavengers eat remains; decomposers break them down into nutrients |

## 14. Classroom and technical needs

- Runs in a browser on low-powered school laptops.
- No student accounts, and no personal information collected.
- Works with a mouse, trackpad, or keyboard.
- Never relies on color alone to communicate.
- Uses short text at a 9th grade reading level or below.
- Stores species, niches, and events as data, separate from the engine, so new ecosystems can be added.

## 15. Engine prototype results

The rules run in `src/engine.js`, with species in `src/flatwoods.js` and event schedules in `src/scenarios.js`. Run `npm test` for the checks and `npm run balance` for the full report.

A first playable screen is in `index.html`, `style.css`, and `src/screen.js`. Run `npm start` to play it, or `npm run build` to pack the whole game into one file, `dist/balancing-act.html`, that opens with a double-click. The tutorial is not built yet.

Average scores from simulated players across all 20 schedules:

| Play style | Score out of 200 |
|---|---|
| Food web builder | 168 |
| Fire and soil manager | 160 |
| Steady planner | 158 |
| Never burns | 146 |
| Banks points, then rebuilds | 111 |
| Clicks at random | 109 |
| Does nothing | 92 |
| Fertilizes every season | 68 |

- **Resilience is real:** a higher bar before an event goes with coming through it better (correlation about 0.6). Backups help least in hurricanes.
- **Still to watch:** careful simulated players still finish with unspent Freedom points.
- **Not yet tested:** real students, and school laptops.

## 16. First version

**Included:** one ecosystem, 16 species, five actions, four disturbance types, the shared tutorial, randomized individual games, all bars and resources, and a final report.

**Later:** more event types, new ecosystems with more specialized niches, and a teacher tool for building scenarios.

**Ready for class when:**

- Doing nothing leads to a gradual, explainable decline and scores below 100.
- At least two different strategies can score well, at least 40 points ahead of random clicking.
- The same strategy scores similarly across the scenario pool.
- Each crash in section 9 can be caused on purpose and explained by a student.
- Test players can work out what Resilience measures without being told.
- Banking points and rebuilding after a disaster does not score better than preparing for it.
- A full game fits in 25 minutes.
