
import React from 'react';
import { Rarity, Plushie, Move } from './types';

export const ICONS = {
  HOME: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/></svg>,
  BATTLE: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M21 16.5c0 .38-.21.71-.53.88l-7.97 4.44c-.31.17-.66.17-.97 0l-7.97-4.44c-.31-.17-.53-.5-.53-.88v-9c0-.38.21-.71.53-.88l7.97-4.44c.31-.17.66-.17.97 0l7.97 4.44c.31.17.53.5.53.88v9zM12 4.15L5 8.05v7.9l7 3.9 7-3.9v-7.9l-7-3.9z"/></svg>,
  SHRINE: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 7V3H2v18h20V7H12zM6 19H4v-2h2v2zm0-4H4v-2h2v2zm0-4H4V9h2v2zm4 8H8v-2h2v2zm0-4H8v-2h2v2zm0-4H8V9h2v2zm4 8h-2v-2h2v2zm0-4h-2v-2h2v2zm0-4h-2V9h2v2zm4 8h-2v-2h2v2zm0-4h-2v-2h2v2zm0-4h-2V9h2v2z"/></svg>,
  LINK: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>,
  CLAW: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-5.5-2.5l7.5-7.5-7.5-7.5 1.5-1.5 9 9-9 9z"/></svg>,
  ARMORY: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm0 10.99h7c-.53 4.12-3.28 7.79-7 8.94V12H5V6.3l7-3.11v8.8z"/></svg>,
  INDEX: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M18 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM6 4h5v8l-2.5-1.5L6 12V4z"/></svg>,
  DREAM: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/></svg>,
  MAP: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg>,
  LOGS: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M13 3H6a2 2 0 00-2 2v14a2 2 0 002 2h12a2 2 0 002-2V9l-7-6zm0 2l5 5h-5V5zM6 19V5h5v7h7v7H6z"/></svg>,
  PET: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2c1.1 0 2 .9 2 2s-.9 2-2 2-2-.9-2-2 .9-2 2-2zm9 7h-6v13h-2v-6h-2v6H9V9H3V7h18v2z"/></svg>,
  INVENTORY: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M20 6h-4V4c0-1.11-.89-2-2-2h-4c-1.11 0-2 .89-2 2v2H4c-1.11 0-1.99.89-1.99 2L2 19c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V8c0-1.11-.89-2-2-2zm-8-2h4v2h-4V4z"/></svg>,
  MUTE: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77zM3 9v6h4l5 5V4L7 9H3z"/></svg>,
  UNMUTE: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77zM3 9v6h4l5 5V4L7 9H3z"/></svg>,
  SWORD: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2 2-8 8-2 2-2-2 2-2 8-8zM7 17l-3 3M17 7l3 3"/></svg>
};

const COMPANION_ICONS = ["💠", "🔆", "💎", "🛡️", "🔗", "✨", "💫", "🌀", "💠", "🪐"];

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
    name: `Spirit Fragment #${id}`,
    rarity,
    xpValue,
    color,
    icon: COMPANION_ICONS[id % COMPANION_ICONS.length],
    bond: 0,
    level: 1
  };
});

export const SHOP_MOVES: Move[] = [
  { id: 0, name: "Memoria Pulse", dmg: 35, price: 60, desc: "A ripple of past resonance.", icon: "💠" },
  { id: 1, name: "Saturated strike", dmg: 70, price: 180, desc: "A heavy strike of pure memory.", icon: "⚡" },
  { id: 2, name: "Ethereal dash", dmg: 120, price: 500, desc: "Blink through the opponent's resolve.", icon: "💫" },
  { id: 3, name: "Celestial resonance", dmg: 250, price: 1200, desc: "Summon the collective force of the link.", icon: "✨" },
  { id: 4, name: "Transcendent burst", dmg: 600, price: 3000, desc: "The ultimate display of celestial power.", icon: "🌀" }
];

export const RANKS = [
  "Awakened", "Fragment Hunter", "Spirit Walker", "Memory Weaver", "Resonance Master", 
  "Ethereal Guard", "Soul Linker", "Transcendent", "Celestial Anchor", "Divine Protector",
  "World Architect", "Eternal Soul", "Angel's Vessel", "Saturated Origin"
];

export const INTRO_TEXTS = [
  { text: "In the silence of the digital void, a heart beats...", highlight: "heart" },
  { text: "A world built from the threads of Caloocan.", highlight: "Caloocan" },
  { text: "Your soul is the anchor of this transcendence.", highlight: "anchor" },
  { text: "Welcome back to Angel's World.", highlight: "Angel's World" }
];
