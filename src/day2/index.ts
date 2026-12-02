
import { Effect, FileSystem } from "effect";
import { BunFileSystem, BunRuntime } from "@effect/platform-bun";

const readInputFile = Effect.gen(function*() {
    const fs = yield* FileSystem.FileSystem;
    return yield* fs.readFileString("input/2.in");
});

const order = "oygbvr" as const;

const calculateDist = (start: string, end: string) =>
    ((order.indexOf(end) - order.indexOf(start) + order.length - 1) % order.length) + 1;

const part1 = Effect.gen(function*() {
    const inputRaw = yield* readInputFile;
    const chars = inputRaw.trim().split("");

    let totalDist = calculateDist("r", chars[0]!);

    for (let i = 0; i < chars.length-1; ++i) {
        totalDist += calculateDist(chars[i]!, chars[i+1]!);
    }

    yield* Effect.log(totalDist);
});

const nextFurthest = (curr: string, remaining: string[]) => {
    let next = curr;
    let dist = 0;

    for (const c of remaining) {
        const d = calculateDist(curr, c);
        if (d > dist) {
            next = c;
            dist = d;
        }
    }

    return { next, dist }
};

const part2 = Effect.gen(function*() {
    const inputRaw = yield* readInputFile;
    const chars = inputRaw.trim().split("");
    
    const counts = new Map<string, number>();
    chars.forEach(c => counts.set(c, (counts.get(c) ?? 0)+1));

    Array.from(counts.keys()).forEach(c => {
        if (counts.get(c) === 0) counts.delete(c);
    });

    let current = "r";
    let totalDist = 0;

    while (counts.size > 0) {
        let { next, dist } = nextFurthest(current, Array.from(counts.keys()));
        totalDist += dist;
        current = next;

        const remaining = counts.get(next)! - 1;
        if (remaining === 0) {
            counts.delete(next);
        } else {
            counts.set(next, remaining);
        }
    }

    yield* Effect.log(totalDist);
});

const solution = Effect.gen(function*() {
    yield* part1;
    yield* part2;
});
solution.pipe(Effect.provide(BunFileSystem.layer), BunRuntime.runMain);
