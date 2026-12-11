import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import sharp from 'sharp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(__dirname, '..');

const sourceDirName = fs
  .readdirSync(PROJECT_ROOT)
  .find((d) => d.normalize('NFC') === 'NUEVA SESIÓN');

if (!sourceDirName) {
  throw new Error('No se encontró la carpeta "NUEVA SESIÓN" en la raíz del proyecto.');
}

const SOURCE_DIR = path.join(PROJECT_ROOT, sourceDirName);
const OUT_DIR = path.join(PROJECT_ROOT, 'assets', 'coleccion');
const HD_DIR = path.join(OUT_DIR, 'hd');
const DATA_OUT = path.join(PROJECT_ROOT, 'src', 'coleccion-data.json');

const SQUARE_SLOTS = new Set([1, 4, 6, 8]);
const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

function rmse(a, b) {
  let sum = 0;
  for (let i = 0; i < a.length; i++) {
    const d = a[i] - b[i];
    sum += d * d;
  }
  return Math.sqrt(sum / a.length);
}

async function analyzeImage(filePath) {
  const buf = fs.readFileSync(filePath);
  const hash = crypto.createHash('sha256').update(buf).digest('hex');
  const meta = await sharp(buf).metadata();

  const thumb = await sharp(buf)
    .rotate()
    .resize(16, 16, { fit: 'fill' })
    .removeAlpha()
    .raw()
    .toBuffer();

  const W = 120;
  const H = 80;
  const gray = await sharp(buf)
    .rotate()
    .resize(W, H, { fit: 'fill' })
    .grayscale()
    .raw()
    .toBuffer();

  let sumW = 0;
  let sumX = 0;
  let sumY = 0;
  const energies = [];
  for (let y = 4; y < H - 4; y++) {
    for (let x = 4; x < W - 4; x++) {
      const idx = y * W + x;
      const gx = Math.abs(gray[idx + 1] - gray[idx - 1]);
      const gy = Math.abs(gray[idx + W] - gray[idx - W]);
      const e = Math.pow(gx + gy, 1.5);
      energies.push({ x, e });
      sumW += e;
      sumX += x * e;
      sumY += y * e;
    }
  }

  const rawCx = sumW ? (sumX / sumW / W) * 100 : 50;
  const rawCy = sumW ? (sumY / sumW / H) * 100 : 50;
  const cx = Math.round(clamp(rawCx, 25, 75));
  const cy = Math.round(clamp(rawCy, 25, 75));

  let varX = 0;
  const meanXNorm = sumW ? sumX / sumW / W : 0.5;
  for (const p of energies) {
    varX += p.e * Math.pow(p.x / W - meanXNorm, 2);
  }
  const stdX = sumW ? Math.sqrt(varX / sumW) : 0.2;

  return {
    name: path.basename(filePath),
    filePath,
    hash,
    width: meta.width || 0,
    height: meta.height || 0,
    thumb,
    cx,
    cy,
    stdX,
    focus: `${cx}% ${cy}%`,
  };
}

