{
  const $ = id => document.getElementById(id), fill = (id, list) => list.forEach(([value, label]) => $(id).add(new Option(label, value)));
  fill("t", Object.entries(PLANS.types).map(([k, v]) => [k, v.label])); fill("r", Object.entries(PLANS.reasons).map(([k, v]) => [k, v.label]));
  fill("s", PLANS.stages.map(([label], i) => [i, label]));
  const slug = n => n.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);
  const draw = () => {
    const n = UTIL.clean($("n").value, 40), f = UTIL.clean($("f").value, 30), ready = Boolean(n);
    const can = Boolean(PLANS.types[$("t").value].swarm), swarm = can && $("w").checked; $("w").disabled = !can; $("heldrow").hidden = !swarm;
    const ok = ready && slug(n).length > 1 && $("tested").value && $("retested").value >= $("tested").value && $("passed").checked && $("agreed").checked;
    const hash = "#" + UTIL.encode({ n, f, t: $("t").value, r: $("r").value, s: Number($("s").value), d: $("d").value, ...(swarm ? { w: 1 } : {}), ...(ok ? { b: slug(n) } : {}) });
    $("entry").value = ok ? JSON.stringify({ id: slug(n), name: n, type: $("t").value, tested: $("tested").value, retested: $("retested").value, ...(swarm && $("held").checked ? { swarm: true } : {}) }, null, 2) : "";
    $("entry").placeholder = "Fill in the startup, both dates and both confirmations."; $("copyEntry").disabled = !ok;
    $("text").value = ready ? `Hi ${f || "there"}, here is ${n}'s private page for your SecureGraph security test. It shows your plan and your next step:\n\n${SITE.url}/startup${hash}` : "";
    $("sorry").value = ready ? `Hi ${f || "there"}, thank you for applying to the SecureGraph founders round. We couldn't give ${n} one of the ten places this time.\n\nYou can still test your product today. Run a free pentest here, no card needed: ${SITE.register}\n\nCreate an account and prove that the domain is yours. You'll get a report of every finding with its evidence. If you get stuck, reply here and I'll help.` : "";
    $("sorry").placeholder = "Add the startup's name to create the message."; $("copySorry").disabled = !ready;
    $("text").placeholder = "Add the startup's name to create the message."; $("copy").disabled = !ready; $("open").href = ready ? "startup.html" + hash : "startup.html";
  };
  $("form").addEventListener("input", draw); $("badge").addEventListener("input", draw); $("badge").addEventListener("submit", e => e.preventDefault());
  $("copySorry").addEventListener("click", e => UTIL.copy($("sorry").value, e.currentTarget));
  $("copyEntry").addEventListener("click", e => UTIL.copy($("entry").value, e.currentTarget)); $("form").addEventListener("submit", e => e.preventDefault()); draw();
  $("copy").addEventListener("click", e => UTIL.copy($("text").value, e.currentTarget));
}
