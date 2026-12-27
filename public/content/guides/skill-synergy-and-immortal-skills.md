---
id: skill-synergy-and-immortal-skills
title: Skill Sub-Systems & Immortal Skills Guide
description: Universal guide to the four Skill header orbs, Skill Stone before/after upgrades, Skill acquisition priority (Starter to Endgame), generalized Rave vs Mantra calculations, and ease-of-use tier lists.
tags:
  - guides
  - skills
  - skill-stones
  - immortal-skills
  - tier-list
  - synergy
category: Guides
date: 2026-12-27
---

# Skill Sub-Systems & Immortal Skills Guide

Inside the **Skill** tab header sit **four sub-systems** that multiply the output of every skill on your bar. Knowing how to prioritize and link them—alongside **Spirits** and **Beasts**—separates average auto-equipped loadouts from high-efficiency builds.

![Cross-system synergy loop connecting Skill Stones, Prime Familiars, Spirits, Skill Mastery, Immortal Skills, and Beasts](/images/guides/synergy-loop-diagram.jpg)

## The 4 Skill Header Orbs (Left to Right)

![Skill tab header showing Skill Proficiency and the four colored sub-system orbs](/images/guides/skills-header-subsystems.jpg)

| Orb | System Name | Core Purpose |
|-----|-------------|--------------|
| **Purple Demon** | **Familiar** | Combines `Attribute + Battle + Weapon` into a Prime Familiar ([Familiar Guide](/guides/familiars-guide)) |
| **Silver Hexagon** | **Skill Refinement Grounds** | `5-minute` training arena with Sepir to roll and refine **Skill Stones** |
| **Cyan Star** | **Skill Mastery** | Branching passive tree providing permanent stat and skill boosts |
| **Gold Orb** | **Immortal Skills** | Houses endgame Immortal skills: **Rave** (active burst echo) and **Mantra** (0-slot global passive) |

![Skill Refinement Grounds interface with Sepir](/images/guides/skill-refinement-grounds.jpg)

![Skill Mastery branching passive tree](/images/guides/skill-mastery-tree.jpg)

## Skill Stones: Before vs After Upgrade (`Tier A` vs `Tier B`)

Skill Stones attach by **element** (`Fire`, `Water`, `Wind`, `Earth`) and **shape**:

| Shape | Stone Type | Tier A *(Early)* | Tier B *(Upgraded)* | Key Skills Impacted |
|-------|------------|-----------------:|--------------------:|---------------------|
| **Triangle** | **Cooldown Stone** | `-4%` CD | **`-7%` CD** | `Meditation` (Water), `Demon Hunt` (Earth), `Blizzard` (Water) |
| **Square** | **Time Stone** | `+4%` Duration | **`+7%` Duration** | `Wrath of Gods` (Earth), `Strong Current` (Water), `Flowing Blade` (Water) |
| **Diamond** | **Heat Stone** | `-4%` Hits Needed | **`-7%` Hits Needed** | `Earth's Will` (Earth), `Speed Sword` (Wind) |

> **Rule of Thumb:** A stone only adds value if your active preset equips skills matching **both its element and mechanic**. For instance, a `Water Cooldown` stone speeds up `Meditation`, which recursively accelerates the cast rate of every other cooldown skill on your bar.

## Immortal Skills: Generalized `Rave` vs `Mantra` Math

![Immortal Rave skill card showing 70% echo of damage done to one enemy for 5 seconds](/images/guides/immortal-rave-stats.jpg)

![Immortal Mantra skill card showing +30% Total ATK and HP without using a skill slot](/images/guides/immortal-mantra-stats.jpg)

- **Rave** (Active, `60s CD`, `50 MP`, range `6`, max Lv.`5`): echoes **`70% + 10%/Lv`** of all damage dealt to one enemy during a `5-second` burst window.
- **Mantra** (Passive, `0 MP`, **0 skill slots used**, max Lv.`5`): permanently grants **`+30% + 10%/Lv`** Total ATK & HP across every mode.

### Generalized 60-Second Boss Formula

```text
Rave Echo Bonus = (Total 60s DPS) x (5s / 60s) x (Burst Alignment Factor) x (Echo %) x (Casts/min)
Mantra Gain     = (Base Total ATK & HP) x (1 + 0.30 + 0.10 x (Level - 1))
```

*(Where `Burst Alignment Factor` rises sharply—from `~1.5x` on generic rotation up to `~2.2x+` when fired directly inside `Wrath of Gods` + `Noah` + Prime Familiar burst windows.)*

### Lv.1-5 Impact Comparison Table (Normalized Index, Baseline = `100.0`)

