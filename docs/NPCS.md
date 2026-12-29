# Every NPC, and where its body and animation come from

Taken from the game's `FOES` (`src/cast.js`), `KINDS` and `SWARMS` (game `data.js`) at game version 0.27.0. Regenerate it when the game's roster changes.

## Animation sets

NPCs do not have their own animations. They share these seven sets, so editing one set changes everyone who uses it.

| Set | Source model | idle | run | attack | wind-up ends / strike ends | other |
|---|---|---|---|---|---|---|
| melee | lean.glb | Idle 4.17 s | Run .88 s | SwordSlash 1.04 s | .30 / .62 | Death 2.08 s |
| gun | hooded.glb | Idle_Gun_Pointing 2.08 s | Run 1.00 s | Gun_Shoot .75 s | 0 / 1 | holds Idle_Gun_Pointing while aiming, Death 1.33 s |
| archer | hooded.glb | Idle_Sword 2.08 s | Run 1.00 s | Sword_Slash 1.29 s | .30 / .70 | Death 1.33 s |
| heavy | armored.glb | Idle_Sword 1.67 s | Walk 1.33 s | Sword_Slash 1.00 s | .28 / .70 | Death 1.04 s |
| predator | wolf.glb | Idle_2_HeadLow 4.00 s | Gallop .54 s | Attack 1.33 s | 0 / 1 | Gallop_Jump .92 s (leap), Death 1.04 s |
| grazer | stag.glb | Idle 3.33 s | Gallop .50 s | none | | no attack or death clip |
| plain | lean.glb | Idle | Run | none | | allies on foot or horseback |

The last fractions are parts of the attack clip (`cock`, `end`). The game stretches the wind-up over the foe's warning time and plays wind-up to strike end in .24 s. A new attack needs the same two marks.

# The list, in the order to show it

Grouped by the hero who meets them. Someone met by several heroes is listed once, under the first.

## Guo San's foes

| Kind | Name | Behaves as | Model | Set | Also met by |
|---|---|---|---|---|---|
| `bandit` | Bandit | grunt | foe_bandit.glb | melee | - |
| `hound` | Hound | pouncer | wolf.glb | predator | Ketil, Baldo Ferrante, Owen Tully |
| `conscript` | Conscript | grunt | foe_conscript.glb | melee | - |
| `cataphract` | Armored rider | charger | foe_cataphract.glb | melee | - |
| `drummer` | War drummer | caller | foe_drummer.glb | melee | - |
| `champion` | Rival captain (Captain Rinaldo) | brute | foe_champion.glb | heavy | Ketil, Baldo Ferrante |
| `gunner` | Submachine gunner | shooter | foe_bayonet.glb | gun | Alektryon, Ona, Owen Tully |

## Alektryon's foes

| Kind | Name | Behaves as | Model | Set | Also met by |
|---|---|---|---|---|---|
| `raider` | Sea raider | grunt | foe_raider.glb | melee | - |
| `hittite` | Hittite shield bearer | grunt | foe_hittite.glb | melee | - |
| `bronze` | Bronze champion (Bronze Phaidros) | brute | foe_bronze.glb | heavy | - |
| `lion` | Lion | pouncer | wolf.glb | predator | Ona |
| `chariot` | Chariot | charger | foe_chariot.glb | melee | - |
| `horn` | Horn blower | caller | foe_horn.glb | melee | Ketil |

## Ketil's foes

| Kind | Name | Behaves as | Model | Set | Also met by |
|---|---|---|---|---|---|
| `fyrd` | Levy spearman | grunt | foe_fyrd.glb | melee | - |
| `huscarl` | Shield wall | grunt | foe_huscarl.glb | melee | - |
| `boar` | Wild boar | charger | wolf.glb | predator | Maka |
| `marksman` | Marksman | shooter | foe_marksman.glb | gun | Argunubo, Maka, Baldo Ferrante, Owen Tully |

## Maka's foes

| Kind | Name | Behaves as | Model | Set | Also met by |
|---|---|---|---|---|---|
| `rival` | Rival islander | grunt | foe_rival.glb | melee | - |
| `dog` | Island dog | pouncer | wolf.glb | predator | - |
| `chief` | Rival chief (Chief Tavake) | brute | foe_chief.glb | melee | - |
| `conch` | Conch blower | caller | foe_conch.glb | melee | - |

