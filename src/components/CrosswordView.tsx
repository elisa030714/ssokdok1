import React, { useMemo, useState } from 'react';
import { CheckCircle2, Grid3X3, HelpCircle, RotateCcw, Sparkles } from 'lucide-react';
import type { CrosswordClue, CrosswordPuzzle, StudentProfile } from '../types/ssokdok';

interface CrosswordViewProps {
  puzzles: CrosswordPuzzle[];
  student: StudentProfile;
  onCompleteCrossword: (puzzle: CrosswordPuzzle) => Promise<void>;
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

  // 셀별 입력 상태: key = "row,col"
  const [gridValues, setGridValues] = useState<Record<string, string>>({});
  const [activeClue, setActiveClue] = useState<CrosswordClue | null>(puzzle?.clues[0] ?? null);
  const [wordInput, setWordInput] = useState('');
  const [checked, setChecked] = useState(false);
  const [solved, setSolved] = useState(false);

  // 퍼즐의 2D 셀 메타 생성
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
      const chars = Array.from(clue.answer);
      chars.forEach((ch, idx) => {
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

  const handleSelectPuzzle = (id: string) => {
    const next = puzzles.find((p) => p.id === id);
    setSelectedPuzzleId(id);
    setGridValues({});
    setActiveClue(next?.clues[0] ?? null);
    setWordInput('');
    setChecked(false);
    setSolved(false);
  };

  // 선택한 힌트에 통째로 단어 입력 적용 (한국어 입력 편의성 향상)
  const handleApplyWord = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeClue || !wordInput.trim()) return;
    const chars = Array.from(wordInput.trim());
    const nextValues = { ...gridValues };

    Array.from(activeClue.answer).forEach((_, idx) => {
      const r = activeClue.direction === 'across' ? activeClue.row : activeClue.row + idx;
      const c = activeClue.direction === 'across' ? activeClue.col + idx : activeClue.col;
      if (chars[idx]) {
        nextValues[`${r},${c}`] = chars[idx];
      }
    });

    setGridValues(nextValues);
    setWordInput('');
    setChecked(false);
  };

