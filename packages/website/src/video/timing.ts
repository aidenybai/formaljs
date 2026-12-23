// How far time is between two moments, from 0 to 1.
export const getShare = (time: number, from: number, to: number) =>
  Math.min(1, Math.max(0, (time - from) / (to - from)));

export const ease = (time: number, from: number, to: number) => {
  const share = getShare(time, from, to);
  return share < 0.5 ? 4 * share ** 3 : 1 - (2 - 2 * share) ** 3 / 2;
};

export const easeOut = (time: number, from: number, to: number) =>
  1 - (1 - getShare(time, from, to)) ** 4;
