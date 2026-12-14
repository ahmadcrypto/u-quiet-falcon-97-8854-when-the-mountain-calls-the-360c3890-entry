// main.js — game state, movement, region travel, quest, death, return journey.
window.PSA = window.PSA || {};
PSA.log = function (state, msg) { state.log.push(msg); };
PSA.newState = function (seedStr) {
  const world = PSA.generateWorld(seedStr);
  return {
    world, rng: PSA.makeRng(seedStr + ":play"), mode: "title",
    region: 0, maxRegion: 0, player: { x: 2, y: Math.floor(PSA.CONFIG.H / 2) },
    hp: 20, maxHp: 20, bekal: 3, gear: [], turns: 0,
    questDone: false, encounter: null, won: false, outcome: "",
    log: ["Angin memanggil dari puncak. Quest seed ini: " + world.quest.label + ".",
          world.clue]
  };
};
PSA.die = function (state, cause) {
  state.mode = "end"; state.won = false;
  state.outcome = "Kamu " + cause + " di " + PSA.CONFIG.REGION_NAMES[state.region] + ". Gunung menyimpan ceritamu.";
  PSA.log(state, state.outcome);
};
PSA.win = function (state) {
  state.mode = "end"; state.won = true;
  state.outcome = "Kamu " + state.world.quest.verb + " di Pos 9 dan pulang melewati jalur yang telah berubah. Sembilan angin kini bernyanyi untukmu.";
  PSA.log(state, state.outcome);
};
PSA.tryMove = function (state, dx, dy) {
  const C = PSA.CONFIG, reg = state.world.regions[state.region];
  const nx = state.player.x + dx, ny = state.player.y + dy;
  if (nx < 0 || ny < 0 || nx >= C.W || ny >= C.H) return;
  const creature = reg.creatures.find(c => c.x === nx && c.y === ny && !c.calm);
  if (creature) { PSA.startEncounter(state, creature); return; }
  const ch = reg.grid[ny][nx];
  if (ch === "<") {
    if (state.region === 0) {
      if (state.questDone) return PSA.win(state);
      PSA.log(state, "Gerbang pulang tertutup: selesaikan quest dulu (" + state.world.quest.label + " di Pos 9).");
      return;
    }
    state.region--; state.player.x = C.W - 2; state.player.y = Math.floor(C.H / 2);
    PSA.log(state, "Kamu turun kembali ke " + C.REGION_NAMES[state.region] +
      (state.questDone ? " — jalur pulang telah berubah: longsor, kabut, dan makhluk baru!" : "."));
    PSA.endTurn(state); return;
  }
  if (ch === ">") {
    state.region++; state.maxRegion = Math.max(state.maxRegion, state.region);
    state.player.x = 1; state.player.y = Math.floor(C.H / 2);
    PSA.log(state, "Kamu naik ke " + C.REGION_NAMES[state.region] + " (Region " + (state.region + 1) + "/9).");
    const gateHere = PSA.GATES[state.region];
    if (gateHere && !PSA.hasGear(state, gateHere.gear))
      PSA.log(state, "Peringatan: " + gateHere.name + " di region ini butuh " + PSA.gearName(gateHere.gear) + " — kamu belum membawanya!");
    if (state.hp <= 6) PSA.log(state, "HP kamu kritis (" + state.hp + ") — pertimbangkan menyogok/menghindar, jangan melawan.");
    PSA.endTurn(state); return;
  }
  if (ch === state.world.quest.symbol && state.region === 8) {
    state.player.x = nx; state.player.y = ny;
    if (!state.questDone) {
      state.questDone = true;
      PSA.changePassOnReturn(state);
      PSA.log(state, "QUEST SELESAI: kamu " + state.world.quest.verb + "! Gunung bergetar — jalur pulang berubah: longsor menutup jalan lama, kabut turun, makhluk baru turun gunung. Pulang ke barat (<)!");
    }
    PSA.endTurn(state); return;
  }
  const block = PSA.gateBlock(state, state.region, ch);
  if (block) { PSA.log(state, block); return; }
  if ("#T~^".indexOf(ch) >= 0) {
    PSA.log(state, ch === "~" ? "Air danau terlalu dingin untuk diseberangi." : "Terhalang. Cari jalan lain.");
    return;
  }
  const note = PSA.gatePassNote(state, state.region, ch);
  if (note && state.player.x !== nx) PSA.log(state, note);
  state.player.x = nx; state.player.y = ny;
  const idx = reg.items.findIndex(i => i.x === nx && i.y === ny);
  if (idx >= 0) {
    const item = reg.items.splice(idx, 1)[0];
    if (item.gear) { state.gear.push(item.gear); PSA.log(state, "Gear didapat: " + item.name + "! Ia membuka jalan yang tadi tertutup."); }
    if (item.food) { state.bekal += 2; PSA.log(state, "Bekal didapat: " + item.name + " (bekal sekarang " + state.bekal + ")."); }
  }
  PSA.endTurn(state);
};
PSA.endTurn = function (state) {
  if (state.mode !== "play") return;
  state.turns++;
  const reg = state.world.regions[state.region];
  reg.creatures.forEach(c => {
    if (c.calm) return;
    const dx = Math.sign(state.player.x - c.x), dy = Math.sign(state.player.y - c.y);
    const dist = Math.abs(state.player.x - c.x) + Math.abs(state.player.y - c.y);
    if (dist <= 6 && dist > 1) {
      const nx = c.x + (Math.abs(state.player.x - c.x) >= Math.abs(state.player.y - c.y) ? dx : 0);
      const ny = c.y + (nx === c.x ? dy : 0);
      const ch = reg.grid[ny] && reg.grid[ny][nx];
      if (ch && "#T~^".indexOf(ch) < 0 && !(nx === state.player.x && ny === state.player.y)) { c.x = nx; c.y = ny; }
    } else if (dist === 1 && state.rng() < 0.6) {
      PSA.startEncounter(state, c);
    }
  });
  if (state.turns % 25 === 0 && state.bekal > 0) {
    state.bekal--; state.hp = Math.min(state.maxHp, state.hp + 3);
    PSA.log(state, "Kamu makan 1 bekal di perjalanan (HP +3, bekal sisa " + state.bekal + ").");
  }
};

