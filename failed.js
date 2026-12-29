{
  // Fixed messages only, so nobody can use this page to show their own text.
  const WHY = { expired: "The link timed out after 24 hours. Message us and we'll sort it out.", unresolvable: "We can't find your domain any more. Check that it is online, then message us." };
  const code = new URLSearchParams(location.search).get("error") || "";
  if (Object.hasOwn(WHY, code)) document.getElementById("why").textContent = WHY[code];
  document.getElementById("help").href = UTIL.wa("Hi, my quick scan link didn't work. My website is: ");
}
