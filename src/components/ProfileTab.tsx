import React, { useMemo, useRef, useState } from 'react';
import {
  Download,
  Flame,
  Minus,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  Trophy,
  Upload,
  Volume2,
  X
} from 'lucide-react';
import {
  AppDataState,
  SpeechAccent,
  SpeechRate,
  WordItem,
  WordStatus
} from '../types';
import { computeStreak } from '../utils/sm2';
import { speakText } from '../utils/speech';

interface ProfileTabProps {
  state: AppDataState;
  onUpdateGoal: (goal: number) => void;
  onUpdateAccent: (accent: SpeechAccent) => void;
  onUpdateRate: (rate: SpeechRate) => void;
  onBatchImport: (rawText: string) => { addedCount: number; skipped: number };
  onDeleteWord: (id: string) => void;
  onExportJson: () => void;
  onImportJson: (rawText: string) => void;
  onResetDefault: () => void;
}

type VocabFilter = 'all' | WordStatus | 'mistakes';

const SAMPLE_IMPORT = `resilience | /rɪˈzɪliəns/ | 韧性；恢复力 | Building resilience takes consistent daily practice.
concise | /kənˈsaɪs/ | 简明扼要的 | Keep your status update concise and actionable.`;

export const ProfileTab: React.FC<ProfileTabProps> = ({
  state,
  onUpdateGoal,
  onUpdateAccent,
  onUpdateRate,
  onBatchImport,
  onDeleteWord,
  onExportJson,
  onImportJson,
  onResetDefault
}) => {
  const [filter, setFilter] = useState<VocabFilter>('all');
  const [query, setQuery] = useState('');
  const [showImportModal, setShowImportModal] = useState(false);
  const [batchText, setBatchText] = useState('');
  const [notice, setNotice] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const streak = useMemo(
    () => computeStreak(state.checkInDates),
    [state.checkInDates]
  );

  const stats = useMemo(() => {
    const total = state.words.length;
    const mastered = state.words.filter((w) => w.status === 'mastered').length;
    const learning = state.words.filter((w) => w.status === 'learning').length;
    const fresh = state.words.filter((w) => w.status === 'new').length;
    const mistakes = state.words.filter((w) => w.wrongCount > 0).length;
    return { total, mastered, learning, fresh, mistakes };
  }, [state.words]);

  const filteredWords = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.words.filter((w) => {
      if (filter === 'mistakes' && w.wrongCount === 0) return false;
      if (filter !== 'all' && filter !== 'mistakes' && w.status !== filter) {
        return false;
      }
      if (!q) return true;
      return (
        w.word.toLowerCase().includes(q) ||
        w.meaning.toLowerCase().includes(q)
      );
    });
  }, [state.words, filter, query]);

  const progressPct = Math.min(
    100,
    Math.round(
      (state.dailyProgress.reviewedCount / Math.max(1, state.settings.dailyGoal)) * 100
    )
  );

  const showToast = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => setNotice(null), 3000);
  };

  const handleBatchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const { addedCount, skipped } = onBatchImport(batchText);
    setBatchText('');
    setShowImportModal(false);
    showToast(`成功导入 ${addedCount} 个单词${skipped > 0 ? `（跳过 ${skipped} 条重复或格式不符）` : ''}`);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      onImportJson(text);
      showToast('JSON 备份已恢复！');
    } catch (err) {
      showToast(err instanceof Error ? err.message : '导入失败，请检查文件格式');
    } finally {
      e.target.value = '';
    }
  };

  const renderStatusPill = (w: WordItem) => {
    if (w.wrongCount > 0 && w.status !== 'mastered') {
      return (
        <span className="rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-600">
          错题 ×{w.wrongCount}
        </span>
      );
    }
    if (w.status === 'mastered') {
      return (
        <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
          已掌握
        </span>
      );
    }
    if (w.status === 'learning') {
      return (
        <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-700">
          学习中
        </span>
      );
    }
    return (
      <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-indigo-600">
        未掌握
      </span>
    );
  };

  return (
    <div className="space-y-4 pb-8">
      {notice && (
        <div className="rounded-2xl bg-slate-900 px-4 py-2.5 text-center text-xs font-semibold text-white shadow-lg">
          {notice}
        </div>
      )}

      {/* Stats Summary Card */}
      <div className="rounded-3xl bg-gradient-to-br from-indigo-600 via-indigo-600 to-violet-600 p-5 text-white shadow-card">
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-white/15 p-3.5 backdrop-blur-sm">
            <div className="flex items-center gap-1.5 text-xs text-indigo-100">
              <Flame className="h-4 w-4 text-amber-300" />
              连续打卡
            </div>
            <div className="mt-1 text-2xl font-extrabold">
              {streak} <span className="text-xs font-medium text-indigo-100">天</span>
            </div>
          </div>
          <div className="rounded-2xl bg-white/15 p-3.5 backdrop-blur-sm">
            <div className="flex items-center gap-1.5 text-xs text-indigo-100">
              <Trophy className="h-4 w-4 text-emerald-300" />
              累计掌握
            </div>
            <div className="mt-1 text-2xl font-extrabold">
              {stats.mastered}{' '}
              <span className="text-xs font-medium text-indigo-100">/ {stats.total} 词</span>
            </div>
          </div>
        </div>

        <div className="mt-4">
          <div className="flex items-center justify-between text-xs text-indigo-100">
            <span>
              今日学习进度 ({state.dailyProgress.reviewedCount}/{state.settings.dailyGoal})
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onUpdateGoal(Math.max(5, state.settings.dailyGoal - 5))}
                className="rounded-full bg-white/20 p-1 active:scale-95"
                aria-label="减少每日目标"
              >
                <Minus className="h-3 w-3" />
              </button>
              <button
                type="button"
                onClick={() => onUpdateGoal(Math.min(100, state.settings.dailyGoal + 5))}
                className="rounded-full bg-white/20 p-1 active:scale-95"
                aria-label="增加每日目标"
              >
                <Plus className="h-3 w-3" />
              </button>
            </div>
          </div>
          <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-white/20">
            <div
              className="h-full rounded-full bg-emerald-300 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Speech & Backup Controls */}
      <div className="rounded-3xl border border-slate-200/80 bg-white p-4 shadow-soft space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-700">发音偏好与语速</span>
          <div className="flex items-center gap-1.5">
            {(['en-US', 'en-GB'] as SpeechAccent[]).map((acc) => (
              <button
                key={acc}
                type="button"
                onClick={() => onUpdateAccent(acc)}
                className={`rounded-xl px-2.5 py-1 text-xs font-semibold ${
                  state.settings.accent === acc
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {acc === 'en-US' ? '美音 US' : '英音 UK'}
              </button>
            ))}
            {([0.75, 1.0, 1.25] as SpeechRate[]).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => onUpdateRate(r)}
                className={`rounded-xl px-2 py-1 text-xs font-semibold ${
                  state.settings.rate === r
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {r === 1 ? '1.0x' : `${r}x`}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 pt-1">
          <button
            type="button"
            onClick={() => {
              onExportJson();
              showToast('已导出 JSON 备份文件');
            }}
            className="flex items-center justify-center gap-1.5 rounded-2xl border border-slate-200 bg-slate-50 py-2.5 text-xs font-semibold text-slate-700 active:scale-95"
          >
            <Download className="h-3.5 w-3.5 text-indigo-600" />
            导出备份
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center justify-center gap-1.5 rounded-2xl border border-slate-200 bg-slate-50 py-2.5 text-xs font-semibold text-slate-700 active:scale-95"
          >
            <Upload className="h-3.5 w-3.5 text-emerald-600" />
            导入备份
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleFileChange}
            className="hidden"
          />

          <button
            type="button"
            onClick={() => {
              if (window.confirm('确定要重置为初始 30 个高频词库吗？当前自定义进度将被清空。')) {
                onResetDefault();
                showToast('已恢复初始 30 词库');
              }
            }}
            className="flex items-center justify-center gap-1.5 rounded-2xl border border-slate-200 bg-slate-50 py-2.5 text-xs font-semibold text-slate-600 active:scale-95"
          >
            <RotateCcw className="h-3.5 w-3.5 text-rose-500" />
            重置词库
          </button>
        </div>
      </div>

      {/* Vocabulary Manager */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900">
            我的词库 <span className="text-xs font-medium text-slate-400">({stats.total})</span>
          </h3>
          <button
            type="button"
            onClick={() => setShowImportModal(true)}
            className="flex items-center gap-1 rounded-full bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm active:scale-95"
          >
            <Plus className="h-3.5 w-3.5" />
            批量导入单词
          </button>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索英文单词或中文释义..."
            className="w-full rounded-2xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm focus:border-indigo-500 focus:outline-none"
          />
        </div>

        {/* Filter Chips */}
        <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          {(
            [
              { key: 'all', label: `全部 ${stats.total}` },
              { key: 'new', label: `未掌握 ${stats.fresh}` },
              { key: 'learning', label: `学习中 ${stats.learning}` },
              { key: 'mastered', label: `已掌握 ${stats.mastered}` },
              { key: 'mistakes', label: `错题本 ${stats.mistakes}` }
            ] as { key: VocabFilter; label: string }[]
          ).map((chip) => (
            <button
              key={chip.key}
              type="button"
              onClick={() => setFilter(chip.key)}
              className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                filter === chip.key
                  ? 'bg-slate-900 text-white'
                  : 'border border-slate-200 bg-white text-slate-600'
              }`}
            >
              {chip.label}
            </button>
          ))}
        </div>

        {/* Word Cards */}
        <div className="space-y-2">
          {filteredWords.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-slate-200 bg-white py-10 text-center text-xs text-slate-400">
              当前筛选条件下暂无单词
            </div>
          ) : (
            filteredWords.map((w) => (
              <div
                key={w.id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white px-4 py-3 shadow-sm"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-slate-900">{w.word}</span>
                    <span className="font-mono text-[11px] text-slate-400">{w.phonetic}</span>
                    {renderStatusPill(w)}
                  </div>
                  <p className="mt-0.5 truncate text-xs text-slate-600">
                    {w.partOfSpeech} {w.meaning}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => speakText(w.word, state.settings.accent, state.settings.rate)}
                    className="rounded-xl bg-indigo-50 p-2 text-indigo-600 active:scale-95"
                    aria-label={`朗读 ${w.word}`}
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteWord(w.id)}
                    className="rounded-xl p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600 active:scale-95"
                    aria-label={`删除 ${w.word}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Batch Import Modal */}
      {showImportModal && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/40 backdrop-blur-sm sm:items-center">
          <form
            onSubmit={handleBatchSubmit}
            className="w-full max-w-md rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl"
            style={{ paddingBottom: 'calc(1.25rem + env(safe-area-inset-bottom))' }}
          >
            <div className="mb-2 flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">批量导入自定义单词</h3>
              <button
                type="button"
                onClick={() => setShowImportModal(false)}
                className="rounded-full bg-slate-100 p-1.5 text-slate-500"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="text-xs leading-relaxed text-slate-500">
              每行一个单词，使用竖线 <code className="rounded bg-slate-100 px-1">|</code> 分隔：
              <br />
              <span className="font-mono text-[11px] text-indigo-600">
                单词 | 音标 | 释义 | 例句
              </span>
            </p>

            <textarea
              required
              rows={6}
              value={batchText}
              onChange={(e) => setBatchText(e.target.value)}
              placeholder={SAMPLE_IMPORT}
              className="mt-3 w-full rounded-2xl border border-slate-200 p-3 font-mono text-xs leading-relaxed focus:border-indigo-500 focus:outline-none"
            />

            <div className="mt-2 flex justify-between">
              <button
                type="button"
                onClick={() => setBatchText(SAMPLE_IMPORT)}
                className="text-xs font-semibold text-indigo-600"
              >
                填入示例格式
              </button>
              <span className="text-[11px] text-slate-400">自动去重已存在的单词</span>
            </div>

            <button
              type="submit"
              className="mt-4 w-full rounded-2xl bg-indigo-600 py-3.5 text-sm font-semibold text-white shadow-card transition active:scale-[0.98]"
            >
              确认导入词库
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
