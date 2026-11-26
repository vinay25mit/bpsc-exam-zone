import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, '..');
const SOURCE_BASE = process.env.MCQ_SOURCE_DIR || 'C:\\Users\\lenovo\\OneDrive\\Desktop\\Project';
const PUBLIC_DATA_DIR = path.join(PROJECT_ROOT, 'public', 'data');

const SOURCES = [
  {
    key: 'current-affairs',
    folder: 'bpsc-current-affairs-2026',
    prefix: 'ca',
    categoryLabel: '2026 Current Affairs',
    badge: '2026 CA',
    accent: '#ef4444',
  },
  {
    key: 'lucent',
    folder: 'lucent-gk-gs-2000',
    prefix: 'lucent',
    categoryLabel: 'Lucent GK/GS',
    badge: 'Lucent GK',
    accent: '#2563eb',
  },
  {
    key: 'chapters',
    folder: 'bpsc-gk-gs-chapters',
    prefix: 'ch',
    categoryLabel: 'BPSC GK/GS Chapters',
    badge: 'BPSC Chapter',
    accent: '#10b981',
  },
];

function slugifyFile(filename) {
  return filename.replace(/\.json$/i, '').toLowerCase().replace(/[^a-z0-9-]+/g, '-');
}

function main() {
  fs.mkdirSync(PUBLIC_DATA_DIR, { recursive: true });

  const sets = [];
  const categoryStats = {};
  const topicsMap = new Map();
  let globalOrder = 1;
  let totalQuestions = 0;

  for (const src of SOURCES) {
    const srcDir = path.join(SOURCE_BASE, src.folder);
    const destDir = path.join(PUBLIC_DATA_DIR, src.folder);
    fs.mkdirSync(destDir, { recursive: true });

    const files = fs
      .readdirSync(srcDir)
      .filter((f) => f.toLowerCase().endsWith('.json'))
      .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

    let catQuestions = 0;
    let catOrder = 1;

    for (const file of files) {
      const srcPath = path.join(srcDir, file);
      const destPath = path.join(destDir, file);
      const raw = fs.readFileSync(srcPath, 'utf8');
      const parsed = JSON.parse(raw);

      // Copy verbatim JSON so questions remain 100% verified and untouched
      fs.writeFileSync(destPath, raw, 'utf8');

      const questions = Array.isArray(parsed.questions) ? parsed.questions : [];
      const qCount = questions.length;
      catQuestions += qCount;
      totalQuestions += qCount;

      const topic =
        src.key === 'current-affairs'
          ? parsed.month || 'Current Affairs 2026'
          : src.key === 'lucent'
            ? parsed.topic || parsed.subject || 'Lucent GK'
            : parsed.subject || 'BPSC GK/GS';

      const subject =
        src.key === 'lucent'
          ? parsed.topic || parsed.subject || 'Lucent GK'
          : parsed.subject || topic;

      const id = `${src.prefix}-${slugifyFile(file)}`;

      // Track topic summary per category
      const topicKey = `${src.key}::${topic}`;
      const prevTopic = topicsMap.get(topicKey) || {
        category: src.key,
        topic,
        sets: 0,
        questions: 0,
      };
      prevTopic.sets += 1;
      prevTopic.questions += qCount;
      topicsMap.set(topicKey, prevTopic);

      // Extract short preview keywords from first 3 taglines / questions
      const previewHints = questions
        .slice(0, 3)
        .map((q) => (q.tagline || '').replace(/[^\p{L}\p{N}\s]/gu, '').trim())
        .filter(Boolean);

      sets.push({
        id,
        order: globalOrder++,
        categoryOrder: catOrder++,
        category: src.key,
        categoryLabel: src.categoryLabel,
        badge: src.badge,
        accent: src.accent,
        title: parsed.title || file.replace(/\.json$/i, ''),
        subject,
        topic,
        month: parsed.month || null,
        monthNumber: parsed.monthNumber || null,
        chapterNumber: parsed.chapterNumber || null,
        setNumber: parsed.setNumber || null,
        totalSets: parsed.totalSets || null,
        playlistName: parsed.playlistName || null,
        sources: Array.isArray(parsed.sources) ? parsed.sources : parsed.source ? [parsed.source] : [],
        questionCount: qCount,
        path: `data/${src.folder}/${file}`,
        searchHint: [...new Set(previewHints)].join(' '),
      });
    }

    categoryStats[src.key] = {
      key: src.key,
      label: src.categoryLabel,
      sets: files.length,
      questions: catQuestions,
    };
  }

  const manifest = {
    version: 1,
    generatedAt: new Date().toISOString(),
    totalSets: sets.length,
    totalQuestions,
    categories: categoryStats,
    topics: [...topicsMap.values()],
    sets,
  };

  const manifestPath = path.join(PUBLIC_DATA_DIR, 'manifest.json');
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), 'utf8');
  console.log(`Synced ${sets.length} sets (${totalQuestions} MCQs) -> ${manifestPath}`);
}

main();
