import { Effect, FileSystem } from "effect";
import { BunFileSystem, BunRuntime } from "@effect/platform-bun";

const readInputFile = Effect.gen(function*() {
    const fs = yield* FileSystem.FileSystem;
    return yield* fs.readFileString("input/3.in");
});


const part1 = Effect.gen(function*() {
    const inputRaw = yield* readInputFile;
    const rows = inputRaw.trim().split("\n");
    const grid = rows.map(row => row.split(""));

    const ROWS = grid.length;
    const COLS = grid[0]!.length;

    let count = 0;

    const countSquares = (r: number, c: number) => Effect.gen(function*() {
        const row = grid[r]!;
        for (let j = c+1; j < COLS && j < ROWS-r+c; ++j) {
            const offset = j-c;
            if (row[j] === "#" && grid[r+offset]![c] === "#" && grid[r+offset]![c+offset] === "#") {
                count++;
            }
        }
    });

    for (let i = 0; i < ROWS; ++i) {
        for (let j = 0; j < COLS; ++j) {
            if (grid[i]![j] === "#") {
                yield* countSquares(i, j);
            }
        }
    }

    yield* Effect.log(count);
});

const part2 = Effect.gen(function*() {
    const inputRaw = yield* readInputFile;
    const rows = inputRaw.trim().split("\n");
    const grid = rows.map(row => row.split(""));

    const ROWS = grid.length;
    const COLS = grid[0]!.length;

    let count = 0;
    let trees = new Array<Array<number>>();
    let treesSet = new Set<number>();

    grid.forEach((row, i) => {
        row.forEach((c, j) => {
            if (c === "#") {
                trees.push([i, j]);
                treesSet.add(i*COLS+j);
            }
        });
    });

    const inBounds = ([r, c]: number[]) => r! >= 0 && r! < ROWS && c! >= 0 && c! < COLS;

    for (let i = 0; i < trees.length; ++i) {
        for (let j = 0; j < trees.length; ++j) {
            if (i===j) continue;

            const Q = trees[i]!;
            const P = trees[j]!;

            const d = [Q[0]! - P[0]!, Q[1]!-P[1]!]
            const dprime = [d[1], d[0]!*-1]

            const R = [Q[0]! + dprime[0]!, Q[1]! + dprime[1]!]
            const S = [P[0]! + dprime[0]!, P[1]! + dprime[1]!]

            if (inBounds(R) && inBounds(S) && treesSet.has(R[0]!*COLS+R[1]!) && treesSet.has(S[0]!*COLS+S[1]!)) {
                count++;
            }
        }
    }

    yield* Effect.log(count / 4);
});

const solution = Effect.gen(function*() {
    yield* part1;
    yield* part2;
});
solution.pipe(Effect.provide(BunFileSystem.layer), BunRuntime.runMain);
