import { move } from "./world.js";
const radians = Math.PI / 180;
const clamp = (value, max) => Math.max(-max, Math.min(max, value));
export const limitPitch = (p, pitch) =>
  clamp(pitch, (p.seat < 0 ? 75 : 45) * radians);

export function rotate(target, player, mx, my, sensitivity) {
  target.yaw -= mx * sensitivity;
  if (player.seat >= 0) target.yaw = clamp(target.yaw, 85 * radians);
  target.pitch = limitPitch(player, target.pitch - my * sensitivity);
}

export function smoothLook(player, target, dt) {
  const alpha = 1 - Math.exp(-32 * dt);
  for (const axis of ["yaw", "pitch"]) {
    const delta = target[axis] - player[axis];
    player[axis] += Math.abs(delta) < 0.00001 ? delta : delta * alpha;
  }
}

// Three.js cameras face local -Z, with +X to the right.
export function travel(yaw, x, z, dt) {
  const speed = (dt * 2.55) / Math.max(1, Math.hypot(x, z));
  const c = Math.cos(yaw),
    s = Math.sin(yaw);
  return [(x * c + z * s) * speed, (z * c - x * s) * speed];
}

export function controls(canvas, state, active) {
  const held = new Set(),
    stick = document.querySelector("#stick");
  let dx = 0,
    dz = 0,
    look = null,
    joystick = null;
  const slider = document.getElementById("sensitivity");
  const updateSensitivity = () => {
    document.getElementById("gainValue").textContent =
      Number(slider.value).toFixed(1) + "×";
  };
  slider.oninput = updateSensitivity;
  updateSensitivity();
  const target = {};
  let current, seat;
  const playing = () => active() && state().ending === null;
  const locked = () => document.pointerLockElement === canvas;
  function sync() {
    current = state().player;
    seat = current.seat;
    target.yaw = current.yaw;
    target.pitch = current.pitch;
  }
  function turn(x, y, touch = false) {
    if (!playing()) return;
    if (current !== state().player || seat !== current.seat) sync();
    const scale = touch ? 0.007 : 0.0035;
    rotate(target, current, x, y, scale * Number(slider.value));
  }
  const taps = new Map();
  const keys = ["snack", "cough", "ice", "defend"];
  window.onkeydown = (e) => {
    if (
      (e.ctrlKey &&
        !e.code.startsWith("Control") &&
        !e.code.startsWith("Arrow") &&
        !locked()) ||
      e.metaKey ||
      e.altKey ||
      !active()
    )
      return;
    const g = state(),
      k = e.code;
    if (k === "Escape" && locked()) {
      document.exitPointerLock();
      return;
    }
    if (g.ending !== null) {
      if (k === "KeyR") document.querySelector("#reset").click();
      return;
    }
    if (e.target === slider && k.startsWith("Arrow")) return;
    const response = { KeyG: "stern", KeyH: "point", KeyT: "slap" }[k];
    if (response && g.events.nearby()) {
      if (!e.repeat) document.getElementById(response).click();
      return;
    }
    if (g.player.seat < 0) {
      if (e.ctrlKey && locked()) e.preventDefault();
      if (/^Digit[1-5]$/.test(k)) {
        if (!e.repeat) g.inventory.select(Number(k.at(-1)) - 1);
        return;
      }
      if (k === "KeyQ") {
        if (!e.repeat) document.getElementById("empty").click();
        return;
      }
      if (k === "KeyE" && g.hand.index < 0 && g.nearestSeat() < 0) {
        g.inventory.select(g.hand.last);
        return;
      }
      if (
        ["ShiftLeft", "ShiftRight", "ControlLeft", "ControlRight"].includes(k)
      ) {
        held.add(k);
        return;
      }
    }
    if (k === "KeyR" || k === "KeyQ") {
      if (!e.repeat) document.getElementById("quick").click();
      return;
    }
    if (k === "KeyC" || k === "KeyF") {
      if (!e.repeat)
        document.getElementById(k === "KeyC" ? "messages" : "prank").click();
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
      if (!e.repeat && g.events.nearby() && ["KeyS", "KeyW"].includes(k))
        taps.set(k, performance.now());
      held.add(k);
    }
  };
  window.onkeyup = (e) => {
    const k = e.code;
    held.delete(k);
    if (
      playing() &&
      performance.now() - taps.get(k) < 185 &&
      state().events.nearby()
    )
      document.getElementById(k === "KeyS" ? "cough" : "ice").click();
    taps.delete(k);
  };
  canvas.style.touchAction = stick.style.touchAction = "none";
  // A short primary click locks the mouse. A drag never requests lock.
  canvas.oncontextmenu = (e) => e.preventDefault();
  canvas.onpointerdown = (e) => {
    if (
      playing() &&
      state().player.seat < 0 &&
      e.pointerType === "mouse" &&
      (locked() || e.button === 2)
    ) {
      if (e.button === 0 || e.button === 2)
        document
          .getElementById(e.button === 2 ? "secondary" : "primary")
          .click();
      return;
    }
    if (!playing() || locked() || look || e.button !== 0) return;
    if (document.querySelector("#lookPanel").matches(":popover-open")) return;
    look = { id: e.pointerId, x: e.clientX, y: e.clientY, drag: false };
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove = (e) => {
    if (locked() || look?.id !== e.pointerId) return;
    const x = e.clientX - look.x,
      y = e.clientY - look.y;
    if (!look.drag && Math.hypot(x, y) < 3) return;
    look.drag = true;
    look.x = e.clientX;
    look.y = e.clientY;
    turn(x, y, e.pointerType !== "mouse");
  };
  canvas.onpointerup = (e) => {
    if (look?.id !== e.pointerId) return;
    const click = !look.drag && e.pointerType === "mouse" && playing();
    look = null;
    if (click && canvas.requestPointerLock) {
      try {
        canvas.requestPointerLock()?.catch(() => {});
      } catch {}
    }
  };
  canvas.onpointercancel = canvas.onlostpointercapture = (e) => {
    if (look?.id === e.pointerId) look = null;
  };
  document.addEventListener("mousemove", (e) => {
    if (locked()) turn(e.movementX, e.movementY);
  });
  document.addEventListener("pointerlockchange", () => {
    look = null;
    sync();
    if (locked()) document.activeElement?.blur();
    document.body.classList.toggle("locked", locked());
    if (locked() && !playing()) document.exitPointerLock();
  });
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
    if (joystick !== null || !playing() || state().player.seat >= 0) return;
    joystick = e.pointerId;
    stick.setPointerCapture(joystick);
    update(e);
  };
  stick.onpointermove = update;
  function stopStick(e) {
    if (e && e.pointerId !== joystick) return;
    joystick = null;
    dx = dz = 0;
    stick.firstElementChild.style.transform = "";
  }
  stick.onpointerup =
    stick.onpointercancel =
    stick.onlostpointercapture =
      stopStick;
  function reset() {
    taps.clear();
    held.clear();
    look = null;
    stopStick();
    sync();
  }
  window.addEventListener("blur", reset);
  document.addEventListener("visibilitychange", reset);
  function step(dt) {
    const g = state(),
      p = g.player;
    if (current !== p || seat !== p.seat) reset();
    smoothLook(p, target, dt);
    if (p.seat >= 0) return;
    const key = (a, b) =>
      Number(
        (held.has(a) && !(performance.now() - taps.get(a) < 185)) ||
          held.has(b),
      );
    const x = dx + key("KeyD", "ArrowRight") - key("KeyA", "ArrowLeft"),
      z = dz + key("KeyS", "ArrowDown") - key("KeyW", "ArrowUp");
    const crouch = held.has("ControlLeft") || held.has("ControlRight");
    const fast = held.has("ShiftLeft") || held.has("ShiftRight");
    p.lower =
      ((p.lower || 0) - Number(crouch)) * Math.exp(-14 * dt) + Number(crouch);
    move(
      p,
      ...travel(p.yaw, x, z, dt * (crouch ? 0.46 : fast ? 1.58 : 1)),
      g.manager,
    );
  }
  return { step, reset };
}
