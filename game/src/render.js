// render.js — ASCII map, side panel (seed/region/quest/clue/gear), log, overlays.
window.PSA = window.PSA || {};
PSA.COLORS = { "@": "#ffd97a", "#": "#5c6a8a", ".": "#39466b", "T": "#4caf7d", "~": "#4da3ff",
  "^": "#c9d4ea", "=": "#ff9d7a", "I": "#aee6ff", ":": "#2a3350", "S": "#d8a7ff",
  "*": "#8fe388", "%": "#ffb36b", "!": "#ffe14d", "&": "#ff6b9d", "B": "#ff5252",
  "<": "#8fe388", ">": "#8fe388", "m": "#ff8a65", "u": "#ba68c8", "k": "#fff176", "r": "#90caf9" };
PSA.esc = function (s) { return s.replace(/&/g, "&amp;").replace(/</g, "&lt;"); };

PSA.render = function (state) {
  const C = PSA.CONFIG, reg = state.world.regions[state.region];
  let out = "";
  for (let y = 0; y < C.H; y++) {
    for (let x = 0; x < C.W; x++) {
      let ch = reg.grid[y][x];
      const item = reg.items.find(i => i.x === x && i.y === y);
      if (item) ch = item.symbol;
      const cr = reg.creatures.find(c => c.x === x && c.y === y);
      if (cr) ch = cr.ch;
      if (state.player.x === x && state.player.y === y) ch = "@";
      if (reg.fog && state.questDone) {
        const d = Math.abs(x - state.player.x) + Math.abs(y - state.player.y);
        if (d > 7 && ch !== "@") ch = " ";
      }
      const col = PSA.COLORS[ch] || "#e8e3d3";
      out += '<span style="color:' + col + '">' + PSA.esc(ch) + "</span>";
    }
    out += "\n";
  }
  document.getElementById("map").innerHTML = out;

  const gearLines = C.GEAR.map(g => {
    const has = PSA.hasGear(state, g.id);
    return '<div class="' + (has ? "gear-on" : "gear-off") + '">' + (has ? "[x]" : "[ ]") +
      " " + g.name + " — membuka " + g.opens + "</div>";
  }).join("");
  document.getElementById("panel").innerHTML =
    "<h2>Seed: " + PSA.esc(state.world.seed) + "</h2>" +
    '<div><span class="k">Region:</span> ' + (state.region + 1) + "/9 — " + C.REGION_NAMES[state.region] +
      (reg.changed ? ' <span class="warn">(berubah: longsor + kabut)</span>' : "") + "</div>" +
    '<div><span class="k">Quest:</span> ' + state.world.quest.label +
      (state.questDone ? ' <span class="gear-on">— SELESAI, pulang ke barat!</span>' : " — belum selesai") + "</div>" +
    '<div><span class="k">Clue:</span> ' + state.world.clue + "</div>" +
    "<h2>Petualang @</h2>" +
    '<div><span class="k">HP:</span> ' + state.hp + "/" + state.maxHp +
      ' &nbsp;<span class="k">Bekal:</span> ' + state.bekal +
      ' &nbsp;<span class="k">Giliran:</span> ' + state.turns + "</div>" +
    "<h2>Gear (membuka jalan)</h2>" + gearLines +
    "<h2>Legenda</h2>" +
    "<div>@ kamu &nbsp;# dinding &nbsp;. jalan &nbsp;T pohon &nbsp;~ air &nbsp;^ batu puncak</div>" +
    "<div>= jurang &nbsp;I dinding es &nbsp;: gua gelap &nbsp;S roh penjaga</div>" +
    "<div>* gear &nbsp;% bekal &nbsp;" + state.world.quest.symbol + " target quest &nbsp;&lt; barat/pulang &nbsp;&gt; timur/naik</div>" +
    "<div>m/u/k/r makhluk — tabrak untuk encounter: [1] Lawan [2] Sogok bekal [3] Memanjat menghindar</div>";

  document.getElementById("log").innerHTML =
    state.log.slice(-6).map(l => "<div>" + PSA.esc(l) + "</div>").join("");

  const ov = document.getElementById("overlay"), card = document.getElementById("card");
  if (state.mode === "title") {
    ov.style.display = "flex";
    card.innerHTML = "<h2>^ PUNCAK SEMBILAN ANGIN ^</h2>" +
      "Satu petualang @, sembilan pos pendakian, satu quest dari seed-mu.\n" +
      "Seed: <b>" + PSA.esc(state.world.seed) + "</b> — Quest: " + state.world.quest.label + "\n\n" +
      "Cara main: WASD / tombol panah bergerak per giliran. Tabrak makhluk untuk encounter, lalu pilih:\n" +
      '<span class="choice">[1] Lawan</span> — cepat, tapi HP taruhannya\n' +
      '<span class="choice">[2] Sogok 1 bekal</span> — aman, bekal terbatas\n' +
      '<span class="choice">[3] Memanjat menghindar</span> — gratis, risiko jatuh\n\n' +
      "Ambil gear di jalan: Tali, Kapak Es, Lentera, Sesaji — tanpa itu jurang/es/gua/roh memblokirmu.\n" +
      "Selesaikan quest di Pos 9, lalu PULANG ke barat: jalur pulang telah berubah (longsor, kabut, makhluk baru). Mati = run selesai.\n\n" +
      "<b>Enter</b> mulai &nbsp;·&nbsp; <b>N</b> seed baru\n" +
      '<span class="k">ASCII art: original, drawn in code.</span>';
  } else if (state.mode === "encounter" && state.encounter) {
    ov.style.display = "flex";
    const c = state.encounter;
    card.innerHTML = "<h2>Encounter: " + c.name + " (" + c.ch + ")</h2>" +
      c.name + " menghadang jalanmu di " + C.REGION_NAMES[state.region] + ".\n" +
      "HP makhluk: " + c.hp + " · Damage-nya: " + c.dmg + " · HP kamu: " + state.hp + " · Bekal: " + state.bekal + "\n\n" +
      '<span class="choice">[1] Lawan</span> — pukul 2-4 HP, ia membalas ' + c.dmg + " HP\n" +
      '<span class="choice">[2] Sogok 1 bekal</span> — ia minggir, kamu aman (bekal: ' + state.bekal + ")\n" +
      '<span class="choice">[3] Memanjat menghindar</span> — 70% lolos, 30% jatuh 2-4 HP\n\n' +
      "Pilih 1, 2, atau 3 — pilihan biasa, akibatnya nyata.";
  } else if (state.mode === "end") {
    ov.style.display = "flex";
    card.innerHTML = "<h2>" + (state.won ? "🏔 PULANG DENGAN SELAMAT!" : "💀 RUN BERAKHIR") + "</h2>" +
      "Outcome: " + state.outcome + "\n" +
      "Seed: " + PSA.esc(state.world.seed) + " · Quest: " + state.world.quest.label +
      (state.questDone ? " (selesai)" : " (belum selesai)") + "\n" +
      "Region tercapai: " + (state.maxRegion + 1) + "/9 · Giliran: " + state.turns +
      " · HP akhir: " + Math.max(0, state.hp) + " · Bekal sisa: " + state.bekal + "\n" +
      "Gear terkumpul: " + (state.gear.map(PSA.gearName).join(", ") || "tidak ada") + "\n\n" +
      "<b>Enter</b> main lagi (seed sama) · <b>N</b> seed baru";
  } else ov.style.display = "none";
};
