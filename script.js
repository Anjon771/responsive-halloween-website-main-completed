const $ = (id) => document.getElementById(id), yard = $("yard"), dark = $("dark");
// The torch follows the mouse or a finger, a little late
const want = { x: 0.3, y: 0.4 }, have = { x: 0.3, y: 0.4 };
let moved = false, seen = true;
const aim = (e) => { const r = yard.getBoundingClientRect(); want.x = (e.clientX - r.left) / r.width; want.y = (e.clientY - r.top) / r.height; if (!moved && e.type !== "pointerover") { moved = true; setTimeout(() => yard.classList.add("play"), 2600); } };
yard.addEventListener("pointermove", aim); yard.addEventListener("pointerdown", aim);
yard.addEventListener("focusin", (e) => { const b = e.target.closest(".th"); if (!b) return; const r = yard.getBoundingClientRect(), q = b.getBoundingClientRect(); want.x = (q.left + q.width / 2 - r.left) / r.width; want.y = (q.top + q.height / 2 - r.top) / r.height; });
new IntersectionObserver(([e]) => (seen = e.isIntersecting)).observe(yard);
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
let t = 0;
(function loop() {
  requestAnimationFrame(loop); if (!seen) return;
  t += 0.016;
  if (!moved && !still) { want.x = 0.5 + Math.sin(t * 0.7) * 0.36; want.y = 0.42 + Math.sin(t * 1.1) * 0.24; }
  have.x += (want.x - have.x) * 0.14; have.y += (want.y - have.y) * 0.14;
  dark.style.setProperty("--x", have.x * 100 + "%"); dark.style.setProperty("--y", have.y * 100 + "%");
  dark.style.setProperty("--s", Math.max(110, Math.min(230, innerWidth * 0.17)) * (still ? 1 : 1 + Math.sin(t * 9) * 0.012) + "px");
})();

// Ten things
const things = [...document.querySelectorAll(".th")], total = things.length; let found = 0;
const count = () => { $("cnt").textContent = found === total ? "All ten!" : `${found} of ${total}`; };
yard.addEventListener("click", (e) => {
  const b = e.target.closest(".th"); if (!b || b.classList.contains("got")) return;
  b.classList.add("got"); b.disabled = true; b.tabIndex = -1; found++;
  document.querySelector(`#tray [data-k="${b.dataset.k}"]`).classList.add("got"); count();
  if (found === total) { light(true); setTimeout(() => $("street").scrollIntoView({ behavior: still ? "instant" : "smooth" }), 1800); }
});
const light = (on) => { yard.classList.toggle("lit", on); yard.classList.add("play"); $("lamp").setAttribute("aria-pressed", on); $("lamp").textContent = on ? "Turn them off again" : "Turn on the lights"; };
$("lamp").onclick = () => light(!yard.classList.contains("lit"));
count();

// Doors: a treat goes in the bag, a trick takes one out
const TREATS = [["toffee", "A toffee as big as your hand."], ["cane", "One striped, one green. Don't ask about the green one."], ["bone", "A bone. They ran out of sweets at seven."]];
const TRICKS = ["Trick! Somebody took one back out of your bag.", "Nobody speaks. The door just stays open.", "Trick! They want you to sing first."];
let shut, knocks = 0;
document.querySelector(".doors").onclick = (e) => {
  const d = e.target.closest(".door"); if (!d) return;
  clearTimeout(shut); document.querySelectorAll(".door").forEach((x) => x.classList.toggle("open", x === d));
  const trick = ++knocks > 1 && Math.random() < 0.3;
  if (trick) { const n = Math.floor(Math.random() * 3); $("said").textContent = TRICKS[n]; if (n === 0) $("bag").lastChild?.remove(); }
  else { const [k, s] = TREATS[Math.floor(Math.random() * 3)]; $("said").textContent = s; if ($("bag").children.length < 14) $("bag").insertAdjacentHTML("beforeend", `<img src="img/${k}.webp" alt="">`); else $("said").textContent = "Your bag is full. Go home."; }
  shut = setTimeout(() => d.classList.remove("open"), 3200);
};
