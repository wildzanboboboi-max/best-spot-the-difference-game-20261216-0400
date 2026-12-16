// Second Look — the five plates and the seven shifts hiding in each twin.
// Coordinates are panel-local: every plate is painted into a 590 x 470 box,
// once as the original and once with each listed shift flipped.

export const PANEL_W = 590;
export const PANEL_H = 470;

export const SCENES = [
  {
    id: 'train',
    name: 'The Alpine Night Train',
    tag: 'Plate I · snow, steam and one cat conductor',
    seconds: 150,
    tolerance: 46,
    accent: '#ffd166',
    diffs: [
      { x: 518, y: 62, label: 'the moon thins to a crescent' },
      { x: 104, y: 148, label: 'the station clock jumps an hour' },
      { x: 392, y: 296, label: 'a cat takes the window seat' },
      { x: 292, y: 214, label: 'the middle platform lamp goes out' },
      { x: 196, y: 104, label: 'the station sign loses its star' },
      { x: 66, y: 392, label: 'the snowman swaps his scarf' },
      { x: 448, y: 118, label: 'one bird leaves the wire' },
    ],
  },
  {
    id: 'reef',
    name: 'The Coral Post Office',
    tag: 'Plate II · mail arrives by turtle',
    seconds: 140,
    tolerance: 44,
    accent: '#6ef3d6',
    diffs: [
      { x: 300, y: 150, label: 'the turtle grows a gold spot' },
      { x: 486, y: 402, label: 'the treasure chest spills open' },
      { x: 108, y: 118, label: 'the jellyfish blushes pink' },
      { x: 168, y: 424, label: 'a second starfish moves in' },
      { x: 430, y: 226, label: 'the lead fish loses its stripe' },
      { x: 74, y: 330, label: 'the clam shows its pearl' },
      { x: 540, y: 320, label: 'the kelp blooms a flower' },
    ],
  },
  {
    id: 'alley',
    name: 'Ramen Alley, 11:47 PM',
    tag: 'Plate III · steam, neon and a scooter',
    seconds: 130,
    tolerance: 42,
    accent: '#ff7ab6',
    diffs: [
      { x: 86, y: 120, label: 'the tall sign changes its glyph' },
      { x: 300, y: 84, label: 'one lantern stops glowing' },
      { x: 452, y: 408, label: 'the alley cat turns ginger' },
      { x: 512, y: 300, label: 'the vending machine pours green' },
      { x: 196, y: 236, label: 'the noren curtain swaps its mark' },
      { x: 356, y: 330, label: 'someone bites the giant noodle bowl sign' },
      { x: 540, y: 140, label: 'a window cat wakes up' },
    ],
  },
  {
    id: 'oasis',
    name: 'The Caravan at the Oasis',
    tag: 'Plate IV · three camels, one argument about dates',
    seconds: 120,
    tolerance: 40,
    accent: '#ffb35c',
    diffs: [
      { x: 88, y: 74, label: 'the sun puts its rays away' },
      { x: 330, y: 320, label: 'the middle camel changes blankets' },
      { x: 500, y: 170, label: 'the palm drops a coconut' },
      { x: 150, y: 238, label: 'the tent flag flips its colour' },
      { x: 452, y: 416, label: 'the water jar gains a stripe' },
      { x: 262, y: 110, label: 'a third bird joins the sky' },
      { x: 96, y: 402, label: 'the well bucket comes up full' },
    ],
  },
  {
    id: 'library',
    name: 'The Clockwork Library',
    tag: 'Plate V · the owl reads everything twice',
    seconds: 110,
    tolerance: 38,
    accent: '#c9a7ff',
    diffs: [
      { x: 295, y: 96, label: 'the great clock strikes differently' },
      { x: 478, y: 196, label: 'the owl puts on spectacles' },
      { x: 112, y: 330, label: 'the globe repaints a continent' },
      { x: 295, y: 392, label: 'the fireplace flares green' },
      { x: 82, y: 212, label: 'one book leans the other way' },
      { x: 452, y: 404, label: 'a cat claims the armchair' },
      { x: 74, y: 150, label: 'a candle on the shelf goes out' },
    ],
  },
];

export function sceneById(id) {
  return SCENES.find((s) => s.id === id) || SCENES[0];
}
