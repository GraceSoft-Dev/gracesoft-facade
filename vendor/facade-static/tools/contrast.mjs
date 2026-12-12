/**
 * Contrast audit (WCAG 2.2 AA) for the colour roles in styles/tokens/color.css.
 *
 *   node tools/contrast.mjs            # check, print failures, exit 1 on any failure
 *   node tools/contrast.mjs --report   # also write docs/contrast-report.md
 *   node tools/contrast.mjs --comments # also rewrite the "audit L | D" ratio comments in color.css
 *
 * It reads the token file itself (no copied hex tables, so it can't drift), resolves every
 * role to its light and its dark swatch through light-dark() and var(), and checks the role
 * pairs below in BOTH themes on every surface they can appear on. tools/tokens.mjs runs it
 * after generating tokens, so a failing role fails the build.
 *
 * Ported in spirit from PaperStack's scripts/check-contrast.mjs (see _reference/).
 */
import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const root = resolve(import.meta.dirname, "..");
const colorFile = resolve(root, "styles", "tokens", "color.css");

/* ───────────────────────────── What to check ───────────────────────────── */

const TEXT = 4.5; // body text (1.4.3)
const UI = 3; // large text, UI boundaries, fills, focus ring (1.4.3 large / 1.4.11)

/** Surfaces text can sit on. */
const SURFACES = ["desk", "bg", "bg-alt", "bg-quiet", "surface", "surface-raised", "surface-float", "surface-quiet", "surface-hover"];
/** Surfaces a control or its boundary can sit on (hover is a state, not a resting surface). */
const RESTING = ["desk", "bg", "bg-alt", "bg-quiet", "surface", "surface-raised", "surface-float", "surface-quiet"];
const STATUSES = ["error", "warning", "success", "info"];
/** Kanban card colours. */
const CARDS = ["card-yellow", "card-pink", "card-blue", "card-green"];

/** [foreground role, background roles, minimum ratio, note] */
export const PAIRS = [
    ["text", [...SURFACES, "surface-inset", "accent-subtle", ...STATUSES.map((s) => `${s}-subtle`)], TEXT, "body text"],
    ["text-muted", [...SURFACES, "surface-inset"], TEXT, "secondary text"],
    ["text", CARDS, TEXT, "kanban card text"],
    ["text-muted", CARDS, TEXT, "kanban card meta"],
    ["placeholder", ["surface-inset", "surface"], TEXT, "placeholder text"],
    ["text-disabled", [...SURFACES, "surface-inset"], UI, "disabled / large text only"],
    ["accent", [...SURFACES, "accent-subtle"], TEXT, "accent text, links, icons"],
    ["accent-hover", [...SURFACES, "accent-subtle"], TEXT, "hovered links"],
    ["link", SURFACES, TEXT, "links"],
    ["on-accent", ["accent-fill", "accent-fill-hover"], TEXT, "button label"],
    ["accent-fill", RESTING, UI, "primary button boundary (D6)"],
    ["accent-fill", ["surface-inset"], UI, "progress / range / switch fill on its track"],
    ["focus-ring", [...RESTING, "surface-inset", "surface-hover"], UI, "focus indicator"],
    ["border-strong", RESTING, UI, "UI boundary"],
    ["border-field", [...RESTING, "surface-inset"], UI, "form-field edge"],
    ["on-highlight", ["highlight"], TEXT, "<mark> text"],
    ["selection-text", ["selection-bg"], TEXT, "selected text"],
    ...["keyword", "string", "number", "function", "tag", "comment", "punctuation"].map((t) =>
        [`code-${t}`, ["surface-inset", "surface", "surface-hover", "bg"], TEXT, `code: ${t}`]),
    ...STATUSES.flatMap((s) => [
        [s, [...SURFACES, `${s}-subtle`], TEXT, `${s} text / icon`],
        [`${s}-border`, ["bg", "bg-alt", "surface", "surface-raised"], UI, `${s} boundary`],
        [`${s}-fill`, ["bg", "bg-alt", "surface", "surface-inset"], UI, `${s} solid badge, meter fill`],
        [`on-${s}`, [`${s}-fill`], TEXT, `text on ${s} fill`],
    ]),
];

/* ───────────────────────────── Colour maths ───────────────────────────── */

function hexToRgb(hex) {
    let h = hex.replace("#", "");
    if (h.length === 3) h = [...h].map((c) => c + c).join("");
    return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
}

