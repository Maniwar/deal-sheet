// The garage switcher as the tests drive it: what it lists, picking another car and removing one. Not a test itself.
// The header has one Garage button and arrows; the cars are rows in a panel the button opens. On a phone the bins
// that remove a car show only after Edit is tapped.
const labels = (p) => p.locator('.stage').evaluate((s) => ((s.__st && s.__st.d.garage) || []).map((c) => (c.active ? '*' : '') + c.label));
const names = async (p) => (await labels(p)).map((t) => t.replace(/^\*/, ''));
const isOpen = (p) => p.locator('.gpanel').isVisible();
async function open(p) { if (!(await isOpen(p))) { await p.locator('.gbtn').click(); await p.waitForTimeout(350); } }
async function close(p) { if (await isOpen(p)) { await p.keyboard.press('Escape'); await p.waitForTimeout(250); } }
async function pickOther(p) { await open(p); await p.locator('.gp-row:not(.on) .gp-pick').first().click(); }
async function bin(p, row = '.gp-row.on') {
  await open(p);
  const edit = p.locator('.gp-edit');
  if (await edit.isVisible() && (await edit.getAttribute('aria-pressed')) !== 'true') { await edit.click(); await p.waitForTimeout(250); }
  return p.locator(row + ' .gp-drop');
}
async function bins(p) { await bin(p); const n = await p.locator('.gp-row.on .gp-drop').count(); await close(p); return n; }
// two taps on the car on screen: the first asks, the second removes. Returns what the first tap showed.
async function removeOnScreen(p) {
  const x = await bin(p);
  await x.click(); await p.waitForTimeout(350);
  const asked = await x.innerText();
  await x.click(); await p.waitForTimeout(1200);
  await close(p);
  return asked;
}
// every change of the car on screen, as the header shows it, from now on
const watch = (p) => p.locator('.stage').evaluate((s) => {
  window.__seen = [];
  const rec = () => { const on = ((s.__st && s.__st.d.garage) || []).find((c) => c.active); const t = on ? on.label : ''; if (window.__seen[window.__seen.length - 1] !== t) window.__seen.push(t); };
  rec(); clearInterval(window.__seenTimer); window.__seenTimer = setInterval(rec, 40);
});
module.exports = { labels, names, isOpen, open, close, pickOther, bin, bins, removeOnScreen, watch };
