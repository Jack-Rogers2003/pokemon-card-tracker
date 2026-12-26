import type { Card, CollectionEntry } from "../api/client";
import { type DemoElement, type DemoRarity, demoCardDataUrl } from "./cardArt";

interface SeedRow {
  setId: string;
  number: string;
  name: string;
  element: DemoElement;
  rarity: DemoRarity;
  power: number;
}

const ENGLISH_SETS: SeedRow[] = [
  // Aether Dawn (aether-dawn)
  {
    setId: "aether-dawn",
    number: "01",
    name: "Sunspire Stag",
    element: "solar",
    rarity: "mythic",
    power: 180,
  },
  {
    setId: "aether-dawn",
    number: "02",
    name: "Dawnwing Moth",
    element: "solar",
    rarity: "rare",
    power: 120,
  },
  {
    setId: "aether-dawn",
    number: "03",
    name: "Gilded Beetle",
    element: "solar",
    rarity: "common",
    power: 70,
  },
  {
    setId: "aether-dawn",
    number: "04",
    name: "Cloudveil Heron",
    element: "storm",
    rarity: "rare",
    power: 130,
  },
  {
    setId: "aether-dawn",
    number: "05",
    name: "Sparkfin Kite",
    element: "storm",
    rarity: "common",
    power: 80,
  },
  {
    setId: "aether-dawn",
    number: "06",
    name: "Tempest Lynx",
    element: "storm",
    rarity: "mythic",
    power: 190,
  },
  {
    setId: "aether-dawn",
    number: "07",
    name: "Mossback Warden",
    element: "grove",
    rarity: "rare",
    power: 140,
  },
  {
    setId: "aether-dawn",
    number: "08",
    name: "Fernwhisker Fox",
    element: "grove",
    rarity: "common",
    power: 60,
  },
  {
    setId: "aether-dawn",
    number: "09",
    name: "Astral Lantern",
    element: "void",
    rarity: "rare",
    power: 110,
  },
  {
    setId: "aether-dawn",
    number: "10",
    name: "Duskbell Owl",
    element: "void",
    rarity: "common",
    power: 75,
  },
  {
    setId: "aether-dawn",
    number: "11",
    name: "Eclipse Mantis",
    element: "void",
    rarity: "mythic",
    power: 200,
  },
  {
    setId: "aether-dawn",
    number: "12",
    name: "Starlight Hare",
    element: "solar",
    rarity: "common",
    power: 65,
  },

  // Emberfall (emberfall)
  {
    setId: "emberfall",
    number: "01",
    name: "Cinderhorn Wyrm",
    element: "ember",
    rarity: "mythic",
    power: 210,
  },
  {
    setId: "emberfall",
    number: "02",
    name: "Pyrecrest Hawk",
    element: "ember",
    rarity: "rare",
    power: 135,
  },
  {
    setId: "emberfall",
    number: "03",
    name: "Ashfall Gecko",
    element: "ember",
    rarity: "common",
    power: 65,
  },
  {
    setId: "emberfall",
    number: "04",
    name: "Basalt Tortoise",
    element: "ember",
    rarity: "rare",
    power: 150,
  },
  {
    setId: "emberfall",
    number: "05",
    name: "Magma Scarab",
    element: "solar",
    rarity: "common",
    power: 80,
  },
  {
    setId: "emberfall",
    number: "06",
    name: "Brimstone Wolf",
    element: "ember",
    rarity: "rare",
    power: 145,
  },
  {
    setId: "emberfall",
    number: "07",
    name: "Sootveil Raven",
    element: "void",
    rarity: "common",
    power: 70,
  },
  {
    setId: "emberfall",
    number: "08",
    name: "Obsidian Stag",
    element: "void",
    rarity: "mythic",
    power: 195,
  },
  {
    setId: "emberfall",
    number: "09",
    name: "Briar Phoenix",
    element: "grove",
    rarity: "rare",
    power: 125,
  },
  {
    setId: "emberfall",
    number: "10",
    name: "Flintclaw Badger",
    element: "solar",
    rarity: "common",
    power: 85,
  },
  {
    setId: "emberfall",
    number: "11",
    name: "Stormforge Ram",
    element: "storm",
    rarity: "rare",
    power: 140,
  },
  {
    setId: "emberfall",
    number: "12",
    name: "Glowcap Sprite",
    element: "grove",
    rarity: "common",
    power: 55,
  },

  // Tidebreak (tidebreak)
  {
    setId: "tidebreak",
    number: "01",
    name: "Leviathan Ray",
    element: "tide",
    rarity: "mythic",
    power: 205,
  },
  {
    setId: "tidebreak",
    number: "02",
    name: "Coralback Drake",
    element: "tide",
    rarity: "rare",
    power: 140,
  },
  {
    setId: "tidebreak",
    number: "03",
    name: "Driftwood Otter",
    element: "tide",
    rarity: "common",
    power: 65,
  },
  {
    setId: "tidebreak",
    number: "04",
    name: "Riptide Narwhal",
    element: "tide",
    rarity: "rare",
    power: 155,
  },
  {
    setId: "tidebreak",
    number: "05",
    name: "Brineglass Jelly",
    element: "storm",
    rarity: "common",
    power: 60,
  },
  {
    setId: "tidebreak",
    number: "06",
    name: "Abyssal Lantern",
    element: "void",
    rarity: "mythic",
    power: 185,
  },
  {
    setId: "tidebreak",
    number: "07",
    name: "Kelpweaver Eel",
    element: "grove",
    rarity: "common",
    power: 75,
  },
  {
    setId: "tidebreak",
    number: "08",
    name: "Monsoon Gull",
    element: "storm",
    rarity: "rare",
    power: 120,
  },
  {
    setId: "tidebreak",
    number: "09",
    name: "Saltcrest Crab",
    element: "tide",
    rarity: "common",
    power: 80,
  },
  {
    setId: "tidebreak",
    number: "10",
    name: "Horizon Turtle",
    element: "grove",
    rarity: "rare",
    power: 150,
  },
  {
    setId: "tidebreak",
    number: "11",
    name: "Prism Seahorse",
    element: "solar",
    rarity: "rare",
    power: 115,
  },
  {
    setId: "tidebreak",
    number: "12",
    name: "Pearlfin Koi",
    element: "tide",
    rarity: "common",
    power: 70,
  },
];

