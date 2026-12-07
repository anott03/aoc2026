
import { Effect, FileSystem, Data } from "effect";
import { BunFileSystem, BunRuntime } from "@effect/platform-bun";

const readInputFile = Effect.gen(function*() {
    const fs = yield* FileSystem.FileSystem;
    return yield* fs.readFileString("input/5.in");
});

type ButtonType = Data.TaggedEnum<{
    Num:  { readonly digit: number },
    Mult: { readonly num: number },
    Div:  { readonly num: number },
    Swap: { readonly prevDigit: number, readonly newDigit: number },
    Oct:  {},
    Bksp: {},
}>;

const Button = Data.taggedEnum<ButtonType>();

const parseButtons = (inputRaw: string) => inputRaw.trim().split(" ").map(_s => {
        let s = _s.slice(1, -1);
        if (s.indexOf("/") !== -1) return Button.Div({ num: Number.parseInt(s.slice(1)) });
        if (s.indexOf("*") !== -1) return Button.Mult({ num: Number.parseInt(s.slice(1)) });
        if (s.indexOf("->") !== -1) {
            const nums = s.split("->").map(s => Number.parseInt(s));
            return Button.Swap({ prevDigit: nums[0]!, newDigit: nums[1]! });
        }
        if (s === "oct") return Button.Oct();
        if (s === "bksp") return Button.Bksp();
        return Button.Num({ digit: Number.parseInt(s) });
    });

const press = (v: bigint, b: ButtonType): bigint =>
    Button.$match(b, {
        Num:  ({ digit }) => BigInt(v === 0n ? `${digit}` : `${v}${digit}`),
        Mult: ({ num })   => v * BigInt(num),
        Div:  ({ num })   => v / BigInt(num),
        Swap: ({ prevDigit, newDigit }) => BigInt(`${v}`.replaceAll(`${prevDigit}`, `${newDigit}`)),
        Oct:  () => BigInt(v.toString(8)),
        Bksp: () => {
            const s = `${v}`.slice(0, -1);
            if (s === "") return 0n;
            else return BigInt(s);
        },
    });

const part1 = Effect.gen(function*() {
    const inputRaw = yield* readInputFile;
    const buttons = parseButtons(inputRaw);

    let frontier = new Set([0n]);
    const seen = new Set([0n]);
    for (let i = 0; i < 3; i++) {
        const next = new Set<bigint>();
        for (const v of frontier) {
            for (const b of buttons) {
                next.add(press(v, b));
            }
        }
        next.forEach(v => seen.add(v));
        frontier = next;
    }
    const sum = [...seen].reduce((a, b) => a + b, 0n);
    yield* Effect.log(sum);
});

const part2 = Effect.gen(function*() {
    const inputRaw = yield* readInputFile;
    const buttons = parseButtons(inputRaw);

    const pressLimited = (v: bigint, b: ButtonType): bigint => {
        const next = press(v, b);
        return next > 9999n ? v : next;
    }

    let frontier = new Set([0n]);
    const seen = new Set([0n]);
    while (frontier.size > 0) {
        const next = new Set<bigint>();
        for (const v of frontier) {
            for (const b of buttons) {
                const r = pressLimited(v, b);
                if (!seen.has(r)) {
                    seen.add(r);
                    next.add(r);
                }
            }
        }
        frontier = next;
    }
    const sum = [...seen].reduce((a, b) => a + b, 0n);
    yield* Effect.log(sum);
});

const solution = Effect.gen(function*() {
    yield* part1;
    yield* part2;
});
solution.pipe(Effect.provide(BunFileSystem.layer), BunRuntime.runMain);
