{
  const $ = id => document.getElementById(id), KEY = "sg-founders";
  const from = UTIL.clean(new URLSearchParams(location.search).get("from"), 40);
  let saved = {}; try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {}
  const options = (box, set, chosen) => Object.entries(set).forEach(([key, item]) => {
    const label = document.createElement("label"), input = document.createElement("input"), text = document.createElement("span");
    input.type = "radio"; input.name = box; input.value = key; input.id = box + "-" + key; input.checked = key === chosen;
    text.textContent = item.label; label.append(input, text); $(box).append(label);
  });
  options("type", PLANS.types, Object.hasOwn(PLANS.types, saved.type) ? saved.type : "web");
  options("reason", PLANS.reasons, Object.hasOwn(PLANS.reasons, saved.reason) ? saved.reason : "customer");
  $("link").value = saved.link || "";
  // kolapay.com becomes "Kolapay", app.kola-pay.com.ng becomes "Kola Pay"
  const nameOf = link => { const parts = link.replace(/^https?:\/\//i, "").split(/[/?#:]/)[0].toLowerCase().split(".").filter(Boolean); if (parts.length < 2) return "";
    const end = parts.length > 2 && /^(com|co|org|net|gov|edu)$/.test(parts.at(-2)) ? 3 : 2; return UTIL.clean((parts.at(-end) || "").split("-").map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" "), 40); };
  const read = () => ({ link: $("link").value.trim().slice(0, 120), startup: nameOf($("link").value.trim()),
    type: document.querySelector("[name=type]:checked").value, reason: document.querySelector("[name=reason]:checked").value });
  const draw = () => {
    const v = read(), plan = PLANS.types[v.type];
    $("who").textContent = $("cardname").textContent = v.startup || "Your startup"; UTIL.fit($("who"));
    $("sub").textContent = "Security test plan for your " + plan.noun;
    $("tests").replaceChildren(...plan.tests.map(([title, how]) => {
      const li = document.createElement("li"), a = document.createElement("strong"), b = document.createElement("span");
      a.textContent = title; b.textContent = how; li.append(a, b); return li;
    }));
    $("bots").hidden = !plan.swarm; $("swarmtext").textContent = plan.swarm || ""; SWARM.name(v.startup);
    $("result").textContent = PLANS.reasons[v.reason].result;
    try { localStorage.setItem(KEY, JSON.stringify({ ...v, scanned: SCAN.done, applied: saved.applied })); } catch {}
    ready();
  };
  const missing = v => !SCAN.host(v.link) ? ["link", "Add a link to your product, such as yourstartup.com."] : !$("own").checked ? ["own", "Confirm that you can approve a test of this product."] : null;
  // The button looks off until the form is complete. It still takes a click, so that a phone user hears what is missing.
  const ready = () => { const gap = missing(read()); if (!SITE.open) return; $("send").setAttribute("aria-disabled", String(Boolean(gap))); $("send").title = gap ? gap[1] : ""; };
  SCAN.start({ link: $("link"), own: $("own"), scanned: saved.scanned, changed: () => { draw(); signup(); } });
  $("apply").addEventListener("input", draw); draw();
  // Going back from WhatsApp, the browser fills the form in again after this script has run.
  addEventListener("pageshow", () => { draw(); $("own").dispatchEvent(new Event("change")); $("link").dispatchEvent(new Event("change")); });
  // The places go to ten startups. Everyone else can still test their product, so no path ends without the free pentest.
  const meanwhile = () => { $("meanwhile").hidden = false; signup(); };
  // Once we know the email from the quick scan, the sign-up page opens with it filled in.
  const signup = () => document.querySelectorAll("[data-register]").forEach(a => { a.href = UTIL.register(SCAN.email); });
  if (saved.applied && SITE.open) meanwhile();
  if (!SITE.open) { $("send").hidden = $("cardsend").hidden = true; $("cardsend").nextElementSibling.classList.remove("quiet"); $("sendnote").textContent = "All ten places in this round are taken."; $("meantitle").textContent = "You can still test your product"; $("meanwhile").querySelector(".note").textContent = "Run a free pentest of your own domain today. You don't need a card."; $("meanwhile").querySelector(".btn").classList.remove("quiet"); meanwhile(); }
  $("apply").addEventListener("submit", e => {
    e.preventDefault();
    if (!SITE.open) return;
    const v = read(), gap = missing(v);
    $("error").textContent = gap ? gap[1] : "";
    if (gap) return $(gap[0]).focus();
    // Keeps the application even if the WhatsApp message is never sent. It never holds the founder up.
    try {
      fetch("/api/v1/funnel/founders", { method: "POST", keepalive: true, headers: { "Content-Type": "application/json" }, body: JSON.stringify({
        link: v.link, startup: v.startup || SCAN.host(v.link).slice(0, 60), test: v.type, asked_by: v.reason, authorized: true,
        invited_by: from || null, scan_email: SCAN.email && SCAN.done === SCAN.host(v.link) ? SCAN.email : null }) }).catch(() => {});
    } catch {}
    saved.applied = 1; draw(); meanwhile();
    UTIL.leave(UTIL.wa(`Hi, I'd like a place in the SecureGraph founders round.\n\nStartup: ${v.startup}\nTest: ${PLANS.types[v.type].label}\nLink: ${v.link}\nWho wants proof: ${PLANS.reasons[v.reason].label}\nI can approve a test of this product: Yes` + (SCAN.done && SCAN.done === SCAN.host(v.link) ? `\nQuick scan: requested for ${SCAN.done}` : "") + (from ? `\nInvited by: ${from}` : "")));
  });
  const link = SITE.url + (from ? "/?from=" + encodeURIComponent(from) : "/");
  $("share").href = UTIL.wa(`SecureGraph is giving ten startups a free, guided security test, with priority for fintech, healthtech and others with strict compliance or data protection rules. This shows what they'd test first in yours: ${link}`, false);
  $("copy").addEventListener("click", e => UTIL.copy(link, e.currentTarget));
}
