import { expect, test, type Page } from "@playwright/test";
import { execSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

interface AuditErrors {
  consoleErrors: string[];
  pageErrors: string[];
  failedResponses: string[];
  requestFailures: string[];
}

function attachGlobalListeners(page: Page): AuditErrors {
  const errs: AuditErrors = {
    consoleErrors: [],
    pageErrors: [],
    failedResponses: [],
    requestFailures: [],
  };

  page.on("console", (msg) => {
    const text = msg.text();
    if (msg.type() === "error" || /hydration|did not match/i.test(text)) {
      errs.consoleErrors.push(`[${msg.type()}] ${text}`);
    }
  });
  page.on("pageerror", (err) => {
    errs.pageErrors.push(err.message);
  });
  page.on("response", (res) => {
    if (res.status() >= 400) {
      errs.failedResponses.push(`${res.status()} ${res.url()}`);
    }
  });
  page.on("requestfailed", (req) => {
    // Ignore aborted requests on navigation
    const reason = req.failure()?.errorText || "failed";
    if (!reason.includes("ERR_ABORTED")) {
      errs.requestFailures.push(`${reason} ${req.url()}`);
    }
  });
  return errs;
}

function assertCleanAudit(errs: AuditErrors, label: string) {
  expect(errs.pageErrors, `${label} pageErrors`).toEqual([]);
  expect(errs.failedResponses, `${label} failedResponses`).toEqual([]);
  expect(errs.requestFailures, `${label} requestFailures`).toEqual([]);
  expect(errs.consoleErrors, `${label} consoleErrors`).toEqual([]);
}

test.describe("Hackathon Full Browser Regression", () => {
  test("1. Home Dashboard loads live stats and routes cleanly", async ({ page }) => {
    const errs = attachGlobalListeners(page);
    await page.goto("/");
    await expect(page.getByRole("heading", { name: /Hi, Sam/i })).toBeVisible();
    await expect(page.getByText(/LESSONS TODAY/i)).toBeVisible();

    // Quick navigation to Study
    await page.getByRole("link", { name: /View all/i }).first().click();
    await expect(page).toHaveURL(/\/study/);
    assertCleanAudit(errs, "Home Dashboard");
  });

  test("2. Study Tab (All 6 SSC subjects, Algebra & Science-1 chapter tabs, TTS, progress persistence)", async ({
    page,
  }) => {
    const errs = attachGlobalListeners(page);
    await page.goto("/study");
    for (const subj of [
      "Algebra",
      "Geometry",
      "English",
      "Geography",
      "Science And Technology 1",
      "Science and Technology 2",
    ]) {
      await expect(page.getByText(subj, { exact: false }).first()).toBeVisible();
    }

    // Open Science-1 overview
    await page.goto("/study/science-1");
    await expect(page.getByText("Gravitation", { exact: false }).first()).toBeVisible();

    // Open English overview
    await page.goto("/study/english");
    await expect(page.getByText("English", { exact: false }).first()).toBeVisible();

    // Open Algebra overview & Chapter 1
    await page.goto("/study/algebra");
    await expect(page.getByText("Linear Equations in Two Variables").first()).toBeVisible();
    await page.getByRole("link", { name: /Linear Equations in Two Variables/i }).first().click();
    await expect(page).toHaveURL(/\/study\/algebra\//);

    // Open Stop 1 from Guided Route Mission Map
    await page.getByRole("button", { name: /Launch|Open/i }).first().click();

    // Click tabs: Diagram & Visuals, Video Lectures, Adaptive Notes
    await page.getByRole("button", { name: /Diagram & Visuals/i }).click();
    await expect(page.getByText(/Step 1/i).first()).toBeVisible();

    await page.getByRole("button", { name: /Video Lectures/i }).click();
    await expect(page.getByText(/One Shot/i).first()).toBeVisible();

    await page.getByRole("button", { name: /Adaptive Notes/i }).click();

    // Click Read Aloud and verify POST /api/tts/generate 200
    const ttsPromise = page.waitForResponse(
      (r) => r.url().includes("/api/tts/generate") && r.request().method() === "POST"
    );
    await page.getByRole("button", { name: /Read Aloud/i }).first().click();
    const ttsRes = await ttsPromise;
    expect(ttsRes.status()).toBe(200);

    // Mark Topic Complete and verify persistence across reload
    const completeBtn = page.getByRole("button", { name: /Mark Topic Complete|Topic Completed/i }).first();
    const wasCompleted = (await completeBtn.textContent())?.includes("Topic Completed");
    if (!wasCompleted) {
      const progPromise = page.waitForResponse((r) => r.url().includes("/api/progress/topic"));
      await completeBtn.click();
      expect((await progPromise).status()).toBe(200);
    }
    await page.reload();
    await expect(page.getByRole("button", { name: /Topic Completed/i }).first()).toBeVisible();

    assertCleanAudit(errs, "Study Tab");
  });

  test("3. PDF Upload / Book Studio pipeline & cleanup", async ({ page }) => {
    const errs = attachGlobalListeners(page);
    const tmpPdf = path.join(os.tmpdir(), "pw_e2e_sample.pdf");
    execSync(
      `backend\\.venv\\Scripts\\python.exe -c "from pypdf import PdfReader, PdfWriter; r=PdfReader('backend/data/books/C10EEscience1.pdf'); w=PdfWriter(); [w.add_page(r.pages[i]) for i in range(10,15)]; w.write(open(r'${tmpPdf}', 'wb'))"`,
      { stdio: "ignore" }
    );

    try {
      await page.goto("/ingest");
      await expect(page.getByText(/Book Studio/i).first()).toBeVisible();
      await page.locator('input[type="file"]').setInputFiles(tmpPdf);
      await page.getByPlaceholder(/Subject/i).first().fill("Playwright E2E Book");
      const uploadResPromise = page.waitForResponse((r) => r.url().includes("/api/textbook/upload"));
      await page.getByRole("button", { name: /Upload|Start|Generate/i }).first().click();
      const upRes = await uploadResPromise;
      expect(upRes.status()).toBe(200);
      const upData = await upRes.json();
      const newBookId = upData.book_id as string;

      // Wait for processing status to complete (up to 45s)
      await expect
        .poll(
          async () => {
            const r = await page.request.get(`http://localhost:8000/api/textbook/${newBookId}/status`);
            const j = await r.json();
            return j.status;
          },
          { timeout: 45_000, intervals: [2000] }
        )
        .toBe("completed");

      // Verify in Study Library / dynamic book route
      await page.goto(`/study/${newBookId}`);
      await expect(page.getByText("Playwright E2E Book")).toBeVisible();

      // Clean up uploaded book via API
      const delRes = await page.request.delete(`http://localhost:8000/api/textbook/${newBookId}`);
      expect(delRes.status()).toBe(200);
    } finally {
      if (fs.existsSync(tmpPdf)) fs.unlinkSync(tmpPdf);
    }
    assertCleanAudit(errs, "PDF Upload");
  });

  test("4. Sparky AI Companion grounded Q&A and history persistence", async ({ page }) => {
    const errs = attachGlobalListeners(page);
    await page.goto("/study/algebra");
    await page.getByRole("button", { name: /Open Sparky AI Study Companion/i }).click();
    const input = page.getByRole("textbox", { name: /Ask Sparky a question/i });
    await input.fill("What is Cramer's rule?");

    const askPromise = page.waitForResponse((r) => r.url().includes("/api/companion/ask"));
    await page.getByRole("button", { name: /Send question/i }).click();
    const askRes = await askPromise;
    expect(askRes.status()).toBe(200);
    const askJson = await askRes.json();
    expect(askJson.offline_fallback).toBe(false);
    expect(askJson.citations.length).toBeGreaterThan(0);

    await page.reload();
    const histRes = await page.request.get("http://localhost:8000/api/companion/history?limit=10");
    expect(histRes.status()).toBe(200);
    assertCleanAudit(errs, "Sparky AI");
  });

  test("5. Calendar & Smart Day Planner persistence", async ({ page }) => {
    const errs = attachGlobalListeners(page);
    await page.goto("/calendar");
    await page.getByRole("button", { name: /Add Deadline/i }).first().click();
    await page.getByPlaceholder(/Title|Exam/i).first().fill("PW E2E Algebra Test");

    const createDl = page.waitForResponse(
      (r) => r.url().includes("/api/calendar/deadlines") && r.request().method() === "POST"
    );
    await page.getByRole("button", { name: /Save Deadline|Add/i }).last().click();
    expect((await createDl).status()).toBe(200);

    await page.reload();
    await expect(page.getByText("PW E2E Algebra Test").first()).toBeVisible();

    // Planner
    await page.goto("/planner");
    await expect(page.getByRole("heading", { name: /Smart Day Planner/i })).toBeVisible();
    await page.getByRole("button", { name: /Customize My Schedule/i }).click();
    const genPlan = page.waitForResponse((r) => r.url().includes("/api/planner/generate"));
    await page.getByRole("button", { name: /Save|Generate/i }).last().click();
    expect((await genPlan).status()).toBe(200);

    await page.reload();
    await expect(page.getByRole("heading", { name: /Smart Day Planner/i })).toBeVisible();
    assertCleanAudit(errs, "Calendar & Planner");
  });

  test("6. Focus Studio & 7. Wellbeing Mirror", async ({ page }) => {
    const errs = attachGlobalListeners(page);
    await page.goto("/focus");
    await expect(page.getByText(/Focus Studio/i).first()).toBeVisible();
    await page.getByRole("button", { name: /Start/i }).first().click();
    await page.waitForTimeout(1200);
    await page.getByRole("button", { name: /Pause/i }).first().click();

    await page.goto("/wellbeing");
    await expect(page.getByText(/Well-being Mirror/i).first()).toBeVisible();
    await page.getByPlaceholder(/Write 1–2 lines/i).first().fill("PW E2E steady study check-in");
    const wbPromise = page.waitForResponse(
      (r) => r.url().includes("/api/wellbeing/checkins") && r.request().method() === "POST"
    );
    await page.getByRole("button", { name: /Save Private Note/i }).click();
    expect((await wbPromise).status()).toBe(200);
    await expect(page.getByText(/Sparky's Gentle Study Note/i)).toBeVisible();

    await page.reload();
    await expect(page.getByText(/Sparky's Gentle Study Note/i)).toBeVisible();
    assertCleanAudit(errs, "Focus & Wellbeing");
  });

  test("8. Mock Exam Studio & 9. Rescue My Plan", async ({ page }) => {
    const errs = attachGlobalListeners(page);
    await page.goto("/mock-exam");
    const subjectSelect = page.locator("select").first();
    await expect(subjectSelect).toBeVisible();
    await subjectSelect.selectOption("algebra");
    await page.waitForTimeout(500);
    const genExam = page.waitForResponse((r) => r.url().includes("/api/mock-exam/generate"));
    await page.getByRole("button", { name: /Generate Mock Exam/i }).click();
    expect((await genExam).status()).toBe(200);

    const subExam = page.waitForResponse((r) => r.url().includes("/api/mock-exam/submit"));
    await page.getByRole("button", { name: /Submit Mock Test/i }).click();
    expect((await subExam).status()).toBe(200);

    await page.reload();
    await expect(page.getByText(/Recent Mock Attempts/i)).toBeVisible();

    // Rescue My Plan
    await page.goto("/rescue");
    await expect(page.getByText(/Rescue My Plan/i).first()).toBeVisible();
    const applyRes = page.waitForResponse((r) => r.url().includes("/api/rescue/apply"));
    await page.getByRole("button", { name: /Apply to Calendar/i }).click();
    expect((await applyRes).status()).toBe(200);
    assertCleanAudit(errs, "Mock Exam & Rescue");
  });

  test("10. Accessibility & Settings persistence", async ({ page }) => {
    const errs = attachGlobalListeners(page);
    await page.goto("/");
    const themeBtn = page.getByRole("button", { name: /Dark Mode|Warm Mode|Theme/i }).first();
    const putSet = page.waitForResponse(
      (r) => r.url().includes("/api/settings") && r.request().method() === "PUT"
    );
    await themeBtn.click();
    expect((await putSet).status()).toBe(200);

    const expectedTheme = await page.locator("html").getAttribute("data-theme");
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-theme", expectedTheme || "dark");

    // Restore warm theme
    await page.request.put("http://localhost:8000/api/settings", {
      data: { theme: "warm", dyslexic_mode: true },
    });
    assertCleanAudit(errs, "Accessibility & Settings");
  });
});
