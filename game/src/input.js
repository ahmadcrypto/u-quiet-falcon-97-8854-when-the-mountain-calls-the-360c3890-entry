// input.js — keyboard turns: WASD/arrows move, bump = encounter, 1-3 choose.
window.PSA = window.PSA || {};
PSA.bindInput = function (state, hooks) {
  document.addEventListener("keydown", function (e) {
    const k = e.key.toLowerCase();
    if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].indexOf(k) >= 0) e.preventDefault();
    if (state.mode === "title" || state.mode === "end") {
      if (k === "enter") hooks.start(state.world.seed);
      else if (k === "n") hooks.start("angin-" + Math.floor(Math.random() * 100000));
      return;
    }
    if (state.mode === "encounter") {
      if (k === "1" || k === "2" || k === "3") { PSA.resolveEncounter(state, k); PSA.render(state); }
      return;
    }
    const dirs = { w: [0, -1], arrowup: [0, -1], s: [0, 1], arrowdown: [0, 1],
                   a: [-1, 0], arrowleft: [-1, 0], d: [1, 0], arrowright: [1, 0] };
    if (dirs[k]) { PSA.tryMove(state, dirs[k][0], dirs[k][1]); PSA.render(state); }
    else if (k === "." || k === " ") { PSA.log(state, "Kamu menunggu sambil mengatur napas."); PSA.endTurn(state); PSA.render(state); }
  });
};
