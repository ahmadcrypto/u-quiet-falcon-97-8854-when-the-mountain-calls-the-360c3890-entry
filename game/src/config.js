// config.js — constants for Puncak Sembilan Angin.
window.PSA = window.PSA || {};
PSA.CONFIG = {
  W: 30, H: 17,
  REGION_NAMES: [
    "Pos 1 · Gerbang Bambu", "Pos 2 · Hutan Pinus", "Pos 3 · Jurang Angin",
    "Pos 4 · Danau Kabut", "Pos 5 · Dinding Es", "Pos 6 · Punggungan Batu",
    "Pos 7 · Gua Gelap", "Pos 8 · Gerbang Roh", "Pos 9 · Puncak Sembilan Angin"
  ],
  QUESTS: [
    { kind: "relic", label: "Rebut Relik Keris Angin", symbol: "!", verb: "mengambil relik" },
    { kind: "curse", label: "Patahkan Kutukan Puncak", symbol: "&", verb: "mematahkan kutukan" },
    { kind: "beast", label: "Usir Beast Penjaga Pass", symbol: "B", verb: "mengusir beast" }
  ],
  GEAR: [
    { id: "tali",    name: "Tali Panjat",   symbol: "*", opens: "jurang",   region: 1 },
    { id: "kapak",   name: "Kapak Es",      symbol: "*", opens: "dinding es", region: 3 },
    { id: "lentera", name: "Lentera Minyak", symbol: "*", opens: "gua gelap", region: 5 },
    { id: "sesaji",  name: "Sesaji Bunga",  symbol: "*", opens: "roh penjaga", region: 6 }
  ],
  CREATURES: [
    { ch: "m", name: "Monyet Liar", hp: 3, dmg: 1 },
    { ch: "u", name: "Ular Kabut", hp: 4, dmg: 2 },
    { ch: "k", name: "Kambing Gunung Galak", hp: 5, dmg: 2 },
    { ch: "r", name: "Roh Penasaran", hp: 6, dmg: 3 }
  ]
};
