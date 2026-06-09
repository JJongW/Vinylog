// Capture real Vinylog screens (seeded shelf) for the promo film.
// Serves the built app via `vite preview` on :4188 (started separately).
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";

const BASE = process.env.BASE || "http://localhost:4188";
const OUT = "public/shots";
mkdirSync(OUT, { recursive: true });

const cover = (kind, a, b, accent) => ({ kind, a, b, accent });
const tracks = (...t) => t.map((x, i) => ({ n: `A${i + 1}`, title: x, len: "4:0" }));

const lps = [
  { id: "s1", title: "Waltz for Debby", artist: "Bill Evans Trio", year: 1961, reissue: "Original", label: "Riverside", genre: ["Jazz", "Cool Jazz"], spineColor: "#2f3a3a", spineInk: "#e7efe9", cover: cover("minimal", "#23303a", "#eef2ef", "#caa46a"), tracks: tracks("My Foolish Heart", "Waltz for Debby", "Detour Ahead") },
  { id: "s2", title: "Blue Train", artist: "John Coltrane", year: 1957, reissue: "Reissue", label: "Blue Note", genre: ["Jazz", "Hard Bop"], spineColor: "#21407a", spineInk: "#dfe7f4", cover: cover("split", "#143a6b", "#eaf0fb", "#5f86c8"), tracks: tracks("Blue Train", "Moment's Notice"), edition: "reissue" },
  { id: "s3", title: "Chet Baker Sings", artist: "Chet Baker", year: 1956, reissue: "Original", label: "Pacific Jazz", genre: ["Jazz", "Vocal"], spineColor: "#6b4a1f", spineInk: "#f0e2c0", cover: cover("type", "#2a1f14", "#f3e6c8", "#c89a52"), tracks: tracks("That Old Feeling", "But Not for Me") },
  { id: "s4", title: "Kind of Blue", artist: "Miles Davis", year: 1959, reissue: "Reissue", label: "Columbia", genre: ["Jazz", "Modal"], spineColor: "#2a3550", spineInk: "#d4dcee", cover: cover("stripe", "#16203a", "#e7edf8", "#7f93c8"), tracks: tracks("So What", "Freddie Freeloader", "Blue in Green") },
  { id: "s5", title: "The Köln Concert", artist: "Keith Jarrett", year: 1975, reissue: "Original", label: "ECM", genre: ["Jazz", "Solo Piano"], spineColor: "#4a4226", spineInk: "#efe7c8", cover: cover("minimal-dark", "#1a1813", "#e9e2cf", "#a8794a"), tracks: tracks("Part I", "Part II a", "Part II b") },
  { id: "s6", title: "I Put a Spell on You", artist: "Nina Simone", year: 1965, reissue: "Original", label: "Philips", genre: ["Funk / Soul", "Vocal"], spineColor: "#7a2f2a", spineInk: "#f0d8cc", cover: cover("block", "#3a1714", "#f2ddd2", "#c8795a"), tracks: tracks("I Put a Spell on You", "Feeling Good"), vinylColor: "#b0552c" },
  { id: "s7", title: "Getz / Gilberto", artist: "Stan Getz · João Gilberto", year: 1964, reissue: "Original", label: "Verve", genre: ["Jazz", "Bossa Nova"], spineColor: "#5a4a22", spineInk: "#efe6c4", cover: cover("geo", "#2a2410", "#f1e8c6", "#cbb05a"), tracks: tracks("The Girl from Ipanema", "Corcovado") },
  { id: "s8", title: "Still Bill", artist: "Bill Withers", year: 1972, reissue: "Reissue", label: "Sussex", genre: ["Funk / Soul"], spineColor: "#6b3f28", spineInk: "#f0ddc8", cover: cover("wave", "#2c1a10", "#f2e2cf", "#c98a4a"), tracks: tracks("Lean on Me", "Use Me"), edition: "reissue" },
  { id: "s9", title: "Carrie & Lowell", artist: "Sufjan Stevens", year: 2015, reissue: "Original", label: "Asthmatic Kitty", genre: ["Rock", "Indie Rock"], spineColor: "#3a3550", spineInk: "#ded9ee", cover: cover("grid", "#20283a", "#e6ebf4", "#8f86b8"), tracks: tracks("Death with Dignity", "Should Have Known Better") },
];

// Journal: shelved this month; a couple returned-to (drives "오늘의 한 장" trace
// and the monthly reflection); warm "고른 이유" lines for the companion.
const day = (d) => `2026-06-${String(d).padStart(2, "0")}T20:10:00.000Z`;
const journal = {
  s1: { plays: 9, lastPlayed: day(8), reason: "비 오는 저녁마다 손이 가는 한 장", addedAt: day(1), memory: "" },
  s4: { plays: 14, lastPlayed: day(7), reason: "재즈를 좋아하게 된 시작", addedAt: day(2), memory: "" },
  s3: { plays: 3, lastPlayed: day(5), reason: "목소리가 좋아서", addedAt: day(3), memory: "" },
  s5: { plays: 2, lastPlayed: day(4), reason: "새벽에 어울려서", addedAt: day(4), memory: "" },
  s6: { plays: 4, lastPlayed: day(6), reason: "그 무대를 잊지 못해서", addedAt: day(2), memory: "" },
  s7: { plays: 1, lastPlayed: null, reason: "여름이면 생각나는", addedAt: day(5), memory: "" },
  s9: { plays: 2, lastPlayed: day(3), reason: "한 해를 통째로 담은 앨범", addedAt: day(6), memory: "" },
};

const browser = await chromium.launch();
const page = await browser.newPage({
  viewport: { width: 1440, height: 810 },
  deviceScaleFactor: 2,
});

await page.goto(BASE, { waitUntil: "networkidle" });
await page.evaluate(
  ({ lps, journal }) => {
    localStorage.setItem("lp-collection", JSON.stringify(lps));
    localStorage.setItem("lp-journal-v1", JSON.stringify(journal));
    localStorage.setItem("lp-username", "정원");
    localStorage.setItem("lp-theme", "walnut");
    localStorage.setItem("lp-login-notice-dismissed", "1");
    localStorage.setItem("lp-profile-hint-dismissed", "1");
  },
  { lps, journal },
);
await page.reload({ waitUntil: "networkidle" });
await page.waitForTimeout(1200);

// 1) Home
await page.screenshot({ path: `${OUT}/01-home.png` });

// 2) Shelf
await page.locator(".hdr-nav button", { hasText: "책장" }).click();
await page.waitForTimeout(1000);
await page.screenshot({ path: `${OUT}/02-shelf.png` });

// 3) Detail — click a spine, capture the slide-out mid and fully out.
await page.locator(".spine").first().click();
await page.waitForTimeout(720);
await page.screenshot({ path: `${OUT}/03-detail-mid.png` });
await page.waitForTimeout(1100);
await page.screenshot({ path: `${OUT}/04-detail-out.png` });

await browser.close();
console.log("captured →", OUT);