function luminance(hex) {
    const [r, g, b] = hexToRgb(hex).map((c) => {
        const s = c / 255;
        return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function ratio(fg, bg) {
    const [a, b] = [luminance(fg), luminance(bg)].sort((x, y) => y - x);
    return (a + 0.05) / (b + 0.05);
}

/* ───────────────────────────── Token resolution ───────────────────────────── */

/** Split "a, b" at the top-level comma (ignores commas inside nested parentheses). */
function splitTop(args) {
    let depth = 0;
    for (let i = 0; i < args.length; i++) {
        if (args[i] === "(") depth++;
        else if (args[i] === ")") depth--;
        else if (args[i] === "," && depth === 0) return [args.slice(0, i).trim(), args.slice(i + 1).trim()];
    }
    return [args.trim()];
}

export async function loadTokens(file = colorFile) {
    const css = (await readFile(file, "utf8")).replace(/\/\*[\s\S]*?\*\//g, "");
    const raw = {};
    for (const m of css.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) raw[m[1]] = m[2].trim();

    /** Resolve a token to a hex for one theme, or null if it isn't an opaque hex colour. */
    const resolveValue = (value, theme, seen = new Set()) => {
        value = value.trim();
        const ld = value.match(/^light-dark\(([\s\S]*)\)$/);
        if (ld) {
            const [light, dark] = splitTop(ld[1]);
            return resolveValue(theme === "light" ? light : dark, theme, seen);
        }
        const v = value.match(/^var\(\s*(--[\w-]+)\s*(?:,([\s\S]*))?\)$/);
        if (v) {
            if (seen.has(v[1])) throw new Error(`Circular token ${v[1]}`);
            if (raw[v[1]] === undefined) {
                if (v[2]) return resolveValue(v[2], theme, seen);
                throw new Error(`Undefined token ${v[1]}`);
            }
            return resolveValue(raw[v[1]], theme, new Set([...seen, v[1]]));
        }
        if (/^#[0-9a-f]{3}([0-9a-f]{3})?$/i.test(value)) return value.toLowerCase();
        return null; // rgb()/transparent/etc. — not auditable as an opaque swatch
    };

    const role = (name, theme) => {
        const key = `--color-${name}`;
        if (raw[key] === undefined) throw new Error(`Unknown role ${key} in tools/contrast.mjs PAIRS`);
        return resolveValue(raw[key], theme);
    };
    return { raw, role };
}

/* ───────────────────────────── Audit ───────────────────────────── */

export async function audit(file = colorFile) {
    const { role } = await loadTokens(file);
    const rows = [];
    for (const [fg, bgs, min, note] of PAIRS) {
        for (const theme of ["light", "dark"]) {
            for (const bg of bgs) {
                const f = role(fg, theme);
                const b = role(bg, theme);
                if (!f || !b) continue;
                const r = ratio(f, b);
                rows.push({ fg, bg, theme, min, note, ratio: r, pass: r >= min, fgHex: f, bgHex: b });
            }
        }
    }
    return rows;
}

/** Minimum ratio per foreground role and theme, for the comments in color.css. */
export function summary(rows) {
    const out = new Map();
    for (const r of rows) {
        const key = r.fg;
        const entry = out.get(key) ?? { min: r.min, note: r.note, light: Infinity, dark: Infinity };
        entry[r.theme] = Math.min(entry[r.theme], r.ratio);
        out.set(key, entry);
    }
    return out;
}

function report(rows) {
    const fails = rows.filter((r) => !r.pass);
    const sum = summary(rows);
    const lines = [
        "# Contrast report",
        "",
        "Generated by `node tools/contrast.mjs --report` from `styles/tokens/color.css`. Do not edit by hand.",
        "",
        `**${rows.length} pairs checked, ${fails.length} failing.** Both themes, every surface listed per role.`,
        "",
        "## Minimum ratio per role",
        "",
        "| Role | Needs | Light (min) | Dark (min) | Used for |",
        "|---|---|---|---|---|",
        ...[...sum].map(([fg, e]) => `| \`--color-${fg}\` | ${e.min}:1 | ${e.light.toFixed(2)} | ${e.dark.toFixed(2)} | ${e.note} |`),
        "",
        "## Every pair",
        "",
        "| Foreground | Background | Theme | Ratio | Needs | Result |",
        "|---|---|---|---|---|---|",
        ...rows.map((r) => `| ${r.fg} \`${r.fgHex}\` | ${r.bg} \`${r.bgHex}\` | ${r.theme} | ${r.ratio.toFixed(2)} | ${r.min} | ${r.pass ? "pass" : "**FAIL**"} |`),
        "",
    ];
    return lines.join("\n");
}

/**
 * Rewrite the ratio comments in color.css from the audit: each audited role line ends with
 * "audit <light min> | <dark min>", inside its existing comment or a new one.
 */
async function writeComments(rows) {
    const sum = summary(rows);
    const css = await readFile(colorFile, "utf8");
    const out = css.replace(/^(\s*--color-([\w-]+)\s*:[^;]+;)([ \t]*\/\*(.*?)\*\/)?[ \t]*$/gm, (line, decl, name, _c, text) => {
        const e = sum.get(name);
        if (!e) return line;
        const note = (text ?? "").replace(/\s*·?\s*audit [\d.]+ \| [\d.]+\s*/, " ").trim();
        const tag = `audit ${e.light.toFixed(1)} | ${e.dark.toFixed(1)}`;
        return `${decl} /* ${note ? `${note} · ` : ""}${tag} */`;
    });
    if (out !== css) await writeFile(colorFile, out);
}

export async function run({ writeReport = false, writeRatioComments = false, quiet = false } = {}) {
    const rows = await audit();
    const fails = rows.filter((r) => !r.pass);
    if (writeReport) await writeFile(resolve(root, "docs", "contrast-report.md"), report(rows));
    if (writeRatioComments) await writeComments(rows);
    if (!quiet || fails.length) {
        console.log(`Contrast: ${rows.length} pairs checked in light and dark, ${fails.length} failing.`);
        for (const f of fails) {
            console.log(`  FAIL ${f.theme.padEnd(5)} ${f.ratio.toFixed(2)}:1 (needs ${f.min}:1)  --color-${f.fg} ${f.fgHex} on --color-${f.bg} ${f.bgHex}`);
        }
    }
    return fails.length === 0;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
    const ok = await run({
        writeReport: process.argv.includes("--report"),
        writeRatioComments: process.argv.includes("--comments"),
    });
    if (!ok) process.exit(1);
}
