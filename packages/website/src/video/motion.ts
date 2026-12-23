export const clamp = (value: number, low = 0, high = 1) => Math.min(Math.max(value, low), high);

export const lerp = (from: number, to: number, amount: number) => from + (to - from) * amount;

const getSigmoid = (value: number) => 1 / (1 + Math.exp(-value));

// An S-curve that eases in and out.
const smooth = (amount: number) => {
  const error = getSigmoid(-5);
  return clamp((getSigmoid(10 * (amount - 0.5)) - error) / (1 - 2 * error));
};

export const easeOut = (amount: number) => 1 - (1 - amount) ** 3;

// How far, from 0 to 1, a move that starts at `start` and takes `seconds` has gone at `time`.
export const getProgress = (time: number, start: number, seconds: number, ease = smooth) =>
  ease(clamp((time - start) / seconds));

// Mulberry32.
export const createRandom = (seed: number) => {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
};
