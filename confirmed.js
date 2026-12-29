// The scan is confirmed, so the next stop is the sign-up page with the same email filled in.
// The API adds the confirmed email after #. Without it, the sign-up page opens with an empty field.
{
  const $ = id => document.getElementById(id), email = new URLSearchParams(location.hash.slice(1)).get("email");
  const back = history.state?.sent === true; // They came back from the sign-up page, so let them stay
  $("go").href = UTIL.register(email);
  history.replaceState({ sent: true }, "", location.pathname);
  if (!back) {
    $("soon").textContent = "Taking you to the sign-up page in a few seconds.";
    const timer = setTimeout(() => location.assign($("go").href), 6000);
    // Someone who starts to use this page decides for themselves where to go.
    const stay = () => { clearTimeout(timer); $("soon").textContent = ""; };
    for (const type of ["pointerdown", "keydown", "pagehide"]) addEventListener(type, stay, { once: true });
  }
}
