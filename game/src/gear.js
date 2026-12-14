// gear.js — gear that opens the way, and what blocks you without it.
window.PSA = window.PSA || {};
PSA.hasGear = function (state, id) { return state.gear.indexOf(id) >= 0; };
PSA.gearName = function (id) {
  const g = PSA.CONFIG.GEAR.find(g => g.id === id);
  return g ? g.name : id;
};
// Returns null if the tile can be entered, else a message explaining the block.
PSA.gateBlock = function (state, regionIdx, ch) {
  const gate = PSA.GATES[regionIdx];
  if (!gate || ch !== gate.ch) return null;
  if (PSA.hasGear(state, gate.gear)) return null;
  const hints = {
    tali: "Jurang menganga di depanmu. Tanpa Tali Panjat (Pos 2) kamu tidak bisa menyeberang.",
    kapak: "Dinding es licin menjulang. Tanpa Kapak Es (Pos 4) tidak ada pijakan.",
    lentera: "Gua terlalu gelap, jurang tak terlihat. Tanpa Lentera Minyak (Pos 6) kamu mundur.",
    sesaji: "Roh penjaga menghadang gerbang. Tanpa Sesaji Bunga (Pos 7) ia tidak minggir."
  };
  return hints[gate.gear];
};
PSA.gatePassNote = function (state, regionIdx, ch) {
  const gate = PSA.GATES[regionIdx];
  if (!gate || ch !== gate.ch || !PSA.hasGear(state, gate.gear)) return null;
  const notes = {
    tali: "Kamu menyeberangi jurang dengan Tali Panjat.",
    kapak: "Kapak Es membuat pijakan di dinding es.",
    lentera: "Lentera Minyak menerangi gua gelap.",
    sesaji: "Sesaji Bunga membuat roh penjaga minggir dengan hormat."
  };
  return notes[gate.gear];
};
