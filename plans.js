// The wording behind every tailored plan. Shared by all three pages.
window.PLANS = {
  types: {
    web: { label: "A web app", noun: "web app", tests: [
      ["Can one customer open another's records?", "We change IDs and links the way a curious user would, and check whether private data comes back."],
      ["Do logins, resets and sessions hold up?", "We check sign-in, password reset and whether old sessions really end."],
      ["What happens when input is hostile?", "We send unexpected input to forms and searches that reach your database."]],
      swarm: "We'd send AI agents that act like bots at your sign-up, login and forms. Then we'd help you stop the ones that get through." },
    api: { label: "An API", noun: "API", tests: [
      ["Does every endpoint check who is asking?", "We request records that belong to a different account and look at the response."],
      ["Which endpoints did you forget were public?", "We map what is reachable from outside and compare it with what you expected."],
      ["Can a token do more than it should?", "We check what a token can reach and when it expires."]],
      swarm: "We'd send AI agents that act like bots at your sign-up, login and any endpoint that sends codes or emails. Then we'd help you stop the ones that get through." },
    mobile: { label: "An Android app", noun: "Android app", tests: [
      ["What did the build leave behind?", "We look inside the APK for keys, addresses and debug settings."],
      ["Is the API behind the app protected?", "The app is only the front door, so we test the server it talks to."],
      ["What does the phone store in the open?", "We review storage and permission settings in the build."]],
      swarm: "We'd send AI agents that act like bots at the sign-up and login behind your app. Then we'd help you stop the ones that get through." },
    code: { label: "A code repository", noun: "codebase", tests: [
      ["Is a live key sitting in the code?", "We look for committed secrets, including ones that are easy to miss in review."],
      ["Which dependencies carry known flaws?", "We check the packages you rely on and rank what to update first."],
      ["Where could bad input do damage?", "We review the risky paths in your own code, then suggest the change."]] }
  },
  reasons: {
    customer: { label: "A customer", result: "A report you can attach to a customer's security questionnaire." },
    investor: { label: "An investor", result: "A plain summary an investor can read, with the technical detail behind it." },
    bank: { label: "A bank or partner", result: "Findings with evidence and fixes, ready for a partner's security review." },
    audit: { label: "An auditor", result: "Findings mapped to controls, to support your audit evidence. It does not replace the audit." },
    nobody: { label: "Nobody yet", result: "A short list of what to fix first, before someone asks." }
  },
  // Added to the scope approval when a startup's test includes the bot swarm
  swarmApproval: " That includes the bot swarm test, within the limits and time window you sent.",
  stages: [
    ["Place confirmed", "Pick a time for your scope call. We'll set everything up with you on it.", "Pick a time", "I'd like to pick a time for our scope call.", true],
    ["Scope ready", "Read the scope we sent you on WhatsApp. If it's right, approve it here.", "Approve the scope", "I own this product or I'm authorised to approve testing. I approve the scope you sent me in this chat, and you can start the test."],
    ["Testing", "Nothing for you to do. We'll message you if anything urgent appears.", "Ask a question", "I have a question about our test:"],
    ["Report ready", "Pick a time to go through it, and bring whoever will make the fixes.", "Pick a time", "I'd like to pick a time for our report call.", true],
    ["Retest passed", "Share your updated report with whoever asked for it.", "Get my badge", "We passed the retest. I agree that you can publish our badge and public page."]
  ]
};
window.UTIL = {
  clean(v, max) { return String(v ?? "").replace(/[^\p{L}\p{N} .,&'’-]/gu, "").replace(/\s+/g, " ").trim().slice(0, max); },
  encode(o) { return btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); },
  decode(s) { try { return JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0)))); } catch { return null; } },
  wa(text, direct = true) { return "https://wa.me/" + (direct ? String(SITE.whatsapp).replace(/\D/g, "") : "") + "?text=" + encodeURIComponent(text); },
  // The sign-up page with the email filled in. The part after # never reaches a server or its logs.
  register(email) { return SITE.register + (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email || "") && email.length <= 254 ? "#email=" + encodeURIComponent(email) : ""); },
  // Sets a heading at the 16px text size when one long word, such as a startup's name, is too wide for its column, so the
  // word never breaks. It uses no size in between, because the site has three text sizes only.
  fit(el) {
    const size = () => {
      el.style.fontSize = ""; el.style.overflowWrap = "normal";
      const css = getComputedStyle(el), pad = parseFloat(css.paddingLeft) + parseFloat(css.paddingRight);
      const room = el.getBoundingClientRect().width - pad; el.style.width = "min-content"; // As wide as the longest word
      const need = el.getBoundingClientRect().width - pad; el.style.width = el.style.overflowWrap = "";
      if (room > 0 && need > room) el.style.fontSize = "16px";
    };
    size(); if (el.dataset.fit) return; el.dataset.fit = "1";
    addEventListener("resize", size); document.fonts?.ready.then(size);
  },
  // Opens another site in a new tab, so this one stays open. If the browser blocks the tab, it opens here instead.
  leave(url) { const tab = window.open(url, "_blank"); if (tab) tab.opener = null; else location.href = url; },
  async copy(text, button) {
    const before = button.textContent;
    try { await navigator.clipboard.writeText(text); button.textContent = "Copied"; }
    catch { button.textContent = "Copy failed. Select the text instead."; }
    setTimeout(() => { button.textContent = before; }, 2200);
  }
};
// Every link that leaves this site opens in a new tab, including the ones whose address a script fills in.
// The build reads this file too, and there is no page there.
if (typeof document !== "undefined") document.addEventListener("click", e => {
  const a = e.target.closest?.("a[href]");
  if (a && /^https?:$/.test(a.protocol)) { const away = a.origin !== location.origin; a.target = away ? "_blank" : ""; a.rel = away ? "noopener" : ""; }
}, true);
