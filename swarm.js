// Draws bots and people arriving at a sign-up form, before and after the fixes. An illustration, not live data.
// It plays for a few seconds, then holds still.
{
  const c = document.getElementById("swarm"), x = c.getContext("2d"), still = matchMedia("(prefers-reduced-motion:reduce)");
  let fixed = false, name = "Your startup", start = 0, frame = 0, at = 5.2;
  const seed = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
  const dots = Array.from({ length: 84 }, (_, i) => ({ person: i % 14 === 5, y: seed(i + 1), speed: .13 + seed(i + 200) * .13, offset: seed(i + 400) }));
  const box = (l, t, w, h, r) => { x.beginPath(); x.roundRect(l, t, w, h, r); };
  const draw = t => {
    const W = c.clientWidth, H = c.clientHeight, k = Math.min(devicePixelRatio || 1, 2);
    if (c.width !== Math.round(W * k) || c.height !== Math.round(H * k)) { c.width = Math.round(W * k); c.height = Math.round(H * k); }
    x.setTransform(k, 0, 0, k, 0, 0); x.clearRect(0, 0, W, H);
    const cw = Math.min(210, W * .42), ch = 184, cx = W - cw - 2, cy = (H - ch) / 2, gate = cx - Math.max(28, W * .07);
    if (fixed) { x.fillStyle = "#c9a24e"; x.fillRect(gate, 12, 3, H - 24); }
    for (const d of dots) {
      const p = (d.offset + t * d.speed) % 1, stopped = fixed && !d.person, end = stopped ? gate - 9 : cx + 8, l = p * end;
      const pull = Math.pow(l / (cx + 8), 2), y = (16 + d.y * (H - 32)) * (1 - pull) + (cy + 24 + d.y * (ch - 48)) * pull;
      x.globalAlpha = Math.min(1, p * 8, stopped ? (1 - p) * 5 : 1);
      if (d.person) { x.fillStyle = "#c9a24e"; x.beginPath(); x.arc(l, y, 6, 0, 7); x.fill(); }
      else { x.fillStyle = "#9a978f"; x.fillRect(l - 3.5, y - 3.5, 7, 7); }
    }
    x.globalAlpha = 1; x.fillStyle = "#d3cec4"; box(cx, cy, cw, ch, 6); x.fill();
    x.fillStyle = "#171613"; x.textBaseline = "middle"; let size = 20;
    do x.font = `600 ${size}px Inter, Arial, sans-serif`; while (x.measureText(name).width > cw - 32 && --size > 11);
    x.fillText(name, cx + 16, cy + 30, cw - 32);
    x.strokeStyle = "#8b867b"; for (const top of [54, 92]) { box(cx + 16.5, cy + top + .5, cw - 33, 28, 5); x.stroke(); }
    x.fillStyle = "#171613"; box(cx + 16, cy + 134, cw - 32, 34, 5); x.fill();
    x.fillStyle = "#fff"; x.font = "600 13px Inter, Arial, sans-serif"; x.textAlign = "center"; x.fillText("Create account", cx + cw / 2, cy + 151, cw - 40); x.textAlign = "left";
  };
  const tick = now => { start ||= now; at = 5.2 + (now - start) / 1000; draw(at); if (now - start < 9000) frame = requestAnimationFrame(tick); };
  const play = () => { cancelAnimationFrame(frame); start = 0; if (still.matches) draw(at); else frame = requestAnimationFrame(tick); };
  document.querySelectorAll("[name=fixes]").forEach(i => i.addEventListener("change", () => {
    fixed = document.querySelector("[name=fixes]:checked").value === "after";
    c.setAttribute("aria-label", fixed ? "Illustration: bots are stopped before the sign-up form, while people get through." : "Illustration: bots and people both get through to the sign-up form.");
    play();
  }));
  window.SWARM = { name(n) { name = n || "Your startup"; draw(at); } };
  new ResizeObserver(() => draw(at)).observe(c);
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); play(); } }, { threshold: .4 }).observe(c);
  document.fonts?.ready.then(() => draw(at));
}
