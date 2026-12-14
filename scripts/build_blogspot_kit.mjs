import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'blogspot-kit');
const PAGES_DIR = path.join(OUT_DIR, 'adsense-pages');
const LIVE_APP_URL = 'https://vinay25mit.github.io/bpsc-exam-zone/';

function escXml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function escHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function extractTopicsDeep(obj, out = [], seen = new Set()) {
  if (!obj || typeof obj !== 'object') return out;
  if (Array.isArray(obj)) {
    for (const item of obj) extractTopicsDeep(item, out, seen);
    return out;
  }
  const title = obj.title || obj.name || obj.heading || '';
  const summary = obj.summary || obj.detail || obj.description || obj.fact || obj.significance || '';
  if (title && summary && typeof title === 'string' && typeof summary === 'string') {
    const key = title.trim().toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      out.push({
        title: title.trim(),
        titleHi: String(obj.titleHi || obj.nameHi || '').trim(),
        summary: summary.trim(),
        summaryHi: String(obj.summaryHi || obj.detailHi || obj.factHi || '').trim(),
        year: String(obj.year || obj.period || obj.article || obj.number || '').trim(),
        pyq: String(obj.pyq || obj.examNote || obj.examTip || '').trim(),
      });
    }
  }
  for (const val of Object.values(obj)) {
    if (val && typeof val === 'object') extractTopicsDeep(val, out, seen);
  }
  return out;
}

function renderArticleHtml({ title, titleHi, intro, labels, topics }) {
  const rows = topics.slice(0, 35).map((t, idx) => `
    <tr>
      <td style="padding:10px;border:1px solid #e2e8f0;font-weight:700;color:#0f172a;">${idx + 1}</td>
      <td style="padding:10px;border:1px solid #e2e8f0;">
        <strong style="color:#1e3a8a;">${escHtml(t.title)}</strong>
        ${t.titleHi ? `<div style="font-size:13px;color:#475569;margin-top:2px;">${escHtml(t.titleHi)}</div>` : ''}
        ${t.year ? `<div style="font-size:12px;color:#047857;font-weight:600;margin-top:2px;">${escHtml(t.year)}</div>` : ''}
      </td>
      <td style="padding:10px;border:1px solid #e2e8f0;line-height:1.6;">
        <div>${escHtml(t.summary)}</div>
        ${t.summaryHi ? `<div style="color:#334155;margin-top:4px;">${escHtml(t.summaryHi)}</div>` : ''}
        ${t.pyq ? `<div style="margin-top:4px;font-size:12px;color:#b45309;font-weight:600;">PYQ Focus: ${escHtml(t.pyq)}</div>` : ''}
      </td>
    </tr>`).join('');

  return `
<div style="font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;line-height:1.7;color:#1e293b;">
  <p style="font-size:16px;background:#f8fafc;border-left:4px solid #1d4ed8;padding:14px 16px;border-radius:6px;">
    <strong>${escHtml(title)}</strong>${titleHi ? ` (${escHtml(titleHi)})` : ''} — ${escHtml(intro)}
  </p>

  <div style="margin:18px 0;padding:16px;border-radius:10px;background:linear-gradient(135deg,#0f172a,#1e3a8a);color:#ffffff;">
    <strong style="font-size:16px;display:block;margin-bottom:6px;">🎯 Practice Interactive Quiz, Arena &amp; Visual Maps</strong>
    <p style="margin:0 0 10px;font-size:14px;color:#e2e8f0;">Test yourself on 3,821+ bilingual BPSC topics, Dynasty Family Trees, Empire Maps, and zero-repetition Mock Arena.</p>
    <a href="${LIVE_APP_URL}" target="_blank" rel="noopener" style="display:inline-block;padding:10px 18px;background:#10b981;color:#0f172a;font-weight:800;border-radius:8px;text-decoration:none;">
      Launch BPSC Exam Zone Web App →
    </a>
  </div>

  <!-- PASTE IN-ARTICLE GOOGLE ADSENSE AD UNIT HERE -->

  <h2 style="color:#0f172a;border-bottom:2px solid #e2e8f0;padding-bottom:6px;margin-top:22px;">
    High-Yield Bilingual Exam Revision Notes (${Math.min(35, topics.length)} Key Topics)
  </h2>
  <div style="overflow-x:auto;">
    <table style="width:100%;border-collapse:collapse;font-size:14px;margin-top:10px;">
      <thead>
        <tr style="background:#f1f5f9;text-align:left;">
          <th style="padding:10px;border:1px solid #e2e8f0;width:44px;">#</th>
          <th style="padding:10px;border:1px solid #e2e8f0;width:28%;">Topic / विषय</th>
          <th style="padding:10px;border:1px solid #e2e8f0;">BPSC / UPSC Exam Facts &amp; Explanation</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
  </div>

  <h2 style="color:#0f172a;margin-top:24px;">How to Revise This Topic for 71st / 72nd BPSC Prelims</h2>
  <ul>
    <li>Revise the bilingual summary table above twice — focus on years, constitutional articles, committees, and Bihar-specific links.</li>
    <li>Attempt the zero-repetition MCQ Arena on <a href="${LIVE_APP_URL}" target="_blank" rel="noopener"><strong>BPSC Exam Zone</strong></a> to lock in recall.</li>
    <li>Bookmark this page and check the <strong>${escHtml(labels[0] || 'BPSC')}</strong> label for daily updated study capsules.</li>
  </ul>
</div>`.trim();
}