// Boot: seed from ?seed=, demo states for screenshots via ?screen=play|encounter|end.
(function () {
  const params = new URLSearchParams(location.search);
  let state = PSA.newState(params.get("seed") || "sembilan-angin-1");
  const hooks = { start: function (seed) {
    const fresh = PSA.newState(seed);
    Object.assign(state, fresh); state.mode = "play";
    PSA.log(state, "Pendakian dimulai dari Pos 1. Quest: " + state.world.quest.label + ".");
    PSA.render(state);
  } };
  PSA.bindInput(state, hooks);
  const screen = params.get("screen");
  if (screen === "play" || screen === "encounter" || screen === "end") {
    state.mode = "play";
    state.region = 2; state.maxRegion = 2; state.gear = ["tali"]; state.turns = 41; state.hp = 17;
    state.player = { x: 17, y: Math.floor(PSA.CONFIG.H / 2) };
    PSA.log(state, "Gear didapat: Tali Panjat! Ia membuka jalan yang tadi tertutup.");
    PSA.log(state, "Kamu naik ke Pos 3 · Jurang Angin (Region 3/9). Jurang (=) di depan — tali membukanya.");
    if (screen === "encounter") {
      const reg = state.world.regions[state.region];
      const c = reg.creatures[0] || { x: 18, y: 8, ch: "k", name: "Kambing Gunung Galak", hp: 5, dmg: 2, calm: false };
      c.x = state.player.x + 1; c.y = state.player.y;
      if (!reg.creatures.includes(c)) reg.creatures.push(c);
      PSA.startEncounter(state, c);
    }
    if (screen === "end") {
      state.questDone = true; state.region = 0; state.maxRegion = 8; state.turns = 212;
      state.gear = ["tali", "kapak", "lentera", "sesaji"];
      PSA.changePassOnReturn(state);
      PSA.win(state);
    }
  }
  PSA.render(state);
})();
