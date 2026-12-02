import { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Calendar,
  CheckCircle2,
  Filter,
  Languages,
  Layers,
  Loader2,
  Play,
  Search,
  Sparkles,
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
import { createRng, loadQuestionSet, shuffleWithRng } from '../utils/mcqLoader';

export default function PyqExplorer({ manifest, initialExam = 'all', onBack, onStartCustomDataset }) {
  const [selectedExam, setSelectedExam] = useState(initialExam || 'all');
  const [selectedYear, setSelectedYear] = useState('all');
  const [selectedSubject, setSelectedSubject] = useState('all');
  const [viewMode, setViewMode] = useState('year'); // 'year' | 'subject' | 'questions'
  const [showAllPapers, setShowAllPapers] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [lang, setLang] = useState('en'); // 'hi' | 'en'
  const [customPyqs, setCustomPyqs] = useState(loadCustomPyqQuestions);
  const [importNotice, setImportNotice] = useState('');
  const [launchingId, setLaunchingId] = useState('');
  const fileRef = useRef(null);

  const allCuratedPyqs = useMemo(
    () => [...CURATED_PYQ_BANK, ...customPyqs],
    [customPyqs],
  );

  // Filter curated bilingual PYQs by exam, year, subject, and search text
  const filteredCurated = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allCuratedPyqs.filter((item) => {
      if (selectedExam !== 'all' && item.exam !== selectedExam) return false;
      if (selectedYear !== 'all' && Number(item.year) !== Number(selectedYear)) return false;
      if (selectedSubject !== 'all' && item.subject !== selectedSubject) return false;
      if (q) {
        const hay = `${item.question} ${item.questionEn || ''} ${Object.values(item.options || {}).join(' ')} ${Object.values(item.optionsEn || {}).join(' ')} ${item.exam} ${item.year} ${item.subject}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allCuratedPyqs, selectedExam, selectedYear, selectedSubject, searchQuery]);

  // Filter manifest sets (5,450 real questions) matching exam, subject, and search
  const matchingManifestSets = useMemo(() => {
    const sets = manifest?.sets || [];
    const q = searchQuery.trim().toLowerCase();
    return sets.filter((s) => {
      const exams = inferExamsForManifestSet(s);
      const subj = inferSubjectIdForManifestSet(s);
      if (selectedExam !== 'all' && !exams.includes(selectedExam)) return false;
      if (selectedSubject !== 'all' && subj !== selectedSubject) return false;
      if (q) {
        const hay = `${s.title} ${s.subject || ''} ${s.topic || ''} ${s.categoryLabel || ''} ${exams.join(' ')} ${subj}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [manifest, selectedExam, selectedSubject, searchQuery]);

  // Build Year-wise Exam Practice Papers (e.g. SSC CGL 2024, RRB NTPC 2024, BPSC 2024, UPPSC 2024...)
  const yearWisePapers = useMemo(() => {
    const examsToShow = selectedExam === 'all'
      ? PYQ_EXAMS.filter((e) => e.id !== 'all')
      : PYQ_EXAMS.filter((e) => e.id === selectedExam);
    const yearsToShow = selectedYear === 'all'
      ? PYQ_YEARS
      : [Number(selectedYear)];

    const papers = [];
    for (const exam of examsToShow) {
      for (const year of yearsToShow) {
        const curatedCount = allCuratedPyqs.filter(
          (p) => p.exam === exam.id && Number(p.year) === year && (selectedSubject === 'all' || p.subject === selectedSubject),
        ).length;
        const paperTitle = `${exam.label} ${year} PYQ Practice Set`;
        const q = searchQuery.trim().toLowerCase();
        if (q && !paperTitle.toLowerCase().includes(q) && !exam.category.toLowerCase().includes(q)) {
          continue;
        }
        papers.push({
          id: `pyq-paper-${exam.id}-${year}-${selectedSubject}`,
          examId: exam.id,
          examLabel: exam.label,
          examCategory: exam.category,
          year,
          curatedCount,
          totalPool: matchingManifestSets.length,
          title: paperTitle,
        });
      }
    }
    return papers;
  }, [selectedExam, selectedYear, selectedSubject, allCuratedPyqs, matchingManifestSets.length, searchQuery]);

  // Build Subject-wise summary cards for the currently selected Exam
  const subjectCards = useMemo(() => {
    const sets = manifest?.sets || [];
    return PYQ_SUBJECTS.filter((s) => s.id !== 'all').map((subj) => {
      const setsForSubj = sets.filter((s) => {
        const subjMatch = inferSubjectIdForManifestSet(s) === subj.id;
        const examMatch = selectedExam === 'all' || inferExamsForManifestSet(s).includes(selectedExam);
        return subjMatch && examMatch;
      });
      const curatedForSubj = allCuratedPyqs.filter(
        (p) => p.subject === subj.id && (selectedExam === 'all' || p.exam === selectedExam),
      );
      const qCount = setsForSubj.reduce((acc, s) => acc + (Number(s.questionCount) || 20), 0) + curatedForSubj.length;
      return {
        ...subj,
        setCount: setsForSubj.length,
        questionCount: qCount,
        sets: setsForSubj,
        curated: curatedForSubj,
      };
    }).filter((c) => {
      const q = searchQuery.trim().toLowerCase();
      if (!q) return c.questionCount > 0;
      return `${c.label} ${c.hi}`.toLowerCase().includes(q);
    });
  }, [manifest, selectedExam, allCuratedPyqs, searchQuery]);

  // Launch a real CBT Mock Test for any Exam + Year + Subject combination
  const launchPyqPaper = async ({ id, title, examId, year, subjectId = selectedSubject }) => {
    setLaunchingId(id);
    try {
      // 1. Start with matching native bilingual curated PYQs
      const directPyqs = allCuratedPyqs.filter(
        (p) =>
          (examId === 'all' || p.exam === examId) &&
          (year === 'all' || Number(p.year) === Number(year)) &&
          (subjectId === 'all' || p.subject === subjectId),
      );
      const relatedPyqs = allCuratedPyqs.filter(
        (p) =>
          !directPyqs.includes(p) &&
          (examId === 'all' || p.exam === examId) &&
          (subjectId === 'all' || p.subject === subjectId),
      );

      // 2. Pull matching questions from the 5,450-question manifest deterministically per exam+year+subject
      const candidateSets = (manifest?.sets || []).filter((s) => {
        const examOk = examId === 'all' || inferExamsForManifestSet(s).includes(examId);
        const subjOk = subjectId === 'all' || inferSubjectIdForManifestSet(s) === subjectId;
        return examOk && subjOk;
      });
      const rng = createRng(`${examId}-${year}-${subjectId}`);
      const chosenSets = shuffleWithRng(candidateSets.length ? candidateSets : (manifest?.sets || []), rng).slice(0, 3);
      const loadedSets = await Promise.all(chosenSets.map((s) => loadQuestionSet(s).catch(() => ({ questions: [] }))));
      const poolQs = shuffleWithRng(loadedSets.flatMap((d) => d.questions || []), rng);

      const combined = [
        ...directPyqs.map((q) => ({ ...q, _uid: q.id })),
        ...relatedPyqs.map((q) => ({ ...q, _uid: q.id })),
        ...poolQs,
      ].slice(0, 30);

      onStartCustomDataset?.({
        id,
        title,
        meta: { id, title, questionCount: combined.length },
        questions: combined,
      });
    } finally {
      setLaunchingId('');
    }
  };

  // Import custom user JSON PYQ packs (scales seamlessly to large local PYQ banks)
  const handleImportJson = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportNotice('');
    try {
      const parsed = JSON.parse(await file.text());
      const arr = Array.isArray(parsed) ? parsed : Array.isArray(parsed?.questions) ? parsed.questions : [];
      const valid = arr
        .filter((q) => q?.question && q?.options && q?.correctOption)
        .map((q, i) => ({
          id: q.id || `custom-pyq-${Date.now()}-${i}`,
          exam: String(q.exam || selectedExam === 'all' ? 'bpsc' : selectedExam).toLowerCase(),
          year: Number(q.year) || 2024,
          subject: String(q.subject || 'history').toLowerCase(),
          question: q.question,
          questionEn: q.questionEn || '',
          options: q.options,
          optionsEn: q.optionsEn || null,
          correctOption: String(q.correctOption).toUpperCase().slice(0, 1),
          hindiExplanation: q.hindiExplanation || q.explanation || '',
          explanationEn: q.explanationEn || '',
        }));
      if (!valid.length) {
        setImportNotice('No valid MCQ objects found. Expected JSON array with question, options {A,B,C,D}, correctOption.');
      } else {
        const merged = [...valid, ...customPyqs];
        saveCustomPyqQuestions(merged);
        setCustomPyqs(merged);
        setImportNotice(`✅ Imported ${valid.length} PYQs into your local PYQ Bank!`);
      }
    } catch (err) {
      setImportNotice(`Could not parse JSON file: ${err?.message || 'Invalid JSON'}`);
    }
    e.target.value = '';
  };

  const totalBankCount = (manifest?.totalQuestions || 5450) + allCuratedPyqs.length;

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
              className="ez-btn ez-btn-outline ez-btn-sm"
              onClick={() => fileRef.current?.click()}
              title="Import your own JSON PYQ bank (SSC, Railways, State PCS)"
            >
              <Upload size={14} /> Import PYQ JSON
            </button>
            <input ref={fileRef} type="file" accept=".json" style={{ display: 'none' }} onChange={handleImportJson} />
          </div>
        </div>

        <div>
          <span className="ez-aqi-pill good">
            <Sparkles size={13} /> Last 20 Years PYQ Explorer (2007–2026)
          </span>
          <h1 style={{ margin: '8px 0 4px', fontSize: '1.45rem' }}>
            SSC, Railways, BPSC &amp; State PCS PYQ Bank (2007–2026)
          </h1>
          <p className="ez-muted-copy" style={{ margin: 0, fontSize: '0.86rem' }}>
            Filter previous-year &amp; exam-pattern questions by <strong>Exam</strong>, <strong>Year (Last 20 Years: 2007–2026)</strong>, and <strong>Subject</strong> — with instant search and accurate Hindi/English proper-noun translations.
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
              placeholder="Search exam, year, topic, or question (e.g., SSC CGL, Gaya, Article 148, 2024)…"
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

        {/* VIEW MODE TABS */}
        <div className="ez-mp-tabs">
          <button type="button" className={viewMode === 'year' ? 'active' : ''} onClick={() => setViewMode('year')}>
            <Calendar size={14} /> Year-wise Papers ({yearWisePapers.length})
          </button>
          <button type="button" className={viewMode === 'subject' ? 'active' : ''} onClick={() => setViewMode('subject')}>
            <Layers size={14} /> Subject-wise ({subjectCards.length})
          </button>
          <button type="button" className={viewMode === 'questions' ? 'active' : ''} onClick={() => setViewMode('questions')}>
            <Filter size={14} /> Browse Bilingual PYQs ({filteredCurated.length})
          </button>
        </div>
      </div>

      {/* TAB 1: YEAR-WISE PAPERS */}
      {viewMode === 'year' && (
        <div className="ez-card" style={{ display: 'grid', gap: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <h2 style={{ margin: 0, fontSize: '1.08rem' }}>
              Year-wise PYQ Practice Sets ({yearWisePapers.length})
            </h2>
            <span className="ez-muted-copy" style={{ fontSize: '0.8rem' }}>
              Click any Exam × Year card to start a 30-Q Bilingual CBT Mock Test
            </span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 10 }}>
            {(showAllPapers || selectedExam !== 'all' ? yearWisePapers : yearWisePapers.slice(0, 40)).map((paper) => (
              <div
                key={paper.id}
                className="ez-test-row"
                style={{ flexDirection: 'column', alignItems: 'stretch', gap: 8, padding: 13 }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                  <span className="ez-aqi-pill good">{paper.examCategory}</span>
                  <span className="ez-ink-pill">{paper.year}</span>
                </div>
                <strong style={{ fontSize: '0.94rem' }}>{paper.title}</strong>
                <div className="ez-sub-meta">
                  <span><BookOpen size={12} /> 30 Qs (Bilingual)</span>
                  <span>हिन्दी / EN</span>
                </div>
                <button
                  type="button"
                  className="ez-btn ez-btn-primary ez-btn-sm"
                  disabled={launchingId === paper.id}
                  onClick={() => launchPyqPaper({
                    id: paper.id,
                    title: paper.title,
                    examId: paper.examId,
                    year: paper.year,
                  })}
                >
                  {launchingId === paper.id ? <Loader2 size={13} className="ez-spin" /> : <Play size={13} />}
                  {launchingId === paper.id ? 'Preparing PYQ Set…' : 'Start PYQ Test'}
                </button>
              </div>
            ))}
          </div>
          {selectedExam === 'all' && !showAllPapers && yearWisePapers.length > 40 && (
            <button
              type="button"
              className="ez-btn ez-btn-outline"
              onClick={() => setShowAllPapers(true)}
            >
              Show All {yearWisePapers.length} Year-wise Papers (2007–2026)
            </button>
          )}
        </div>
      )}

      {/* TAB 2: SUBJECT-WISE PYQs */}
      {viewMode === 'subject' && (
        <div className="ez-card" style={{ display: 'grid', gap: 10 }}>
          <h2 style={{ margin: 0, fontSize: '1.08rem' }}>
            Subject-wise PYQ Practice — {PYQ_EXAMS.find((e) => e.id === selectedExam)?.label}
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
                  <span className="ez-muted-copy" style={{ fontSize: '0.8rem' }}>{subj.hi} · 2007–2026 PYQ Practice</span>
                  <button
                    type="button"
                    className="ez-btn ez-btn-primary ez-btn-sm"
                    disabled={launchingId === id}
                    onClick={() => launchPyqPaper({
                      id,
                      title: `${PYQ_EXAMS.find((e) => e.id === selectedExam)?.short || 'All'} · ${subj.label} PYQ Practice`,
                      examId: selectedExam,
                      year: selectedYear,
                      subjectId: subj.id,
                    })}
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

      {/* TAB 3: DIRECT BILINGUAL PYQ BROWSER */}
      {viewMode === 'questions' && (
        <div className="ez-card" style={{ display: 'grid', gap: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <h2 style={{ margin: 0, fontSize: '1.08rem' }}>
              Verified Bilingual PYQ Questions ({filteredCurated.length})
            </h2>
            {filteredCurated.length > 0 && (
              <button
                type="button"
                className="ez-btn ez-btn-primary ez-btn-sm"
                onClick={() => onStartCustomDataset?.({
                  id: `pyq-filtered-${selectedExam}-${selectedYear}-${selectedSubject}`,
                  title: `Filtered PYQ Practice (${filteredCurated.length} Qs)`,
                  meta: { id: 'pyq-filtered', title: 'Filtered PYQ Practice', questionCount: filteredCurated.length },
                  questions: filteredCurated.map((q) => ({ ...q, _uid: q.id })),
                })}
              >
                <Play size={13} /> Practice All {filteredCurated.length} as CBT Test
              </button>
            )}
          </div>
          {filteredCurated.length === 0 ? (
            <p className="ez-muted-copy">No direct bilingual PYQs match this filter — switch to Year-wise or Subject-wise tab to practice from the full 5,450+ question bank.</p>
          ) : (
            <div style={{ display: 'grid', gap: 10 }}>
              {filteredCurated.map((q, idx) => {
                const qText = lang === 'en' && q.questionEn ? q.questionEn : q.question;
                const opts = lang === 'en' && q.optionsEn ? q.optionsEn : q.options;
                const exp = lang === 'en' && q.explanationEn ? q.explanationEn : q.hindiExplanation;
                return (
                  <div key={q.id} style={{ padding: 14, borderRadius: 14, border: '1px solid var(--border)', background: 'var(--surface-soft)' }}>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 6 }}>
                      <span className="ez-ink-pill">#{idx + 1}</span>
                      <span className="ez-aqi-pill good">{q.exam.toUpperCase()} {q.year}</span>
                      <span className="ez-aqi-pill info">{q.subject}</span>
                    </div>
                    <p style={{ margin: '0 0 8px', fontWeight: 700, fontSize: '0.94rem' }}>{qText}</p>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 6, marginBottom: 8 }}>
                      {['A', 'B', 'C', 'D'].map((k) => {
                        const isCorrect = q.correctOption === k;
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
                        <strong>Explanation:</strong> {exp}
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
