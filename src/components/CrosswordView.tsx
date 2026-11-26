import React, { useMemo, useState } from 'react';
import { CheckCircle2, HelpCircle, RotateCcw } from 'lucide-react';
import type {
  CrosswordClue,
  CrosswordPuzzle,
  QuestionAnswerDetail,
  StudentProfile,
} from '../types/ssokdok';

interface CrosswordViewProps {
  puzzles: CrosswordPuzzle[];
  student: StudentProfile;
  onCompleteCrossword: (
    puzzle: CrosswordPuzzle,
    answers: QuestionAnswerDetail[]
  ) => Promise<void>;
}

interface CellMeta {
  active: boolean;
  answerChar: string;
  clueNumbers: number[];
}

export const CrosswordView: React.FC<CrosswordViewProps> = ({
  puzzles,
  student,
  onCompleteCrossword,
}) => {
  const [selectedPuzzleId, setSelectedPuzzleId] = useState(puzzles[0]?.id ?? '');
  const puzzle = puzzles.find((p) => p.id === selectedPuzzleId) || puzzles[0];

  const [gridValues, setGridValues] = useState<Record<string, string>>({});
  const [activeClue, setActiveClue] = useState<CrosswordClue | null>(puzzle?.clues[0] ?? null);
  const [wordInput, setWordInput] = useState('');
  const [checked, setChecked] = useState(false);
  const [solved, setSolved] = useState(false);

  const cellGrid = useMemo(() => {
    if (!puzzle) return [];
    const grid: CellMeta[][] = Array.from({ length: puzzle.rows }, () =>
      Array.from({ length: puzzle.cols }, () => ({
        active: false,
        answerChar: '',
        clueNumbers: [],
      }))
    );

    for (const clue of puzzle.clues) {
      Array.from(clue.answer).forEach((ch, idx) => {
        const r = clue.direction === 'across' ? clue.row : clue.row + idx;
        const c = clue.direction === 'across' ? clue.col + idx : clue.col;
        if (r < puzzle.rows && c < puzzle.cols) {
          grid[r][c].active = true;
          grid[r][c].answerChar = ch;
          if (idx === 0 && !grid[r][c].clueNumbers.includes(clue.number)) {
            grid[r][c].clueNumbers.push(clue.number);
          }
        }
      });
    }
    return grid;
  }, [puzzle]);

  if (!puzzle) return null;

  const handleSelectPuzzle = (id: string) => {
    const next = puzzles.find((p) => p.id === id);
    setSelectedPuzzleId(id);
    setGridValues({});
    setActiveClue(next?.clues[0] ?? null);
    setWordInput('');
    setChecked(false);
    setSolved(false);
  };

  const fillClueWithWord = (clue: CrosswordClue, word: string) => {
    const chars = Array.from(word.trim());
    const nextValues = { ...gridValues };
    Array.from(clue.answer).forEach((_, idx) => {
      const r = clue.direction === 'across' ? clue.row : clue.row + idx;
      const c = clue.direction === 'across' ? clue.col + idx : clue.col;
      if (chars[idx]) {
        nextValues[`${r},${c}`] = chars[idx];
      }
    });
    setGridValues(nextValues);
    setWordInput('');
    setChecked(false);
  };

  const handleApplyWord = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeClue || !wordInput.trim()) return;
    fillClueWithWord(activeClue, wordInput);
  };

  const handleHint = () => {
    for (let r = 0; r < puzzle.rows; r++) {
      for (let c = 0; c < puzzle.cols; c++) {
        const cell = cellGrid[r]?.[c];
        if (cell?.active && gridValues[`${r},${c}`] !== cell.answerChar) {
          setGridValues((prev) => ({ ...prev, [`${r},${c}`]: cell.answerChar }));
          setChecked(false);
          return;
        }
      }
    }
  };

  const handleCheckPuzzle = async () => {
    setChecked(true);
    let allCorrect = true;
    for (let r = 0; r < puzzle.rows; r++) {
      for (let c = 0; c < puzzle.cols; c++) {
        const cell = cellGrid[r]?.[c];
        if (cell?.active && (gridValues[`${r},${c}`] || '').trim() !== cell.answerChar) {
          allCorrect = false;
        }
      }
    }

    if (allCorrect && !solved) {
      setSolved(true);
      const clueAnswers: QuestionAnswerDetail[] = puzzle.clues.map((clue) => {
        const userWord = Array.from(clue.answer)
          .map((_, idx) => {
            const r = clue.direction === 'across' ? clue.row : clue.row + idx;
            const c = clue.direction === 'across' ? clue.col + idx : clue.col;
            return (gridValues[`${r},${c}`] || '').trim();
          })
          .join('');
        return {
          questionId: `${clue.direction}-${clue.number}`,
          question: `[${clue.direction === 'across' ? '가로' : '세로'} ${clue.number}번] ${clue.clue}`,
          selectedAnswer: userWord,
          correctAnswer: clue.answer,
          isCorrect: userWord === clue.answer,
        };
      });
      await onCompleteCrossword(puzzle, clueAnswers);
    }
  };

  const isCellInActiveClue = (r: number, c: number) => {
    if (!activeClue) return false;
    const len = Array.from(activeClue.answer).length;
    return activeClue.direction === 'across'
      ? r === activeClue.row && c >= activeClue.col && c < activeClue.col + len
      : c === activeClue.col && r >= activeClue.row && r < activeClue.row + len;
  };

  const isAlreadyDone = student.completedIds.includes(puzzle.id) || solved;

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div className="bg-white rounded-[28px] p-4 sm:p-5 border-2 border-[#e7e2d3] flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg sm:text-xl font-black text-slate-900">
            🧩 배운 단어 복습! 십자말풀이
          </h1>
          <p className="text-xs text-slate-500 font-semibold">
            문제를 누르고 정답 단어를 입력해 모든 빈칸을 채워 보세요!
          </p>
        </div>
        <div className="flex gap-2">
          {puzzles.map((p, idx) => (
            <button
              key={p.id}
              onClick={() => handleSelectPuzzle(p.id)}
              className={`px-4 py-2 rounded-xl text-xs font-extrabold cursor-pointer ${
                puzzle.id === p.id
                  ? 'bg-violet-600 text-white'
                  : 'bg-[#faf8f2] text-slate-700 hover:bg-slate-200'
              }`}
            >
              판 #{idx + 1}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="lg:col-span-6 bg-white rounded-[32px] p-6 border-2 border-[#e7e2d3] flex flex-col items-center space-y-5">
          <div className="w-full flex items-center justify-between">
            <span className="text-sm font-black text-violet-800">{puzzle.title}</span>
            {isAlreadyDone && (
              <span className="inline-flex items-center gap-1 text-xs font-extrabold text-emerald-600">
                <CheckCircle2 className="w-4 h-4" /> 정복 완료!
              </span>
            )}
          </div>

          <div
            className="grid gap-2 bg-[#faf8f2] p-3.5 rounded-3xl border-2 border-[#e7e2d3]"
            style={{ gridTemplateColumns: `repeat(${puzzle.cols}, minmax(0, 1fr))` }}
          >
            {cellGrid.map((row, r) =>
              row.map((cell, c) => {
                if (!cell.active) {
                  return (
                    <div
                      key={`${r}-${c}`}
                      className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-slate-200/70"
                    />
                  );
                }

                const val = gridValues[`${r},${c}`] || '';
                const highlighted = isCellInActiveClue(r, c);
                const isWrong = checked && val !== cell.answerChar;
                const isRight = checked && val === cell.answerChar;

                return (
                  <div
                    key={`${r}-${c}`}
                    onClick={() => {
                      const matched = puzzle.clues.find((cl) => {
                        const len = Array.from(cl.answer).length;
                        return cl.direction === 'across'
                          ? r === cl.row && c >= cl.col && c < cl.col + len
                          : c === cl.col && r >= cl.row && r < cl.row + len;
                      });
                      if (matched) setActiveClue(matched);
                    }}
                    className={`relative w-12 h-12 sm:w-14 sm:h-14 rounded-2xl border-2 flex items-center justify-center cursor-pointer transition-all ${
                      isRight
                        ? 'bg-emerald-100 border-emerald-500'
                        : isWrong
                        ? 'bg-rose-100 border-rose-400'
                        : highlighted
                        ? 'bg-violet-100 border-violet-500 scale-105'
                        : 'bg-white border-slate-200'
                    }`}
                  >
                    {cell.clueNumbers.length > 0 && (
                      <span className="absolute top-0.5 left-1.5 text-[10px] font-black text-violet-700">
                        {cell.clueNumbers.join(',')}
                      </span>
                    )}
                    <input
                      type="text"
                      maxLength={2}
                      value={val}
                      onChange={(e) => {
                        const lastChar = Array.from(e.target.value).slice(-1)[0] || '';
                        setGridValues((prev) => ({ ...prev, [`${r},${c}`]: lastChar }));
                        setChecked(false);
                      }}
                      className="w-full h-full text-center bg-transparent font-black text-xl text-slate-900 focus:outline-none"
                    />
                  </div>
                );
              })
            )}
          </div>

          {activeClue && (
            <form
              onSubmit={handleApplyWord}
              className="w-full p-4 rounded-2xl bg-violet-50 border-2 border-violet-200 space-y-2.5"
            >
              <div className="flex items-center justify-between text-xs font-black text-violet-800">
                <span>
                  🎯 {activeClue.number}번 ({activeClue.direction === 'across' ? '가로' : '세로'} ·{' '}
                  {Array.from(activeClue.answer).length}글자)
                </span>
                <span className="px-2 py-0.5 rounded-lg bg-white text-violet-700">
                  💡 {activeClue.sourceHint}
                </span>
              </div>
              <p className="text-sm font-bold text-slate-900">{activeClue.clue}</p>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={wordInput}
                  onChange={(e) => setWordInput(e.target.value)}
                  placeholder="정답 단어를 적고 넣기!"
                  className="flex-1 text-sm font-bold px-3.5 py-2.5 rounded-xl border border-violet-200 bg-white focus:outline-none focus:border-violet-500"
                />
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-black cursor-pointer"
                >
                  칸에 넣기
                </button>
              </div>
            </form>
          )}

          <div className="w-full flex items-center justify-between gap-2">
            <div className="flex gap-2">
              <button
                onClick={handleHint}
                className="inline-flex items-center gap-1 px-3.5 py-2.5 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs font-extrabold cursor-pointer"
              >
                <HelpCircle className="w-4 h-4" /> 한 글자 찬스!
              </button>
              <button
                onClick={() => {
                  setGridValues({});
                  setChecked(false);
                }}
                className="inline-flex items-center gap-1 px-3 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-extrabold cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" /> 지우기
              </button>
            </div>

            <button
              onClick={handleCheckPuzzle}
              className="btn-3d px-5 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-black shadow-[0_4px_0_#15803d] cursor-pointer"
            >
              다 풀었어요! (+{puzzle.xpReward} XP)
            </button>
          </div>

          {checked && !solved && (
            <p className="w-full p-3 rounded-2xl bg-rose-50 border border-rose-200 text-xs font-extrabold text-rose-800 text-center">
              앗, 빈칸이나 분홍색 칸을 다시 살펴보세요! 어려우면 '한 글자 찬스!'를 눌러 보세요.
            </p>
          )}
        </section>

        <section className="lg:col-span-6 bg-white rounded-[32px] p-6 border-2 border-[#e7e2d3] space-y-4">
          <h3 className="font-black text-base text-slate-900">🔑 문제를 터치해 보세요</h3>
          <div className="space-y-2">
            {puzzle.clues.map((clue) => {
              const active =
                activeClue?.number === clue.number && activeClue?.direction === clue.direction;
              return (
                <button
                  key={`${clue.direction}-${clue.number}`}
                  onClick={() => setActiveClue(clue)}
                  className={`w-full text-left p-3.5 rounded-2xl border-2 transition-all cursor-pointer ${
                    active
                      ? 'bg-violet-50 border-violet-400'
                      : 'bg-[#faf8f2] border-transparent hover:border-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-black mb-1">
                    <span className={clue.direction === 'across' ? 'text-violet-700' : 'text-sky-700'}>
                      {clue.direction === 'across' ? '가로' : '세로'} {clue.number}번 (
                      {Array.from(clue.answer).length}글자)
                    </span>
                    <span className="text-[11px] font-bold text-slate-400">{clue.sourceHint}</span>
                  </div>
                  <p className="text-sm font-bold text-slate-800">{clue.clue}</p>
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
