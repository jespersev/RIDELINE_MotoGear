const fs = require("node:fs"),
  path = require("node:path");
const catalog = require("../server/scripts/product-catalog.json");
const out = path.resolve(__dirname, "../client/public/product-images");
fs.mkdirSync(out, { recursive: true });
(async () => {
  for (const p of catalog) {
    const dest = path.join(out, p.filename);
    if (fs.existsSync(dest) && fs.statSync(dest).size > 2000) {
      console.log("Image cached:", p.filename);
      continue;
    }
    try {
      const response = await fetch(p.image, {
        signal: AbortSignal.timeout(12000),
        headers: { "User-Agent": "Mozilla/5.0 RIDELINE-demo" },
      });
      if (!response.ok) throw Error("HTTP " + response.status);
      const type = response.headers.get("content-type") || "";
      if (!type.startsWith("image/")) throw Error("Not an image: " + type);
      const bytes = Buffer.from(await response.arrayBuffer());
      if (bytes.length < 2000) throw Error("File too small");
      fs.writeFileSync(dest, bytes);
      console.log("Downloaded:", p.filename);
    } catch (e) {
      console.warn(
        "Could not cache " +
          p.filename +
          " (" +
          e.message +
          "). Site will use original online image URL.",
      );
    }
  }
})().catch((e) => {
  console.warn("Image caching skipped:", e.message);
});
