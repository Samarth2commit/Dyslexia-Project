#!/usr/bin/env node
/**
 * 2.7-minute Playwright 1080p demo recorder (Calm Sage + Dyslexia Mode ON, Science 1 direct route).
 * Zero RAG mentions, zero Maths detour, micro-zoom on Wikipedia-style pop-out.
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
    throw new Error(`Missing ${TIMINGS_PATH}. Run generate_audio.py first.`);
  }
  return JSON.parse(fs.readFileSync(TIMINGS_PATH, "utf-8"));
}

function segDurationMs(timings, id, fallbackSec) {
  const found = timings.segments.find((s) => s.id === id);
  return Math.round(((found ? found.duration_sec : fallbackSec) + 0.25) * 1000);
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
    <p>Seamless, stress-free learning built for dyslexic minds</p>
    <div class="pills">
      <span class="pill">Calm Sage UI</span>
      <span class="pill">Rocket Progress</span>
      <span class="pill">Wikipedia Pop-outs</span>
      <span class="pill">Interactive Models</span>
      <span class="pill">Streak Maintainer</span>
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
  h1 { font-size: 62px; font-weight: 800; margin-bottom: 40px; }
  .grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 20px; margin-bottom: 36px; }
  .check {
    padding: 22px 28px; border-radius: 20px; background: rgba(82, 183, 136, 0.14);
    border: 1px solid rgba(82, 183, 136, 0.4); font-size: 24px; font-weight: 700; color: #D8F5E5;
    text-align: left;
  }
  .url { font-size: 24px; font-weight: 700; color: #8CE0B8; margin-bottom: 24px; }
  .thanks { font-size: 22px; color: #C6D4CD; }
</style>
</head>
<body>
  <div class="wrap">
    <div class="eyebrow">Built for Dyslexic Learners • Maharashtra 10th SSC</div>
    <h1>Seamless. Visual. Stress-Free.</h1>
    <div class="grid">
      <div class="check">✓ Rocket Visual Progress</div>
      <div class="check">✓ Wikipedia Pronunciation Pop-outs</div>
      <div class="check">✓ Interactive Models &amp; Concept Maps</div>
      <div class="check">✓ Streak Maintainer &amp; Grace Days</div>
    </div>
    <div class="url">dyslexia-project-eta.vercel.app</div>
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
      topText: "1 • Calm Sensory Setup & Home",
      bottomText: "Calm Sage theme + Dyslexia Mode eliminate glare and visual clutter",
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
  await loc.waitFor({ state: "visible", timeout: 12000 });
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
    fs.renameSync(await video.path(), outPath);
  }
}

async function main() {
  fs.mkdirSync(VIDEO_DIR, { recursive: true });
  const timings = loadTimings();
  const browser = await chromium.launch({ headless: true });

  // Intro Card
  console.log("Recording intro card...");
  await recordStaticCard(
    browser,
    INTRO_HTML,
    segDurationMs(timings, "seg_00_intro", 7),
    path.join(VIDEO_DIR, "intro.webm")
  );

  // Continuous Live App Walkthrough
  console.log(`Recording continuous walkthrough against ${BASE_URL}...`);
  const appCtx = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    recordVideo: { dir: VIDEO_DIR, size: { width: 1920, height: 1080 } },
  });
  await installOverlayScript(appCtx);
  const page = await appCtx.newPage();

  // Scene 1: Calm Sage Setup & Zero-Clutter Home -> Study (NO Maths detour!)
  const t1 = Date.now();
  await page.goto(`${BASE_URL}/`, { waitUntil: "networkidle" });
  await setOverlay(
    page,
    "1 • Calm Sensory Setup & Home",
    "Calm Sage theme + Dyslexia Mode eliminate glare and visual clutter"
  );
  await glideAndClick(page, 'button[aria-label^="Reading theme:"]', true);
  await page.waitForTimeout(1600);
  await glideAndClick(page, 'button[role="menuitemradio"]:has-text("Calm Sage")', true);
  await glideAndClick(page, 'a[href="/study"]', true);
  await page.waitForTimeout(800);
  await page.waitForTimeout(Math.max(400, segDurationMs(timings, "seg_01_setup_home", 15) - (Date.now() - t1)));

  // Scene 2: Science & Tech Part 1 — Rocket Progress Route
  const t2 = Date.now();
  await setOverlay(
    page,
    "2 • Science 1 & Rocket Progress",
    "Visual Rocket Route climbs step-by-step as each module is completed"
  );
  await glideAndClick(page, 'a[href="/study/science-1"]', true);
  await page.waitForTimeout(800);
  await glideAndClick(page, 'a[href="/study/science-1/ch1"], a[href="/study/science-1/gravitation"]', true);
  await page.waitForTimeout(800);
  await page.waitForTimeout(1800);
  await glideAndClick(page, '[data-demo="rocket-stop-1"]', true);
  await page.waitForTimeout(Math.max(400, segDurationMs(timings, "seg_02_rocket_route", 18) - (Date.now() - t2)));

  // Scene 3: Adaptive Notes & Wikipedia-Style Pop-out (with 1.2x micro-zoom)
  const t3 = Date.now();
  await setOverlay(
    page,
    "3 • Wikipedia-Style Tricky-Word Pop-out",
    "Hover or click any tricky word for syllables, slow 0.65x audio, grammar & meaning"
  );
  const wordBtn = page.locator('[data-demo="tricky-word"]').first();
  if (await wordBtn.count()) {
    await wordBtn.scrollIntoViewIfNeeded();
    await glideAndClick(page, '[data-demo="tricky-word"]', true);
    await page.waitForSelector('[data-demo="tricky-word-popover"]', { timeout: 8000 });
    await page.evaluate(() => {
      const card = document.querySelector('[data-demo="tricky-word-popover"]');
      if (card) {
        card.style.transition = "transform 500ms cubic-bezier(0.22,1,0.36,1)";
        card.style.transform = "scale(1.2)";
      }
    });
    await page.waitForTimeout(4500);
    await glideAndClick(page, '[data-demo="tricky-word-slow-audio"]', true);
    await page.waitForTimeout(2000);
    await page.evaluate(() => {
      const card = document.querySelector('[data-demo="tricky-word-popover"]');
      if (card) card.style.transform = "scale(1)";
    });
    await page.waitForTimeout(500);
    await glideAndClick(page, '[data-demo="tricky-close-btn"]', true);
  }
  await page.waitForTimeout(Math.max(400, segDurationMs(timings, "seg_03_popout", 24) - (Date.now() - t3)));

  // Scene 4: Interactive Model & Curated YouTube Video
  const t4 = Date.now();
  await setOverlay(
    page,
    "4 • Interactive Model & YouTube Lectures",
    "Explore live interactive models, visual concept maps, and curated SSC videos"
  );
  await glideAndClick(page, '[data-demo="tab-visuals"]', true);
  await page.waitForSelector('[data-demo="interactive-model"]', { timeout: 8000 });
  const simSlider = page.locator('[data-demo="interactive-model"] input[type="range"]').first();
  if (await simSlider.count()) {
    await simSlider.fill("150");
    await simSlider.dispatchEvent("change");
  }
  await page.waitForTimeout(6000);
  await glideAndClick(page, '[data-demo="tab-videos"]', true);
  const ytBox = page.locator('[data-demo="youtube-embed"]').first();
  if (await ytBox.count()) {
    await ytBox.scrollIntoViewIfNeeded();
    await page.waitForTimeout(4000);
  }
  await page.waitForTimeout(Math.max(400, segDurationMs(timings, "seg_04_visual_models", 26) - (Date.now() - t4)));

  // Scene 5: Sparky AI Study Companion & Board Prep
  const t5 = Date.now();
  await setOverlay(
    page,
    "5 • Sparky AI Companion & Board Prep",
    "Instant plain-language doubt solving, isolated formulas, and SSC PYQs"
  );
  await glideAndClick(page, '[data-demo="sparky-toggle"]', true);
  const spInput = page.locator('[data-demo="sparky-input"]');
  if (await spInput.count()) {
    const q = "Why doesn't the moon fall on Earth? Explain simply.";
    await spInput.fill(q);
    await page.evaluate((prompt) => {
      window.dispatchEvent(new CustomEvent("demo:sparky-ask", { detail: { prompt } }));
    }, q);
    await page.waitForSelector('[data-demo="sparky-reply"]', { timeout: 8000 }).catch(() => {});
    await page.waitForTimeout(4500);
  }
  const spClose = page.locator('[data-demo="sparky-close"]');
  if (await spClose.count()) await spClose.click();
  const lmrBtn = page.locator('button:has-text("LMR, Formulas & PYQs")');
  if (await lmrBtn.count()) {
    await glideAndClick(page, 'button:has-text("LMR, Formulas & PYQs")', true);
    await page.waitForTimeout(2000);
    const closeTk = page.locator('button[aria-label="Close toolkit"]');
    if (await closeTk.count()) await closeTk.click();
  }
  await page.waitForTimeout(Math.max(400, segDurationMs(timings, "seg_05_sparky", 18) - (Date.now() - t5)));

  // Scene 6: Monthly Effort Heatmap, Wellbeing & Focus
  const t6 = Date.now();
  await setOverlay(
    page,
    "6 • Monthly Effort Heatmap & Wellbeing",
    "Monthly effort heatmap + 7-day streak visually celebrate every day of progress"
  );
  await glideAndClick(page, '[data-demo="nav-calendar"]', true);
  await page.waitForTimeout(800);
  const heatmap = page.locator('[data-demo="monthly-heatmap"]').first();
  if (await heatmap.count()) {
    await heatmap.scrollIntoViewIfNeeded();
    await page.waitForTimeout(6000);
  }
  await glideAndClick(page, '[data-demo="nav-wellbeing"]', true);
  await page.waitForTimeout(800);
  const goodBtn = page.locator('button:has-text("Good")').first();
  if (await goodBtn.count()) await glideAndClick(page, 'button:has-text("Good")', true);
  await page.waitForTimeout(4000);
  await glideAndClick(page, '[data-demo="nav-focus"]', true);
  await page.waitForTimeout(800);
  await page.waitForTimeout(Math.max(400, segDurationMs(timings, "seg_06_streak_wellbeing", 24) - (Date.now() - t6)));

  // Scene 7: Mock Exams & Book Studio
  const t7 = Date.now();
  await setOverlay(
    page,
    "7 • Mock Exams & PDF Book Studio",
    "Board-style practice tests and instant PDF-to-interactive-chapter conversion"
  );
  await glideAndClick(page, '[data-demo="nav-mock-exam"]', true);
  await page.waitForTimeout(800);
  await page.waitForTimeout(3500);
  await glideAndClick(page, '[data-demo="nav-ingest"]', true);
  await page.waitForTimeout(800);
  await page.waitForTimeout(Math.max(400, segDurationMs(timings, "seg_07_exam_ingest", 10) - (Date.now() - t7)));

  const appVideo = page.video();
  await page.close();
  await appCtx.close();
  if (appVideo) {
    fs.renameSync(await appVideo.path(), path.join(VIDEO_DIR, "app_continuous.webm"));
  }

  // Outro Card
  console.log("Recording outro card...");
  await recordStaticCard(
    browser,
    OUTRO_HTML,
    segDurationMs(timings, "seg_08_outro", 10),
    path.join(VIDEO_DIR, "outro.webm")
  );

  await browser.close();
  console.log("Playwright recording complete ->", VIDEO_DIR);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
