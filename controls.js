import { move } from "./world.js";
export function controls(canvas, state, active) {
  const held = new Set(),
    stick = document.querySelector("#stick");
  let dx = 0,
    dz = 0,
    look = null,
    joystick = null;
  const keys = ["snack", "cough", "ice", "defend"];
  window.onkeydown = (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || !active()) return;
    const g = state(),
      k = e.code;
    if (g.ending !== null) {
      if (k === "KeyR") document.querySelector("#reset").click();
      return;
    }
    if (k === "KeyE") {
      if (!e.repeat) document.querySelector("#seat").click();
      return;
    }
    const i = ["KeyA", "KeyS", "KeyW", "KeyD"].indexOf(k);
    const action = /^Digit[1-4]$/.test(k)
      ? keys[Number(k.at(-1)) - 1]
      : g.player.seat >= 0
        ? keys[i]
        : null;
    if (action) {
      if (!e.repeat) document.getElementById(action).click();
      return;
    }
    if (k.startsWith("Arrow") || i >= 0) {
      e.preventDefault();
      held.add(k);
    }
  };
  window.onkeyup = (e) => held.delete(e.code);
  canvas.style.touchAction = stick.style.touchAction = "none";
  canvas.onpointerdown = (e) => {
    if (!active() || look) return;
    canvas.setPointerCapture(e.pointerId);
    look = e;
  };
  canvas.onpointermove = (e) => {
    if (look?.pointerId !== e.pointerId) return;
    const p = state().player;
    p.yaw -= (e.clientX - look.clientX) * 0.005;
    p.pitch = Math.min(
      0.95,
      Math.max(-1.2, p.pitch - (e.clientY - look.clientY) * 0.005),
    );
    look = e;
  };
  canvas.onlostpointercapture = () => (look = null);
  function update(e) {
    if (e.pointerId !== joystick) return;
    const b = stick.getBoundingClientRect(),
      x = e.clientX - b.left - b.width / 2,
      z = e.clientY - b.top - b.height / 2;
    const r = Math.max(b.width * 0.32, Math.hypot(x, z));
    dx = x / r;
    dz = z / r;
    stick.firstElementChild.style.transform =
      "translate(" + dx * 30 + "px," + dz * 30 + "px)";
  }
  stick.onpointerdown = (e) => {
    joystick = e.pointerId;
    stick.setPointerCapture(joystick);
    update(e);
  };
  stick.onpointermove = update;
  stick.onlostpointercapture = () => {
    joystick = null;
    dx = dz = 0;
    stick.firstElementChild.style.transform = "";
  };
  window.onblur = () => {
    held.clear();
    look = null;
    stick.onlostpointercapture();
  };
  return (dt) => {
    const g = state(),
      p = g.player;
    if (p.seat >= 0) return;
    const key = (a, b) => Number(held.has(a) || held.has(b));
    const x = dx + key("KeyD", "ArrowRight") - key("KeyA", "ArrowLeft"),
      z = dz + key("KeyS", "ArrowDown") - key("KeyW", "ArrowUp");
    const speed = (dt * 2.55) / Math.max(1, Math.hypot(x, z)),
      c = Math.cos(p.yaw),
      s = Math.sin(p.yaw);
    move(p, (x * c + z * s) * speed, (z * c - x * s) * speed, g.manager);
  };
}