async function main() {
  const files = fs
    .readdirSync(SOURCE_DIR)
    .filter((f) => /\.(jpe?g|png|webp|avif)$/i.test(f))
    .sort();

  const seenHashes = new Set();
  const uniqueEntries = [];
  for (const file of files) {
    const fullPath = path.join(SOURCE_DIR, file);
    const buf = fs.readFileSync(fullPath);
    const hash = crypto.createHash('sha256').update(buf).digest('hex');
    if (seenHashes.has(hash)) continue;
    seenHashes.add(hash);
    uniqueEntries.push(await analyzeImage(fullPath));
  }

  const hdItems = uniqueEntries.filter((x) => x.width >= 2000);
  const lowItems = uniqueEntries.filter((x) => x.width < 2000);

  const selected = [...hdItems];
  for (const low of lowItems) {
    let minErr = Infinity;
    for (const hd of hdItems) {
      const err = rmse(low.thumb, hd.thumb);
      if (err < minErr) minErr = err;
    }
    if (minErr > 8) {
      selected.push(low);
    }
  }

  // Normalize stdX rank for frame-shape affinity
  const sortedByStd = [...selected].sort((a, b) => a.stdX - b.stdX);
  const stdRank = new Map(sortedByStd.map((item, idx) => [item.name, idx / Math.max(1, sortedByStd.length - 1)]));

  // Greedy editorial ordering: maximize visual diversity within recent 5 items + match slot shape
  const remaining = [...selected];
  const ordered = [];

  // Start with a wide, expressive flatlay
  remaining.sort((a, b) => b.stdX - a.stdX);
  ordered.push(remaining.shift());

  while (remaining.length > 0) {
    const slot = ordered.length % 10;
    const isSquareSlot = SQUARE_SLOTS.has(slot);
    const recent = ordered.slice(-5);

    let bestIdx = 0;
    let bestScore = -Infinity;

    for (let i = 0; i < remaining.length; i++) {
      const cand = remaining[i];
      let minRecentErr = Infinity;
      let weightedErr = 0;
      for (let r = 0; r < recent.length; r++) {
        const dist = rmse(cand.thumb, recent[recent.length - 1 - r].thumb);
        if (dist < minRecentErr) minRecentErr = dist;
        weightedErr += dist / (r + 1);
      }

      const rank = stdRank.get(cand.name) ?? 0.5;
      // Square slots prefer compact centered compositions (low stdRank); rect slots prefer wider spread (high stdRank)
      const shapeAffinity = isSquareSlot ? (1 - rank) * 18 : rank * 18;
      // Penalize very close visual matches strongly
      const proximityPenalty = minRecentErr < 18 ? (18 - minRecentErr) * 5 : 0;
      const score = minRecentErr * 1.4 + weightedErr * 0.3 + shapeAffinity - proximityPenalty;

      if (score > bestScore) {
        bestScore = score;
        bestIdx = i;
      }
    }

    ordered.push(remaining.splice(bestIdx, 1)[0]);
  }

  // Select 6 distinct hero indices from well-centered photos with maximum mutual diversity
  const centeredIndices = ordered
    .map((item, idx) => ({ item, idx }))
    .filter(({ item }) => Math.abs(item.cx - 50) <= 10);

  const heroPool = centeredIndices.length >= 6 ? centeredIndices : ordered.map((item, idx) => ({ item, idx }));
  const heroIndices = [heroPool[0].idx];

  while (heroIndices.length < 6) {
    let bestCandidate = -1;
    let bestMinDist = -1;
    for (const { item, idx } of heroPool) {
      if (heroIndices.includes(idx)) continue;
      let minDist = Infinity;
      for (const hIdx of heroIndices) {
        const d = rmse(item.thumb, ordered[hIdx].thumb);
        if (d < minDist) minDist = d;
      }
      if (minDist > bestMinDist) {
        bestMinDist = minDist;
        bestCandidate = idx;
      }
    }
    if (bestCandidate === -1) break;
    heroIndices.push(bestCandidate);
  }

  // Clean assets/coleccion/ and rebuild 2-tier WebP assets
  fs.rmSync(OUT_DIR, { recursive: true, force: true });
  fs.mkdirSync(HD_DIR, { recursive: true });

  const itemsJson = [];
  for (let i = 0; i < ordered.length; i++) {
    const item = ordered[i];
    const id = `foto-${String(i + 1).padStart(2, '0')}`;
    const displayPath = path.join(OUT_DIR, `${id}.webp`);
    const hdPath = path.join(HD_DIR, `${id}.webp`);

    const pipeline = sharp(item.filePath).rotate().toColorspace('srgb');

    await pipeline
      .clone()
      .resize({ width: 1080, withoutEnlargement: true })
      .webp({ quality: 80, effort: 5 })
      .toFile(displayPath);

    await pipeline
      .clone()
      .resize({ width: 2200, withoutEnlargement: true })
      .webp({ quality: 83, effort: 5 })
      .toFile(hdPath);

    itemsJson.push({
      id,
      focus: item.focus,
    });
  }

  fs.writeFileSync(
    DATA_OUT,
    JSON.stringify(
      {
        total: itemsJson.length,
        heroIndices,
        items: itemsJson,
      },
      null,
      2
    ) + '\n'
  );

  console.log(`Generadas ${itemsJson.length} fotos (display 1080w + HD 2200w) en ${OUT_DIR}`);
  console.log(`Hero indices: ${JSON.stringify(heroIndices)}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