function buildBloggerThemeXml() {
  return `<?xml version="1.0" encoding="UTF-8" ?>
<!DOCTYPE html>
<html b:css='false' b:defaultwidgetversion='2' b:layoutsVersion='3' expr:dir='data:blog.languageDirection' lang='en' xmlns='http://www.w3.org/1999/xhtml' xmlns:b='http://www.google.com/2005/gml/b' xmlns:data='http://www.google.com/2005/gml/data' xmlns:expr='http://www.google.com/2005/gml/expr'>
<head>
  <meta charset='UTF-8'/>
  <meta content='width=device-width, initial-scale=1.0' name='viewport'/>
  <title><data:view.title.escaped/></title>
  <b:include data='blog' name='all-head-content'/>
  <link href='https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&amp;family=Noto+Sans+Devanagari:wght@400;600;700&amp;display=swap' rel='stylesheet'/>

  <!-- PASTE GOOGLE ADSENSE AUTO-ADS SCRIPT TAG HERE AFTER APPROVAL -->

  <b:skin><![CDATA[
    :root { --bg: #f8fafc; --card: #ffffff; --text: #0f172a; --muted: #475569; --brand: #1d4ed8; --accent: #059669; --border: #e2e8f0; }
    * { box-sizing: border-box; }
    body { margin: 0; font-family: 'Inter', 'Noto Sans Devanagari', system-ui, sans-serif; background: var(--bg); color: var(--text); line-height: 1.65; }
    a { color: var(--brand); text-decoration: none; }
    a:hover { text-decoration: underline; }
    .site-header { background: linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%); color: #ffffff; padding: 18px 20px; border-bottom: 3px solid #10b981; }
    .header-inner { max-width: 1120px; margin: 0 auto; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 14px; }
    .site-brand { font-size: 24px; font-weight: 800; color: #ffffff; margin: 0; }
    .site-tagline { font-size: 13px; color: #cbd5e1; margin: 2px 0 0; }
    .app-cta-btn { display: inline-block; padding: 10px 18px; border-radius: 8px; background: #10b981; color: #0f172a !important; font-weight: 800; font-size: 14px; text-decoration: none !important; }
    .nav-bar { background: #ffffff; border-bottom: 1px solid var(--border); padding: 10px 20px; }
    .nav-inner { max-width: 1120px; margin: 0 auto; display: flex; flex-wrap: wrap; gap: 16px; font-size: 14px; font-weight: 600; }
    .nav-inner a { color: #1e293b; }
    .ad-slot { max-width: 1120px; margin: 16px auto 0; padding: 10px; text-align: center; min-height: 20px; }
    .page-wrap { max-width: 1120px; margin: 22px auto 40px; padding: 0 18px; display: grid; grid-template-columns: minmax(0, 1fr) 310px; gap: 24px; align-items: start; }
    .post-card { background: var(--card); border: 1px solid var(--border); border-radius: 12px; padding: 22px 24px; margin-bottom: 20px; box-shadow: 0 2px 8px rgba(15,23,42,0.04); }
    .post-title { margin: 0 0 8px; font-size: 22px; line-height: 1.3; color: #0f172a; }
    .post-meta { font-size: 12px; color: var(--muted); margin-bottom: 12px; }
    .sidebar-box { background: var(--card); border: 1px solid var(--border); border-radius: 12px; padding: 18px; margin-bottom: 18px; }
    .sidebar-box h3 { margin: 0 0 10px; font-size: 15px; color: #0f172a; border-bottom: 2px solid #e2e8f0; padding-bottom: 6px; }
    .site-footer { background: #0f172a; color: #cbd5e1; padding: 26px 20px; text-align: center; font-size: 13px; }
    .footer-links { display: flex; justify-content: center; flex-wrap: wrap; gap: 18px; margin-bottom: 10px; }
    .footer-links a { color: #93c5fd; font-weight: 600; }
    @media (max-width: 860px) { .page-wrap { grid-template-columns: 1fr; } }
  ]]></b:skin>
</head>
<body>
  <header class='site-header'>
    <div class='header-inner'>
      <div>
        <h1 class='site-brand'><a expr:href='data:blog.homepageUrl' style='color:#ffffff;text-decoration:none;'><data:blog.title/></a></h1>
        <p class='site-tagline'>Free Bilingual BPSC, UPSC, Bihar SI &amp; SSC Exam Notes, PYQs &amp; Interactive Practice</p>
      </div>
      <a class='app-cta-btn' href='${LIVE_APP_URL}' rel='noopener' target='_blank'>🚀 Open Interactive Practice App</a>
    </div>
  </header>

  <nav class='nav-bar'>
    <div class='nav-inner'>
      <a expr:href='data:blog.homepageUrl'>Home</a>
      <a href='${LIVE_APP_URL}' rel='noopener' target='_blank'>Interactive App (3,821 Topics)</a>
      <a expr:href='data:blog.homepageUrl + "search/label/Bihar%20Special"'>Bihar Special</a>
      <a expr:href='data:blog.homepageUrl + "search/label/Indian%20History"'>History</a>
      <a expr:href='data:blog.homepageUrl + "search/label/Polity"'>Polity</a>
      <a expr:href='data:blog.homepageUrl + "search/label/Geography"'>Geography</a>
      <a expr:href='data:blog.homepageUrl + "search/label/General%20Science"'>Science</a>
      <a expr:href='data:blog.homepageUrl + "search/label/Economy"'>Economy</a>
    </div>
  </nav>

  <!-- HEADER ADSENSE SLOT -->
  <div class='ad-slot'>
    <!-- PASTE HEADER RESPONSIVE ADSENSE AD CODE HERE -->
  </div>

  <div class='page-wrap'>
    <main>
      <b:section id='main-content' showaddelement='yes'>
        <b:widget id='Blog1' locked='false' title='Blog Posts' type='Blog' version='2'>
          <b:includable id='main'>
            <b:loop values='data:posts' var='post'>
              <article class='post-card'>
                <h2 class='post-title'>
                  <a expr:href='data:post.url'><data:post.title/></a>
                </h2>
                <div class='post-meta'>
                  Published on <data:post.date/>
                  <b:if cond='data:post.labels'>
                    &#160;&#183;&#160;
                    <b:loop values='data:post.labels' var='label'>
                      <a expr:href='data:label.url' style='background:#eff6ff;color:#1d4ed8;padding:2px 8px;border-radius:999px;font-weight:600;margin-right:4px;'><data:label.name/></a>
                    </b:loop>
                  </b:if>
                </div>
                <div class='post-body'>
                  <b:if cond='data:view.isMultipleItems'>
                    <p><data:post.snippets.long/></p>
                    <a expr:href='data:post.url' style='font-weight:700;'>Read Full Notes &amp; Table →</a>
                  <b:else/>
                    <data:post.body/>
                  </b:if>
                </div>
              </article>
            </b:loop>
            <div style='display:flex;justify-content:space-between;margin-top:14px;font-weight:700;'>
              <b:if cond='data:newerPageUrl'><a expr:href='data:newerPageUrl'>← Newer Notes</a></b:if>
              <b:if cond='data:olderPageUrl'><a expr:href='data:olderPageUrl'>Older Notes →</a></b:if>
            </div>
          </b:includable>
        </b:widget>
      </b:section>
    </main>

    <aside>
      <div class='sidebar-box' style='background:linear-gradient(145deg,#0f172a,#1e293b);color:#ffffff;'>
        <h3 style='color:#38bdf8;border-color:#334155;'>Interactive BPSC Exam Zone</h3>
        <p style='font-size:13px;color:#cbd5e1;margin:0 0 12px;'>Practice 3,821+ bilingual mini-topics, Dynasty Family Trees, Empire Maps, and Mock Arena completely free.</p>
        <a class='app-cta-btn' href='${LIVE_APP_URL}' rel='noopener' style='width:100%;text-align:center;' target='_blank'>Start Free Practice →</a>
      </div>

      <!-- SIDEBAR ADSENSE SLOT -->
      <div class='sidebar-box'>
        <h3>Advertisement</h3>
        <!-- PASTE SIDEBAR 300x250 / RESPONSIVE ADSENSE CODE HERE -->
      </div>

      <b:section id='sidebar-widgets' showaddelement='yes'>
        <b:widget id='Label1' locked='false' title='BPSC Subjects' type='Label' version='2'/>
      </b:section>
    </aside>
  </div>

  <footer class='site-footer'>
    <div class='footer-links'>
      <a href='/p/about-us.html'>About Us</a>
      <a href='/p/privacy-policy.html'>Privacy Policy</a>
      <a href='/p/disclaimer.html'>Disclaimer</a>
      <a href='/p/contact-us.html'>Contact Us</a>
      <a href='/p/interactive-practice-app.html'>Interactive App</a>
    </div>
    <div>© 2026 BPSC Exam Zone · Independent Educational Resource for Government Exam Aspirants</div>
  </footer>
</body>
</html>`;
}

