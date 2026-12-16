// The twelve night-market stalls of Lantern Market: 12 levels x 7
// differences = 84 planted changes. Every stall shares the market
// skeleton (stall, lantern strings, rooftops, the market cat) but wears
// its own palette, sign, goods, scarf and bunting colours, seeded so the
// crowd of stars, windows and fireflies differs too. Later stalls shrink
// the click radius and the clock, and stalls 9-12 are Mirror Mode: the
// right-hand picture is flipped left-to-right, so every change must be
// matched in reverse. Coordinates are panel space: 600 x 540.

function diff(id, x, y, r, label) {
  return { id, x, y, r, label };
}

export const PANEL_WIDTH = 600;
export const PANEL_HEIGHT = 540;

// The seven hooks every stall hides, at fixed spots on the shared
// skeleton; only the labels and the click radii change per stall.
const HOOKS = [
  ["hero-lantern", 96, 118, 46],
  ["moon", 528, 66, 38],
  ["bunting-flag", 300, 140, 34],
  ["stall-sign", 300, 238, 52],
  ["string-bulb", 452, 166, 30],
  ["foreground-goods", 168, 438, 48],
  ["market-cat", 486, 462, 46],
];

const THEMES = [
  {
    name: "Fruit Stall", tagline: "Oranges, mangoes and one very smug cat",
    seed: 11, goods: "fruit", signText: "FRUIT", signAltText: "FRUITS",
    signLabel: "The stall sign gained a letter",
    fgLabel: "An extra orange joined the pile",
    sky: ["#2b1b5e", "#54307e", "#8a4b7c"], roof: "#1d123f",
    awning: ["#ff5964", "#ffe9b8"], stallWood: "#7a4a2b", counter: "#93592f",
    heroLantern: "#ff5964", heroLanternAlt: "#2ec4b6",
    scarf: "#c9184a", bunting: "#2ec4b6", buntingAlt: "#c9184a",
  },
  {
    name: "Lantern Wall", tagline: "A hundred paper suns, seven quiet changes",
    seed: 47, goods: "lanterns", signText: "LANTERNS", signAltText: "LANTERN",
    signLabel: "The stall sign lost a letter",
    fgLabel: "A lantern vanished from the stack",
    sky: ["#101d4e", "#27356e", "#5c3a78"], roof: "#0d1433",
    awning: ["#2ec4b6", "#fff3d6"], stallWood: "#5d3a24", counter: "#75482a",
    heroLantern: "#ffb703", heroLanternAlt: "#ff5964",
    scarf: "#2ec4b6", bunting: "#ffb703", buntingAlt: "#7be0d3",
  },
  {
    name: "Noodle Cart", tagline: "Steam, chopsticks and a cat who wants dinner",
    seed: 83, goods: "noodles", signText: "NOODLES", signAltText: "NOODLE",
    signLabel: "The stall sign lost a letter",
    fgLabel: "An extra bowl appeared on the stool",
    sky: ["#33184e", "#6d2a5e", "#a34a63"], roof: "#22103a",
    awning: ["#ffb703", "#c9184a"], stallWood: "#6b3f22", counter: "#8a5527",
    heroLantern: "#c9184a", heroLanternAlt: "#ffb703",
    scarf: "#ffb703", bunting: "#ff8fa3", buntingAlt: "#8dff6a",
  },
  {
    name: "Tea House", tagline: "Jasmine steam over blue porcelain",
    seed: 129, goods: "tea", signText: "TEA HOUSE", signAltText: "TEAHOUSE",
    signLabel: "The stall sign lost its space",
    fgLabel: "An extra teapot joined the crate",
    sky: ["#0d2b3e", "#175263", "#3d7a72"], roof: "#0a1f2e",
    awning: ["#7be0d3", "#fff3d6"], stallWood: "#4e3a26", counter: "#6b4e30",
    heroLantern: "#2ec4b6", heroLanternAlt: "#c77dff",
    scarf: "#7be0d3", bunting: "#ffd166", buntingAlt: "#ff5964",
  },
  {
    name: "Spice Market", tagline: "Chilli red, turmeric gold, seven secrets",
    seed: 167, goods: "spice", signText: "SPICES", signAltText: "SPICE",
    signLabel: "The stall sign lost a letter",
    fgLabel: "An extra spice bowl appeared",
    sky: ["#3d1530", "#7a2440", "#b3543f"], roof: "#2a0f22",
    awning: ["#ff9f43", "#7a2440"], stallWood: "#6e4020", counter: "#8a5527",
    heroLantern: "#ff9f43", heroLanternAlt: "#8ac926",
    scarf: "#ff9f43", bunting: "#c9184a", buntingAlt: "#ffd166",
  },
  {
    name: "Flower Cart", tagline: "Marigolds at midnight, petals everywhere",
    seed: 211, goods: "flowers", signText: "FLOWERS", signAltText: "FLOWER",
    signLabel: "The stall sign lost a letter",
    fgLabel: "An extra tall bloom sprouted",
    sky: ["#241447", "#4a2a72", "#8a4b7c"], roof: "#180d33",
    awning: ["#ff8fa3", "#fff3d6"], stallWood: "#5d3a24", counter: "#7a4a2b",
    heroLantern: "#ff8fa3", heroLanternAlt: "#ffd166",
    scarf: "#ff8fa3", bunting: "#8ac926", buntingAlt: "#ff5964",
  },
  {
    name: "Sweet Shop", tagline: "Candy jars and lollipops under the moon",
    seed: 257, goods: "sweets", signText: "SWEETS", signAltText: "SWEET",
    signLabel: "The stall sign lost a letter",
    fgLabel: "An extra lollipop popped up",
    sky: ["#2e1a5e", "#63307e", "#a34a8a"], roof: "#1f1140",
    awning: ["#c77dff", "#ffe9b8"], stallWood: "#6b3f22", counter: "#8a5527",
    heroLantern: "#c77dff", heroLanternAlt: "#2ec4b6",
    scarf: "#c77dff", bunting: "#ff8fa3", buntingAlt: "#7be0d3",
  },
  {
    name: "Paper Suns", tagline: "The last ordinary stall before the mirrors",
    seed: 307, goods: "lanterns", signText: "PAPER SUNS", signAltText: "PAPER SUN",
    signLabel: "The stall sign lost a letter",
    fgLabel: "A paper sun vanished from the stack",
    sky: ["#14264e", "#2c4478", "#6d4a7a"], roof: "#0e1a38",
    awning: ["#ffd166", "#c9184a"], stallWood: "#5d3a24", counter: "#75482a",
    heroLantern: "#ffd166", heroLanternAlt: "#c9184a",
    scarf: "#ffd166", bunting: "#2ec4b6", buntingAlt: "#ffb703",
  },
  {
    name: "Dumpling Den", tagline: "Mirror Mode: the right picture is flipped",
    seed: 359, goods: "noodles", signText: "DUMPLINGS", signAltText: "DUMPLING",
    signLabel: "The stall sign lost a letter",
    fgLabel: "An extra steamer bowl appeared",
    sky: ["#2b1040", "#5e2060", "#9c3a63"], roof: "#1c0a2e",
    awning: ["#ff5964", "#2ec4b6"], stallWood: "#6e4020", counter: "#8a5527",
    heroLantern: "#ff5964", heroLanternAlt: "#ffd166",
    scarf: "#8dff6a", bunting: "#ffd166", buntingAlt: "#2ec4b6",
  },
  {
    name: "Jasmine Tea", tagline: "Mirror Mode: match every change in reverse",
    seed: 419, goods: "tea", signText: "JASMINE", signAltText: "JASMIN",
    signLabel: "The stall sign lost a letter",
    fgLabel: "An extra teapot joined the crate",
    sky: ["#0b2e2a", "#155e52", "#3d8a72"], roof: "#07211d",
    awning: ["#8ac926", "#fff3d6"], stallWood: "#4e3a26", counter: "#6b4e30",
    heroLantern: "#8ac926", heroLanternAlt: "#ff8fa3",
    scarf: "#8ac926", bunting: "#ff8fa3", buntingAlt: "#ffd166",
  },
  {
    name: "Orchid Cart", tagline: "Mirror Mode: petals, flipped and hiding",
    seed: 479, goods: "flowers", signText: "ORCHIDS", signAltText: "ORCHID",
    signLabel: "The stall sign lost a letter",
    fgLabel: "An extra tall orchid sprouted",
    sky: ["#30124e", "#5e2a7a", "#a34a8a"], roof: "#200c38",
    awning: ["#c77dff", "#2ec4b6"], stallWood: "#5d3a24", counter: "#7a4a2b",
    heroLantern: "#c77dff", heroLanternAlt: "#ffb703",
    scarf: "#7be0d3", bunting: "#ffb703", buntingAlt: "#c9184a",
  },
  {
    name: "Festival Gate", tagline: "Mirror Mode: light the twelfth lantern",
    seed: 547, goods: "lanterns", signText: "FESTIVAL", signAltText: "FESTIVALS",
    signLabel: "The stall sign gained a letter",
    fgLabel: "A festival lantern vanished from the stack",
    sky: ["#1d1048", "#472a7a", "#8a3a63"], roof: "#130a33",
    awning: ["#ffb703", "#ff5964"], stallWood: "#6e4020", counter: "#93592f",
    heroLantern: "#ffb703", heroLanternAlt: "#2ec4b6",
    scarf: "#ff5964", bunting: "#ff5964", buntingAlt: "#8dff6a",
  },
];

export const MIRROR_FROM_LEVEL = 9; // stalls 9-12 flip the right picture

export const LEVELS = THEMES.map((theme, i) => ({
  ...theme,
  seconds: 180 - i * 5, // 3:00 down to 2:05
  mirror: i + 1 >= MIRROR_FROM_LEVEL,
  diffs: HOOKS.map(([id, x, y, r]) => {
    const label =
      id === "hero-lantern" ? "The big lantern changed colour" :
      id === "moon" ? "The crescent moon filled in" :
      id === "bunting-flag" ? "A bunting flag changed colour" :
      id === "stall-sign" ? theme.signLabel :
      id === "string-bulb" ? "A string bulb went out" :
      id === "foreground-goods" ? theme.fgLabel :
      "The cat lost its scarf";
    // Radii tighten a little at every stall, never below a fair click.
    return diff(id, x, y, Math.max(17, Math.round(r - i * 1.2)), label);
  }),
}));

export const TOTAL_DIFFERENCES = LEVELS.reduce((n, l) => n + l.diffs.length, 0);
