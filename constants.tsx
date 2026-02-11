
import React from 'react';
import { Rarity, Plushie, Move } from './types';

const PREFIXES = ["Angel", "Space", "Classic", "Cyber", "Kawaii", "Vampire", "Royal", "Galaxy", "Pastel", "Golden"];
const SUFFIXES = ["Kitty", "Plushie", "Softie", "Partner", "Spirit", "Guard"];
const ICONS = ["🧸", "🐱", "🦊", "🐰", "🐼", "🐨", "🦄", "🐲", "🤖", "👻"];

export const MASTER_PLUSHIES: Plushie[] = Array.from({ length: 100 }, (_, i) => {
  const id = i + 1;
  let rarity = Rarity.COMMON;
  let xpValue = 40;
  let color = "#94a3b8";

  if (id > 95) {
    rarity = Rarity.LEGENDARY;
    xpValue = 800;
    color = "#fbbf24";
  } else if (id > 80) {
    rarity = Rarity.EPIC;
    xpValue = 300;
    color = "#a855f7";
  } else if (id > 50) {
    rarity = Rarity.RARE;
    xpValue = 100;
    color = "#3b82f6";
  }

  return {
    id,
    name: `${PREFIXES[id % PREFIXES.length]} ${SUFFIXES[id % SUFFIXES.length]} #${id}`,
    rarity,
    xpValue,
    color,
    icon: ICONS[id % ICONS.length]
  };
});

export const SHOP_MOVES: Move[] = [
  { id: 0, name: "Uniform Slash", dmg: 35, price: 60, desc: "A strike saturated with memories of the first meeting.", icon: "⚔️" },
  { id: 1, name: "Baby Kick", dmg: 70, price: 180, desc: "Unleash the playful power of affection.", icon: "🦶" },
  { id: 2, name: "Jeepney Ram", dmg: 120, price: 500, desc: "A heavy-hitting dash through the streets of Caloocan.", icon: "🚐" },
  { id: 3, name: "4AM Pulse", dmg: 250, price: 1200, desc: "Energy gathered from long nights and early conversations.", icon: "🌙" },
  { id: 4, name: "Saturated Nova", dmg: 600, price: 3000, desc: "The ultimate display of loyalty and transcendence.", icon: "✨" }
];

export const RANKS = [
  "Classmate", "Seatmate", "Talk Buddy", "Saturated Admirer", "4 AM Warrior", 
  "Loyal Suitor", "Angel's Defender", "Kilig Master", "Almost Husband", "Legendary Hubby",
  "Eternal Protector", "Twin Flame", "Soul Monarch", "Heavenly Anchor"
];

export const INTRO_TEXTS = [
  { text: "Sa Caloocan nagsimula ang lahat...", highlight: "Caloocan" },
  { text: "Isang kwento ng pag-ibig at teknolohiya.", highlight: "teknolohiya" },
  { text: "Ang iyong saturated uniform...", highlight: "saturated uniform" },
  { text: "Hindi man naging madali, ikaw pa rin ang Tahanan ko.", highlight: "Tahanan" }
];