function buildAdSensePages() {
  const pages = {
    'about-us.html': `<h2>About BPSC Exam Zone</h2>
<p><strong>BPSC Exam Zone</strong> is an independent, free bilingual (Hindi &amp; English) study platform created for Bihar Public Service Commission (BPSC), UPSC, Bihar SI, Bihar SSC, and State PCS aspirants.</p>
<h3>What We Provide</h3>
<ul>
  <li><strong>3,821+ Structured Bilingual Mini-Topics</strong> covering Indian Polity &amp; Constitution, Modern/Ancient/Medieval History, Bihar Special, Indian &amp; World Geography, General Science, Indian Economy, Environment, and Culture.</li>
  <li><strong>Interactive Visual Learning Tools:</strong> Constitutional Articles explorer, Dynasty Family Trees, Historical Empire Maps, and a Zero-Repetition Mock Quiz Arena.</li>
  <li><strong>Exam-Focused Revision Tables:</strong> Concise facts curated from NCERTs, standard reference textbooks, and Previous Year Questions (PYQs).</li>
</ul>
<p>Launch our full interactive practice web application anytime at <a href="${LIVE_APP_URL}" target="_blank" rel="noopener">${LIVE_APP_URL}</a>.</p>`,

    'privacy-policy.html': `<h2>Privacy Policy</h2>
<p>Last Updated: December 2026</p>
<p>At <strong>BPSC Exam Zone</strong>, the privacy of our visitors is important to us. This Privacy Policy outlines the types of information received and collected when you visit our blog and how it is used.</p>
<h3>Log Files &amp; Analytics</h3>
<p>Like most educational websites, we may use standard analytics and log files (IP address, browser type, ISP, date/time stamp, referring/exit pages) to understand which BPSC study topics help students the most.</p>
<h3>Google AdSense &amp; Cookies</h3>
<p>Third-party vendors, including Google, use cookies to serve ads based on a user's prior visits to this website or other websites. Google's use of advertising cookies enables it and its partners to serve ads to you based on your visit to this site and/or other sites on the Internet.</p>
<p>Users may opt out of personalized advertising by visiting <a href="https://www.google.com/settings/ads" target="_blank" rel="noopener">Google Ads Settings</a>.</p>
<h3>Children's Information</h3>
<p>We do not knowingly collect any Personal Identifiable Information from children under the age of 13.</p>
<h3>Consent</h3>
<p>By using our website, you hereby consent to our Privacy Policy and agree to its terms.</p>`,

    'disclaimer.html': `<h2>Disclaimer</h2>
<p><strong>BPSC Exam Zone</strong> is an <strong>independent educational website</strong> and is <strong>NOT affiliated with, endorsed by, or officially connected to the Bihar Public Service Commission (BPSC), UPSC, or any Government of India / Government of Bihar body</strong>.</p>
<p>All study notes, MCQs, timelines, and bilingual summaries published on this website are prepared strictly for educational and exam-preparation purposes. While we strive for 100% factual accuracy, aspirants are always advised to cross-verify official exam notifications, dates, syllabus changes, and answer keys on the official BPSC website (<code>bpsc.bih.nic.in</code>).</p>`,

    'contact-us.html': `<h2>Contact Us</h2>
<p>Have a question, correction, or topic request for 71st/72nd BPSC Prelims &amp; Mains? We would love to hear from you.</p>
<ul>
  <li><strong>Interactive Web App:</strong> <a href="${LIVE_APP_URL}" target="_blank" rel="noopener">${LIVE_APP_URL}</a></li>
  <li><strong>Email:</strong> <em>replace-with-your-email@gmail.com</em> (Update this with your real contact email before applying for AdSense!)</li>
</ul>
<p>We typically respond to student queries and content feedback within 24–48 hours.</p>`,

    'interactive-practice-app.html': `<h2>Interactive BPSC Exam Zone Practice App</h2>
<p>Use the full interactive encyclopedia (3,821 bilingual mini-topics, Constitutional Articles, Dynasty Family Trees, Empire Maps, and Zero-Repetition Quiz Arena) directly below, or <a href="${LIVE_APP_URL}" target="_blank" rel="noopener"><strong>open in full screen →</strong></a></p>
<div style="width:100%;height:820px;border:1px solid #cbd5e1;border-radius:12px;overflow:hidden;background:#0f172a;">
  <iframe src="${LIVE_APP_URL}" title="BPSC Exam Zone Interactive App" style="width:100%;height:100%;border:none;" loading="lazy" allowfullscreen></iframe>
</div>`,
  };
  return pages;
}

