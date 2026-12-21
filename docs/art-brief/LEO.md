# Castle Climb · Leo

Leo starts each castle in linen with a wooden practice sword. A sword, potion or golden relic from a platform, chest or Tally’s shop advances his outfit one step. The changes are cosmetic and leave all arithmetic and combat rules intact.

| Power upgrades this castle | Gear |
| --- | --- |
| 0 | Linen tunic and wooden sword |
| 1 | Studded leather and short sword |
| 2 | Polished steel armor and longsword |
| 3 or more | Royal blue and gold armor, cape and jeweled sword |

Armor carries between towers. Restarting a tower restores its entry gear. Choosing **Keep climbing** after a loss retains the current outfit. Shields are independent. A stronger or equal enemy consumes one shield, and Leo braces as it splits. With no shield, he recoils and lands dazed before the recovery panel opens.

The game reuses Leo’s painted head and the existing shield and sword pickups. [SimpliGen jobs](leo-simpligen.json) list the source images for ten new transparent equipment pieces. The renderer moves the torso, limbs, paws, head, mane, tail, cape and weapons in real time. Footfalls follow distance on the path. The game triggers sound and impact effects at weapon contact.

## Local review

Run `python docs/art-brief/serve.py` from the repository and open [Leo’s armory](http://127.0.0.1:8174/docs/art-brief/leo.html). Select an action to compare all four outfits. Use the slider to pause on a pose, switch direction, or turn on slow motion. The link to Castle Climb enables frame statistics on the stage canvas.

Run `node docs/art-brief/check-leo.mjs` to check the assets, transitions, drawing commands and shield states. The review page and game use the same character renderer.

The ZIP overlays repository version bf0d630. It includes the earlier Castle Climb scenery files required by the updated game. Royal Architect is separate.