| Skill & Level | Effect | Relative 60s Boss Index | Verdict |
|---------------|--------|------------------------:|---------|
| **No Mantra** *(Before)* | Base ATK & HP | `100.0` | Baseline |
| **Mantra Lv.1** | `+30%` ATK & HP (**0 slots**) | **`130.0` (`+30%`)** | **S+ Mandatory (Every Mode)** |
| **Mantra Lv.2** | `+40%` ATK & HP | **`140.0` (`+40%`)** | Huge permanent gain |
| **Mantra Lv.3** | `+50%` ATK & HP | **`150.0` (`+50%`)** | Huge permanent gain |
| **Mantra Lv.4** | `+60%` ATK & HP | **`160.0` (`+60%`)** | Huge permanent gain |
| **Mantra Lv.5** | `+70%` ATK & HP | **`170.0` (`+70%`)** | Endgame ceiling |
| **Rave Lv.1** *(added into empty slot + `Wrath of Gods`)* | `70%` 5s echo | **`~186.9` (big jump)** | **S-Tier whenever a slot is free** |
| **Rave Lv.1** *(replacing `Strong Current` in Rift)* | `70%` 5s echo | **`~91.0` (`-9%`)** | **Do NOT drop `Strong Current` at Lv.1** |
| **Rave Lv.5** *(replacing `Strong Current` in Rift)* | `110%` 5s echo | **`~100.6` (`+0.6%`)** | Roughly breaks even with `Strong Current` |
| **Rave Lv.1** *(replacing `Dancing Waves` in survivable fight)* | `70%` 5s echo | **`~206.3` (no dodge)** | Only if boss cannot kill you |

> **Key Takeaway:** Replacing a ramping attack-speed buff like **`Strong Current`** with **`Rave Lv.1`** hurts sustained 60s DPS because fewer attacks slow down `Earth's Will` and `Speed Sword` stacking. Add `Rave` either into an open slot, in place of a filler nuke, or in place of `Dancing Waves` only when survival is guaranteed.

## Skill Acquisition & Upgrade Priority Roadmap

| Progression Tier | Farming Priority (Preset 1) | Boss / Rift Priority (Preset 2) | Core Goal |
|------------------|-----------------------------|---------------------------------|-----------|
| **Starter** | `Fulgurous`, `Red Lightning`, `Flame Wave`, `Agile`, `Earth's Will`, `Speed Sword` | `Fire Sword`, `Curved Blade`, `Burning Sword`, `Giga Impact`, `Blizzard` | Keep cooldowns low and fill all 10 slots immediately |
| **Mid-Game** | Add `Supersonic`, `Thunderbolt Slash`, `Meditation`, `Blizzard` | Prioritize **`Demon Hunt`**, **`Meditation`**, **`Strong Current`**, **`Dancing Waves`** | Split Farm vs Boss presets + start refining matching Skill Stones |
| **Endgame** | Tune Wind `A/B` stones + `Je-Pe-Mus` + `Golden Bat` *(do NOT slot `Rave`)* | Prioritize **`Wrath of Gods`**, **`Mantra` (0 slots)**, then **`Rave`** | Align all 6 layers: Skills + Stones + Familiar + Spirits + Immortal + Drago |

## Ease-of-Use & Synergy Tier List

| Tier | Skill / Synergy Piece | Category | Ease of Use | Notes |
|------|-----------------------|----------|-------------|-------|
| **S** | **Mantra** | Immortal Passive | **Effortless (0 Slots)** | Always active across every single mode |
| **S** | **Meditation** | Cooldown Reset | **Easy (Auto)** | Multiplies cast rate of entire bar; loves `Water CD` stone |
| **S** | **Earth's Will / Speed Sword / Burning Sword / Curved Blade** | Ramping Passives | **Easy (Auto)** | Backbone of every build; trigger **Drago** boss multipliers |
| **S** | **Wrath of Gods + Rave** | Boss Burst Combo | **Medium (Timing helps)** | Huge burst multiplier in single-target boss windows |
| **A** | **Demon Hunt** | Active Boss Burst | **Easy (Auto)** | Premier single-target nuke paired with `Ti-Ku-Na` |
| **A** | **Fulgurous / Supersonic / Red Lightning / Agile** | Wave-Clear Core | **Easy (Auto)** | Fastest `10/18 MPW` clear speed |
| **A** | **Dancing Waves** | Survival Dodge | **Easy (Auto)** | Mandatory in hard Rift / boss tiers where attacks one-shot |
| **B** | **Rage** | HP-Scaling Buff | **Hard (Situational)** | Only beats safer buffs when HP drops reliably without dying |

## Related Guides & Tools

- [Skill Database](/database/skills)
- [Skill Builder Tool](/skill-builder)
- [Familiar Guide](/guides/familiars-guide)
- [Beasts System Guide](/guides/beasts-guide)
- [Adventure Dungeons & Battle Settings](/guides/adventure-dungeons)
