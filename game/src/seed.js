// seed.js — deterministic seeded RNG (mulberry32 over a string hash).
window.PSA = window.PSA || {};
PSA.hashSeed = function (str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
};
PSA.makeRng = function (seedStr) {
  let a = PSA.hashSeed(seedStr);
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
PSA.ri = function (rng, lo, hi) { return lo + Math.floor(rng() * (hi - lo + 1)); };
PSA.pick = function (rng, arr) { return arr[Math.floor(rng() * arr.length)]; };
