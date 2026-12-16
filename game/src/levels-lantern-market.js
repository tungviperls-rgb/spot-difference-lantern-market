// The three night-market scenes. Each level shares the market skeleton
// (stall, lantern strings, rooftops, the market cat) but wears its own
// palette, sign, and foreground goods, and hides 7 differences. Later
// levels shrink the click radius and the clock, so the hunt tightens.
// Coordinates are in panel space: every panel is 600 x 540.

function diff(id, x, y, r, label) {
  return { id, x, y, r, label };
}

export const PANEL_WIDTH = 600;
export const PANEL_HEIGHT = 540;

export const LEVELS = [
  {
    name: "Fruit Stall",
    tagline: "Oranges, mangoes and one very smug cat",
    seconds: 180,
    seed: 11,
    sky: ["#2b1b5e", "#54307e", "#8a4b7c"],
    roof: "#1d123f",
    awning: ["#ff5964", "#ffe9b8"],
    stallWood: "#7a4a2b",
    counter: "#93592f",
    signText: "FRUIT",
    signAltText: "FRUITS",
    goods: "fruit",
    heroLantern: "#ff5964",
    heroLanternAlt: "#2ec4b6",
    diffs: [
      diff("hero-lantern", 96, 118, 46, "The big lantern changed colour"),
      diff("moon", 528, 66, 38, "The crescent moon filled in"),
      diff("bunting-flag", 300, 140, 34, "A bunting flag changed colour"),
      diff("stall-sign", 300, 238, 52, "The stall sign gained a letter"),
      diff("string-bulb", 452, 166, 30, "A string bulb went out"),
      diff("foreground-goods", 168, 438, 48, "An extra orange joined the pile"),
      diff("market-cat", 486, 462, 46, "The cat lost its red scarf"),
    ],
  },
  {
    name: "Lantern Wall",
    tagline: "A hundred paper suns, seven quiet changes",
    seconds: 165,
    seed: 47,
    sky: ["#101d4e", "#27356e", "#5c3a78"],
    roof: "#0d1433",
    awning: ["#2ec4b6", "#fff3d6"],
    stallWood: "#5d3a24",
    counter: "#75482a",
    signText: "LANTERNS",
    signAltText: "LANTERN",
    goods: "lanterns",
    heroLantern: "#ffb703",
    heroLanternAlt: "#ff5964",
    diffs: [
      diff("hero-lantern", 96, 118, 42, "The big lantern changed colour"),
      diff("moon", 528, 66, 34, "The crescent moon filled in"),
      diff("bunting-flag", 300, 140, 30, "A bunting flag changed colour"),
      diff("stall-sign", 300, 238, 48, "The stall sign lost a letter"),
      diff("string-bulb", 452, 166, 27, "A string bulb went out"),
      diff("foreground-goods", 168, 438, 44, "A lantern vanished from the stack"),
      diff("market-cat", 486, 462, 42, "The cat lost its red scarf"),
    ],
  },
  {
    name: "Noodle Cart",
    tagline: "Steam, chopsticks and a cat who wants dinner",
    seconds: 150,
    seed: 83,
    sky: ["#33184e", "#6d2a5e", "#a34a63"],
    roof: "#22103a",
    awning: ["#ffb703", "#c9184a"],
    stallWood: "#6b3f22",
    counter: "#8a5527",
    signText: "NOODLES",
    signAltText: "NOODLE",
    goods: "noodles",
    heroLantern: "#c9184a",
    heroLanternAlt: "#ffb703",
    diffs: [
      diff("hero-lantern", 96, 118, 38, "The big lantern changed colour"),
      diff("moon", 528, 66, 31, "The crescent moon filled in"),
      diff("bunting-flag", 300, 140, 27, "A bunting flag changed colour"),
      diff("stall-sign", 300, 238, 44, "The stall sign lost a letter"),
      diff("string-bulb", 452, 166, 24, "A string bulb went out"),
      diff("foreground-goods", 168, 438, 40, "An extra bowl appeared on the stool"),
      diff("market-cat", 486, 462, 38, "The cat lost its red scarf"),
    ],
  },
];
