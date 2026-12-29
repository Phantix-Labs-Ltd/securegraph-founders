// The quick scan: once a founder adds their domain, they can ask SecureGraph to look at it from the outside.
// The backend checks everything again. It scans only after the person opens a link sent to an address at the same domain.
{
  const $ = id => document.getElementById(id);
  // Shops, code hosts and shared hosting. Nobody can prove that they own these with a work email.
  const SHARED = ["play.google.com", "apps.apple.com", "github.com", "gitlab.com", "bitbucket.org", "wa.me", "facebook.com", "instagram.com", "linkedin.com", "x.com", "t.me",
    "vercel.app", "netlify.app", "pages.dev", "workers.dev", "github.io", "web.app", "firebaseapp.com", "herokuapp.com", "onrender.com", "fly.dev", "myshopify.com", "ngrok.io", "ngrok-free.app"];
  const FREE = /^(gmail|googlemail|yahoo|hotmail|outlook|live|icloud|protonmail|aol|gmx|mail|yandex|zoho|tutanota)\.com$|^proton\.me$/;
  const REASONS = {
    consent_required: "Confirm that you can approve a test of this product.", invalid_asset: "Check your website link. It should look like yourstartup.com.",
    invalid_email: "Check your email address.", work_email_required: "Use your work email. A free mailbox can't prove that the domain is yours.",
    email_domain_mismatch: "The email must be at the same domain as your website.", unresolvable: "We can't find that domain. Check the spelling.",
    non_public_address: "That domain isn't open to the internet, so there is nothing to scan.", non_public_host: "That domain isn't open to the internet, so there is nothing to scan.",
    ip_literal_not_allowed: "Add a domain name, not an IP address.", domain_already_tested: "This domain already has a scan request. Look for our email in your inbox and spam folder. If you can't find it, tell us on WhatsApp.",
    opted_out: "The owner of this domain asked us not to scan it.", capacity: "We've reached today's limit for scans. Try again tomorrow.", budget: "We've reached today's limit for scans. Try again tomorrow.",
    captcha_failed: "The bot check didn't pass. Complete it again.", funnel_disabled: "The quick scan is off right now. You can still apply below."
  };
  const BLOCKED = "The bot check didn't load. Turn off any ad blocker for this page, then try again.";
  const REJECTED = "Cloudflare's bot check didn't accept this browser. Try it again, or use another browser or network without a VPN. You can apply without the scan.";
  const host = link => {
    try {
      const u = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(link.trim()) ? link.trim() : "https://" + link.trim()), h = u.hostname.toLowerCase().replace(/^www\./, "").replace(/\.$/, "");
      return /^https?:$/.test(u.protocol) && h.length <= 253 && /^([a-z0-9_]([a-z0-9_-]*[a-z0-9])?\.)+([a-z]{2,}|xn--[a-z0-9-]+)$/.test(h) ? h : "";
    } catch { return ""; }
  };
  // app.kola.com.ng becomes kola.com.ng. A quick check only: the backend uses the full public suffix list.
  const base = h => { const p = h.split("."); return p.slice(p.length > 2 && p.at(-1).length === 2 && /^(com|co|org|net|gov|edu|ac)$/.test(p.at(-2)) ? -3 : -2).join("."); };
  const shared = h => SHARED.some(s => h === s || h.endsWith("." + s));

  const SCAN = window.SCAN = { host, base, shared, done: "", email: "", start({ link, own, scanned, changed }) {
    let token = "", widget = null, stuck = false, loading = false, busy = false, timer = 0, shown = "", sentTo = "";
    if (typeof scanned === "string" && host(scanned) === scanned) SCAN.done = scanned;
    const say = text => { $("scanerror").textContent = text; };
    const gap = () => {
      const email = $("email").value.trim().toLowerCase(), at = email.split("@")[1] || "";
      if (!own.checked) return [own, "Confirm that you can approve a test of this product."];
      if (!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/.test(email)) return [$("email"), `Add your work email at ${base(shown)}.`];
      if (FREE.test(at)) return [$("email"), REASONS.work_email_required];
      if (base(at) !== base(shown)) return [$("email"), `Use an email address at ${base(shown)}.`];
      if (!token) return [null, stuck ? "Try the bot check again first." : "Wait for the bot check to finish."];
      return null;
    };
    const ready = () => { const g = gap(), b = $("scansend"); b.setAttribute("aria-disabled", String(busy || Boolean(g))); b.title = g && !busy ? g[1] : ""; };
    const trouble = text => { stuck = Boolean(text); $("recheck").hidden = !stuck; say(text); };
    const captcha = () => {
      if (widget !== null) return;
      if (window.turnstile) {
        widget = turnstile.render($("captcha"), { sitekey: SITE.turnstile, theme: "dark", size: "flexible",
          callback: t => { token = t; if (stuck) trouble(""); ready(); }, "expired-callback": () => { token = ""; ready(); },
          // 200500 means the check could not load. The other codes mean that it ran and turned this browser down.
          "error-callback": code => { token = ""; ready(); trouble(String(code) === "200500" ? BLOCKED : `${REJECTED} (Code ${code})`); return true; } });
        return;
      }
      if (loading) return; loading = true;
      const s = document.createElement("script"); s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"; s.async = true;
      s.onload = captcha; s.onerror = () => { loading = false; s.remove(); trouble(BLOCKED); };
      document.head.append(s);
    };
    const show = () => {
      if (busy) return;
      const h = SITE.scan ? host(link.value) : "", no = h && shared(h);
      if (h !== shown && !stuck) say(""); shown = h;
      $("scan").hidden = !h || no; $("noscan").hidden = !no;
      if (no) $("noscan").textContent = "The quick scan needs a website on your own domain. You can still apply with this link.";
      if (!h || no) return;
      const done = SCAN.done === h; $("scanform").hidden = done;
      $("scantitle").textContent = done ? (sentTo ? "Check your inbox" : `You asked for a scan of ${h}`) : `Scan ${h} for free`;
      $("scantext").textContent = done ? `Open the link we sent ${sentTo ? "to " + sentTo : "you"} within 24 hours. Scans run twice a day, and we email you the report. If you can't find our email, check your spam folder.`
        : "This is optional. See what anyone can see from the outside: HTTPS, security headers, cookies and files left in the open. We only read public pages.";
      if (done) return;
      $("emaillabel").textContent = `Your work email at ${base(h)}`; $("email").placeholder = "you@" + base(h); $("scansend").textContent = "Scan my domain";
      captcha(); ready();
    };
    const send = async () => {
      if (busy) return;
      const g = gap(); if (g) { say(g[1]); g[0]?.focus(); return; }
      const target = shown, email = $("email").value.trim(); let ok = false, why = "";
      busy = true; say(""); $("scansend").textContent = "Sending your request"; ready();
      try {
        const res = await fetch("/api/v1/funnel/test-pentest", { method: "POST", headers: { "Content-Type": "application/json" }, signal: AbortSignal.timeout(25000),
          body: JSON.stringify({ asset: target, email, consent: true, turnstile_token: token }) });
        ok = res.ok;
        if (!ok) { const { detail } = await res.json().catch(() => ({}));
          why = typeof detail === "string" && Object.hasOwn(REASONS, detail) ? REASONS[detail] : res.status === 429 ? "Too many requests from your network. Try again in an hour." : "The scan request didn't go through. Try again in a few minutes."; }
      } catch { why = "We couldn't tell if your request went through. Check your inbox before you try again."; }
      busy = false; token = ""; if (widget !== null) turnstile.reset(widget);
      if (ok) { SCAN.done = target; SCAN.email = sentTo = email; $("email").value = ""; changed(); }
      show(); if (ok && shown === target) $("scantitle").focus(); else if (!ok) say(why);
    };
    link.addEventListener("input", () => { clearTimeout(timer); timer = setTimeout(show, 500); }); link.addEventListener("change", show);
    own.addEventListener("change", ready); $("email").addEventListener("input", () => { if (!stuck) say(""); ready(); });
    $("recheck").addEventListener("click", () => { trouble(""); token = ""; if (widget !== null) { turnstile.remove(widget); widget = null; } captcha(); ready(); });
    $("email").addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); send(); } });
    $("scansend").addEventListener("click", send); show();
  } };
}
