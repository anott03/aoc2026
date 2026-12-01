import { Effect, FileSystem } from "effect";
import { BunFileSystem, BunRuntime } from "@effect/platform-bun";

const readInputFile = Effect.gen(function*() {
    const fs = yield* FileSystem.FileSystem;
    return yield* fs.readFileString("input/1.in");
});

const part1 = Effect.gen(function*() {
    const inputRaw = yield* readInputFile;
    const input = inputRaw
        .trim()
        .split("\n")
        .map(s => Number.parseInt(s));


    const hist = new Map<number, number>();

    input.forEach(n => {
        if (hist.has(n)) {
            hist.set(n, hist.get(n)!+1);
        } else {
            hist.set(n, 1);
        }
    });

    const arr = Array.from(hist.entries()).sort((pair1, pair2) => (pair1[1]-pair2[1])*-1);
    yield* Effect.log(arr[0]![0]*arr[1]![0]*arr[2]![0]);
});

part1.pipe(Effect.provide(BunFileSystem.layer), BunRuntime.runMain);

const part2 = Effect.gen(function*() {
    const inputRaw = yield* readInputFile;
    const input = inputRaw
        .trim()
        .split("\n")
        .map(s => Number.parseInt(s));

    const hist = new Map<number, number>();

    input.forEach(n => {
        if (hist.has(n)) {
            hist.set(n, hist.get(n)!+1);
        } else {
            hist.set(n, 1);
        }
    });

    const arr = Array.from(hist.entries()).sort((pair1, pair2) => pair1[1]-pair2[1]);
    yield* Effect.log(arr[0]![0]*arr[1]![0]*arr[2]![0]);
});

part2.pipe(Effect.provide(BunFileSystem.layer), BunRuntime.runMain);
