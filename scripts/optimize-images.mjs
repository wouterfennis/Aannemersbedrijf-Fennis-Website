// Shrinks heavy PNG/JPEG images under assets/images and updates every reference to them in the site.
// Images used as a social preview (og:image, twitter:image or a JSON-LD "image"/"logo") stay JPEG, because not
// every social network renders WebP previews. All other images become WebP. GIF and SVG are skipped.
// Usage: npm run images:optimize [-- --min-kb 300 --max-width 1920] [-- path/to/image.png ...]
// Ported from the blog repo's .claude/scripts/optimize-images.mjs (there it reads Jekyll front matter instead).
import { readFileSync, readdirSync, statSync, writeFileSync, unlinkSync } from 'node:fs';
import { join, parse } from 'node:path';
import sharp from 'sharp';

const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 ? Number(args.splice(i, 2)[1]) : fallback;
};
const minKb = opt('--min-kb', 300);
const maxWidth = opt('--max-width', 1920);

const walk = (dir, out = []) => {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p, out);
    else out.push(p.replaceAll('\\', '/'));
  }
  return out;
};

const candidates = (args.length ? args : walk('assets/images'))
  .map((p) => p.replaceAll('\\', '/'))
  .filter((p) => /\.(png|jpe?g)$/i.test(p) && statSync(p).size > minKb * 1024);

// Every file that can point at an image: the pages, the stylesheets and scripts, and the SEO/app files in the root.
const textFiles = [
  ...readdirSync('.').filter((f) => /\.(html|webmanifest|txt|xml)$/.test(f)),
  ...['css', 'js'].flatMap((d) => walk(d)),
];

const escapeRegExp = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, String.raw`\$&`);
// The path, not followed by more of a file name, so a.jpg does not also match a.jpg.bak.
const pathPattern = (file) => new RegExp(`${escapeRegExp(file)}(?![\\w.-])`, 'g');

const usedAsPreview = (file, texts) => {
  const p = escapeRegExp(file);
  const meta = new RegExp(String.raw`(og|twitter):image"\s+content="[^"]*${p}"`);
  const jsonLd = new RegExp(String.raw`"(image|logo)"\s*:\s*"[^"]*${p}"`);
  return texts.some((t) => meta.test(t) || jsonLd.test(t));
};

const texts = textFiles.map((t) => readFileSync(t, 'utf8'));
const plan = candidates.map((file) => {
  const jpeg = usedAsPreview(file, texts);
  const { dir, name } = parse(file);
  const outFile = `${dir}/${name}${jpeg ? '.jpg' : '.webp'}`;
  return outFile === file ? null : { file, outFile, jpeg };
}).filter(Boolean);

const convert = ({ file, outFile, jpeg }) => {
  // sharp writes no EXIF, XMP or IPTC unless asked, so the converted file carries no location or device
  // (check:images verifies this in CI); rotate() applies the EXIF orientation before that tag is dropped.
  let pipeline = sharp(readFileSync(file)).rotate().resize({ width: maxWidth, withoutEnlargement: true });
  if (jpeg) pipeline = pipeline.flatten({ background: '#ffffff' }).jpeg({ quality: 82, mozjpeg: true });
  else pipeline = pipeline.webp({ quality: 80 });
  return pipeline.toFile(outFile);
};

// Conversions run in parallel (sharp queues them on its own thread pool); the references are
// rewritten one image at a time afterwards, because several images can share a text file.
await Promise.all(plan.map(convert));

for (const { file, outFile } of plan) {
  const before = statSync(file).size;
  const after = statSync(outFile).size;

  // An already well-compressed JPEG can come out about as large (or larger): then the re-encode only costs quality.
  if (after > before * 0.9) {
    unlinkSync(outFile);
    console.log(`${file}: kept, ${outFile} would be ${Math.round(after / 1024)} KB (was ${Math.round(before / 1024)} KB)`);
    continue;
  }

  let touched = 0;
  for (const t of textFiles) {
    const text = readFileSync(t, 'utf8');
    const updated = text.replace(pathPattern(file), outFile);
    if (updated === text) continue;
    writeFileSync(t, updated);
    touched += 1;
  }
  unlinkSync(file);
  console.log(`${file} -> ${outFile}: ${Math.round(before / 1024)} KB -> ${Math.round(after / 1024)} KB, ${touched} file(s) updated`);
}

if (!candidates.length) console.log(`No PNG/JPEG over ${minKb} KB.`);
