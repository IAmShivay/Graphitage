"use client";

import { STORAGE_KEYS } from "@/constants/index";
import { createPersistedStore } from "./persisted-store";

const SOUND_ON = "on";
const SOUND_OFF = "off";
type SoundSetting = typeof SOUND_ON | typeof SOUND_OFF;

const isSoundSetting = (value: string): value is SoundSetting => value === SOUND_ON || value === SOUND_OFF;

export const soundStore = createPersistedStore<SoundSetting>(STORAGE_KEYS.SOUND_ENABLED, SOUND_OFF, SOUND_OFF, isSoundSetting);

export function useSoundEnabled() {
  return soundStore.useValue() === SOUND_ON;
}

export function setSoundEnabled(enabled: boolean) {
  soundStore.write(enabled ? SOUND_ON : SOUND_OFF);
  if (enabled) playClick();
}

const WHOOSH_GAP_MS = 140;
let context: AudioContext | null = null;
let noise: AudioBuffer | null = null;
let lastWhoosh = 0;

function ready(): AudioContext | null {
  if (soundStore.read() !== SOUND_ON) return null;
  if (!context) {
    const AudioCtor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtor) return null;
    context = new AudioCtor();
    noise = context.createBuffer(1, context.sampleRate, context.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  if (context.state === "suspended") void context.resume();
  return context;
}

function noiseBurst(ctx: AudioContext, filter: BiquadFilterNode, gain: GainNode, start: number, length: number) {
  const source = ctx.createBufferSource();
  source.buffer = noise;
  source.connect(filter).connect(gain).connect(ctx.destination);
  source.start(start, Math.random() * 0.5, length);
}

export function playWhoosh() {
  const now = performance.now();
  if (now - lastWhoosh < WHOOSH_GAP_MS) return;
  const ctx = ready();
  if (!ctx) return;
  lastWhoosh = now;
  const t = ctx.currentTime;
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.Q.value = 1.4;
  filter.frequency.setValueAtTime(380, t);
  filter.frequency.exponentialRampToValueAtTime(2600, t + 0.28);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(0.07, t + 0.09);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.34);
  noiseBurst(ctx, filter, gain, t, 0.36);
}

export function playClick() {
  const ctx = ready();
  if (!ctx) return;
  const t = ctx.currentTime;
  [0, 0.028].forEach((offset, i) => {
    const filter = ctx.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.value = i === 0 ? 1800 : 2600;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(i === 0 ? 0.32 : 0.16, t + offset);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + offset + 0.02);
    noiseBurst(ctx, filter, gain, t + offset, 0.025);
  });
  const thump = ctx.createOscillator();
  thump.type = "sine";
  thump.frequency.setValueAtTime(150, t);
  thump.frequency.exponentialRampToValueAtTime(60, t + 0.05);
  const thumpGain = ctx.createGain();
  thumpGain.gain.setValueAtTime(0.18, t);
  thumpGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
  thump.connect(thumpGain).connect(ctx.destination);
  thump.start(t);
  thump.stop(t + 0.07);
}
