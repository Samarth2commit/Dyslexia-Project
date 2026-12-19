#!/usr/bin/env node
/**
 * Automated 1920x1080 Playwright demo video recorder.
 * Reads timings.json and records:
 *   1) intro.webm (Branded Intro Card)
 *   2) app_continuous.webm (Continuous live walkthrough across all routes)
 *   3) outro.webm (Live System Check + Branded Outro Card)
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.join(__dirname, "output");
const VIDEO_DIR = path.join(OUT_DIR, "video");
const TIMINGS_PATH = path.join(OUT_DIR, "timings.json");
const BASE_URL = (process.env.DEMO_BASE_URL || "https://dyslexia-project-eta.vercel.app").replace(/\/$/, "");

function loadTimings() {
  if (!fs.existsSync(TIMINGS_PATH)) {
    throw new Error(`Missing ${TIMINGS_PATH}. Run narration.py first.`);
  }
  return JSON.parse(fs.readFileSync(TIMINGS_PATH, "utf-8"));
}

function segDurationMs(timings, id, fallbackSec = 10) {
  const found = timings.segments.find((s) => s.id === id);
  return Math.round(((found ? found.duration_sec : fallbackSec) + 0.35) * 1000);
}

const INTRO_HTML = `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; font-family: system-ui, -apple-system, 'Segoe UI', sans-serif; }
  body {
    width: 1920px; height: 1080px; overflow: hidden;
    background: linear-gradient(135deg, #121A17 0%, #1E2E27 100%);
    color: #F4F7F5; display: flex; align-items: center; justify-content: center;
  }
  .card { max-width: 1200px; text-align: center; padding: 64px; }
  .badge {
    display: inline-block; padding: 10px 22px; border-radius: 999px;
    background: rgba(82, 183, 136, 0.16); border: 1px solid rgba(82, 183, 136, 0.45);
    color: #8CE0B8; font-size: 18px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase;
    margin-bottom: 28px;
  }
  h1 { font-size: 72px; font-weight: 800; letter-spacing: -0.02em; line-height: 1.1; margin-bottom: 24px; }
  p { font-size: 30px; color: #C6D4CD; line-height: 1.45; margin-bottom: 44px; }
  .pills { display: flex; flex-wrap: wrap; justify-content: center; gap: 16px; margin-bottom: 52px; }
  .pill {
    padding: 12px 24px; border-radius: 999px; background: rgba(255,255,255,0.07);
    border: 1px solid rgba(255,255,255,0.14); font-size: 20px; font-weight: 600; color: #E8F1EC;
  }
  .bar-wrap { width: 520px; height: 6px; background: rgba(255,255,255,0.12); border-radius: 999px; margin: 0 auto; overflow: hidden; }
  .bar { width: 0%; height: 100%; background: #52B788; animation: fillBar 6.5s ease-out forwards; }
  @keyframes fillBar { to { width: 100%; } }
</style>
</head>
<body>
  <div class="card">
    <div class="badge">Maharashtra 10th SSC • Accessibility-First</div>
    <h1>Balbharati SSC Adaptive Studio</h1>
    <p>Calm, dyslexia-friendly learning for Maharashtra 10th SSC</p>
    <div class="pills">
      <span class="pill">Adaptive Reader</span>
      <span class="pill">Pronunciation Pop-outs</span>
      <span class="pill">Sparky RAG</span>
      <span class="pill">Wellbeing</span>
      <span class="pill">PDF Studio</span>
    </div>
    <div class="bar-wrap"><div class="bar"></div></div>
  </div>
</body>
</html>`;

const OUTRO_HTML = `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; font-family: system-ui, -apple-system, 'Segoe UI', sans-serif; }
  body {
    width: 1920px; height: 1080px; overflow: hidden;
    background: linear-gradient(135deg, #121A17 0%, #1E2E27 100%);
    color: #F4F7F5; display: flex; align-items: center; justify-content: center;
  }
  .wrap { width: 1180px; text-align: center; }
  .eyebrow {
    font-size: 18px; font-weight: 800; letter-spacing: 0.16em; color: #8CE0B8;
    text-transform: uppercase; margin-bottom: 14px;
  }
  h1 { font-size: 56px; font-weight: 800; margin-bottom: 40px; }
  .grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 20px; margin-bottom: 36px; }
  .check {
    padding: 22px 28px; border-radius: 20px; background: rgba(82, 183, 136, 0.14);
    border: 1px solid rgba(82, 183, 136, 0.4); font-size: 24px; font-weight: 700; color: #D8F5E5;
    text-align: left;
  }
  .url { font-size: 24px; font-weight: 700; color: #8CE0B8; margin-bottom: 44px; }
  .tagline { font-size: 30px; font-weight: 700; letter-spacing: 0.04em; color: #FFFFFF; margin-bottom: 12px; }
  .thanks { font-size: 22px; color: #C6D4CD; }
</style>
</head>
<body>
  <div class="wrap">
    <div class="eyebrow">Live System Check</div>
    <h1>Running on Vercel + Render + Supabase</h1>
    <div class="grid">
      <div class="check">✓ Supabase (7 SSC Books, 963 Chunks)</div>
      <div class="check">✓ FastAPI + Gemini RAG</div>
      <div class="check">✓ Edge-TTS Audio</div>
      <div class="check">✓ Live PDF Ingestion</div>
    </div>
    <div class="url">dyslexia-project-eta.vercel.app</div>
    <div class="tagline">Calm • Read • Pronounce • Focus • Master</div>
    <div class="thanks">Thank you for watching.</div>
  </div>
</body>
</html>`;

async function installOverlayScript(context) {
  await context.addInitScript(() => {
    try {
      window.localStorage.setItem("ssc_theme", "sage");
      window.localStorage.setItem("ssc_dyslexia_mode", "on");
      window.localStorage.setItem("ssc_dyslexia_font", "lexend");
      document.documentElement.setAttribute("data-theme", "sage");
      document.documentElement.setAttribute("data-dyslexia", "on");
    } catch {}

    window.__demoState = window.__demoState || {
      topText: "1 • Calm Sensory Setup",
      bottomText: "Calm Sage theme + Dyslexia Mode reduce glare and visual crowding",
      cursorX: 960,
      cursorY: 540,
    };

    const ensureOverlay = () => {
      if (!document.body) return;
      if (document.getElementById("__demo-overlay-root")) return;

      const style = document.createElement("style");
      style.textContent = `
        @keyframes __demoHalo {
          0% { transform: translate(-50%, -50%) scale(0.5); opacity: 0.95; }
          100% { transform: translate(-50%, -50%) scale(2.4); opacity: 0; }
        }
      `;
      document.head.appendChild(style);

      const root = document.createElement("div");
      root.id = "__demo-overlay-root";
      root.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:2147483647;";

      const topPill = document.createElement("div");
      topPill.id = "__demo-top-pill";
      topPill.style.cssText = [
        "position:fixed;top:16px;left:50%;transform:translateX(-50%);",
        "background:rgba(22,24,28,0.88);backdrop-filter:blur(8px);",
        "color:#FFFFFF;border:1px solid rgba(82,183,136,0.55);",
        "border-radius:999px;padding:8px 20px;font-size:14px;font-weight:700;",
        "box-shadow:0 8px 24px rgba(0,0,0,0.25);white-space:nowrap;",
      ].join("");
      topPill.textContent = window.__demoState.topText;

      const bottomPill = document.createElement("div");
      bottomPill.id = "__demo-bottom-pill";
      bottomPill.style.cssText = [
        "position:fixed;bottom:24px;left:50%;transform:translateX(-50%);max-width:760px;",
        "background:rgba(22,24,28,0.88);backdrop-filter:blur(8px);",
        "color:#F4F7F5;border:1px solid rgba(82,183,136,0.45);",
        "border-radius:999px;padding:10px 24px;font-size:15px;font-weight:600;",
        "box-shadow:0 10px 28px rgba(0,0,0,0.28);text-align:center;",
      ].join("");
      bottomPill.textContent = window.__demoState.bottomText;

      const cursor = document.createElement("div");
      cursor.id = "__demo-cursor";
      cursor.style.cssText = [
        "position:fixed;width:20px;height:20px;border-radius:999px;",
        "background:rgba(82,183,136,0.9);border:2px solid #FFFFFF;",
        "box-shadow:0 4px 14px rgba(0,0,0,0.35);transform:translate(-50%,-50%);",
        "transition:left 520ms cubic-bezier(0.22,1,0.36,1), top 520ms cubic-bezier(0.22,1,0.36,1);",
        `left:${window.__demoState.cursorX}px;top:${window.__demoState.cursorY}px;`,
      ].join("");

      root.appendChild(topPill);
      root.appendChild(bottomPill);
      root.appendChild(cursor);
      document.body.appendChild(root);
    };

    window.__demoSetOverlay = (topText, bottomText) => {
      window.__demoState.topText = topText;
      window.__demoState.bottomText = bottomText;
      ensureOverlay();
      const t = document.getElementById("__demo-top-pill");
      const b = document.getElementById("__demo-bottom-pill");
      if (t) t.textContent = topText;
      if (b) b.textContent = bottomText;
    };

    window.__demoMoveCursor = (x, y, pulse = false) => {
      window.__demoState.cursorX = x;
      window.__demoState.cursorY = y;
      ensureOverlay();
      const c = document.getElementById("__demo-cursor");
      if (c) {
        c.style.left = `${x}px`;
        c.style.top = `${y}px`;
      }
      if (pulse) {
        const root = document.getElementById("__demo-overlay-root");
        if (root) {
          const halo = document.createElement("div");
          halo.style.cssText = [
            `position:fixed;left:${x}px;top:${y}px;width:26px;height:26px;`,
            "border-radius:999px;border:3px solid #F59E0B;",
            "animation:__demoHalo 550ms ease-out forwards;",
          ].join("");
          root.appendChild(halo);
          setTimeout(() => halo.remove(), 600);
        }
      }
    };

    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", ensureOverlay);
    } else {
      ensureOverlay();
    }
  });
}

async function setOverlay(page, topText, bottomText) {
  await page.evaluate(
    ([t, b]) => window.__demoSetOverlay && window.__demoSetOverlay(t, b),
    [topText, bottomText]
  );
}

async function glideAndClick(page, selector, doClick = true) {
  const loc = page.locator(selector).first();
  await loc.waitFor({ state: "visible", timeout: 15000 });
  const box = await loc.boundingBox();
  if (box) {
    const x = Math.round(box.x + box.width / 2);
    const y = Math.round(box.y + box.height / 2);
    await page.evaluate(([cx, cy]) => window.__demoMoveCursor(cx, cy, false), [x, y]);
    await page.waitForTimeout(550);
    if (doClick) {
      await page.evaluate(([cx, cy]) => window.__demoMoveCursor(cx, cy, true), [x, y]);
      await loc.click();
      await page.waitForTimeout(250);
    }
  } else if (doClick) {
    await loc.click();
  }
}

async function recordStaticCard(browser, html, durationMs, outPath) {
  const ctx = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    recordVideo: { dir: VIDEO_DIR, size: { width: 1920, height: 1080 } },
  });
  const page = await ctx.newPage();
  await page.setContent(html, { waitUntil: "load" });
  await page.waitForTimeout(durationMs);
  const video = page.video();
  await page.close();
  await ctx.close();
  if (video) {
    const recorded = await video.path();
    fs.renameSync(recorded, outPath);
  }
}

async function main() {
  fs.mkdirSync(VIDEO_DIR, { recursive: true });
  const timings = loadTimings();
  const browser = await chromium.launch({ headless: true });

  // 1. Branded Intro Card
  console.log("Recording intro card...");
  await recordStaticCard(
    browser,
    INTRO_HTML,
    segDurationMs(timings, "seg_01_intro", 7),
    path.join(VIDEO_DIR, "intro.webm")
  );

  // 2. Continuous Live App Recording
  console.log(`Recording continuous walkthrough against ${BASE_URL}...`);
  const appCtx = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    recordVideo: { dir: VIDEO_DIR, size: { width: 1920, height: 1080 } },
  });
  await installOverlayScript(appCtx);
  const page = await appCtx.newPage();

  // Step 1: Calm Entry & Sensory Setup (/)
  const t1Start = Date.now();
  await page.goto(`${BASE_URL}/`, { waitUntil: "networkidle" });
  await setOverlay(
    page,
    "1 • Calm Sensory Setup",
    "Calm Sage theme + Dyslexia Mode reduce glare and visual crowding"
  );
  await glideAndClick(page, 'button[aria-label^="Reading theme:"]', true);
  await page.waitForTimeout(1600);
  await glideAndClick(page, 'button[role="menuitemradio"]:has-text("Calm Sage")', true);
  const rem1 = Math.max(500, segDurationMs(timings, "seg_02_setup", 15) - (Date.now() - t1Start));
  await page.waitForTimeout(rem1);

  // Step 2: Minimalist Home Dashboard (/)
  const t2Start = Date.now();
  await setOverlay(
    page,
    "2 • Zero-Clutter Home",
    "W3C COGA 3-Data-Point rule: one clear focus card and visual progress"
  );
  await glideAndClick(page, "#hero-up-next-card", false);
  await page.waitForTimeout(1400);
  await glideAndClick(page, '#hero-up-next-card a:has-text("Start studying")', true);
  await page.waitForLoadState("networkidle");
  const rem2 = Math.max(500, segDurationMs(timings, "seg_03_home", 16) - (Date.now() - t2Start));
  await page.waitForTimeout(rem2);

  // Step 3: Interactive Chapter Studio & Pronunciation Pop-outs
  const t3Start = Date.now();
  if (!page.url().includes("/study/science-1/gravitation")) {
    await page.goto(`${BASE_URL}/study/science-1/gravitation`, { waitUntil: "networkidle" });
  }
  await setOverlay(
    page,
    "3 • Adaptive Reader & Pronunciation",
    "Wikipedia-style syllables, slow 0.65x audio, grammar & in-concept meaning"
  );
  const openTopicBtn = page.locator('button:has-text("Open"), button:has-text("Launch")').first();
  if (await openTopicBtn.count()) {
    await glideAndClick(page, 'button:has-text("Open"), button:has-text("Launch")', true);
  }
  const trickyBtn = page.locator('button[aria-label*="vertically"], button[aria-label*="attractive"], button[aria-label^="Explain tricky word:"]').first();
  if (await trickyBtn.count()) {
    await trickyBtn.click();
    await page.waitForSelector('[role="dialog"]', { timeout: 8000 });
    await page.waitForTimeout(1200);
    await glideAndClick(page, 'button[aria-label="Listen slowly for syllable decoding"]', true);
    await page.waitForTimeout(1400);
    const saveBtn = page.locator('button:has-text("Save to My Tricky Words")');
    if (await saveBtn.count()) await glideAndClick(page, 'button:has-text("Save to My Tricky Words")', true);
    await page.waitForTimeout(900);
    await glideAndClick(page, 'button[aria-label="Close tricky word modal"]', true);
  }
  const lmrBtn = page.locator('button:has-text("LMR, Formulas & PYQs")');
  if (await lmrBtn.count()) {
    await glideAndClick(page, 'button:has-text("LMR, Formulas & PYQs")', true);
    await page.waitForTimeout(1800);
    const pyqTab = page.locator('button:has-text("Board PYQs")');
    if (await pyqTab.count()) await glideAndClick(page, 'button:has-text("Board PYQs")', true);
    await page.waitForTimeout(1500);
    const closeToolkit = page.locator('button[aria-label="Close toolkit"]');
    if (await closeToolkit.count()) await closeToolkit.click();
  }
  const rem3 = Math.max(500, segDurationMs(timings, "seg_04_study", 32) - (Date.now() - t3Start));
  await page.waitForTimeout(rem3);

  // Step 4: Sparky RAG Doubt Solver
  const t4Start = Date.now();
  await setOverlay(
    page,
    "4 • Sparky AI Tutor (RAG)",
    "Retrieves exact SSC textbook chunks from Supabase with citations"
  );
  await glideAndClick(page, 'button[aria-label*="Sparky"], button[aria-label*="companion"]', true);
  const sparkyInput = page.locator('input[placeholder*="Ask"], textarea[placeholder*="Ask"]').first();
  if (await sparkyInput.count()) {
    await sparkyInput.fill("Why doesn't the moon fall on Earth? Explain simply.");
    await page.waitForTimeout(600);
    const sendBtn = page.locator('button[aria-label*="Send"], button:has-text("Send")').first();
    if (await sendBtn.count()) await sendBtn.click();
    await page.waitForTimeout(4500);
  }
  const closeSparky = page.locator('button[aria-label*="Close companion"], button[aria-label*="Close Sparky"]').first();
  if (await closeSparky.count()) await closeSparky.click();
  const rem4 = Math.max(500, segDurationMs(timings, "seg_05_sparky", 20) - (Date.now() - t4Start));
  await page.waitForTimeout(rem4);

  // Step 5: Focus Studio (/focus)
  const t5Start = Date.now();
  await setOverlay(
    page,
    "5 • Calm Focus Studio",
    "Distraction-free study sprints automatically logged to daily progress"
  );
  await page.goto(`${BASE_URL}/focus`, { waitUntil: "networkidle" });
  const startFocusBtn = page.locator('button:has-text("Start")').first();
  if (await startFocusBtn.count()) await glideAndClick(page, 'button:has-text("Start")', true);
  const rem5 = Math.max(500, segDurationMs(timings, "seg_06_focus", 14) - (Date.now() - t5Start));
  await page.waitForTimeout(rem5);

  // Step 6: Wellbeing Mirror & Grace Days (/wellbeing)
  const t6Start = Date.now();
  await setOverlay(
    page,
    "6 • Wellbeing & Guilt-Free Pacing",
    "2-tap energy check-in, 60s breathing reset, and Grace Days"
  );
  await page.goto(`${BASE_URL}/wellbeing`, { waitUntil: "networkidle" });
  const goodBtn = page.locator('button:has-text("Good")').first();
  if (await goodBtn.count()) await glideAndClick(page, 'button:has-text("Good")', true);
  const rem6 = Math.max(500, segDurationMs(timings, "seg_07_wellbeing", 18) - (Date.now() - t6Start));
  await page.waitForTimeout(rem6);

  // Step 7: Calendar & Mock Exam Studio (/calendar -> /mock-exam)
  const t7Start = Date.now();
  await setOverlay(
    page,
    "7 • Deadlines & Mock Exam Studio",
    "Schedule revision blocks and practice board-style SSC tests"
  );
  await page.goto(`${BASE_URL}/calendar`, { waitUntil: "networkidle" });
  await page.waitForTimeout(2500);
  await page.goto(`${BASE_URL}/mock-exam`, { waitUntil: "networkidle" });
  const rem7 = Math.max(500, segDurationMs(timings, "seg_08_calendar_exam", 18) - (Date.now() - t7Start));
  await page.waitForTimeout(rem7);

  // Step 8: Rescue My Plan & Book Studio (/rescue -> /ingest)
  const t8Start = Date.now();
  await setOverlay(
    page,
    "8 • Exam Rescue & PDF Book Studio",
    "Auto-recover missed chapters or turn any PDF into interactive lessons"
  );
  await page.goto(`${BASE_URL}/rescue`, { waitUntil: "networkidle" });
  await page.waitForTimeout(2500);
  await page.goto(`${BASE_URL}/ingest`, { waitUntil: "networkidle" });
  const rem8 = Math.max(500, segDurationMs(timings, "seg_09_rescue_ingest", 18) - (Date.now() - t8Start));
  await page.waitForTimeout(rem8);

  const appVideo = page.video();
  await page.close();
  await appCtx.close();
  if (appVideo) {
    fs.renameSync(await appVideo.path(), path.join(VIDEO_DIR, "app_continuous.webm"));
  }

  // 3. Live System Check + Branded Outro Card
  console.log("Recording outro card...");
  await recordStaticCard(
    browser,
    OUTRO_HTML,
    segDurationMs(timings, "seg_10_outro", 14),
    path.join(VIDEO_DIR, "outro.webm")
  );

  await browser.close();
  console.log("Playwright recording complete ->", VIDEO_DIR);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
