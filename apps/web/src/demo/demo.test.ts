import { buildDemoCardSvg, demoCardDataUrl } from "./cardArt";
import { demoApi, demoRefreshSession, resetDemoState } from "./client";
import { DEMO_CARDS, DEMO_EMAIL } from "./seed";

describe("demo card art", () => {
  it("escapes XML special characters and returns a data URL", () => {
    const spec = {
      id: "en:test-1",
      name: "A & B <Card>",
      number: "1",
      setId: "test-set",
      language: "en",
      element: "storm" as const,
      rarity: "mythic" as const,
      power: 150,
    };
    const svg = buildDemoCardSvg(spec);
    expect(svg).toContain("A &amp; B &lt;Card&gt;");
    expect(svg).toContain("<svg ");
    expect(demoCardDataUrl(spec)).toMatch(/^data:image\/svg\+xml;charset=utf-8,/);
  });
});

describe("demoApi", () => {
  beforeEach(() => {
    window.localStorage.clear();
    resetDemoState();
  });

  it("starts signed in as the demo user and persists logout", async () => {
    expect((await demoRefreshSession()).email).toBe(DEMO_EMAIL);
    await demoApi.logout();
    await expect(demoRefreshSession()).rejects.toThrow("Demo session signed out");

    await demoApi.auth("login", "Collector@Example.com");
    expect((await demoRefreshSession()).email).toBe("collector@example.com");
  });

  it("filters cards by language and search query", async () => {
    const english = await demoApi.listCards("en", 0, 100, "");
    expect(english.length).toBe(DEMO_CARDS.filter((c) => c.language === "en").length);

    const search = await demoApi.listCards("en", 0, 100, "sunspire");
    expect(search.map((c) => c.name)).toEqual(["Sunspire Stag"]);

    const japanese = await demoApi.listCards("ja", 0, 100, "");
    expect(japanese.length).toBeGreaterThan(0);
    expect(japanese.every((c) => c.language === "ja")).toBe(true);
  });

  it("updates collection status, computes progress, and resets cleanly", async () => {
    const target = "en:aether-dawn-04";
    await demoApi.setStatus(target, "have");
    const owned = await demoApi.listCollectionCards("have");
    expect(owned.some((c) => c.id === target)).toBe(true);

    const progress = await demoApi.listCollectionProgress();
    const aether = progress.find((p) => p.language === "en" && p.set_id === "aether-dawn");
    expect(aether?.total).toBe(12);
    expect(aether?.have).toBe(5);

    resetDemoState();
    const restored = await demoApi.listCollection();
    expect(restored.some((e) => e.card_id === target)).toBe(false);
  });
});
