"use client";

import { useState, useEffect } from "react";

const PUZZLES: Record<string, { initial: number[]; solution: number[] }> = {
  Mudah: {
    initial: [
      5,3,0, 0,7,0, 0,0,0,  6,0,0, 1,9,5, 0,0,0,  0,9,8, 0,0,0, 0,6,0,
      8,0,0, 0,6,0, 0,0,3,  4,0,0, 8,0,3, 0,0,1,  7,0,0, 0,2,0, 0,0,6,
      0,6,0, 0,0,0, 2,8,0,  0,0,0, 4,1,9, 0,0,5,  0,0,0, 0,8,0, 0,7,9
    ],
    solution: [
      5,3,4, 6,7,8, 9,1,2,  6,7,2, 1,9,5, 3,4,8,  1,9,8, 3,4,2, 5,6,7,
      8,5,9, 7,6,1, 4,2,3,  4,2,6, 8,5,3, 7,9,1,  7,1,3, 9,2,4, 8,5,6,
      9,6,1, 5,3,7, 2,8,4,  2,8,7, 4,1,9, 6,3,5,  3,4,5, 2,8,6, 1,7,9
    ],
  },
  Sedang: {
    initial: [
      0,0,0, 2,6,0, 7,0,1,  6,8,0, 0,7,0, 0,9,0,  1,9,0, 0,0,4, 5,0,0,
      8,2,0, 1,0,0, 0,4,0,  0,0,4, 6,0,2, 9,0,0,  0,5,0, 0,0,3, 0,2,8,
      0,0,9, 3,0,0, 0,7,4,  0,4,0, 0,5,0, 0,3,6,  7,0,3, 0,1,8, 0,0,0
    ],
    solution: [
      4,3,5, 2,6,9, 7,8,1,  6,8,2, 5,7,1, 4,9,3,  1,9,7, 8,3,4, 5,6,2,
      8,2,6, 1,9,5, 3,4,7,  3,7,4, 6,8,2, 9,1,5,  9,5,1, 7,4,3, 6,2,8,
      5,1,9, 3,2,6, 8,7,4,  2,4,8, 9,5,7, 1,3,6,  7,6,3, 4,1,8, 2,5,9
    ],
  },
};

export default function MiniSudoku({ storageKey }: { storageKey: string }) {
  const [level, setLevel] = useState<"Mudah" | "Sedang">("Mudah");
  const puzzle = PUZZLES[level];
  const [board, setBoard] = useState<number[]>(puzzle.initial);
  const [selected, setSelected] = useState<number | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem(`${storageKey}_${level}`);
    if (saved) {
      try {
        setBoard(JSON.parse(saved));
      } catch {
        setBoard(PUZZLES[level].initial);
      }
    } else {
      setBoard(PUZZLES[level].initial);
    }
    setSelected(null);
  }, [storageKey, level]);

  const updateCell = (val: number) => {
    if (selected === null || puzzle.initial[selected] !== 0) return;
    const next = [...board];
    next[selected] = val;
    setBoard(next);
    localStorage.setItem(`${storageKey}_${level}`, JSON.stringify(next));
  };

  const giveHint = () => {
    if (selected === null || puzzle.initial[selected] !== 0) return;
    updateCell(puzzle.solution[selected]);
  };

  const resetBoard = () => {
    setBoard(puzzle.initial);
    localStorage.removeItem(`${storageKey}_${level}`);
  };

  const isComplete = board.every((val, idx) => val === puzzle.solution[idx]);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex gap-1.5">
          {(["Mudah", "Sedang"] as const).map((lv) => (
            <button
              key={lv}
              type="button"
              onClick={() => setLevel(lv)}
              className={`rounded-full px-3 py-1 text-xs font-bold ${
                level === lv ? "bg-neutral-900 text-white" : "bg-neutral-100 text-neutral-600"
              }`}
            >
              {lv}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={giveHint}
            className="rounded-lg bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-800"
          >
            Hint
          </button>
          <button
            type="button"
            onClick={resetBoard}
            className="rounded-lg bg-neutral-100 px-2.5 py-1 text-xs font-semibold text-neutral-600"
          >
            Reset
          </button>
        </div>
      </div>

      {isComplete && (
        <div className="rounded-xl bg-emerald-100 p-3 text-center text-sm font-semibold text-emerald-800">
          Selamat! Papan Sudoku berhasil diselesaikan!
        </div>
      )}

      <div className="grid grid-cols-9 border-2 border-neutral-800 bg-neutral-800 gap-[1px] rounded-lg overflow-hidden">
        {board.map((val, idx) => {
          const isFixed = puzzle.initial[idx] !== 0;
          const isWrong = val !== 0 && val !== puzzle.solution[idx];
          const rightBorder = (idx + 1) % 3 === 0 && (idx + 1) % 9 !== 0 ? "border-r-2 border-r-neutral-800" : "";
          const bottomBorder = Math.floor(idx / 9) % 3 === 2 && Math.floor(idx / 9) !== 8 ? "border-b-2 border-b-neutral-800" : "";

          return (
            <button
              key={idx}
              type="button"
              onClick={() => setSelected(idx)}
              className={`aspect-square flex items-center justify-center text-sm font-semibold transition
                ${selected === idx ? "bg-amber-200" : isFixed ? "bg-neutral-100 text-neutral-900" : "bg-white text-blue-700"}
                ${isWrong ? "!text-red-600 bg-red-50" : ""} ${rightBorder} ${bottomBorder}`}
            >
              {val !== 0 ? val : ""}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-5 gap-1.5">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
          <button
            key={num}
            type="button"
            onClick={() => updateCell(num)}
            className="rounded-lg bg-neutral-100 py-2.5 text-sm font-bold text-neutral-800 active:bg-neutral-300"
          >
            {num}
          </button>
        ))}
        <button
          type="button"
          onClick={() => updateCell(0)}
          className="rounded-lg bg-red-50 py-2.5 text-xs font-semibold text-red-700"
        >
          Hapus
        </button>
      </div>
    </div>
  );
}
