import { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  CheckCircle2,
  ClipboardCheck,
  Download,
  HelpCircle,
  Languages,
  Printer,
  Search,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { StudentResultEntry } from '../types/quiz';
import { getTextDir, hasRtlText } from '../utils/rtl';
import {
  buildSampleTeacherResults,
  exportResultsToCsv,
  formatResultDate,
  formatTimeTaken,
  parseBulkResultInput,
} from '../utils/teacherResults';

type SortField = 'date' | 'score' | 'name';
type SortDirection = 'asc' | 'desc';

interface TeacherResultsPageProps {
  results: StudentResultEntry[];
  externalNotice?: { type: 'success' | 'error'; message: string } | null;
  onDismissExternalNotice?: () => void;
  onImportResults: (entries: StudentResultEntry[]) => {
    addedCount: number;
    duplicateCount: number;
  };
  onRemoveResult: (id: string) => void;
  onClearAll: () => void;
}

export function TeacherResultsPage({
  results,
  externalNotice,
  onDismissExternalNotice,
  onImportResults,
  onRemoveResult,
  onClearAll,
}: TeacherResultsPageProps) {
  const [rawInput, setRawInput] = useState('');
  const [instructionLang, setInstructionLang] = useState<'en' | 'ur'>('en');
  const [searchQuery, setSearchQuery] = useState('');
  const [importFeedback, setImportFeedback] = useState<{
    type: 'success' | 'warning' | 'error';
    message: string;
  } | null>(null);
  const [sortField, setSortField] = useState<SortField>('date');
  const [sortDir, setSortDir] = useState<SortDirection>('desc');
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  const sortedResults = useMemo(() => {
    const copy = [...results];
    copy.sort((a, b) => {
      let cmp = 0;
      if (sortField === 'score') {
        cmp = a.percentage - b.percentage;
        if (cmp === 0) cmp = a.score - b.score;
        if (cmp === 0) cmp = a.timeTakenSec - b.timeTakenSec;
      } else if (sortField === 'name') {
        cmp = a.name.localeCompare(b.name, undefined, { sensitivity: 'base' });
        if (cmp === 0) cmp = b.percentage - a.percentage;
      } else {
        cmp = new Date(a.date).getTime() - new Date(b.date).getTime();
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });
    return copy;
  }, [results, sortField, sortDir]);

  const filteredResults = useMemo(() => {
    const needle = searchQuery.trim().toLowerCase();
    if (!needle) return sortedResults;
    return sortedResults.filter(
      (row) =>
        row.name.toLowerCase().includes(needle) ||
        row.studentClass.toLowerCase().includes(needle)
    );
  }, [sortedResults, searchQuery]);

  const overallAverage = useMemo(() => {
    if (results.length === 0) return 0;
    const sum = results.reduce((acc, r) => acc + r.percentage, 0);
    return Math.round(sum / results.length);
  }, [results]);

  const filteredAverage = useMemo(() => {
    if (filteredResults.length === 0) return 0;
    const sum = filteredResults.reduce((acc, r) => acc + r.percentage, 0);
    return Math.round(sum / filteredResults.length);
  }, [filteredResults]);

  const sampleCount = useMemo(
    () => results.filter((r) => r.isSample).length,
    [results]
  );

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir(field === 'name' ? 'asc' : 'desc');
    }
  };

  const handleImport = () => {
    if (!rawInput.trim()) {
      setImportFeedback({
        type: 'error',
        message: 'Paste at least one student Result Code or Result Link first.',
      });
      return;
    }

    const { valid, invalidTokens } = parseBulkResultInput(rawInput);

    if (valid.length === 0) {
      setImportFeedback({
        type: 'error',
        message: `Could not read ${invalidTokens.length === 1 ? 'that code or link' : `those ${invalidTokens.length} codes/links`}. Make sure each item is a complete QS1 result code or QuizSun result URL.`,
      });
      return;
    }

    const { addedCount, duplicateCount } = onImportResults(valid);
    setConfirmClearAll(false);

    if (invalidTokens.length > 0) {
      setImportFeedback({
        type: 'warning',
        message: `Imported ${addedCount} new ${addedCount === 1 ? 'result' : 'results'}${duplicateCount > 0 ? ` (${duplicateCount} already saved)` : ''}. ${invalidTokens.length} invalid ${invalidTokens.length === 1 ? 'entry was' : 'entries were'} skipped.`,
      });
      setRawInput('');
      return;
    }

    if (addedCount === 0 && duplicateCount > 0) {
      setImportFeedback({
        type: 'warning',
        message: `All ${duplicateCount} pasted ${duplicateCount === 1 ? 'result is' : 'results are'} already in your table.`,
      });
      setRawInput('');
      return;
    }

    setImportFeedback({
      type: 'success',
      message: `Imported ${addedCount} new ${addedCount === 1 ? 'result' : 'results'}${duplicateCount > 0 ? ` (${duplicateCount} duplicate skipped)` : ''}.`,
    });
    setRawInput('');
  };

  const handleLoadSampleResults = () => {
    const samples = buildSampleTeacherResults();
    const { addedCount } = onImportResults(samples);
    setConfirmClearAll(false);
    setSearchQuery('');
    setImportFeedback({
      type: addedCount > 0 ? 'success' : 'warning',
      message:
        addedCount > 0
          ? `Loaded ${addedCount} SAMPLE student ${addedCount === 1 ? 'row' : 'rows'} for preview. You can remove individual rows or use Clear All anytime.`
          : 'All 3 SAMPLE demo rows are already loaded in your table.',
    });
  };

  const handleExportCsv = () => {
    if (filteredResults.length === 0) return;
    const csv = exportResultsToCsv(filteredResults);
    const blob = new Blob(['\uFEFF' + csv], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const dateSlug = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.download = `quizsun-teacher-results-${dateSlug}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const renderSortIcon = (field: SortField) => {
    if (sortField !== field) {
      return <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />;
    }
    return sortDir === 'asc' ? (
      <ArrowUp className="w-3.5 h-3.5 text-blue-600" aria-hidden="true" />
    ) : (
      <ArrowDown className="w-3.5 h-3.5 text-blue-600" aria-hidden="true" />
    );
  };

  const isFiltered = searchQuery.trim().length > 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6 pb-24 md:pb-14">
      {/* Page Header */}
      <div className="space-y-1.5 no-print">
        <div className="flex items-center gap-2 text-sm font-bold text-blue-600">
          <ClipboardCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Teacher Results · Saved Locally</span>
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900">
          Collect &amp; Review Student Results
        </h1>
        <p className="text-slate-600 text-base max-w-3xl">
          No server or login needed. Paste student Result Codes or Links from
          WhatsApp, SMS, or classroom chat—everything saves in your browser so
          you can search, sort, print, or export CSV anytime.
        </p>
      </div>

      {/* Short Teacher Instructions (English + Urdu / RTL toggle) */}
      <section
        aria-labelledby="teacher-guide-heading"
        className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 space-y-4 shadow-sm no-print"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-blue-600 shrink-0" aria-hidden="true" />
            <h2
              id="teacher-guide-heading"
              dir={instructionLang === 'ur' ? 'rtl' : 'ltr'}
              className="font-display text-lg font-bold text-slate-900"
            >
              {instructionLang === 'ur'
                ? 'اساتذہ کے لیے مختصر رہنمائی'
                : 'Quick Guide for Teachers (3 Simple Steps)'}
            </h2>
          </div>

          <button
            type="button"
            onClick={() =>
              setInstructionLang((prev) => (prev === 'en' ? 'ur' : 'en'))
            }
            aria-pressed={instructionLang === 'ur'}
            aria-label={
              instructionLang === 'en'
                ? 'Switch teacher instructions to Urdu'
                : 'Switch teacher instructions to English'
            }
            className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[44px] rounded-xl bg-slate-100 text-slate-800 text-xs font-bold hover:bg-slate-200 transition-colors motion-reduce:transition-none cursor-pointer whitespace-nowrap"
          >
            <Languages className="w-4 h-4 text-blue-600 shrink-0" aria-hidden="true" />
            <span>
              {instructionLang === 'en' ? 'اردو میں پڑھیں' : 'Read in English'}
            </span>
          </button>
        </div>

        {instructionLang === 'en' ? (
          <ol className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm text-slate-700">
            <li className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-1">
              <p className="font-bold text-slate-900">
                1. Share a Quiz Link
              </p>
              <p className="text-slate-600">
                Open any quiz and tap Share to send its link or QR code.
                Students enter their name &amp; class before starting.
              </p>
            </li>
            <li className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-1">
              <p className="font-bold text-slate-900">
                2. Students Send Result Code
              </p>
              <p className="text-slate-600">
                On finish, students tap <strong>Copy Code</strong> (starts with{' '}
                <code className="font-mono text-xs bg-white px-1 py-0.5 rounded border border-slate-200">
                  QS1.
                </code>
                ) or <strong>Copy Link</strong> and message it to you.
              </p>
            </li>
            <li className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-1">
              <p className="font-bold text-slate-900">
                3. Paste &amp; Import Below
              </p>
              <p className="text-slate-600">
                Paste one or many codes/links in the box below and click{' '}
                <strong>Import Results</strong>, or open a student&apos;s Result
                Link directly.
              </p>
            </li>
          </ol>
        ) : (
          <ol
            dir="rtl"
            className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm text-slate-700 text-right leading-relaxed"
          >
            <li className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-1">
              <p className="font-bold text-slate-900">
                ١۔ کوئز لنک یا کیو آر کوڈ شیئر کریں
              </p>
              <p className="text-slate-600">
                کسی بھی کوئز کا لنک یا کیو آر کوڈ طلبہ کو بھیجیں۔ کوئز شروع
                کرنے سے پہلے طالب علم اپنا نام اور جماعت درج کرے گا۔
              </p>
            </li>
            <li className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-1">
              <p className="font-bold text-slate-900">
                ٢۔ طالب علم رزلٹ کوڈ یا لنک بھیجے گا
              </p>
              <p className="text-slate-600">
                کوئز مکمل ہونے پر طالب علم <strong>Copy Code</strong> (
                <bdi dir="ltr">
                  <code className="font-mono text-xs bg-white px-1 py-0.5 rounded border border-slate-200">
                    QS1.
                  </code>
                </bdi>
                ) یا <strong>Copy Link</strong> دبا کر آپ کو واٹس ایپ یا چیٹ
                پر بھیج سکتا ہے۔
              </p>
            </li>
            <li className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-1">
              <p className="font-bold text-slate-900">
                ٣۔ نیچے پیسٹ کر کے امپورٹ کریں
              </p>
              <p className="text-slate-600">
                ایک یا زیادہ کوڈز یا لنکس نیچے باکس میں پیسٹ کریں اور{' '}
                <bdi dir="ltr">
                  <strong>Import Results</strong>
                </bdi>{' '}
                پر کلک کریں، یا رزلٹ لنک براہِ راست کھولیں۔
              </p>
            </li>
          </ol>
        )}
      </section>

      {/* Auto-import Notice Banner (from Result Link hash) */}
      {externalNotice && (
        <div
          role={externalNotice.type === 'error' ? 'alert' : 'status'}
          className={`rounded-2xl border px-5 py-4 flex items-center justify-between gap-4 text-sm font-semibold no-print ${
            externalNotice.type === 'error'
              ? 'border-amber-300 bg-amber-50 text-amber-950'
              : 'border-emerald-300 bg-emerald-50 text-emerald-950'
          }`}
        >
          <div className="flex items-center gap-3">
            {externalNotice.type === 'error' ? (
              <AlertCircle
                className="w-5 h-5 text-amber-600 shrink-0"
                aria-hidden="true"
              />
            ) : (
              <CheckCircle2
                className="w-5 h-5 text-emerald-600 shrink-0"
                aria-hidden="true"
              />
            )}
            <span>{externalNotice.message}</span>
          </div>
          {onDismissExternalNotice && (
            <button
              type="button"
              onClick={onDismissExternalNotice}
              aria-label="Dismiss notice"
              className="w-10 h-10 rounded-xl flex items-center justify-center hover:bg-black/5 cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>
      )}

      {/* Paste & Import Card */}
      <section
        aria-labelledby="import-results-heading"
        className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-4 shadow-sm no-print"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2
              id="import-results-heading"
              className="font-display text-xl font-bold text-slate-900"
            >
              Paste Student Result Codes or Links
            </h2>
            <p className="text-sm text-slate-600">
              Paste one or many results at once — separated by new lines,
              spaces, or commas.
            </p>
          </div>
        </div>

        <label htmlFor="teacher-paste-input" className="sr-only">
          Paste student result codes or links
        </label>
        <textarea
          id="teacher-paste-input"
          rows={4}
          dir="auto"
          value={rawInput}
          onChange={(e) => {
            setRawInput(e.target.value);
            if (importFeedback) setImportFeedback(null);
          }}
          placeholder="Paste QS1.... codes or https://.../quizsun/#/teacher-results?r=... links here (one per line)"
          className="w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 font-mono text-xs sm:text-sm text-slate-900 placeholder:text-slate-500 focus:bg-white focus:border-blue-600"
        />

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleImport}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-2xl bg-blue-600 text-white text-sm font-bold hover:bg-blue-700 active:scale-[0.98] motion-reduce:active:scale-100 motion-reduce:transition-none transition-all shadow-sm cursor-pointer whitespace-nowrap"
          >
            <Upload className="w-4 h-4" aria-hidden="true" />
            <span>Import Results</span>
          </button>

          <button
            type="button"
            onClick={handleLoadSampleResults}
            className="inline-flex items-center justify-center gap-2 px-4 py-3 min-h-[44px] rounded-2xl bg-amber-100 text-amber-950 border border-amber-200 text-sm font-bold hover:bg-amber-200 active:scale-[0.98] motion-reduce:active:scale-100 motion-reduce:transition-none transition-all cursor-pointer whitespace-nowrap"
          >
            <Sparkles className="w-4 h-4 text-amber-700" aria-hidden="true" />
            <span>Load sample results</span>
          </button>

          {rawInput.trim().length > 0 && (
            <button
              type="button"
              onClick={() => {
                setRawInput('');
                setImportFeedback(null);
              }}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-3 min-h-[44px] rounded-2xl bg-slate-100 text-slate-700 text-sm font-bold hover:bg-slate-200 transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>Clear Input</span>
            </button>
          )}
        </div>

        {importFeedback && (
          <div
            role={importFeedback.type === 'error' ? 'alert' : 'status'}
            className={`rounded-2xl border px-4 py-3 text-sm font-semibold flex items-center gap-2.5 ${
              importFeedback.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : importFeedback.type === 'warning'
                  ? 'bg-amber-50 border-amber-200 text-amber-950'
                  : 'bg-rose-50 border-rose-200 text-rose-900'
            }`}
          >
            {importFeedback.type === 'success' ? (
              <CheckCircle2
                className="w-4 h-4 text-emerald-600 shrink-0"
                aria-hidden="true"
              />
            ) : (
              <AlertCircle
                className={`w-4 h-4 shrink-0 ${
                  importFeedback.type === 'warning'
                    ? 'text-amber-600'
                    : 'text-rose-600'
                }`}
                aria-hidden="true"
              />
            )}
            <span>{importFeedback.message}</span>
          </div>
        )}
      </section>

      {/* Results Table Card */}
      <section
        aria-labelledby="imported-table-heading"
        className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-5 shadow-sm print-card"
      >
        {/* Print-only title */}
        <div className="hidden print:block border-b border-slate-200 pb-4">
          <h2 className="font-display text-2xl font-extrabold text-slate-900">
            QuizSun — Teacher Results Summary
          </h2>
          <p className="text-sm text-slate-600 tabular-nums mt-1">
            {filteredResults.length}{' '}
            {filteredResults.length === 1 ? 'Student' : 'Students'} · Average
            Score: {filteredAverage}%
            {isFiltered ? ` (Filtered from ${results.length})` : ''} · Printed{' '}
            {new Date().toLocaleDateString()}
          </p>
        </div>

        {/* Summary & Controls Header */}
        <div className="space-y-4 no-print">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <h2
                id="imported-table-heading"
                className="font-display text-xl font-bold text-slate-900"
              >
                Imported Student Results
              </h2>
              <p className="text-sm text-slate-600">
                {results.length === 0
                  ? 'No student results imported yet.'
                  : sampleCount > 0
                    ? `Includes ${sampleCount} SAMPLE demo ${sampleCount === 1 ? 'row' : 'rows'} you can clear anytime.`
                    : 'Saved locally in this browser.'}
              </p>
            </div>

            {/* Count Summary Strip */}
            <div className="grid grid-cols-2 gap-3 sm:w-auto">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5">
                <p className="text-xs font-bold text-slate-600">Students</p>
                <p className="font-display text-xl font-extrabold text-slate-900 tabular-nums">
                  {isFiltered
                    ? `${filteredResults.length} / ${results.length}`
                    : results.length}
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5">
                <p className="text-xs font-bold text-slate-600">Average %</p>
                <p className="font-display text-xl font-extrabold text-blue-700 tabular-nums">
                  {results.length === 0
                    ? '—'
                    : isFiltered
                      ? `${filteredAverage}%`
                      : `${overallAverage}%`}
                </p>
              </div>
            </div>
          </div>

          {results.length > 0 && (
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-1">
              {/* Search by Student Name or Class */}
              <div className="relative flex-1 max-w-md">
                <Search
                  className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <label htmlFor="teacher-results-search" className="sr-only">
                  Search by student name or class
                </label>
                <input
                  id="teacher-results-search"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  dir={getTextDir(searchQuery)}
                  placeholder="Filter by student name or class..."
                  className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-slate-50 pl-10 pr-10 py-2 text-sm font-medium text-slate-900 placeholder:text-slate-500 focus:bg-white focus:border-blue-600"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-600 hover:bg-slate-200/70 absolute right-1 top-1/2 -translate-y-1/2 cursor-pointer"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}
              </div>

              {/* Sort & Table Actions */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-slate-600 mr-1">
                  Sort:
                </span>
                <button
                  type="button"
                  onClick={() => handleSort('date')}
                  aria-pressed={sortField === 'date'}
                  aria-label={`Sort by date${sortField === 'date' ? (sortDir === 'asc' ? ', oldest first' : ', newest first') : ''}`}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] rounded-xl text-xs font-bold border transition-colors motion-reduce:transition-none cursor-pointer ${
                    sortField === 'date'
                      ? 'bg-blue-50 border-blue-200 text-blue-700'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span>Date</span>
                  {renderSortIcon('date')}
                </button>
                <button
                  type="button"
                  onClick={() => handleSort('score')}
                  aria-pressed={sortField === 'score'}
                  aria-label={`Sort by score${sortField === 'score' ? (sortDir === 'asc' ? ', lowest first' : ', highest first') : ''}`}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] rounded-xl text-xs font-bold border transition-colors motion-reduce:transition-none cursor-pointer ${
                    sortField === 'score'
                      ? 'bg-blue-50 border-blue-200 text-blue-700'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span>Score</span>
                  {renderSortIcon('score')}
                </button>
                <button
                  type="button"
                  onClick={() => handleSort('name')}
                  aria-pressed={sortField === 'name'}
                  aria-label={`Sort by name${sortField === 'name' ? (sortDir === 'asc' ? ', A to Z' : ', Z to A') : ''}`}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] rounded-xl text-xs font-bold border transition-colors motion-reduce:transition-none cursor-pointer ${
                    sortField === 'name'
                      ? 'bg-blue-50 border-blue-200 text-blue-700'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span>Name</span>
                  {renderSortIcon('name')}
                </button>

                <div className="h-6 w-px bg-slate-200 mx-1 hidden sm:block" />

                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-xl bg-slate-100 text-slate-800 text-xs font-bold hover:bg-slate-200 transition-colors motion-reduce:transition-none cursor-pointer whitespace-nowrap"
                >
                  <Printer className="w-4 h-4" aria-hidden="true" />
                  <span>Print Table</span>
                </button>

                <button
                  type="button"
                  onClick={handleExportCsv}
                  disabled={filteredResults.length === 0}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-xl bg-emerald-700 text-white text-xs font-bold hover:bg-emerald-800 disabled:opacity-50 transition-colors motion-reduce:transition-none cursor-pointer whitespace-nowrap"
                >
                  <Download className="w-4 h-4" aria-hidden="true" />
                  <span>Export CSV</span>
                </button>

                {confirmClearAll ? (
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        onClearAll();
                        setConfirmClearAll(false);
                        setImportFeedback(null);
                        setSearchQuery('');
                      }}
                      className="inline-flex items-center gap-1 px-3 py-2 min-h-[44px] rounded-xl bg-rose-600 text-white text-xs font-bold hover:bg-rose-700 cursor-pointer whitespace-nowrap"
                    >
                      Confirm Clear All
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmClearAll(false)}
                      className="inline-flex items-center px-3 py-2 min-h-[44px] rounded-xl bg-slate-100 text-slate-700 text-xs font-bold hover:bg-slate-200 cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmClearAll(true)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-xl bg-rose-50 text-rose-700 text-xs font-bold hover:bg-rose-100 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                    <span>Clear All</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {results.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 py-12 text-center space-y-4">
            <div className="space-y-2">
              <p className="font-display text-lg font-bold text-slate-900">
                Your class mark sheet is empty
              </p>
              <p className="text-sm text-slate-600 max-w-md mx-auto">
                Share a quiz link from the Quiz Library or My Quizzes, or load
                3 sample rows to preview sorting, filtering, printing, and CSV
                export.
              </p>
            </div>
            <button
              type="button"
              onClick={handleLoadSampleResults}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-2xl bg-amber-100 text-amber-950 border border-amber-200 text-sm font-bold hover:bg-amber-200 transition-colors cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-amber-700" aria-hidden="true" />
              <span>Load sample results</span>
            </button>
          </div>
        ) : filteredResults.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 py-10 text-center space-y-3">
            <p className="font-display text-base font-bold text-slate-900">
              No student results match &ldquo;
              <bdi dir={getTextDir(searchQuery)}>{searchQuery.trim()}</bdi>
              &rdquo;
            </p>
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="inline-flex items-center justify-center px-4 py-2.5 min-h-[44px] rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 cursor-pointer"
            >
              Clear Search
            </button>
          </div>
        ) : (
          <>
            {/* Desktop + Print Table */}
            <div className="hidden md:block print:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <caption className="sr-only">
                  Imported student quiz results
                </caption>
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-bold uppercase tracking-wide text-slate-600">
                    <th scope="col" className="py-3 pr-4">Name</th>
                    <th scope="col" className="py-3 pr-4">Class</th>
                    <th scope="col" className="py-3 pr-4">Quiz</th>
                    <th scope="col" className="py-3 pr-4 text-right">Score</th>
                    <th scope="col" className="py-3 pr-4 text-right">%</th>
                    <th scope="col" className="py-3 pr-4 text-right">Time</th>
                    <th scope="col" className="py-3 pr-4">Date</th>
                    <th scope="col" className="py-3 text-right no-print">Remove</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {filteredResults.map((row) => (
                    <tr
                      key={row.id}
                      className={`transition-colors ${
                        row.isSample
                          ? 'bg-amber-50/40 hover:bg-amber-50/70'
                          : 'hover:bg-slate-50/80'
                      }`}
                    >
                      <td
                        dir={getTextDir(row.name)}
                        className={`py-3.5 pr-4 font-bold text-slate-900 ${
                          hasRtlText(row.name) ? 'text-right' : ''
                        }`}
                      >
                        <span className="inline-flex flex-wrap items-center gap-1.5">
                          <bdi dir={getTextDir(row.name)}>{row.name}</bdi>
                          {row.isSample && (
                            <span
                              dir="ltr"
                              className="text-[11px] font-extrabold uppercase tracking-wide text-amber-900 bg-amber-100 border border-amber-300 rounded px-1.5 py-0.5"
                            >
                              SAMPLE
                            </span>
                          )}
                        </span>
                      </td>
                      <td
                        dir={getTextDir(row.studentClass)}
                        className="py-3.5 pr-4 text-slate-700 font-medium whitespace-nowrap"
                      >
                        <bdi dir={getTextDir(row.studentClass)}>
                          {row.studentClass}
                        </bdi>
                      </td>
                      <td
                        dir={getTextDir(row.quizTitle)}
                        className={`py-3.5 pr-4 text-slate-800 max-w-[260px] ${
                          hasRtlText(row.quizTitle) ? 'text-right' : ''
                        }`}
                      >
                        <bdi dir={getTextDir(row.quizTitle)}>
                          {row.quizTitle}
                        </bdi>
                      </td>
                      <td className="py-3.5 pr-4 text-right font-bold text-slate-900 tabular-nums whitespace-nowrap">
                        {row.score}/{row.total}
                      </td>
                      <td
                        className={`py-3.5 pr-4 text-right font-extrabold tabular-nums whitespace-nowrap ${
                          row.percentage >= 70
                            ? 'text-emerald-700'
                            : row.percentage >= 40
                              ? 'text-amber-700'
                              : 'text-rose-700'
                        }`}
                      >
                        {row.percentage}%
                      </td>
                      <td className="py-3.5 pr-4 text-right text-slate-700 font-medium tabular-nums whitespace-nowrap">
                        {formatTimeTaken(row.timeTakenSec)}
                      </td>
                      <td className="py-3.5 pr-4 text-slate-600 tabular-nums whitespace-nowrap">
                        {formatResultDate(row.date)}
                      </td>
                      <td className="py-3.5 text-right no-print">
                        <button
                          type="button"
                          onClick={() => onRemoveResult(row.id)}
                          aria-label={`Remove ${row.name}'s result`}
                          className="inline-flex items-center justify-center w-11 h-11 rounded-xl text-slate-500 hover:bg-rose-50 hover:text-rose-700 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Card List */}
            <div className="md:hidden space-y-3 no-print">
              {filteredResults.map((row) => (
                <article
                  key={row.id}
                  className={`rounded-2xl border p-4 space-y-2.5 ${
                    row.isSample
                      ? 'border-amber-200 bg-amber-50/50'
                      : 'border-slate-200 bg-slate-50/70'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <h3
                        dir={getTextDir(row.name)}
                        className={`font-display text-base font-extrabold text-slate-900 flex flex-wrap items-center gap-1.5 ${
                          hasRtlText(row.name) ? 'justify-end' : ''
                        }`}
                      >
                        <bdi dir={getTextDir(row.name)}>{row.name}</bdi>
                        {row.isSample && (
                          <span
                            dir="ltr"
                            className="text-[11px] font-extrabold uppercase tracking-wide text-amber-900 bg-amber-100 border border-amber-300 rounded px-1.5 py-0.5"
                          >
                            SAMPLE
                          </span>
                        )}
                      </h3>
                      <p className="text-xs font-semibold text-slate-600">
                        <bdi dir={getTextDir(row.studentClass)}>
                          {row.studentClass}
                        </bdi>{' '}
                        <span aria-hidden="true">·</span>{' '}
                        <bdi dir={getTextDir(row.quizTitle)}>
                          {row.quizTitle}
                        </bdi>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveResult(row.id)}
                      aria-label={`Remove ${row.name}'s result`}
                      className="inline-flex items-center justify-center w-11 h-11 rounded-xl text-slate-500 hover:bg-rose-50 hover:text-rose-700 transition-colors cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200/80 text-xs font-bold tabular-nums">
                    <span className="text-slate-900">
                      Score: {row.score}/{row.total} (
                      <span
                        className={
                          row.percentage >= 70
                            ? 'text-emerald-700'
                            : row.percentage >= 40
                              ? 'text-amber-700'
                              : 'text-rose-700'
                        }
                      >
                        {row.percentage}%
                      </span>
                      )
                    </span>
                    <span className="text-slate-600">
                      {formatTimeTaken(row.timeTakenSec)}{' '}
                      <span aria-hidden="true">·</span>{' '}
                      {formatResultDate(row.date)}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </section>
    </div>
  );
}
