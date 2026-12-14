// combat.js — ordinary encounters are a real tactical choice:
// 1) fight, 2) bribe with bekal (food), 3) climb past and risk a fall.
window.PSA = window.PSA || {};
PSA.startEncounter = function (state, creature) {
  state.encounter = creature;
  state.mode = "encounter";
  PSA.log(state, creature.name + " menghadang jalanmu! Pilih: [1] Lawan  [2] Sogok 1 bekal  [3] Memanjat menghindar");
};
PSA.resolveEncounter = function (state, choice) {
  const c = state.encounter, rng = state.rng;
  if (!c) return;
  if (choice === "1") {
    const hit = PSA.ri(rng, 2, 4);
    c.hp -= hit;
    if (c.hp <= 0) {
      PSA.log(state, "Kamu melawan " + c.name + " (-" + hit + " HP) — ia kabur menuruni lereng. Menang!");
      PSA.removeCreature(state, c);
      if (rng() < 0.5) { state.bekal++; PSA.log(state, "Ia menjatuhkan bekal. Bekal +1 (sekarang " + state.bekal + ")."); }
    } else {
      state.hp -= c.dmg;
      PSA.log(state, "Kamu memukul " + c.name + " (-" + hit + " HP), ia membalas: HP kamu -" + c.dmg + " (sisa " + state.hp + "). Ia masih menghadang!");
      if (state.hp <= 0) return PSA.die(state, "tewas melawan " + c.name);
      return; // still in encounter, choose again
    }
  } else if (choice === "2") {
    if (state.bekal <= 0) { PSA.log(state, "Bekalmu habis! Sogokan gagal — pilih cara lain."); return; }
    state.bekal--;
    PSA.log(state, "Kamu menyogok " + c.name + " dengan 1 bekal (sisa " + state.bekal + "). Ia makan dengan lahap dan minggir.");
    c.calm = true; PSA.removeCreature(state, c);
  } else if (choice === "3") {
    if (rng() < 0.7) {
      PSA.log(state, "Kamu memanjat dinding batu menghindar dari " + c.name + " — berhasil, tanpa luka!");
      state.player.x = Math.min(PSA.CONFIG.W - 2, state.player.x + 2);
      c.calm = true;
    } else {
      const dmg = PSA.ri(rng, 2, 4);
      state.hp -= dmg;
      PSA.log(state, "Pijakanmu lepas! Kamu jatuh saat menghindar dari " + c.name + ": HP -" + dmg + " (sisa " + state.hp + ").");
      if (state.hp <= 0) return PSA.die(state, "jatuh dari tebing saat menghindar dari " + c.name);
      return; // still facing it
    }
  } else return;
  state.encounter = null;
  state.mode = "play";
  PSA.endTurn(state);
};
PSA.removeCreature = function (state, c) {
  const reg = state.world.regions[state.region];
  reg.creatures = reg.creatures.filter(x => x !== c);
};