## Baldo Ferrante's foes

| Kind | Name | Behaves as | Model | Set | Also met by |
|---|---|---|---|---|---|
| `militia` | City militia | grunt | foe_militia.glb | melee | - |
| `pavise` | Pavise bearer | grunt | foe_pavise.glb | melee | - |
| `lancer` | Hired lance | charger | foe_lancer.glb | melee | - |
| `trumpet` | Trumpeter | caller | foe_trumpet.glb | melee | - |

## Argunubo's foes

| Kind | Name | Behaves as | Model | Set | Also met by |
|---|---|---|---|---|---|
| `flores` | Homo floresiensis | grunt | foe_flores.glb | melee | - |
| `sapiens` | Newcomer | grunt | foe_sapiens.glb | melee | - |
| `hyena` | Cave hyena | pouncer | wolf.glb | predator | Ona |
| `deer` | Giant deer | charger | stag.glb | grazer | - |
| `buffalo` | Long-horned buffalo (The Widowmaker) | brute | stag.glb | grazer | Ona |

## Ona's foes

| Kind | Name | Behaves as | Model | Set | Also met by |
|---|---|---|---|---|---|
| `band` | Other band | grunt | foe_band.glb | melee | - |
| `warthog` | Warthog | charger | wolf.glb | predator | - |

## Owen Tully's foes

| Kind | Name | Behaves as | Model | Set | Also met by |
|---|---|---|---|---|---|
| `bayonet` | Bayonet | grunt | foe_bayonet.glb | melee | - |
| `grenadier` | Grenadier | lobber | foe_grenadier.glb | melee | - |
| `eight` | One of the eight (Subject Three) | brute | foe_eight.glb | melee | - |
| `sprinter` | Failed subject | charger | foe_sprinter.glb | melee | - |
| `officer` | Officer | caller | foe_officer.glb | melee | - |

## Allies and mounts

| Kind | Name | Behaves as | Model | Set | Also met by |
|---|---|---|---|---|---|
| `company` | - | - | foe_company.glb | melee | - |
| `bearer` | - | - | foe_bearer.glb | melee | - |
| `horse` | - | - | stag.glb | grazer | - |
| `nomad` | - | - | lean.glb | plain | - |
| `ally` | - | - | foe_raider.glb | plain | - |

## Bosses

The second boss, `tower` (The engine), is a machine built in code in the game's `view.js`. So are `eagle` and `cannon`. None of the three has a posable body.

| Kind | Name | Behaves as | Model | Set | Also met by |
|---|---|---|---|---|---|
| `bull` | The great bull | - | stag.glb | grazer | everyone |

## Rare or used by something else

`thrower`, `slinger` and `bowman` turn up rarely in any run. `crew` serves the cannon. `beast` has no fight.

| Kind | Name | Behaves as | Model | Set | Also met by |
|---|---|---|---|---|---|
| `beast` | - | - | stag.glb | grazer | - |
| `thrower` | Spear thrower | lobber | foe_thrower.glb | melee | - |
| `slinger` | Slinger | lobber | foe_slinger.glb | melee | - |
| `bowman` | Bowman | lobber | foe_bowman.glb | archer | - |
| `crew` | Gun crew | grunt | lean.glb | melee | - |

## On the shelf

Finished models that are in no fight right now. The five without a `foe_` model are the oldest placeholders; show them last or leave them out.

| Kind | Name | Behaves as | Model | Set | Also met by |
|---|---|---|---|---|---|
| `grunt` | - | - | lean.glb | melee | - |
| `pouncer` | - | pouncer | wolf.glb | predator | - |
| `shooter` | - | - | hooded.glb | gun | - |
| `brute` | - (The big one) | brute | armored.glb | heavy | - |
| `hunter` | The great wolf | - | wolf.glb | predator | - |
| `bear` | Cave bear (Old Grief) | brute | wolf.glb | predator | - |
| `crossbow` | Crossbowman | shooter | foe_crossbow.glb | gun | - |
| `general` | General (General Ma) | brute | foe_general.glb | heavy | - |
| `thegn` | Thegn (Thegn Wulfric) | brute | foe_thegn.glb | heavy | - |
| `arbalest` | City crossbow | shooter | foe_arbalest.glb | gun | - |
