// world.js — seeded generation of the nine-region mountain pass.
window.PSA = window.PSA || {};
PSA.GATES = { 2: { ch: "=", gear: "tali", name: "jurang" },
              4: { ch: "I", gear: "kapak", name: "dinding es" },
              6: { ch: ":", gear: "lentera", name: "gua gelap" },
              7: { ch: "S", gear: "sesaji", name: "roh penjaga" } };

PSA.generateWorld = function (seedStr) {
  const C = PSA.CONFIG, rng = PSA.makeRng(seedStr);
  const quest = C.QUESTS[Math.floor(rng() * 3)];
  const regions = [];
  for (let r = 0; r < 9; r++) {
    const grid = [];
    for (let y = 0; y < C.H; y++) {
      const row = [];
      for (let x = 0; x < C.W; x++) {
        let ch = ".";
        if (x === 0 || y === 0 || x === C.W - 1 || y === C.H - 1) ch = "#";
        else {
          const roll = rng();
          if (r === 1 && roll < 0.14) ch = "T";
          else if (r === 3 && roll < 0.12) ch = "~";
          else if (r >= 5 && roll < 0.10) ch = "^";
          else if (roll < 0.05) ch = "#";
          else if (roll < 0.08) ch = "T";
        }
        row.push(ch);
      }
      grid.push(row);
    }
    const mid = Math.floor(C.H / 2);
    grid[mid][0] = "<";                       // west: back / home
    if (r < 8) grid[mid][C.W - 1] = ">";      // east: deeper into the pass
    for (let x = 1; x < C.W - 1; x++) if (grid[mid][x] !== "." && rng() < 0.8) grid[mid][x] = ".";
    const gate = PSA.GATES[r];
    if (gate) {
      const gx = r === 6 ? 16 : 20;
      for (let y = 1; y < C.H - 1; y++) {
        if (r === 6) { for (let x = gx; x < C.W - 1; x++) if (grid[y][x] === ".") grid[y][x] = ":"; }
        else grid[y][gx] = gate.ch;
      }
      grid[mid][gx] = gate.ch;
    }
    const free = [];
    for (let y = 1; y < C.H - 1; y++) for (let x = 1; x < C.W - 1; x++)
      if (grid[y][x] === "." && x > 3) free.push({ x, y });
    const items = [];
    C.GEAR.filter(g => g.region === r).forEach(g => {
      const p = PSA.pick(rng, free); items.push({ x: p.x, y: p.y, gear: g.id, symbol: "*", name: g.name });
    });
    if (r === 2 || r === 5) { const p = PSA.pick(rng, free); items.push({ x: p.x, y: p.y, food: true, symbol: "%", name: "Bekal Nasi Bungkus" }); }
    let questSpot = null;
    if (r === 8) { questSpot = { x: C.W - 4, y: mid }; grid[mid][C.W - 4] = quest.symbol; }
    const creatures = [];
    const n = r === 0 ? 1 : PSA.ri(rng, 1, 2 + Math.floor(r / 3));
    for (let i = 0; i < n; i++) {
      const base = C.CREATURES[Math.min(C.CREATURES.length - 1, Math.floor(rng() * (1 + r / 2)))];
      const p = PSA.pick(rng, free);
      creatures.push({ x: p.x, y: p.y, ch: base.ch, name: base.name, hp: base.hp + Math.floor(r / 3), dmg: base.dmg, calm: false });
    }
    regions.push({ grid, items, creatures, questSpot, changed: false, fog: false });
  }
  const clue = "Clue benar: " + quest.label + " menanti di Pos 9 (timur jauh). " +
    "Ambil Tali di Pos 2, Kapak Es di Pos 4, Lentera di Pos 6, Sesaji di Pos 7 — " +
    "tanpa gear itu jurang, es, gua, dan roh penjaga tidak akan membiarkanmu lewat.";
  return { seed: seedStr, quest, clue, regions };
};

// The pass changes behind you once the quest is settled.
PSA.changePassOnReturn = function (state) {
  const rng = PSA.makeRng(state.world.seed + ":return");
  state.world.regions.forEach((reg, r) => {
    if (reg.changed) return;
    reg.changed = true; reg.fog = r % 2 === 0;
    let placed = 0;
    for (let tries = 0; tries < 80 && placed < 7; tries++) {
      const x = PSA.ri(rng, 2, PSA.CONFIG.W - 3), y = PSA.ri(rng, 1, PSA.CONFIG.H - 2);
      if (reg.grid[y][x] === "." && Math.abs(y - Math.floor(PSA.CONFIG.H / 2)) > 1) { reg.grid[y][x] = "#"; placed++; }
    }
    const base = PSA.CONFIG.CREATURES[PSA.ri(rng, 1, 3)];
    reg.creatures.push({ x: PSA.CONFIG.W - 5, y: 3, ch: base.ch, name: base.name + " (baru turun gunung)", hp: base.hp + 2, dmg: base.dmg, calm: false });
  });
};
