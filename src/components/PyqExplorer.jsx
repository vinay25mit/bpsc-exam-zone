import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Calendar,
  CheckCircle2,
  ExternalLink,
  Filter,
  Languages,
  Layers,
  Loader2,
  Play,
  Search,
  ShieldCheck,
  Upload,
  X,
} from 'lucide-react';
import {
  CURATED_PYQ_BANK,
  inferExamsForManifestSet,
  inferSubjectIdForManifestSet,
  loadCustomPyqQuestions,
  PYQ_EXAMS,
  PYQ_SUBJECTS,
  PYQ_YEARS,
  saveCustomPyqQuestions,
} from '../data/pyqCatalog';
import { loadQuestionSet } from '../utils/mcqLoader';

const OFFICIAL_PAPERS_STORAGE_KEY = 'bez_official_shift_papers_v1';

function loadImportedOfficialPapers() {
  try {
    const raw = JSON.parse(localStorage.getItem(OFFICIAL_PAPERS_STORAGE_KEY) || '[]');
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

function saveImportedOfficialPapers(papers) {
  try {
    localStorage.setItem(OFFICIAL_PAPERS_STORAGE_KEY, JSON.stringify(papers));
  } catch {
    // ignore quota errors
  }
}

export default function PyqExplorer({ manifest, initialExam = 'all', onBack, onStartCustomDataset }) {
  const [selectedExam, setSelectedExam] = useState(initialExam || 'all');
  const [selectedYear, setSelectedYear] = useState('all');
  const [selectedSubject, setSelectedSubject] = useState('all');
  const [viewMode, setViewMode] = useState('papers'); // 'papers' | 'questions' | 'subject'
  const [searchQuery, setSearchQuery] = useState('');
  const [lang, setLang] = useState('en'); // 'hi' | 'en'
  const [customPyqs, setCustomPyqs] = useState(loadCustomPyqQuestions);
  const [bundledPapers, setBundledPapers] = useState([]);
  const [officialPapers, setOfficialPapers] = useState(loadImportedOfficialPapers);
  const [importNotice, setImportNotice] = useState('');
  const [launchingId, setLaunchingId] = useState('');
  const fileRef = useRef(null);

  useEffect(() => {
    fetch('/data/pyq/official-papers-manifest.json')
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

  // Normalize all verified PYQs so correctAnswer is NEVER undefined
  const allVerifiedPyqs = useMemo(
    () =>
      [...CURATED_PYQ_BANK, ...customPyqs].map((q) => ({
        ...q,
        correctAnswer: String(q.correctAnswer || q.correctOption || q.answer || '').trim().toUpperCase(),
      })),
    [customPyqs],
  );

  // Filter ONLY real verified PYQs (no dummy/synthetic questions)
  const filteredVerified = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allVerifiedPyqs.filter((item) => {
      if (selectedExam !== 'all' && item.exam !== selectedExam) return false;
      if (selectedYear !== 'all' && Number(item.year) !== Number(selectedYear)) return false;
      if (selectedSubject !== 'all' && item.subject !== selectedSubject) return false;
      if (q) {
        const hay = `${item.question} ${item.questionEn || ''} ${Object.values(item.options || {}).join(' ')} ${Object.values(item.optionsEn || {}).join(' ')} ${item.exam} ${item.year} ${item.shift || ''} ${item.subject}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allVerifiedPyqs, selectedExam, selectedYear, selectedSubject, searchQuery]);

  // Filter ONLY real bundled official papers + imported official shift papers (zero fake/assumed papers)
  const filteredOfficialPapers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const combined = [...bundledPapers, ...officialPapers];
    return combined.filter((p) => {
      if (selectedExam !== 'all' && p.exam !== selectedExam) return false;
      if (selectedYear !== 'all' && Number(p.year) !== Number(selectedYear)) return false;
      if (q) {
        const hay = `${p.title} ${p.exam} ${p.year} ${p.shift || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [bundledPapers, officialPapers, selectedExam, selectedYear, searchQuery]);

  const launchOfficialPaper = async (paper) => {
    setLaunchingId(paper.id);
    try {
      let fullPaper = paper;
      if (!Array.isArray(paper.questions) && paper.path) {
        const res = await fetch(`/${String(paper.path).replace(/^\/+/, '')}`);
        if (!res.ok) throw new Error(`Could not load official paper (HTTP ${res.status})`);
        fullPaper = await res.json();
      }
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
      setImportNotice(err?.message || 'Could not load official paper.');
    } finally {
      setLaunchingId('');
    }
  };

  // Subject-wise curated practice sets from existing verified sets (no question count displayed per subject)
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

  const launchSubjectPractice = async (subj) => {
    const id = `pyq-subj-${selectedExam}-${subj.id}`;
    setLaunchingId(id);
    try {
      const chosen = subj.sets.slice(0, 2);
      const loaded = await Promise.all(chosen.map((s) => loadQuestionSet(s).catch(() => ({ questions: [] }))));
      const questions = loaded.flatMap((d) => d.questions || []).map((q) => ({
        ...q,
        correctAnswer: String(q.correctAnswer || q.correctOption || q.answer || '').trim().toUpperCase(),
      }));
      onStartCustomDataset?.({
        id,
        title: `${selectedExamMeta.short} · ${subj.label} Subject Practice`,
        meta: { id, title: `${subj.label} Subject Practice`, questionCount: questions.length },
        questions,
      });
    } finally {
      setLaunchingId('');
    }
  };

  /**
   * Import either:
   * 1) An official shift paper object: { exam, year, shift, title, questions: [...] } (e.g. 150 Qs for BPSC, 100 Qs/shift for SSC/RRB)
   * 2) Or an array of verified PYQ questions
   */
  const handleImportJson = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportNotice('');
    try {
      const parsed = JSON.parse(await file.text());
      const normalizeQ = (q, i, fallbackExam, fallbackYear, fallbackShift) => ({
        id: q.id || `imported-pyq-${Date.now()}-${i}`,
        exam: String(q.exam || fallbackExam || 'bpsc').toLowerCase(),
        year: Number(q.year || fallbackYear) || 2024,
        shift: q.shift || fallbackShift || '',
        subject: String(q.subject || 'history').toLowerCase(),
        question: q.question,
        questionEn: q.questionEn || '',
        options: q.options,
        optionsEn: q.optionsEn || null,
        correctAnswer: String(q.correctAnswer || q.correctOption || q.answer || '').trim().toUpperCase().slice(0, 1),
        hindiExplanation: q.hindiExplanation || q.explanation || '',
        explanationEn: q.explanationEn || '',
      });

      if (!Array.isArray(parsed) && Array.isArray(parsed?.questions)) {
        const exam = String(parsed.exam || (selectedExam === 'all' ? 'bpsc' : selectedExam)).toLowerCase();
        const year = Number(parsed.year) || 2024;
        const shift = parsed.shift || 'Full Paper';
        const validQs = parsed.questions
          .filter((q) => q?.question && q?.options && (q.correctAnswer || q.correctOption || q.answer))
          .map((q, i) => normalizeQ(q, i, exam, year, shift));
        if (!validQs.length) {
          setImportNotice('No valid questions found. Each question needs question, options {A,B,C,D}, and correctAnswer.');
        } else {
          const paper = {
            id: `official-${exam}-${year}-${Date.now()}`,
            exam,
            year,
            shift,
            title: parsed.title || `${exam.toUpperCase()} ${year} (${shift})`,
            questionCount: validQs.length,
            questions: validQs,
          };
          const nextPapers = [paper, ...officialPapers];
          saveImportedOfficialPapers(nextPapers);
          setOfficialPapers(nextPapers);
          setViewMode('papers');
          setImportNotice(`✅ Imported official paper "${paper.title}" (${validQs.length} original questions).`);
        }
      } else if (Array.isArray(parsed)) {
        const validQs = parsed
          .filter((q) => q?.question && q?.options && (q.correctAnswer || q.correctOption || q.answer))
          .map((q, i) => normalizeQ(q, i, selectedExam === 'all' ? 'bpsc' : selectedExam, 2024, ''));
        if (!validQs.length) {
          setImportNotice('No valid PYQ objects found in JSON array.');
        } else {
          const merged = [...validQs, ...customPyqs];
          saveCustomPyqQuestions(merged);
          setCustomPyqs(merged);
          setImportNotice(`✅ Imported ${validQs.length} verified PYQs!`);
        }
      } else {
        setImportNotice('Unrecognized JSON format. Upload a paper object { exam, year, shift, questions: [...] } or an array of questions.');
      }
    } catch (err) {
      setImportNotice(`Could not parse JSON file: ${err?.message || 'Invalid JSON'}`);
    }
    e.target.value = '';
  };

  return (
    <section className="ez-home-stack">
      <div className="ez-card" style={{ display: 'grid', gap: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <button type="button" className="ez-btn ez-btn-outline ez-btn-sm" onClick={onBack}>
            <ArrowLeft size={14} /> Back to Home
          </button>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            <button
              type="button"
              className="ez-btn ez-btn-outline ez-btn-sm"
              onClick={() => setLang((l) => (l === 'hi' ? 'en' : 'hi'))}
            >
              <Languages size={14} /> {lang === 'hi' ? 'हिन्दी' : 'English'}
            </button>
            <button
              type="button"
              className="ez-btn ez-btn-primary ez-btn-sm"
              onClick={() => fileRef.current?.click()}
              title="Import authentic shift-wise exam paper JSON (150 Qs for BPSC/UPPSC, 100 Qs/shift for SSC/Railways)"
            >
              <Upload size={14} /> Import Official Shift Paper JSON
            </button>
            <input ref={fileRef} type="file" accept=".json" style={{ display: 'none' }} onChange={handleImportJson} />
          </div>
        </div>

        <div>
          <span className="ez-aqi-pill good">
            <ShieldCheck size={13} /> Authentic PYQ Bank · Zero Dummy / Zero Assumed Papers
          </span>
          <h1 style={{ margin: '8px 0 4px', fontSize: '1.42rem' }}>
            SSC, Railways, BPSC &amp; State PCS PYQ Explorer (2007–2026)
          </h1>
          <p className="ez-muted-copy" style={{ margin: 0, fontSize: '0.85rem' }}>
            Filter by <strong>Exam</strong>, <strong>Year (2007–2026)</strong>, and <strong>Subject</strong>. Only verified original questions and authentic shift-wise papers (e.g., <strong>BPSC: 150 Qs</strong>, <strong>SSC CGL / RRB NTPC: 100 Qs/Shift</strong>, <strong>UPPSC: 150 Qs</strong>) are shown — never synthetic or dummy sets.
          </p>
        </div>

        {importNotice && (
          <div className="ez-greeting-banner correct">{importNotice}</div>
        )}

        {/* SEARCH + YEAR + SUBJECT FILTER BAR */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 8 }}>
          <div className="ez-search-box" style={{ gridColumn: 'span 2', minWidth: 0 }}>
            <Search size={15} />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search exam, year, shift, topic, or question (e.g., Gaya, Article 148, SSC CGL, 2024)…"
            />
            {searchQuery && (
              <button type="button" className="ez-icon-btn" onClick={() => setSearchQuery('')} aria-label="Clear search">
                <X size={14} />
              </button>
            )}
          </div>
          <label className="ez-field" style={{ margin: 0 }}>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              aria-label="Filter by Year"
              style={{ width: '100%', padding: '9px 10px', borderRadius: 10, border: '1px solid var(--border-strong)', background: 'var(--surface-solid)', color: 'var(--text)' }}
            >
              <option value="all">📅 All 20 Years (2007–2026)</option>
              {PYQ_YEARS.map((y) => (
                <option key={y} value={y}>{y} PYQs</option>
              ))}
            </select>
          </label>
          <label className="ez-field" style={{ margin: 0 }}>
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              aria-label="Filter by Subject"
              style={{ width: '100%', padding: '9px 10px', borderRadius: 10, border: '1px solid var(--border-strong)', background: 'var(--surface-solid)', color: 'var(--text)' }}
            >
              {PYQ_SUBJECTS.map((s) => (
                <option key={s.id} value={s.id}>
                  📚 {s.label} ({s.hi})
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* EXAM FILTER PILLS */}
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {PYQ_EXAMS.map((exam) => (
            <button
              key={exam.id}
              type="button"
              className={`ez-btn ez-btn-sm ${selectedExam === exam.id ? 'ez-btn-primary' : 'ez-btn-outline'}`}
              onClick={() => setSelectedExam(exam.id)}
              style={{ borderRadius: 999 }}
            >
              {exam.short}
            </button>
          ))}
        </div>

        {selectedExam !== 'all' && (
          <div style={{ padding: '10px 12px', borderRadius: 12, background: 'var(--surface-soft)', border: '1px solid var(--border)', fontSize: '0.84rem', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
            <span>
              <strong>{selectedExamMeta.label}</strong> · Official Paper Pattern: <strong>{selectedExamMeta.shiftsNote}</strong>
            </span>
            <span className="ez-muted-copy">Only original questions &amp; real shift papers shown</span>
          </div>
        )}

        {/* VIEW MODE TABS */}
        <div className="ez-mp-tabs">
          <button type="button" className={viewMode === 'questions' ? 'active' : ''} onClick={() => setViewMode('questions')}>
            <Filter size={14} /> Verified PYQs ({filteredVerified.length})
          </button>
          <button type="button" className={viewMode === 'papers' ? 'active' : ''} onClick={() => setViewMode('papers')}>
            <Calendar size={14} /> Official Shift Papers ({filteredOfficialPapers.length})
          </button>
          <button type="button" className={viewMode === 'subject' ? 'active' : ''} onClick={() => setViewMode('subject')}>
            <Layers size={14} /> Subject-wise Practice ({subjectCards.length})
          </button>
        </div>
      </div>

      {/* TAB 1: VERIFIED BILINGUAL PYQS */}
      {viewMode === 'questions' && (
        <div className="ez-card" style={{ display: 'grid', gap: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <h2 style={{ margin: 0, fontSize: '1.08rem' }}>
              Verified Bilingual PYQ Questions ({filteredVerified.length})
            </h2>
            {filteredVerified.length > 0 && (
              <button
                type="button"
                className="ez-btn ez-btn-primary ez-btn-sm"
                onClick={() => onStartCustomDataset?.({
                  id: `pyq-filtered-${selectedExam}-${selectedYear}-${selectedSubject}`,
                  title: `${selectedExamMeta.short} Verified PYQ Practice (${filteredVerified.length} Qs)`,
                  meta: { id: 'pyq-filtered', title: 'Verified PYQ Practice', questionCount: filteredVerified.length },
                  questions: filteredVerified.map((q) => ({ ...q, _uid: q.id })),
                })}
              >
                <Play size={13} /> Practice {filteredVerified.length} Verified PYQs as CBT Test
              </button>
            )}
          </div>
          {filteredVerified.length === 0 ? (
            <div style={{ padding: 16, borderRadius: 12, background: 'var(--surface-soft)', border: '1px solid var(--border)' }}>
              <p style={{ margin: '0 0 8px', fontWeight: 600 }}>No verified original PYQs loaded yet for this exact Exam / Year filter.</p>
              <p className="ez-muted-copy" style={{ margin: 0, fontSize: '0.84rem' }}>
                To keep 100% authenticity, we never pad empty years with dummy or assumed questions. Select <strong>All Years</strong> to see verified PYQs, use <strong>Import Official Shift Paper JSON</strong> above to add original shift papers, or switch to <strong>Subject-wise Practice</strong>.
              </p>
            </div>
          ) : (
            <div style={{ display: 'grid', gap: 10 }}>
              {filteredVerified.map((q, idx) => {
                const qText = lang === 'en' && q.questionEn ? q.questionEn : q.question;
                const opts = lang === 'en' && q.optionsEn ? q.optionsEn : q.options;
                const exp = lang === 'en' && q.explanationEn ? q.explanationEn : q.hindiExplanation;
                return (
                  <div key={q.id} style={{ padding: 14, borderRadius: 14, border: '1px solid var(--border)', background: 'var(--surface-soft)' }}>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 6 }}>
                      <span className="ez-ink-pill">#{idx + 1}</span>
                      <span className="ez-aqi-pill good">{q.exam.toUpperCase()} {q.year}{q.shift ? ` · ${q.shift}` : ''}</span>
                      <span className="ez-aqi-pill info">{q.subject}</span>
                    </div>
                    <p style={{ margin: '0 0 8px', fontWeight: 700, fontSize: '0.94rem' }}>{qText}</p>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 6, marginBottom: 8 }}>
                      {['A', 'B', 'C', 'D'].map((k) => {
                        const isCorrect = q.correctAnswer === k;
                        return (
                          <div
                            key={k}
                            style={{
                              padding: '7px 10px',
                              borderRadius: 10,
                              border: `1.5px solid ${isCorrect ? 'var(--emerald)' : 'var(--border)'}`,
                              background: isCorrect ? 'rgba(14,124,58,0.09)' : 'var(--surface-solid)',
                              fontSize: '0.84rem',
                              fontWeight: isCorrect ? 700 : 500,
                              display: 'flex',
                              alignItems: 'center',
                              gap: 6,
                            }}
                          >
                            {isCorrect && <CheckCircle2 size={14} color="#0e7c3a" />}
                            <span><strong>{k}.</strong> {opts?.[k]}</span>
                          </div>
                        );
                      })}
                    </div>
                    {exp && (
                      <p className="ez-muted-copy" style={{ margin: 0, fontSize: '0.8rem' }}>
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

      {/* TAB 2: OFFICIAL FULL SHIFT PAPERS (150 Qs BPSC/UPPSC, 100 Qs/SHIFT SSC/RRB) */}
      {viewMode === 'papers' && (
        <div className="ez-card" style={{ display: 'grid', gap: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <h2 style={{ margin: 0, fontSize: '1.08rem' }}>
              Official Shift-wise Full Papers ({filteredOfficialPapers.length})
            </h2>
            <button type="button" className="ez-btn ez-btn-primary ez-btn-sm" onClick={() => fileRef.current?.click()}>
              <Upload size={13} /> Add Official Paper JSON
            </button>
          </div>
          {filteredOfficialPapers.length === 0 ? (
            <div style={{ padding: 16, borderRadius: 12, background: 'var(--surface-soft)', border: '1px solid var(--border)', display: 'grid', gap: 8 }}>
              <p style={{ margin: 0, fontWeight: 700 }}>No full official shift papers uploaded yet.</p>
              <p className="ez-muted-copy" style={{ margin: 0, fontSize: '0.84rem' }}>
                We strictly refuse to generate dummy or assumed full papers. To practice authentic full shift papers with exact official question counts (<strong>BPSC: 150 Qs</strong>, <strong>UPPSC: 150 Qs</strong>, <strong>SSC CGL / CHSL / RRB NTPC: 100 Qs per shift</strong>), import your official paper JSON file using the button above.
              </p>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 10 }}>
              {filteredOfficialPapers.map((paper) => (
                <div
                  key={paper.id}
                  className="ez-test-row"
                  style={{ flexDirection: 'column', alignItems: 'stretch', gap: 8, padding: 13 }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                    <span className="ez-aqi-pill good">{paper.exam.toUpperCase()}</span>
                    <span className="ez-ink-pill">{paper.year} · {paper.shift}</span>
                  </div>
                  <strong style={{ fontSize: '0.94rem' }}>{paper.title}</strong>
                  <div className="ez-sub-meta">
                    <span><BookOpen size={12} /> {paper.questionCount}{paper.officialCount ? ` / ${paper.officialCount}` : ''} Original Qs</span>
                    <span>Official Final Key</span>
                  </div>
                  {(paper.sourceUrl || paper.answerKeyUrl) && (
                    <div style={{ display: 'flex', gap: 10, fontSize: '0.75rem', flexWrap: 'wrap' }}>
                      {paper.sourceUrl && (
                        <a href={paper.sourceUrl} target="_blank" rel="noreferrer" style={{ color: 'var(--emerald)', display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                          Booklet PDF <ExternalLink size={11} />
                        </a>
                      )}
                      {paper.answerKeyUrl && (
                        <a href={paper.answerKeyUrl} target="_blank" rel="noreferrer" style={{ color: 'var(--emerald)', display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                          Official Key PDF <ExternalLink size={11} />
                        </a>
                      )}
                    </div>
                  )}
                  <button
                    type="button"
                    className="ez-btn ez-btn-primary ez-btn-sm"
                    disabled={launchingId === paper.id}
                    onClick={() => launchOfficialPaper(paper)}
                  >
                    {launchingId === paper.id ? <Loader2 size={13} className="ez-spin" /> : <Play size={13} />}
                    {launchingId === paper.id ? 'Loading Official Paper…' : 'Start Official Paper'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: SUBJECT-WISE PRACTICE (Curated Subject Sets — no question count displayed per subject) */}
      {viewMode === 'subject' && (
        <div className="ez-card" style={{ display: 'grid', gap: 10 }}>
          <h2 style={{ margin: 0, fontSize: '1.08rem' }}>
            Subject-wise Practice — {selectedExamMeta.label}
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 10 }}>
            {subjectCards.map((subj) => {
              const id = `pyq-subj-${selectedExam}-${subj.id}`;
              return (
                <div
                  key={subj.id}
                  className="ez-test-row"
                  style={{ flexDirection: 'column', alignItems: 'stretch', gap: 8, padding: 13 }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <strong>{subj.label}</strong>
                    <span className="ez-aqi-pill good">{subj.setCount} Sets</span>
                  </div>
                  <span className="ez-muted-copy" style={{ fontSize: '0.8rem' }}>{subj.hi}</span>
                  <button
                    type="button"
                    className="ez-btn ez-btn-primary ez-btn-sm"
                    disabled={launchingId === id}
                    onClick={() => launchSubjectPractice(subj)}
                  >
                    {launchingId === id ? <Loader2 size={13} className="ez-spin" /> : <Play size={13} />}
                    Practice {subj.label}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
