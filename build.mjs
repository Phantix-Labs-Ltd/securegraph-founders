// Copies the site into dist/ and creates a public page, a share kit and a badge image for each entry in badges.json.
import { cp, mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import vm from "node:vm";
const window = {}; vm.runInNewContext(await readFile("config.js", "utf8"), { window });
const plans = {}; vm.runInNewContext(await readFile("plans.js", "utf8"), { window: plans });
const url = window.SITE.url.replace(/\/$/, ""), types = plans.PLANS.types;
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const month = d => new Date(d + "T12:00:00Z").toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
await rm("dist", { recursive: true, force: true }); await mkdir("dist/tested", { recursive: true });
const foot = `<footer><div class="wrap"><span>© ${new Date().getFullYear()} Phantix Labs Ltd, RC 9904435</span><nav aria-label="SecureGraph">${[["SecureGraph", "https://securegraph.io"], ["Pricing", "https://securegraph.io/pricing"], ["Trust", "https://securegraph.io/trust"], ["Docs", "https://docs.securegraph.io"], ["Blog", "https://securegraph.io/blog"], ["Contact", "https://securegraph.io/contact"], ["Privacy", "https://securegraph.io/privacy"], ["Terms", "https://securegraph.io/terms"]].map(([t, h]) => `<a href="${h}">${t}</a>`).join("")}</nav></div></footer>`;
const page = async f => writeFile("dist/" + f, (await readFile(f, "utf8")).replaceAll("{{URL}}", url).replaceAll("{{FOOTER}}", foot));
await cp("fonts", "dist/fonts", { recursive: true }); await mkdir("dist/free-pentest");
for (const f of ["index.html", "startup.html", "make.html", "free-pentest/confirmed.html", "free-pentest/failed.html", "404.html"]) await page(f);
for (const f of ["config.js", "plans.js", "styles.css", "index.js", "swarm.js", "scan.js", "failed.js", "confirmed.js", "startup.js", "make.js", "share.js", "logo.svg", "mark.svg", "og.png"]) await cp(f, "dist/" + f);
const mark = (await readFile("mark.svg", "utf8")).match(/ d="([^"]+)"/)[1], seen = new Set(), urls = [url + "/"];
const head = (title, robots, extra = "") => `<!DOCTYPE html>
<html lang="en"><head><title>${title}</title>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="../mark.svg" type="image/svg+xml">
<link rel="stylesheet" href="../styles.css">${robots ? '<meta name="robots" content="noindex,nofollow">' : ""}${extra}</head>`;
const top = b => (b.example ? '<div class="demo"><div class="wrap">This is an example. Zuri is a made-up startup.</div></div>' : "") + '<header><div class="wrap"><a href="https://securegraph.io"><img src="../logo.svg" alt="SecureGraph by Phantix" width="164" height="42"></a></div></header>';
for (const b of JSON.parse(await readFile("badges.json", "utf8"))) {
  const date = /^\d{4}-\d{2}-\d{2}$/;
  if (!/^[a-z0-9-]{2,40}$/.test(b.id) || b.id.endsWith("-share") || seen.has(b.id) || !b.name || b.name.length > 40 || !types[b.type] || !date.test(b.tested) || !date.test(b.retested) || b.retested < b.tested || (b.swarm && !types[b.type].swarm))
    throw new Error(`badges.json: check the entry "${b.id}". It needs a unique id, a name, a known type and two dates in order. A code review can't include the bot swarm.`);
  seen.add(b.id);
  if (!b.example) urls.push(`${url}/tested/${b.id}`);
  const name = esc(b.name), noun = types[b.type].noun, when = month(b.retested), link = `${url}/tested/${b.id}`, title = `${name}'s ${noun} has been security tested`;
  await writeFile(`dist/tested/${b.id}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" width="460" height="160" viewBox="0 0 460 160" role="img" aria-label="Security tested by SecureGraph, ${when}"><rect width="460" height="160" rx="8" fill="#0a0a0a"/><path fill="#c9a24e" fill-rule="evenodd" transform="translate(24 28) scale(.304)" d="${mark}"/><g font-family="Inter,Arial,Helvetica,sans-serif"><text x="146" y="66" font-size="30" font-weight="600" fill="#fff">Security tested</text><text x="146" y="97" font-size="20" fill="#d3cec4">by SecureGraph</text><text x="146" y="127" font-size="18" fill="#c9a24e">${b.example ? "Example only" : "Fixes checked " + when}</text></g></svg>`);
  await writeFile(`dist/tested/${b.id}.html`, head(title, b.example,
`<meta name="description" content="Tested by SecureGraph. Fixes checked in ${when}."><link rel="canonical" href="${link}"><meta property="og:type" content="website"><meta property="og:title" content="${title}"><meta property="og:description" content="Tested by SecureGraph. Fixes checked in ${when}."><meta property="og:image" content="${url}/og-tested.png"><meta property="og:url" content="${link}"><meta name="twitter:card" content="summary_large_image">`) + `<body>${top(b)}
<main><section class="stage"><div class="wrap"><div><h1>${title}</h1><p class="lead">SecureGraph tested it, ${name} worked on the fixes, and we checked it again in ${when}.</p></div><img class="badge" src="${b.id}.svg" width="460" height="160" alt="Security tested by SecureGraph, ${when}"></div></section>
<section class="band"><div class="wrap"><dl class="facts"><div><dt>What was tested</dt><dd>${types[b.type].label.replace(/^An? /, "").replace(/^./, c => c.toUpperCase())}</dd></div>${b.swarm ? "<div><dt>Bot swarm test</dt><dd>Sign-up, login and forms</dd></div>" : ""}<div><dt>Test finished</dt><dd>${month(b.tested)}</dd></div><div><dt>Retest passed</dt><dd>${when}</dd></div></dl>
<div class="means"><div><h2>What this means</h2><p>We tested the parts of the product ${name} approved. At the retest, none of the critical or high-risk issues we had reported were still open.${b.swarm ? " We also sent AI agents acting like bots at its sign-up, login and forms. We sent them again after the fixes, and the limits agreed with " + name + " held." : ""}</p></div><div><h2>What it doesn't mean</h2><p>It isn't a certification or a guarantee. It covers what we tested on those dates, and products change.${b.swarm ? " No defence stops every bot." : ""} Ask ${name} for the report if you need more detail.</p></div></div></div></section>
<section class="pass band"><div class="wrap"><div><h2>What would we test first in yours?</h2><p>Ten startups get a free security test, guided by our founder.</p></div><a class="btn" href="../index.html?from=${encodeURIComponent(b.name)}">See your plan</a></div></section></main>${foot}</body></html>`);
  await writeFile(`dist/tested/${b.id}-share.html`, head(`${name}'s share kit`, true) + `<body data-id="${b.id}" data-name="${name}" data-noun="${esc(noun)}" data-when="${when}"${b.swarm ? ' data-swarm="1"' : ""}${b.example ? ' data-example="1"' : ""}>${top(b)}
<main class="band" style="padding-top:24px"><div class="wrap"><div class="head"><h1>${name} passed. Tell people.</h1><p class="lead">Tap Share now to send your badge, words and link to any app on your phone. Everything points to <a href="${b.id}.html">your public page</a>, where anyone can check it's real.</p></div>
<div class="kit"><div class="out"><canvas id="card" width="1080" height="1080" role="img" aria-label="Square image saying ${name} has been security tested by SecureGraph"></canvas><button class="btn" id="go" type="button">Share now</button><button class="btn quiet" id="save" type="button">Download image</button></div>
<div style="display:grid;gap:36px"><div class="out"><h2>For your community</h2><textarea id="post" rows="8" aria-label="Post for your community"></textarea><div class="row"><a class="btn quiet" id="wa" href="#">Send on WhatsApp</a><button class="btn quiet" data-copy="post" type="button">Copy</button></div></div>
<div class="out"><h2>For partners and customers</h2><textarea id="partner" rows="8" aria-label="Note for partners"></textarea><div class="row"><button class="btn quiet" data-copy="partner" type="button">Copy</button></div></div>
<div class="out"><h2>For your website</h2><img src="${b.id}.svg" width="230" height="80" alt="Badge preview"><textarea id="code" rows="4" readonly aria-label="Badge code"></textarea><div class="row"><button class="btn quiet" data-copy="code" type="button">Copy code</button></div></div></div></div></div></main>${foot}
<script src="../config.js"></script><script src="../plans.js"></script><script src="../share.js"></script></body></html>`);
}
// Links to other sites open in a new tab. plans.js does the same for the links that scripts fill in.
for (const f of await readdir("dist", { recursive: true })) if (f.endsWith(".html"))
  await writeFile("dist/" + f, (await readFile("dist/" + f, "utf8")).replace(/<a (?=[^>]*href="https?:)(?![^>]*target=)/g, '<a target="_blank" rel="noopener" '));
await writeFile("dist/robots.txt", `User-agent: *\nAllow: /\n\nSitemap: ${url}/sitemap.xml\n`);
await writeFile("dist/sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `  <url><loc>${u}</loc></url>`).join("\n")}\n</urlset>\n`);
await cp("og-tested.png", "dist/og-tested.png");
console.log(`Built the site with ${seen.size} badge page(s).`);
