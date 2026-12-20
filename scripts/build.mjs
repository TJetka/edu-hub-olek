import { execFileSync } from 'node:child_process';
import { copyFile, mkdir, mkdtemp, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildPages } from '../src/activities/reading/scripts/build-pages.mjs';
import { sha256 } from '../src/activities/reading/scripts/content.mjs';
import { audioPaths } from '../src/activities/reading/src/catalogue.js';
import { SERIES } from '../src/activities/mathematics/src/questions.js';
import { levels, planets } from '../src/shared/preferences.js';

const root = fileURLToPath(new URL('../', import.meta.url));
const reading = resolve(root, 'src/activities/reading');
const maths = resolve(root, 'src/activities/mathematics');
const shared = resolve(root, 'src/shared');
const text = file => readFile(file, 'utf8');

async function copy(from, to, paths) {
  for (const path of paths) {
    await mkdir(dirname(resolve(to, path)), { recursive: true });
    await copyFile(resolve(from, path), resolve(to, path));
  }
}

/** Reuse the two activity illustrations without loading either engine on the chooser. */
async function illustrations(out) {
  const layout = await text(resolve(maths, 'src/layout.html'));
  const app = await text(resolve(reading, 'src/app.js'));
  const defs = layout.match(/<defs>\s*<linearGradient id="stargold"[\s\S]*?<\/defs>/)?.[0];
  const book = app.match(/class="mascot"[^>]*>(<svg[\s\S]*?<\/svg>)/)?.[1];
  if (!book || !defs?.includes('id="milo"')) throw new Error('Missing activity illustration');
  const svg = '<svg xmlns="http://www.w3.org/2000/svg"';
  await writeFile(resolve(out, 'book.svg'), book.replace('<svg', svg));
  await writeFile(resolve(out, 'milo.svg'),
    svg + ' viewBox="-16 -28 530 540">' + defs + '<use href="#milo" width="495" height="485"/></svg>');
}

async function buildReading(out, link) {
  const destination = resolve(out, 'czytam');
  const metadata = await buildPages({ root: reading, destination });
  const catalogue = JSON.parse(await text(resolve(reading, 'word-catalogue.json')));
  const clips = new Set(catalogue.words.flatMap(audioPaths));
  await copy(reading, destination, ['word-catalogue.json', 'audio/NOTICE.md', ...clips]);
  await copy(resolve(reading, 'src'), resolve(destination, 'src'),
    Object.keys(metadata.sourceHashes).filter(name => name !== 'index.html'));
  const entry = resolve(destination, 'index.html');
  const html = (await text(entry))
    .replace('</head>', '<link rel="stylesheet" href="../navigation.css"></head>')
    .replace('<header class="topbar">', '<header class="topbar">' +
      link.replace('<a ', '<a data-levels="' + levels.join(',') + '" '))
    .replace('</dialog>', link + '</dialog>');
  await writeFile(entry, html);
  return metadata;
}

async function buildMaths(out, link) {
  execFileSync(process.execPath, ['scripts/build.js'], { cwd: maths });
  const navigation = await text(resolve(shared, 'navigation.css'));
  const standalone = await text(resolve(maths, 'docs/index.html'));
  const html = standalone.replace('</style>', navigation + '</style>')
    .replace('</head>', '<link rel="icon" href="../star.svg"></head>')
    .replace('<body>', '<body><template id="hub-navigation" data-planets="' +
      planets.join(',') + '">' + link + '</template>');
  await mkdir(resolve(out, 'licze'));
  await writeFile(resolve(out, 'licze/index.html'), html);
  return sha256(html);
}

// Stage only explicitly public files. Never copy a checkout, lab or arbitrary audio directory.
const out = await mkdtemp(resolve(root, '.site-'));
try {
  const link = (await text(resolve(shared, 'navigation.html'))).trim();
  await copy(resolve(root, 'src/home'), out, ['index.html', 'home.css', 'app.js', 'star.svg', 'space.svg', 'meadow.svg']);
  await copy(shared, out, ['navigation.css', 'preferences.js']);
  await copy(resolve(maths, 'src'), out, ['Nunito-bold.woff', 'OFL.txt']);
  await illustrations(out);
  const readingInfo = await buildReading(out, link);
  const mathsHash = await buildMaths(out, link);
  const info = {
    gitSHA: readingInfo.gitSHA, node: process.version, series: SERIES, mathsHash,
    readingMode: readingInfo.mode, catalogueHash: readingInfo.catalogueHash,
    audioManifestHash: readingInfo.publicAudioManifestHash, audioFiles: readingInfo.audioFiles,
    planets, levels,
  };
  await writeFile(resolve(out, 'build-info.json'), JSON.stringify(info, null, 2) + '\n');
  await writeFile(resolve(out, '.nojekyll'), '');
  const target = resolve(root, 'docs');
  await rm(target, { recursive: true, force: true });
  await rename(out, target);
  console.log(`Built Liczę i czytam · ${SERIES} · ${readingInfo.counts.total} words · ${info.audioFiles} clips`);
} catch (error) {
  await rm(out, { recursive: true, force: true });
  throw error;
}
