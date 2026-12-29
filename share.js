{
  const $ = id => document.getElementById(id), d = document.body.dataset, c = $("card"), x = c.getContext("2d"), G = "#c9a24e", S = "#d3cec4", K = "#171613";
  const link = `${SITE.url}/tested/${d.id}`, font = (size, weight = 600) => `${weight} ${size}px Inter, Arial, sans-serif`;
  const fit = (text, max, size) => { x.font = font(size); while (x.measureText(text).width > max && size > 40) x.font = font(size -= 4); return size; };
  const paint = mark => {
    x.fillStyle = "#0a0a0a"; x.fillRect(0, 0, 1080, 1080); x.fillStyle = S; x.fillRect(70, 70, 940, 940);
    x.fillStyle = "#0a0a0a"; x.beginPath(); x.moveTo(930, 70); x.lineTo(1010, 70); x.lineTo(1010, 150); x.fill();
    x.fillStyle = "#a9a396"; x.beginPath(); x.moveTo(930, 70); x.lineTo(1010, 150); x.lineTo(930, 150); x.fill();
    x.fillStyle = K; x.fillRect(70, 760, 940, 250); if (mark) x.drawImage(mark, 130, 800, 150, 162);
    x.textBaseline = "alphabetic"; x.fillStyle = K; const size = fit(d.name, 820, 150); x.fillText(d.name, 126, 300 + size * .1);
    x.font = font(58); x.fillText("Security tested", 130, 440); x.font = font(38, 400); x.fillStyle = "#4d4a43";
    x.fillText(d.noun.replace(/^./, l => l.toUpperCase()), 130, 510); x.fillText("Fixes checked " + d.when, 130, 565); if (d.example) { x.fillStyle = "#8a2f1c"; x.fillText("Example only", 130, 670); }
    x.fillStyle = "#fff"; x.font = font(48); x.fillText("SecureGraph", 320, 872); x.fillStyle = G; const shown = link.replace(/^https?:\/\//, ""); x.font = font(32, 400);
    let s = 32; while (x.measureText(shown).width > 640 && s > 20) x.font = font(--s, 400); x.fillText(shown, 320, 926);
  };
  const mark = new Image(); mark.onload = () => (document.fonts?.ready || Promise.resolve()).then(() => paint(mark)); mark.src = "../mark.svg"; paint();
  $("save").addEventListener("click", () => c.toBlob(b => { const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = d.id + "-security-tested.png"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }));
  const bots = d.swarm ? " They also sent a swarm of bots at our sign-up, login and forms, and the limits we set held at the retest." : "";
  const post = `We had our ${d.noun} security tested by SecureGraph, worked through the fixes, and passed the retest in ${d.when}.${bots}\n\nSee what was tested: ${link}\n\nRunning a startup? See what they'd test first in yours: ${SITE.url}/?from=${encodeURIComponent(d.name)}`;
  const partner = `Hi,\n\nYou may want this for your records. SecureGraph security tested our ${d.noun}, and we passed the retest in ${d.when}.${bots} This page shows what was tested and what the result means:\n\n${link}\n\nWe can share the report privately if you need it.`;
  $("post").value = post; $("partner").value = partner;
  $("code").value = `<a href="${link}"><img src="${link}.svg" alt="Security tested by SecureGraph" width="230" height="80"></a>`;
  $("wa").href = UTIL.wa(post, false);
  $("go").addEventListener("click", () => c.toBlob(async b => {
    const file = new File([b], d.id + "-security-tested.png", { type: "image/png" }), text = $("post").value;
    try {
      if (navigator.canShare?.({ files: [file] })) return await navigator.share({ files: [file], text });
      if (navigator.share) return await navigator.share({ text });
    } catch (e) { if (e.name === "AbortError") return; }
    location.href = UTIL.wa(text, false);
  }));
  document.querySelectorAll("[data-copy]").forEach(b => b.addEventListener("click", () => UTIL.copy($(b.dataset.copy).value, b)));
}
