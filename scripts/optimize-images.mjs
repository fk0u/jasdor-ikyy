import fs from "fs/promises";
import path from "path";
import sharp from "sharp";

const ROOT = process.cwd();
const IMAGES_DIR = path.join(ROOT, "public", "images");
const PRODUCTS_JSON = path.join(ROOT, "data", "products.json");

const MAX_DIM = 560;
const QUALITY = 80;
const ALPHA_QUALITY = 85;
const CONCURRENCY = 12;

async function walkFiles(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const results = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...(await walkFiles(full)));
    } else if (/\.(png|jpe?g)$/i.test(entry.name)) {
      results.push(full);
    }
  }
  return results;
}

async function run() {
  const files = await walkFiles(IMAGES_DIR);
  if (files.length === 0) {
    console.log("Tidak ada file PNG/JPG baru untuk dikonversi di public/images.");
    return;
  }

  let beforeBytes = 0;
  let afterBytes = 0;
  let converted = 0;
  let failed = 0;

  for (let i = 0; i < files.length; i += CONCURRENCY) {
    const batch = files.slice(i, i + CONCURRENCY);
    await Promise.all(
      batch.map(async (srcPath) => {
        try {
          const stat = await fs.stat(srcPath);
          beforeBytes += stat.size;

          const destPath = srcPath.replace(/\.(png|jpe?g)$/i, ".webp");
          const buf = await sharp(srcPath)
            .resize({
              width: MAX_DIM,
              height: MAX_DIM,
              fit: "inside",
              withoutEnlargement: true,
            })
            .webp({
              quality: QUALITY,
              alphaQuality: ALPHA_QUALITY,
              effort: 5,
            })
            .toBuffer();

          if (buf.length === 0) {
            throw new Error("Empty WebP buffer");
          }

          await fs.writeFile(destPath, buf);
          afterBytes += buf.length;
          await fs.unlink(srcPath);
          converted++;
        } catch (err) {
          failed++;
          console.error(`Gagal konversi ${srcPath}:`, err?.message ?? err);
        }
      })
    );
  }

  // Update data/products.json references to .webp
  const rawJson = await fs.readFile(PRODUCTS_JSON, "utf-8");
  const products = JSON.parse(rawJson);
  let updatedRefs = 0;
  const nextProducts = products.map((p) => {
    if (
      typeof p.image === "string" &&
      p.image.startsWith("/images/") &&
      /\.(png|jpe?g)$/i.test(p.image)
    ) {
      updatedRefs++;
      return {
        ...p,
        image: p.image.replace(/\.(png|jpe?g)$/i, ".webp"),
      };
    }
    return p;
  });

  await fs.writeFile(
    PRODUCTS_JSON,
    JSON.stringify(nextProducts, null, 2) + "\n",
    "utf-8"
  );

  // Check zero broken local paths
  let broken = 0;
  for (const p of nextProducts) {
    if (typeof p.image === "string" && p.image.startsWith("/images/")) {
      try {
        await fs.access(path.join(ROOT, "public", p.image));
      } catch {
        broken++;
        console.error("Missing local WebP:", p.image);
      }
    }
  }

  const savedMB = (beforeBytes - afterBytes) / (1024 * 1024);
  const pct =
    beforeBytes > 0 ? ((beforeBytes - afterBytes) / beforeBytes) * 100 : 0;

  console.log("========================================");
  console.log(`Converted  : ${converted} files (Failed: ${failed})`);
  console.log(`JSON refs  : ${updatedRefs} updated | Broken local: ${broken}`);
  console.log(`Before     : ${(beforeBytes / (1024 * 1024)).toFixed(2)} MB`);
  console.log(`After      : ${(afterBytes / (1024 * 1024)).toFixed(2)} MB`);
  console.log(`Saved      : ${savedMB.toFixed(2)} MB (${pct.toFixed(1)}%)`);
  console.log("========================================");
}

run();
