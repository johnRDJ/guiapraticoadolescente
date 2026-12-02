import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const PIXEL_ID = "1579153283872953";

async function loadFreshModules() {
  vi.resetModules();
  const consent = await import("@/lib/consent");
  const pixel = await import("@/lib/meta-pixel");
  const audit = await import("@/lib/privacy-consent-record");
  pixel.resetMetaPixelStateForTests();
  return { consent, pixel, audit };
}

function mockTraceResponse(body: string, ok = true) {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => ({
      ok,
      text: async () => body,
    })),
  );
}

describe("Meta Pixel 1579153283872953 consent gating (no-banner route)", () => {
  beforeEach(() => {
    localStorage.clear();
    document.head.innerHTML = "";
    delete window.fbq;
    delete window._fbq;
    Object.defineProperty(navigator, "globalPrivacyControl", {
      configurable: true,
      value: false,
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("loads fbevents.js in head, initializes pixel with lovable agent, and tracks PageView once per path outside consent regions", async () => {
    mockTraceResponse(`h=${window.location.hostname}\nloc=BR\n`);
    const { pixel } = await loadFreshModules();

    const firstAllowed = await pixel.syncMetaPixelPageView("/");
    expect(firstAllowed).toBe(true);

    const script = document.head.querySelector<HTMLScriptElement>(
      'script[src="https://connect.facebook.net/en_US/fbevents.js"]',
    );
    expect(script).not.toBeNull();
    expect(window.fbq).toBeDefined();
    expect(window._fbq).toBe(window.fbq);
    expect(window.fbq?.version).toBe("2.0");
    expect(window.fbq?.loaded).toBe(true);
    expect(window.fbq?.queue).toEqual([
      ["init", PIXEL_ID, {}, { agent: "lovable" }],
      ["track", "PageView"],
    ]);

    // Re-syncing the same path does not duplicate PageView
    await pixel.syncMetaPixelPageView("/");
    expect(window.fbq?.queue).toHaveLength(2);

    // Navigating to a new page tracks one more PageView
    await pixel.syncMetaPixelPageView("/politica-de-privacidade");
    expect(window.fbq?.queue).toHaveLength(3);
    expect(window.fbq?.queue[2]).toEqual(["track", "PageView"]);
  });

  it("blocks Meta Pixel completely in consent regions (EU/UK/CH/CA) and unresolved trace responses", async () => {
    for (const traceBody of [
      `h=${window.location.hostname}\nloc=DE\n`,
      `h=${window.location.hostname}\nloc=GB\n`,
      `h=${window.location.hostname}\nloc=CA\n`,
      `h=${window.location.hostname}\nloc=XX\n`,
      `h=other-proxy.example\nloc=BR\n`,
    ]) {
      document.head.innerHTML = "";
      delete window.fbq;
      delete window._fbq;
      mockTraceResponse(traceBody);
      const { pixel } = await loadFreshModules();

      const allowed = await pixel.syncMetaPixelPageView("/");
      expect(allowed).toBe(false);
      expect(document.head.querySelector('script[src*="fbevents.js"]')).toBeNull();
      expect(window.fbq).toBeUndefined();
    }
  });

  it("blocks Meta Pixel when Global Privacy Control is active even outside consent regions", async () => {
    Object.defineProperty(navigator, "globalPrivacyControl", {
      configurable: true,
      value: true,
    });
    mockTraceResponse(`h=${window.location.hostname}\nloc=BR\n`);
    const { pixel } = await loadFreshModules();

    const allowed = await pixel.syncMetaPixelPageView("/");
    expect(allowed).toBe(false);
    expect(document.head.querySelector('script[src*="fbevents.js"]')).toBeNull();
    expect(window.fbq).toBeUndefined();
  });

  it("immediately revokes Meta Pixel and saves audit evidence when the visitor opts out", async () => {
    mockTraceResponse(`h=${window.location.hostname}\nloc=BR\n`);
    const { consent, pixel, audit } = await loadFreshModules();
    const unsubscribe = consent.onConsentChange(pixel.handleMetaPixelConsentChange);

    await pixel.syncMetaPixelPageView("/");
    expect(window.fbq?.queue).toHaveLength(2);

    audit.recordAdvertisingRefusal();
    expect(window.fbq?.queue[2]).toEqual(["consent", "revoke"]);

    const records = audit.readConsentAuditRecords();
    expect(records).toHaveLength(1);
    expect(records[0]?.choice).toBe("denied");
    expect(records[0]?.purpose).toBe("advertising");

    const afterRefusal = await pixel.syncMetaPixelPageView("/politica-de-privacidade");
    expect(afterRefusal).toBe(false);

    unsubscribe();
  });
});