const JA_NAMES: Record<string, string> = {
  "01": "ヒカリジカ",
  "02": "アケボノガ",
  "03": "コガネムシ",
  "04": "クモドリ",
  "05": "ライメイコイト",
  "06": "アラシネコ",
  "07": "コケガメ",
  "08": "シダギツネ",
  "09": "ホシトウロウ",
  "10": "ヨイフクロウ",
  "11": "ゲッショクカマキリ",
  "12": "ツキウサギ",
};

const FR_NAMES: Record<string, string> = {
  "01": "Cerf Soléa",
  "02": "Phalène Aurore",
  "03": "Scarabée Doré",
  "04": "Héron Voile",
  "05": "Milan Étincelle",
  "06": "Lynx Tempête",
  "07": "Gardien Mousse",
  "08": "Renard Fougère",
  "09": "Lanterne Astrale",
  "10": "Hibou Crépuscule",
  "11": "Mante Éclipse",
  "12": "Lièvre Stellaire",
};

function makeCard(language: string, row: SeedRow, nameOverride?: string): Card {
  const externalId = `${row.setId}-${row.number}`;
  const id = `${language}:${externalId}`;
  const name = nameOverride ?? row.name;
  return {
    id,
    language,
    set_id: row.setId,
    name,
    number: row.number,
    image_path: null,
    image_hires_url: demoCardDataUrl({
      id,
      name,
      number: row.number,
      setId: row.setId,
      language,
      element: row.element,
      rarity: row.rarity,
      power: row.power,
    }),
  };
}

const aetherDawnRows = ENGLISH_SETS.filter((row) => row.setId === "aether-dawn");

export const DEMO_CARDS: Card[] = [
  ...ENGLISH_SETS.map((row) => makeCard("en", row)),
  ...aetherDawnRows.map((row) => makeCard("ja", row, JA_NAMES[row.number] ?? row.name)),
  ...aetherDawnRows.map((row) => makeCard("fr", row, FR_NAMES[row.number] ?? row.name)),
];

export const DEMO_EMAIL = "demo@example.com";

export const DEMO_INITIAL_COLLECTION: CollectionEntry[] = [
  { card_id: "en:aether-dawn-01", status: "have" },
  { card_id: "en:aether-dawn-02", status: "have" },
  { card_id: "en:aether-dawn-03", status: "have" },
  { card_id: "en:aether-dawn-06", status: "want" },
  { card_id: "en:aether-dawn-07", status: "have" },
  { card_id: "en:aether-dawn-11", status: "want" },
  { card_id: "en:emberfall-01", status: "want" },
  { card_id: "en:emberfall-02", status: "have" },
  { card_id: "en:emberfall-04", status: "have" },
  { card_id: "en:emberfall-08", status: "want" },
  { card_id: "en:tidebreak-01", status: "have" },
  { card_id: "en:tidebreak-03", status: "have" },
  { card_id: "en:tidebreak-06", status: "want" },
  { card_id: "ja:aether-dawn-01", status: "have" },
];
