const fs = require("fs");
const path = require("path");
const sharp = require("sharp");
const puppeteer = require("puppeteer-core");

const repo = process.env.PORTFOLIO_ROOT || path.resolve(__dirname, "..", "..");
const outDir = path.join(__dirname, "out");
const font = (file) =>
  fs.readFileSync(path.join(repo, "public", "fonts", file)).toString("base64");
const chromePath =
  process.env.CHROME_PATH ||
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";

(async () => {
  const svg = fs.readFileSync(path.join(outDir, "og-cover.svg"), "utf8");
  const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:'Anton';src:url(data:font/woff2;base64,${font("anton-latin.woff2")}) format('woff2');font-weight:400;font-style:normal}
@font-face{font-family:'Lora';src:url(data:font/woff2;base64,${font("lora-400-latin.woff2")}) format('woff2');font-weight:400 700;font-style:normal}
@font-face{font-family:'JetBrains Mono';src:url(data:font/woff2;base64,${font("jetbrains-mono-400-latin.woff2")}) format('woff2');font-weight:400 700;font-style:normal}
html,body{margin:0;width:1200px;height:630px;overflow:hidden;background:#101010}
svg{display:block;width:1200px;height:630px}
</style></head><body>${svg}</body></html>`;

  const browser = await puppeteer.launch({
    executablePath: chromePath,
    headless: "new",
    args: ["--no-sandbox"],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1200, height: 630, deviceScaleFactor: 1 });
  await page.setContent(html, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  await new Promise((resolve) => setTimeout(resolve, 250));

  const target = path.join(outDir, "og-cover.png");
  await page.screenshot({ path: target, clip: { x: 0, y: 0, width: 1200, height: 630 } });
  await browser.close();

  const png = await sharp(target)
    .png({ compressionLevel: 9, palette: true, quality: 92 })
    .toBuffer({ resolveWithObject: true });
  fs.writeFileSync(target, png.data);
  console.log("og-cover.png", png.info.width, png.info.height, png.info.size, "bytes");
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
