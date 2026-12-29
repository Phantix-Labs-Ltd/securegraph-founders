{
  // The details live in the part of the link after #, which browsers never send to the server.
  // Only fixed choices and two short names are accepted, so nobody can use this page to show their own message.
  const $ = id => document.getElementById(id), raw = UTIL.decode(location.hash.slice(1)), demo = !raw || typeof raw !== "object";
  const d = demo ? { n: "Zuri", f: "Ada", t: "api", r: "customer", s: 2, d: "", w: 1 } : raw;
  const name = UTIL.clean(d.n, 40) || "Your startup", first = UTIL.clean(d.f, 30);
  const type = PLANS.types[Object.hasOwn(PLANS.types, d.t) ? d.t : "web"], reason = PLANS.reasons[Object.hasOwn(PLANS.reasons, d.r) ? d.r : "nobody"];
  const stage = Math.min(4, Math.max(0, Number.isInteger(d.s) ? d.s : 0));
  $("demo").hidden = !demo; document.title = name + " security test";
  $("hello").textContent = first ? `Welcome, ${first}. ${name} is in.` : `${name} is in.`;
  UTIL.fit($("hello"));
  $("line").textContent = `You have one of ${SITE.places} places. This page shows where your test is and what to do next.`;
  const day = /^\d{4}-\d{2}-\d{2}$/.test(d.d) ? new Date(d.d + "T12:00:00") : null;
  $("when").textContent = day && !isNaN(day) ? "Next step, " + day.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" }) : "Your next step";
  $("next").textContent = PLANS.stages[stage][1];
  $("track").replaceChildren(...PLANS.stages.map(([label], i) => {
    const li = document.createElement("li"); li.textContent = label;
    li.className = i < stage ? "done" : i === stage ? "on" : ""; if (i === stage) li.setAttribute("aria-current", "step"); return li;
  }));
  $("who").textContent = name; UTIL.fit($("who")); $("sub").textContent = "Security test plan for your " + type.noun; $("result").textContent = reason.result;
  $("tests").replaceChildren(...type.tests.map(([title, how]) => {
    const li = document.createElement("li"), a = document.createElement("strong"), b = document.createElement("span");
    a.textContent = title; b.textContent = how; li.append(a, b); return li;
  }));
  const swarm = d.w === 1 && type.swarm; $("bots").hidden = $("paid").hidden = !swarm;
  $("swarmtext").textContent = swarm ? swarm.replaceAll("We'd", "We'll").replaceAll("we'd", "we'll") : "";
  let badge = "";
  if (stage === 4 && /^[a-z0-9-]{2,40}$/.test(d.b || "")) {
    badge = "tested/" + d.b + "-share.html";
  }
  const [, , label, words, call] = PLANS.stages[stage];
  $("message").textContent = badge ? "Share your badge" : label;
  if (badge) $("next").textContent = "Your badge and public page are ready. Share them in one tap.";
  $("message").href = badge || (call && /^https:\/\//.test(SITE.booking) ? SITE.booking : UTIL.wa(`Hi, this is ${first || "the team"} from ${name}. ${words}${swarm && stage === 1 ? PLANS.swarmApproval : ""}`));
  // The ten get our time, not a sign-up link. What comes next is a conversation.
  $("after").textContent = `We won't leave you with a report and a login. We'll talk about where ${demo || d.n ? name : "your product"} is heading, and if you want to keep testing it, we'll set that up with you.`;
  $("plan").href = demo ? "/" : UTIL.wa(`Hi, this is ${first || "the team"} from ${name}. I'd like to talk about what comes next after our test.`);
  $("ask").hidden = stage === 2; $("ask").href = UTIL.wa(`Hi, this is ${first || "the team"} from ${name}. I have a question about our test: `);
  if (demo) { $("message").textContent = "See a plan for your startup"; $("message").href = "/"; }
  const link = SITE.url + "/?from=" + encodeURIComponent(name);
  $("share").href = UTIL.wa(`We're getting our product security tested by SecureGraph. They're offering ten startups a free, guided test, with priority for fintech, healthtech and others with strict compliance or data protection rules. See what they'd test first in yours: ${link}`, false);
  $("copy").addEventListener("click", e => UTIL.copy(link, e.currentTarget));
  addEventListener("hashchange", () => location.reload());
}
