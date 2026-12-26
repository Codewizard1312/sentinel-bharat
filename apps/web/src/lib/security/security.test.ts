import { describe, expect, it } from "vitest";
import { classifyDisasterText } from "../ml/classifier";
import { checkRateLimit } from "./rate-limit";
import { isAllowedExternalUrl } from "./safe-fetch";
import { decodeXmlEntities, extractTagValue, extractXmlBlocks } from "./xml-safe";

describe("Security Guards & Classifier", () => {
  it("allows only verified HTTPS disaster provider hosts (SSRF protection)", () => {
    expect(isAllowedExternalUrl("https://earthquake.usgs.gov/fdsnws/event/1/query")).toBe(true);
    expect(isAllowedExternalUrl("https://sachet.ndma.gov.in/cap_public_website/rss/rss_india.xml")).toBe(true);
    expect(isAllowedExternalUrl("http://earthquake.usgs.gov/fdsnws/event/1/query")).toBe(false);
    expect(isAllowedExternalUrl("https://169.254.169.254/latest/meta-data")).toBe(false);
    expect(isAllowedExternalUrl("https://localhost:3000/api/ingest")).toBe(false);
    expect(isAllowedExternalUrl("https://evil.example.com/feed")).toBe(false);
  });

  it("blocks XML payloads containing DOCTYPE/ENTITY declarations (XXE protection)", () => {
    const xxe = `<!DOCTYPE foo [<!ENTITY xxe SYSTEM "file:///etc/passwd">]><rss><item><title>&xxe;</title></item></rss>`;
    expect(extractXmlBlocks(xxe, "item")).toEqual([]);
  });

  it("safely parses RSS items and strips embedded script tags", () => {
    const rss = `<rss><channel><item><title>Flood Alert &amp; Warning &lt;script&gt;alert(1)&lt;/script&gt;</title></item></channel></rss>`;
    const items = extractXmlBlocks(rss, "item");
    expect(items).toHaveLength(1);
    const title = extractTagValue(items[0]!, "title");
    expect(title).toContain("Flood Alert & Warning");
    expect(title).not.toContain("<script>");
    expect(decodeXmlEntities("<b>Safe</b>")).toBe("Safe");
  });

  it("enforces sliding-window API rate limits", () => {
    const key = `test-ip-${Date.now()}`;
    expect(checkRateLimit(key, 2, 60_000).allowed).toBe(true);
    expect(checkRateLimit(key, 2, 60_000).allowed).toBe(true);
    expect(checkRateLimit(key, 2, 60_000).allowed).toBe(false);
  });

  it("classifies disaster news headlines accurately", () => {
    expect(classifyDisasterText("Severe cyclonic storm approaches Odisha coast").category).toBe("cyclone");
    expect(classifyDisasterText("Earthquake tremor of magnitude 4.8 felt in Delhi").category).toBe("earthquake");
    expect(classifyDisasterText("Massive forest fire erupts near Nainital").category).toBe("forest_fire");
    expect(classifyDisasterText("Landslide blocks Rishikesh Badrinath highway").category).toBe("landslide");
    expect(classifyDisasterText("Severe air pollution pushes PM2.5 and AQI high").category).toBe("air_pollution");
  });
});