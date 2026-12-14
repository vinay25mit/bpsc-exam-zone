import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Calendar,
  CheckCircle2,
  ExternalLink,
  FileCheck2,
  Filter,
  GraduationCap,
  Languages,
  Layers,
  Loader2,
  Play,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  CURATED_PYQ_BANK,
  inferExamsForManifestSet,
  inferSubjectIdForManifestSet,
  PYQ_EXAMS,
  PYQ_SUBJECTS,
  PYQ_YEARS,
} from '../data/pyqCatalog';
import { loadQuestionSet } from '../utils/mcqLoader';

const EXAM_ACCENTS = {
  bpsc: '#0e7c3a',
  ukpsc: '#2563eb',
  mppsc: '#b45309',
  uppsc: '#7c3aed',
  'rpsc-ras': '#be123c',
  'ssc-cgl': '#0f766e',
  'ssc-chsl': '#0284c7',
  'rrb-ntpc': '#c2410c',
};

export default function PyqExplorer({ manifest, initialExam = 'all', onBack, onStartCustomDataset }) {
  const [selectedExam, setSelectedExam] = useState(initialExam || 'all');
  const [selectedYear, setSelectedYear] = useState('all');
  const [selectedSubject, setSelectedSubject] = useState('all');
  const [viewMode, setViewMode] = useState('papers'); // 'papers' | 'questions' | 'subject'
  const [searchQuery, setSearchQuery] = useState('');
  const [lang, setLang] = useState('en'); // 'hi' | 'en'
  const [bundledPapers, setBundledPapers] = useState([]);
  const [launchingId, setLaunchingId] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const base = import.meta.env.BASE_URL || './';
    const normalizedBase = base.endsWith('/') ? base : `${base}/`;
    fetch(`${normalizedBase}data/pyq/official-papers-manifest.json`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (Array.isArray(data?.papers)) setBundledPapers(data.papers);
      })
      .catch(() => {});
  }, []);

  const selectedExamMeta = useMemo(
    () => PYQ_EXAMS.find((e) => e.id === selectedExam) || PYQ_EXAMS[0],
    [selectedExam],
  );

  // Normalize curated verified PYQs
  const allVerifiedPyqs = useMemo(
    () =>
      CURATED_PYQ_BANK.map((q) => ({
        ...q,
        correctAnswer: String(q.correctAnswer || q.correctOption || q.answer || '').trim().toUpperCase(),
      })),
    [],
  );

  const filteredOfficialPapers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return bundledPapers.filter((p) => {
      if (selectedExam !== 'all' && p.exam !== selectedExam) return false;
      if (selectedYear !== 'all' && Number(p.year) !== Number(selectedYear)) return false;
      if (q) {
        const hay = `${p.title} ${p.exam} ${p.year} ${p.shift || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [bundledPapers, selectedExam, selectedYear, searchQuery]);

  const filteredVerified = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allVerifiedPyqs.filter((item) => {
      if (selectedExam !== 'all' && item.exam !== selectedExam) return false;
      if (selectedYear !== 'all' && Number(item.year) !== Number(selectedYear)) return false;
      if (selectedSubject !== 'all' && item.subject !== selectedSubject) return false;
      if (q) {
        const hay = `${item.question} ${item.questionEn || ''} ${Object.values(item.options || {}).join(' ')} ${Object.values(item.optionsEn || {}).join(' ')} ${item.exam} ${item.year} ${item.subject}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allVerifiedPyqs, selectedExam, selectedYear, selectedSubject, searchQuery]);

  // Subject-wise curated practice sets (loads ALL sets in subject so user can practice full subject!)
  const subjectCards = useMemo(() => {
    const sets = manifest?.sets || [];
    return PYQ_SUBJECTS.filter((s) => s.id !== 'all').map((subj) => {
      const setsForSubj = sets.filter((s) => {
        const subjMatch = inferSubjectIdForManifestSet(s) === subj.id;
        const examMatch = selectedExam === 'all' || inferExamsForManifestSet(s).includes(selectedExam);
        return subjMatch && examMatch;
      });
      return {
        ...subj,
        setCount: setsForSubj.length,
        sets: setsForSubj,
      };
    }).filter((c) => {
      const q = searchQuery.trim().toLowerCase();
      if (!q) return c.setCount > 0;
      return `${c.label} ${c.hi}`.toLowerCase().includes(q);
    });
  }, [manifest, selectedExam, searchQuery]);

  const launchOfficialPaper = async (paper) => {
    setLaunchingId(paper.id);
    setErrorMsg('');
    try {
      const base = import.meta.env.BASE_URL || './';
      const normalizedBase = base.endsWith('/') ? base : `${base}/`;
      const res = await fetch(`${normalizedBase}${String(paper.path).replace(/^\/+/, '')}`);
      if (!res.ok) throw new Error(`Could not load official paper (HTTP ${res.status})`);
      const fullPaper = await res.json();
      const questions = (fullPaper.questions || []).map((q, i) => ({
        ...q,
        _uid: q.id || `${paper.id}-q${i + 1}`,
        correctAnswer: String(q.correctAnswer || q.correctOption || q.answer || '').trim().toUpperCase(),
      }));
      onStartCustomDataset?.({
        id: paper.id,
        title: paper.title,
        meta: { id: paper.id, title: paper.title, questionCount: questions.length },
        questions,
      });
    } catch (err) {
      setErrorMsg(err?.message || 'Could not load official paper.');
    } finally {
      setLaunchingId('');
    }
  };

  const launchSubjectPractice = async (subj) => {
    const id = `pyq-subj-${selectedExam}-${subj.id}`;
    setLaunchingId(id);
    setErrorMsg('');
    try {
      const loaded = await Promise.all(subj.sets.map((s) => loadQuestionSet(s).catch(() => ({ questions: [] }))));
      const questions = loaded.flatMap((d) => d.questions || []).map((q) => ({
        ...q,
        correctAnswer: String(q.correctAnswer || q.correctOption || q.answer || '').trim().toUpperCase(),
      }));
      onStartCustomDataset?.({
        id,
        title: `${selectedExamMeta.short} · ${subj.label} Full Subject Practice`,
        meta: { id, title: `${subj.label} Practice`, questionCount: questions.length },
        questions,
      });
    } finally {
      setLaunchingId('');
    }
  };

  const totalOfficialQs = bundledPapers.reduce((acc, p) => acc + (Number(p.questionCount) || 0), 0);

  return (
    <section className="ez-pyq-shell">
      {/* CLEAN EDITORIAL HEADER */}
      <div className="ez-pyq-topbar">
        <button type="button" className="ez-btn ez-btn-outline ez-btn-sm" onClick={onBack}>
          <ArrowLeft size={14} /> Back to Home
        </button>
        <button
          type="button"
          className="ez-btn ez-btn-outline ez-btn-sm"
          onClick={() => setLang((l) => (l === 'hi' ? 'en' : 'hi'))}
        >
          <Languages size={14} /> {lang === 'hi' ? 'हिन्दी' : 'English'}
        </button>
      </div>

      {/* HERO BANNER */}
      <div className="ez-card ez-pyq-hero">
        <div className="ez-pyq-hero-head">
          <div>
            <span className="ez-aqi-pill good">
              <ShieldCheck size={13} /> Official Government Papers · Verified Final Keys
            </span>
            <h1 className="ez-pyq-title">Previous Year Question Papers (PYQ Bank)</h1>
            <p className="ez-muted-copy" style={{ margin: 0, fontSize: '0.86rem' }}>
              Attempt complete original exam papers with official answer keys — zero dummy questions. Filter by exam, year, or subject.
            </p>
          </div>
          <div className="ez-pyq-hero-stats">
            <div className="ez-pyq-stat">
              <strong>{bundledPapers.length}</strong>
              <span>Official Papers</span>
            </div>
            <div className="ez-pyq-stat">
              <strong>{totalOfficialQs.toLocaleString()}</strong>
              <span>Verified PYQs</span>
            </div>
          </div>
        </div>

        {/* HORIZONTAL SCROLLABLE EXAM PILLS */}
        <div className="ez-pyq-exam-strip" role="tablist" aria-label="Filter by Exam">
          {PYQ_EXAMS.map((exam) => {
            const paperCount = exam.id === 'all'
              ? bundledPapers.length
              : bundledPapers.filter((p) => p.exam === exam.id).length;
            const active = selectedExam === exam.id;
            return (
              <button
                key={exam.id}
                type="button"
                role="tab"
                aria-selected={active}
                className={`ez-pyq-exam-pill${active ? ' active' : ''}`}
                onClick={() => setSelectedExam(exam.id)}
              >
                <span>{exam.short}</span>
                {paperCount > 0 && <span className="ez-pyq-pill-badge">{paperCount}</span>}
              </button>
            );
          })}
        </div>

        {/* CLEAN FILTER BAR */}
        <div className="ez-pyq-filters">
          <div className="ez-search-box ez-pyq-search">
            <Search size={15} />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search exam, year, topic, or keyword…"
            />
            {searchQuery && (
              <button type="button" className="ez-icon-btn" onClick={() => setSearchQuery('')} aria-label="Clear search">
                <X size={14} />
              </button>
            )}
          </div>
          <select
            className="ez-pyq-select"
            value={selectedYear}
            onChange={(e) => setSelectedYear(e.target.value)}
            aria-label="Filter by Year"
          >
            <option value="all">All Years (2007–2026)</option>
            {PYQ_YEARS.map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
          <select
            className="ez-pyq-select"
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
            aria-label="Filter by Subject"
          >
            {PYQ_SUBJECTS.map((s) => (
              <option key={s.id} value={s.id}>{s.label}</option>
            ))}
          </select>
        </div>

        {/* SEGMENTED VIEW TABS */}
        <div className="ez-pyq-tabs">
          <button type="button" className={viewMode === 'papers' ? 'active' : ''} onClick={() => setViewMode('papers')}>
            <FileCheck2 size={15} /> Official Papers ({filteredOfficialPapers.length})
          </button>
          <button type="button" className={viewMode === 'subject' ? 'active' : ''} onClick={() => setViewMode('subject')}>
            <Layers size={15} /> Subject Practice ({subjectCards.length})
          </button>
          <button type="button" className={viewMode === 'questions' ? 'active' : ''} onClick={() => setViewMode('questions')}>
            <Filter size={15} /> Quick PYQs ({filteredVerified.length})
          </button>
        </div>
      </div>

      {errorMsg && <div className="ez-greeting-banner wrong">{errorMsg}</div>}

      {/* TAB 1: OFFICIAL FULL PAPERS */}
      {viewMode === 'papers' && (
        <div className="ez-pyq-section">
          {filteredOfficialPapers.length === 0 ? (
            <div className="ez-card ez-pyq-empty">
              <GraduationCap size={28} color="var(--muted)" />
              <strong>No official full paper available for this exact filter yet</strong>
              <p className="ez-muted-copy" style={{ margin: 0, fontSize: '0.84rem', maxWidth: 520 }}>
                Select <strong>All</strong>, <strong>BPSC</strong>, <strong>UKPSC</strong>, or <strong>MPPSC</strong> to attempt verified official papers, or switch to <strong>Subject Practice</strong>.
              </p>
              <button
                type="button"
                className="ez-btn ez-btn-outline ez-btn-sm"
                onClick={() => { setSelectedExam('all'); setSelectedYear('all'); setSearchQuery(''); }}
              >
                Show All {bundledPapers.length} Official Papers
              </button>
            </div>
          ) : (
            <div className="ez-pyq-grid">
              {filteredOfficialPapers.map((paper) => {
                const accent = EXAM_ACCENTS[paper.exam] || '#0e7c3a';
                return (
                  <article key={paper.id} className="ez-card ez-pyq-paper-card" style={{ '--pyq-accent': accent }}>
                    <div className="ez-pyq-card-top">
                      <span className="ez-pyq-exam-tag" style={{ background: `${accent}18`, color: accent }}>
                        {paper.exam.toUpperCase()} · {paper.year}
                      </span>
                      <span className="ez-pyq-shift-tag">{paper.shift}</span>
                    </div>

                    <h3 className="ez-pyq-card-title">{paper.title}</h3>

                    <div className="ez-pyq-card-meta">
                      <span><BookOpen size={13} /> {paper.questionCount} Questions (Full Paper)</span>
                      <span><CheckCircle2 size={13} color={accent} /> Official Final Key</span>
                    </div>

                    <div className="ez-pyq-card-actions">
                      <button
                        type="button"
                        className="ez-btn ez-btn-primary ez-btn-sm"
                        style={{ flex: 1 }}
                        disabled={launchingId === paper.id}
                        onClick={() => launchOfficialPaper(paper)}
                      >
                        {launchingId === paper.id ? <Loader2 size={14} className="ez-spin" /> : <Play size={14} />}
                        {launchingId === paper.id ? 'Loading…' : `Attempt All ${paper.questionCount} Qs`}
                      </button>
                      {paper.sourceUrl && (
                        <a
                          href={paper.sourceUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="ez-btn ez-btn-outline ez-btn-sm"
                          title="Open Official Question Booklet PDF"
                        >
                          PDF <ExternalLink size={12} />
                        </a>
                      )}
                      {paper.answerKeyUrl && (
                        <a
                          href={paper.answerKeyUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="ez-btn ez-btn-outline ez-btn-sm"
                          title="Open Official Final Answer Key PDF"
                        >
                          Key <ExternalLink size={12} />
                        </a>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: SUBJECT-WISE PRACTICE */}
      {viewMode === 'subject' && (
        <div className="ez-pyq-grid">
          {subjectCards.map((subj) => {
            const id = `pyq-subj-${selectedExam}-${subj.id}`;
            return (
              <article key={subj.id} className="ez-card ez-pyq-paper-card" style={{ '--pyq-accent': '#0e7c3a' }}>
                <div className="ez-pyq-card-top">
                  <span className="ez-pyq-exam-tag" style={{ background: 'rgba(14,124,58,0.12)', color: '#0e7c3a' }}>
                    {selectedExamMeta.short}
                  </span>
                  <span className="ez-pyq-shift-tag">{subj.setCount} Sets</span>
                </div>
                <h3 className="ez-pyq-card-title">{subj.label}</h3>
                <p className="ez-muted-copy" style={{ margin: 0, fontSize: '0.82rem' }}>{subj.hi}</p>
                <div className="ez-pyq-card-actions" style={{ marginTop: 4 }}>
                  <button
                    type="button"
                    className="ez-btn ez-btn-primary ez-btn-sm"
                    style={{ width: '100%' }}
                    disabled={launchingId === id}
                    onClick={() => launchSubjectPractice(subj)}
                  >
                    {launchingId === id ? <Loader2 size={14} className="ez-spin" /> : <Play size={14} />}
                    {launchingId === id ? 'Loading Subject…' : `Practice All ${subj.label}`}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* TAB 3: QUICK VERIFIED BILINGUAL PYQS */}
      {viewMode === 'questions' && (
        <div className="ez-card" style={{ display: 'grid', gap: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <h2 style={{ margin: 0, fontSize: '1.06rem' }}>
              Quick Verified Bilingual PYQs ({filteredVerified.length})
            </h2>
            {filteredVerified.length > 0 && (
              <button
                type="button"
                className="ez-btn ez-btn-primary ez-btn-sm"
                onClick={() => onStartCustomDataset?.({
                  id: `pyq-filtered-${selectedExam}-${selectedYear}-${selectedSubject}`,
                  title: `${selectedExamMeta.short} Verified PYQ Test (${filteredVerified.length} Qs)`,
                  meta: { id: 'pyq-filtered', title: 'Verified PYQ Test', questionCount: filteredVerified.length },
                  questions: filteredVerified.map((q) => ({ ...q, _uid: q.id })),
                })}
              >
                <Play size={13} /> Attempt All {filteredVerified.length} Qs as Test
              </button>
            )}
          </div>
          {filteredVerified.length === 0 ? (
            <p className="ez-muted-copy" style={{ margin: 0 }}>
              No quick PYQs match this filter — switch to <strong>Official Papers</strong> or <strong>Subject Practice</strong>.
            </p>
          ) : (
            <div style={{ display: 'grid', gap: 10 }}>
              {filteredVerified.map((q, idx) => {
                const qText = lang === 'en' && q.questionEn ? q.questionEn : q.question;
                const opts = lang === 'en' && q.optionsEn ? q.optionsEn : q.options;
                const exp = lang === 'en' && q.explanationEn ? q.explanationEn : q.hindiExplanation;
                return (
                  <div key={q.id} className="ez-pyq-q-item">
                    <div className="ez-pyq-card-top" style={{ marginBottom: 6 }}>
                      <span className="ez-ink-pill">Q{idx + 1}</span>
                      <span className="ez-aqi-pill good">{q.exam.toUpperCase()} {q.year}</span>
                      <span className="ez-pyq-shift-tag">{q.subject}</span>
                    </div>
                    <p style={{ margin: '0 0 8px', fontWeight: 700, fontSize: '0.94rem', lineHeight: 1.5 }}>{qText}</p>
                    <div className="ez-pyq-opts-grid">
                      {['A', 'B', 'C', 'D'].map((k) => {
                        const isCorrect = q.correctAnswer === k;
                        return (
                          <div key={k} className={`ez-pyq-opt${isCorrect ? ' ok' : ''}`}>
                            {isCorrect && <CheckCircle2 size={14} color="#0e7c3a" />}
                            <span><strong>{k}.</strong> {opts?.[k]}</span>
                          </div>
                        );
                      })}
                    </div>
                    {exp && (
                      <p className="ez-muted-copy" style={{ margin: '8px 0 0', fontSize: '0.8rem', lineHeight: 1.5 }}>
                        <strong>Correct Answer: Option {q.correctAnswer}</strong> — {exp}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