async function main() {
  fs.mkdirSync(PAGES_DIR, { recursive: true });

  const modFiles = [
    { file: '../src/data/subjects/polityExtendedData.js', title: 'Complete Indian Polity & Constitutional Amendments Notes for BPSC (Bilingual)', titleHi: 'भारतीय राजव्यवस्था एवं प्रमुख संविधान संशोधन', labels: ['Polity', 'BPSC Notes'], intro: 'Comprehensive bilingual revision notes covering Indian Constitutional Amendments, Schedules, Borrowed Sources, Constitutional Bodies, and Landmark Supreme Court judgments.' },
    { file: '../src/data/subjects/historySubjectData.js', title: 'All Major Indian Wars, Treaties, Rulers & Modern India Timeline for BPSC', titleHi: 'भारतीय इतिहास के प्रमुख युद्ध, संधियाँ एवं आधुनिक भारत', labels: ['Indian History', 'BPSC Notes'], intro: 'High-yield BPSC History capsule covering major battles, historic treaties, freedom struggle movements, INC sessions, and key dates.' },
    { file: '../src/data/subjects/geographySubjectData.js', title: 'Indian & World Geography: Rivers, Mountains, Passes, Dams & Grasslands for BPSC', titleHi: 'भारत एवं विश्व का भूगोल — नदियाँ, पर्वत, दर्रे व बाँध', labels: ['Geography', 'BPSC Notes'], intro: 'Complete BPSC Geography master table covering Himalayan & Peninsular rivers, mountain peaks, Himalayan passes, world grasslands, dams, and ICAR soils.' },
    { file: '../src/data/subjects/biharSubjectData.js', title: 'Bihar Special Complete GK: History, Geography, Rivers, Census & GI Tags for BPSC', titleHi: 'बिहार विशेष संपूर्ण सामान्य ज्ञान — BPSC स्पेशल', labels: ['Bihar Special', 'BPSC Notes'], intro: 'Dedicated Bihar Special guide covering ancient Magadha, Bihar in 1857 & Champaran, Bihar rivers, districts, 2011 Census highlights, and GI-tagged products.' },
    { file: '../src/data/subjects/scienceSubjectData.js', title: 'General Science (Physics, Chemistry, Biology & ISRO) High-Yield Notes for BPSC', titleHi: 'सामान्य विज्ञान — भौतिकी, रसायन, जीव विज्ञान व इसरो', labels: ['General Science', 'BPSC Notes'], intro: '30-mark BPSC Science booster covering SI units, diseases & vitamins, human body systems, chemistry compounds, and Indian space/defence missions.' },
    { file: '../src/data/subjects/economySubjectData.js', title: 'Indian Economy, Five Year Plans, RBI, Banking & Budget Concepts for BPSC', titleHi: 'भारतीय अर्थव्यवस्था, पंचवर्षीय योजनाएँ एवं बैंकिंग', labels: ['Economy', 'BPSC Notes'], intro: 'Crisp bilingual Economy revision notes covering National Income, Five-Year Plans, RBI Monetary Policy tools, NITI Aayog, poverty committees, and GST.' },
    { file: '../src/data/subjects/environmentSubjectData.js', title: 'Environment, National Parks, Biosphere Reserves & Ramsar Wetlands for BPSC', titleHi: 'पर्यावरण, राष्ट्रीय उद्यान एवं रामसर आर्द्रभूमि', labels: ['Environment', 'BPSC Notes'], intro: 'Essential Environment & Ecology notes covering National Parks, Tiger Reserves, Ramsar sites of India & Bihar, Climate Conventions, and Wildlife Acts.' },
    { file: '../src/data/subjects/cultureMasterSubjectData.js', title: 'Indian Art, Culture, Classical Dances, UNESCO Sites & Books for BPSC', titleHi: 'भारतीय कला, संस्कृति, शास्त्रीय नृत्य एवं यूनेस्को स्थल', labels: ['Art & Culture', 'BPSC Notes'], intro: 'Curated bilingual guide to Indian classical dances, temple architecture, UNESCO World Heritage sites, festivals, and famous historical books & authors.' },
  ];

  // Also pull deeper subject sub-modules to create focused SEO posts (16+ total!)
  const extraModulesDir = path.join(ROOT, 'src', 'data', 'subjects', 'modules');
  const extraFiles = fs.existsSync(extraModulesDir)
    ? fs.readdirSync(extraModulesDir).filter((f) => f.endsWith('.js')).slice(0, 14)
    : [];

  const posts = [];
  let postIndex = 1;

  for (const spec of modFiles) {
    try {
      const mod = await import(`file:///${path.resolve(__dirname, spec.file).replace(/\\/g, '/')}`);
      const topics = extractTopicsDeep(mod);
      if (topics.length > 0) {
        posts.push({
          id: `tag:blogger.com,1999:blog-bpscexamzone.post-${postIndex++}`,
          title: spec.title,
          labels: spec.labels,
          html: renderArticleHtml({ ...spec, topics }),
        });
      }
    } catch {
      // Skip modules with Vite extensionless imports; covered via standalone modules/ below
    }
  }

  for (const fileName of extraFiles) {
    try {
      const mod = await import(`file:///${path.join(extraModulesDir, fileName).replace(/\\/g, '/')}`);
      const topics = extractTopicsDeep(mod);
      if (topics.length < 5) continue;
      const cleanName = fileName.replace(/\.js$/, '').replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase()).trim();
      const label = /bihar/i.test(fileName) ? 'Bihar Special'
        : /polity|constit/i.test(fileName) ? 'Polity'
        : /geo/i.test(fileName) ? 'Geography'
        : /sci/i.test(fileName) ? 'General Science'
        : /econ/i.test(fileName) ? 'Economy'
        : /env/i.test(fileName) ? 'Environment'
        : 'Indian History';
      posts.push({
        id: `tag:blogger.com,1999:blog-bpscexamzone.post-${postIndex++}`,
        title: `BPSC High-Yield Revision Capsule: ${cleanName} (Hindi & English)`,
        labels: [label, 'BPSC Revision'],
        html: renderArticleHtml({
          title: `BPSC Revision Capsule: ${cleanName}`,
          titleHi: '',
          intro: `Focused bilingual study capsule covering ${topics.length} exam-oriented mini-topics for 71st & 72nd BPSC Prelims, Bihar SI, and SSC.`,
          labels: [label],
          topics,
        }),
      });
    } catch {
      // skip if extensionless import
    }
  }

  // Write Blogger 1-Click Atom Import XML
  const nowIso = new Date().toISOString();
  const atomEntries = posts.map((p, idx) => {
    const pubDate = new Date(Date.now() - idx * 3600_000).toISOString();
    const cats = p.labels.map((l) => `    <category scheme='http://www.blogger.com/atom/ns#' term='${escXml(l)}'/>`).join('\n');
    return `  <entry>
    <id>${escXml(p.id)}</id>
    <published>${pubDate}</published>
    <updated>${pubDate}</updated>
    <category scheme='http://schemas.google.com/g/2005#kind' term='http://schemas.google.com/blogger/2008/kind#post'/>
${cats}
    <title type='text'>${escXml(p.title)}</title>
    <content type='html'>${escXml(p.html)}</content>
    <author><name>BPSC Exam Zone</name></author>
  </entry>`;
  }).join('\n');

  const atomXml = `<?xml version='1.0' encoding='UTF-8'?>
<feed xmlns='http://www.w3.org/2005/Atom' xmlns:openSearch='http://a9.com/-/spec/opensearchrss/1.0/' xmlns:thr='http://purl.org/syndication/thread/1.0'>
  <id>tag:blogger.com,1999:blog-bpscexamzone</id>
  <updated>${nowIso}</updated>
  <title type='text'>BPSC Exam Zone — Bilingual Study Notes &amp; Practice</title>
  <generator version='7.00' uri='https://www.blogger.com'>Blogger</generator>
${atomEntries}
</feed>`;

  fs.writeFileSync(path.join(OUT_DIR, 'bpscexamzone-blogger-theme.xml'), buildBloggerThemeXml(), 'utf8');
  fs.writeFileSync(path.join(OUT_DIR, 'blogger-import-posts.xml'), atomXml, 'utf8');

  const pages = buildAdSensePages();
  for (const [fname, content] of Object.entries(pages)) {
    fs.writeFileSync(path.join(PAGES_DIR, fname), content, 'utf8');
  }

  const guideMd = `# Publish BPSC Exam Zone on Blogspot.com & Earn with Google AdSense

Your interactive **BPSC Exam Zone** React app is configured for free live hosting on **GitHub Pages** (\`${LIVE_APP_URL}\`), and your complete **Blogspot.com AdSense Publishing Kit** is ready in this folder.

## Step 1: Turn On GitHub Pages (1 Minute)
1. Open your GitHub repository: \`https://github.com/vinay25mit/bpsc-exam-zone/settings/pages\`
2. Under **Build and deployment → Source**, select **GitHub Actions**.
3. Your live interactive app will publish automatically at: **${LIVE_APP_URL}**

## Step 2: Create Your Blog on Blogspot.com (1 Minute)
1. Visit **https://www.blogger.com** and sign in with your Google account.
2. Click **Create Your Blog** → choose a clean title (e.g. **BPSC Exam Zone**) and address (e.g. \`bpscexamzone.blogspot.com\`).

## Step 3: Upload the AdSense-Ready Blogger Theme (1 Minute)
1. In Blogger Dashboard, click **Theme** → click the dropdown arrow next to **Customize** → choose **Restore** (or **Edit HTML**).
2. Upload **\`bpscexamzone-blogger-theme.xml\`** from this folder.

## Step 4: 1-Click Import All ${posts.length} Bilingual SEO Study Articles (30 Seconds)
1. In Blogger Dashboard, go to **Settings → Manage Blog → Import content**.
2. Upload **\`blogger-import-posts.xml\`** and keep **"Automatically publish all imported posts"** checked.
3. All **${posts.length} rich bilingual BPSC study articles** will appear live on your Blogspot site instantly!

## Step 5: Add the 5 Mandatory AdSense Pages (2 Minutes)
In Blogger Dashboard → **Pages → New Page → Switch to HTML View**, create these 5 pages by pasting from \`adsense-pages/\`:
1. **About Us** (\`about-us.html\`)
2. **Privacy Policy** (\`privacy-policy.html\`)
3. **Disclaimer** (\`disclaimer.html\`)
4. **Contact Us** (\`contact-us.html\` — replace the placeholder email with your real email!)
5. **Interactive Practice App** (\`interactive-practice-app.html\` — embeds your live GitHub Pages BPSC app directly inside Blogspot!)

## Step 6: Apply for Google AdSense & Start Earning
1. In Blogger Dashboard, click **Earnings → Connect AdSense** (or apply at \`https://www.google.com/adsense\`).
2. Add your blog to **Google Search Console** and submit \`/sitemap.xml\` so Google indexes all ${posts.length} BPSC articles.
3. Keep posting 2–3 Daily Current Affairs / BPSC PYQ posts per week (you can paste your Current Affairs MCQs directly as Blogspot posts too!).
4. Once approved, paste your AdSense Auto-Ads & ad unit codes into the clearly marked \`<!-- PASTE ... ADSENSE CODE HERE -->\` slots in **Theme → Edit HTML**, and enable **Custom ads.txt** in Blogger **Settings → Monetization**.
`;

  fs.writeFileSync(path.join(OUT_DIR, 'PUBLISH_TO_BLOGSPOT_GUIDE.md'), guideMd, 'utf8');
  console.log(`Generated Blogspot Kit: ${posts.length} SEO bilingual articles in blogger-import-posts.xml + theme XML + ${Object.keys(pages).length} AdSense pages.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