  // 힌트 한 글자 채워주기
  const handleHint = () => {
    if (!puzzle) return;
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

  // 정답 확인
  const handleCheckPuzzle = async () => {
    if (!puzzle) return;
    setChecked(true);
    let allCorrect = true;

    for (let r = 0; r < puzzle.rows; r++) {
      for (let c = 0; c < puzzle.cols; c++) {
        const cell = cellGrid[r]?.[c];
        if (cell?.active) {
          const val = (gridValues[`${r},${c}`] || '').trim();
          if (val !== cell.answerChar) {
            allCorrect = false;
          }
        }
      }
    }

    if (allCorrect && !solved) {
      setSolved(true);
      await onCompleteCrossword(puzzle);
    }
  };

  if (!puzzle) return null;

  const isAlreadyDone = student.completedIds.includes(puzzle.id) || solved;
  const acrossClues = puzzle.clues.filter((c) => c.direction === 'across');
  const downClues = puzzle.clues.filter((c) => c.direction === 'down');

  const isCellInActiveClue = (r: number, c: number) => {
    if (!activeClue) return false;
    const len = Array.from(activeClue.answer).length;
    if (activeClue.direction === 'across') {
      return r === activeClue.row && c >= activeClue.col && c < activeClue.col + len;
    }
    return c === activeClue.col && r >= activeClue.row && r < activeClue.row + len;
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-3xl p-5 border border-[#e7e2d3] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900">미니게임: 쏙독 십자말풀이</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            가로·세로 열쇠를 누르고 아래 입력칸에 단어를 입력하면 퍼즐판에 자동으로 채워져요!
          </p>
        </div>
        <div className="flex gap-2">
          {puzzles.map((p, idx) => (
            <button
              key={p.id}
              onClick={() => handleSelectPuzzle(p.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                puzzle.id === p.id
                  ? 'bg-violet-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              퍼즐 #{idx + 1}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* 왼쪽: 십자말풀이 그리드 + 입력 바 */}
        <section className="lg:col-span-6 bg-white rounded-3xl p-6 border border-[#e7e2d3] flex flex-col items-center space-y-5">
          <div className="w-full flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Grid3X3 className="w-4 h-4 text-violet-600" />
              <h2 className="font-extrabold text-base text-slate-900">{puzzle.title}</h2>
            </div>
            {isAlreadyDone && (
              <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-lg">
                <CheckCircle2 className="w-3.5 h-3.5" /> 완료됨
              </span>
            )}
          </div>

          {/* 5x5 퍼즐판 */}
          <div
            className="grid gap-1.5 bg-slate-100 p-3 rounded-2xl border border-slate-200"
            style={{ gridTemplateColumns: `repeat(${puzzle.cols}, minmax(0, 1fr))` }}
          >
            {cellGrid.map((row, r) =>
              row.map((cell, c) => {
                if (!cell.active) {
                  return <div key={`${r}-${c}`} className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-slate-300/60" />;
                }

                const val = gridValues[`${r},${c}`] || '';
                const highlighted = isCellInActiveClue(r, c);
                const isWrong = checked && val !== cell.answerChar;
                const isRight = checked && val === cell.answerChar;

                return (
                  <div
                    key={`${r}-${c}`}
                    onClick={() => {
                      const matchedClue = puzzle.clues.find((cl) => {
                        const len = Array.from(cl.answer).length;
                        return cl.direction === 'across'
                          ? r === cl.row && c >= cl.col && c < cl.col + len
                          : c === cl.col && r >= cl.row && r < cl.row + len;
                      });
                      if (matchedClue) setActiveClue(matchedClue);
                    }}
                    className={`relative w-12 h-12 sm:w-14 sm:h-14 rounded-xl border-2 flex items-center justify-center transition-all cursor-pointer ${
                      isRight
                        ? 'bg-emerald-50 border-emerald-500'
                        : isWrong
                        ? 'bg-rose-50 border-rose-400'
                        : highlighted
                        ? 'bg-violet-50 border-violet-500'
                        : 'bg-white border-slate-200'
                    }`}
                  >
                    {cell.clueNumbers.length > 0 && (
                      <span className="absolute top-0.5 left-1 text-[10px] font-extrabold text-violet-600">
                        {cell.clueNumbers.join(',')}
                      </span>
                    )}
                    <input
                      type="text"
                      maxLength={2}
                      value={val}
                      onChange={(e) => {
                        const text = e.target.value;
                        const lastChar = Array.from(text).slice(-1)[0] || '';
                        setGridValues((prev) => ({ ...prev, [`${r},${c}`]: lastChar }));
                        setChecked(false);
                      }}
                      className="w-full h-full text-center bg-transparent font-extrabold text-lg sm:text-xl text-slate-900 focus:outline-none"
                    />
                  </div>
                );
              })
            )}
          </div>

          {/* 선택한 힌트 단어 입력 폼 */}
          {activeClue && (
            <form
              onSubmit={handleApplyWord}
              className="w-full p-4 rounded-2xl bg-violet-50 border border-violet-200 space-y-2.5"
            >
              <div className="flex items-center justify-between text-xs font-extrabold text-violet-800">
                <span>
                  선택한 문제: {activeClue.number}번 ({activeClue.direction === 'across' ? '가로' : '세로'}) ·{' '}
                  {Array.from(activeClue.answer).length}글자
                </span>
                <span className="px-2 py-0.5 rounded-md bg-white text-violet-700">
                  {activeClue.category}
                </span>
              </div>
              <p className="text-xs sm:text-sm font-semibold text-slate-800">{activeClue.clue}</p>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={wordInput}
                  onChange={(e) => setWordInput(e.target.value)}
                  placeholder={`${Array.from(activeClue.answer).length}글자 정답 입력`}
                  className="flex-1 text-sm px-3.5 py-2 rounded-xl border border-violet-200 bg-white focus:outline-none focus:ring-2 focus:ring-violet-400"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-extrabold cursor-pointer"
                >
                  칸 채우기
                </button>
              </div>
            </form>
          )}

          {/* 하단 컨트롤 */}
          <div className="w-full flex flex-wrap items-center justify-between gap-2">
            <div className="flex gap-2">
              <button
                onClick={handleHint}
                className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-bold cursor-pointer"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                <span>한 글자 힌트</span>
              </button>
              <button
                onClick={() => {
                  setGridValues({});
                  setChecked(false);
                }}
                className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>지우기</span>
              </button>
            </div>

            <button
              onClick={handleCheckPuzzle}
              className="btn-3d px-5 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-extrabold shadow-[0_4px_0_#15803d] cursor-pointer"
            >
              정답 확인 (+{puzzle.xpReward} XP)
            </button>
          </div>

          {checked && (
            <div
              className={`w-full p-3 rounded-2xl text-xs sm:text-sm font-bold flex items-center gap-2 ${
                solved
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-rose-100 text-rose-800'
              }`}
            >
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>
                {solved
                  ? `완벽해요! 십자말풀이를 모두 맞혀 +${puzzle.xpReward} XP를 획득했습니다!`
                  : '아직 빈칸이 있거나 빨간 테두리 칸의 글자가 달라요. 다시 확인해 보세요!'}
              </span>
            </div>
          )}
        </section>

        {/* 오른쪽: 가로/세로 열쇠 목록 */}
        <section className="lg:col-span-6 bg-white rounded-3xl p-6 border border-[#e7e2d3] space-y-5">
          <div className="space-y-2.5">
            <h3 className="font-extrabold text-base text-violet-700">가로 열쇠</h3>
            <div className="space-y-2">
              {acrossClues.map((clue) => {
                const active = activeClue?.number === clue.number && activeClue?.direction === 'across';
                return (
                  <button
                    key={`across-${clue.number}`}
                    onClick={() => setActiveClue(clue)}
                    className={`w-full text-left p-3 rounded-2xl border text-xs sm:text-sm transition-all cursor-pointer ${
                      active
                        ? 'bg-violet-50 border-violet-400 font-bold text-slate-900'
                        : 'bg-[#faf8f2] border-[#e7e2d3] text-slate-700 hover:bg-white'
                    }`}
                  >
                    <span className="font-extrabold text-violet-700 mr-1.5">{clue.number}.</span>
                    <span>{clue.clue}</span>
                    <span className="ml-1.5 text-[11px] text-slate-400">
                      ({Array.from(clue.answer).length}글자)
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2.5">
            <h3 className="font-extrabold text-base text-sky-700">세로 열쇠</h3>
            <div className="space-y-2">
              {downClues.map((clue) => {
                const active = activeClue?.number === clue.number && activeClue?.direction === 'down';
                return (
                  <button
                    key={`down-${clue.number}`}
                    onClick={() => setActiveClue(clue)}
                    className={`w-full text-left p-3 rounded-2xl border text-xs sm:text-sm transition-all cursor-pointer ${
                      active
                        ? 'bg-sky-50 border-sky-400 font-bold text-slate-900'
                        : 'bg-[#faf8f2] border-[#e7e2d3] text-slate-700 hover:bg-white'
                    }`}
                  >
                    <span className="font-extrabold text-sky-700 mr-1.5">{clue.number}.</span>
                    <span>{clue.clue}</span>
                    <span className="ml-1.5 text-[11px] text-slate-400">
                      ({Array.from(clue.answer).length}글자)
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
