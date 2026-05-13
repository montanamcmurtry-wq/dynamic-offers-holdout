#!/usr/bin/env node
// port_components.mjs
//
// Bulk-port source components into the target's _components/ or _data/ directory,
// performing filename case conversion and applying the regex transformation rules
// from references/transformation-rules.md.
//
// Usage:
//   node port_components.mjs <source-dir> <target-dir> [options]
//
// Options:
//   --mode=components|data    Rename convention: kebab→PascalCase (default) or kebab→camelCase
//   --dry-run                 Print planned actions without writing
//   --help                    Show this help
//
// Design:
//   - Track A files only (components, data, types). Do not run on state/context/page-entry files.
//   - The script is intentionally conservative: regex rules that could have false positives
//     (like blanket interface→type) are scoped to line-start declarations only.
//   - The script emits a per-file change report so a reviewer can scan what was touched.

import fs from "node:fs"
import path from "node:path"
import process from "node:process"

// -------- CLI parsing --------

const args = process.argv.slice(2)
if (args.includes("--help") || args.length < 2) {
  console.log(`Usage: node port_components.mjs <source-dir> <target-dir> [--mode=components|data] [--dry-run]

  --mode=components   Rename kebab-case files → PascalCase (default).
  --mode=data         Rename kebab-case files → camelCase (for _data/).
  --dry-run           Print planned actions without writing files.
`)
  process.exit(args.includes("--help") ? 0 : 1)
}

const sourceDir = path.resolve(args[0])
const targetDir = path.resolve(args[1])
const mode = (args.find((a) => a.startsWith("--mode="))?.split("=")[1] ?? "components")
const dryRun = args.includes("--dry-run")

if (!["components", "data"].includes(mode)) {
  console.error(`Invalid --mode: ${mode}. Expected "components" or "data".`)
  process.exit(1)
}

if (!fs.existsSync(sourceDir)) {
  console.error(`Source directory does not exist: ${sourceDir}`)
  process.exit(1)
}

// -------- Case conversion --------

/** kebab-case → PascalCase (e.g. "filter-bar" → "FilterBar") */
function toPascalCase(name) {
  return name
    .split("-")
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join("")
}

/** kebab-case → camelCase (e.g. "experience-types" → "experienceTypes") */
function toCamelCase(name) {
  const parts = name.split("-").filter(Boolean)
  return parts
    .map((w, i) => (i === 0 ? w : w.charAt(0).toUpperCase() + w.slice(1)))
    .join("")
}

/** Transform a filename's basename (without extension) per mode. Leaves already-cased names alone. */
function transformBasename(base) {
  // If the name contains no hyphens, assume it's already in its intended case.
  if (!base.includes("-")) return base
  return mode === "components" ? toPascalCase(base) : toCamelCase(base)
}

// -------- Regex transformation rules --------
//
// Applied in order. Order matters: import-source rewrites come before symbol rewrites
// so we don't leave dangling imports.
//
// Each rule has:
//   name: stable identifier (appears in the change report)
//   test: regex that must match somewhere in the file for the rule to be considered applied
//   apply: function (contents) → contents
//
// For most rules `apply` is a simple replace; a few require more care.

const RULES = [
  {
    name: "drop-use-client",
    test: /^["']use client["'];?\s*$/m,
    apply: (src) => src.replace(/^["']use client["'];?\s*\n/m, ""),
  },
  {
    name: "drop-next-font-import",
    test: /from\s+["'](?:next\/font|geist\/font\/)/,
    apply: (src) =>
      src.replace(/^import\s+[^"'\n]+\s+from\s+["'](?:next\/font[^"']*|geist\/font\/[^"']+)["'];?\s*\n/gm, ""),
  },
  {
    name: "drop-next-image-import",
    test: /from\s+["']next\/image["']/,
    apply: (src) => src.replace(/^import\s+\w+\s+from\s+["']next\/image["'];?\s*\n/gm, ""),
  },
  {
    name: "next-image-to-img",
    test: /<Image(\s|\/|>)/,
    apply: (src) => src.replace(/<Image(\s|\/|>)/g, "<img$1").replace(/<\/Image>/g, "</img>"),
  },
  {
    name: "next-navigation-source",
    test: /from\s+["']next\/navigation["']/,
    apply: (src) => src.replace(/from\s+["']next\/navigation["']/g, 'from "react-router"'),
  },
  {
    name: "use-router-hook",
    test: /\buseRouter\s*\(/,
    apply: (src) =>
      src
        // rewrite the import symbol
        .replace(/\buseRouter\b/g, "useNavigate")
        // rewrite the common binding pattern
        .replace(/const\s+router\s*=\s*useNavigate\s*\(\s*\)/g, "const navigate = useNavigate()")
        // any surviving `router.push(` → `navigate(`
        .replace(/\brouter\.push\s*\(/g, "navigate(")
        .replace(/\brouter\.replace\s*\(/g, "navigate(")
        .replace(/\brouter\.back\s*\(\s*\)/g, "navigate(-1)"),
  },
  {
    name: "ui-path",
    test: /from\s+["']@\/components\/ui\//,
    apply: (src) => src.replace(/from\s+(["'])@\/components\/ui\//g, "from $1@/app/components/ui/"),
  },
  {
    name: "utils-path",
    test: /from\s+["']@\/lib\/utils["']/,
    apply: (src) => src.replace(/from\s+(["'])@\/lib\/utils\1/g, "from $1@/app/components/ui/utils$1"),
  },
  {
    name: "interface-to-type",
    // Match line-start `interface Foo {` or `export interface Foo {`
    // (not `declare interface`, not implements clauses — those are rare and would be
    // false positives in prototype code, but if they appear the user must fix manually).
    test: /^(?:export\s+)?interface\s+\w+\s*\{/m,
    apply: (src) => src.replace(/^(export\s+)?interface\s+(\w+)(\s*)\{/gm, "$1type $2 =$3{"),
  },
  {
    name: "default-export-function",
    // `export default function Foo(` → `export function Foo(`
    // Intentionally only matches function declarations, not `export default Foo` value exports.
    test: /^export\s+default\s+function\s+\w+/m,
    apply: (src) => src.replace(/^export\s+default\s+function\s+(\w+)/gm, "export function $1"),
  },
  {
    name: "relative-sibling-kebab-import-pascal",
    // `from "./filter-bar"` → `from "./FilterBar"` (components mode only)
    test: /from\s+["']\.\/[a-z][a-z0-9-]*["']/,
    apply: (src) => {
      if (mode !== "components") return src
      return src.replace(/from\s+(["'])\.\/([a-z][a-z0-9-]*)\1/g, (_m, q, name) => {
        if (!name.includes("-")) return _m
        return `from ${q}./${toPascalCase(name)}${q}`
      })
    },
  },
  {
    name: "relative-sibling-kebab-import-camel",
    // `from "./experience-types"` → `from "./experienceTypes"` (data mode only)
    test: /from\s+["']\.\/[a-z][a-z0-9-]*["']/,
    apply: (src) => {
      if (mode !== "data") return src
      return src.replace(/from\s+(["'])\.\/([a-z][a-z0-9-]*)\1/g, (_m, q, name) => {
        if (!name.includes("-")) return _m
        return `from ${q}./${toCamelCase(name)}${q}`
      })
    },
  },
]

// -------- File walk --------

function walk(dir) {
  const out = []
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) out.push(...walk(full))
    else if (/(\.d\.ts|\.(tsx?|jsx?))$/.test(entry.name)) out.push(full)
  }
  return out
}

const sourceFiles = walk(sourceDir)
if (sourceFiles.length === 0) {
  console.error(`No .d.ts/.ts/.tsx/.js/.jsx files found under ${sourceDir}`)
  process.exit(1)
}

if (!dryRun && !fs.existsSync(targetDir)) {
  fs.mkdirSync(targetDir, { recursive: true })
}

// -------- Process each file --------

let totalFiles = 0
let totalRenames = 0
let totalRulesApplied = 0
const reportRows = []

for (const src of sourceFiles) {
  const rel = path.relative(sourceDir, src)
  const dir = path.dirname(rel)
  const ext = path.extname(rel)
  const base = path.basename(rel, ext)
  const renamedBase = transformBasename(base)
  const targetRel = path.join(dir, renamedBase + ext)
  const targetPath = path.join(targetDir, targetRel)

  let contents = fs.readFileSync(src, "utf8")
  const appliedRules = []
  for (const rule of RULES) {
    if (rule.test.test(contents)) {
      const before = contents
      contents = rule.apply(contents)
      if (contents !== before) appliedRules.push(rule.name)
    }
  }

  totalFiles++
  if (base !== renamedBase) totalRenames++
  totalRulesApplied += appliedRules.length
  reportRows.push({
    src: rel,
    target: targetRel,
    renamed: base !== renamedBase,
    rules: appliedRules,
  })

  if (!dryRun) {
    fs.mkdirSync(path.dirname(targetPath), { recursive: true })
    fs.writeFileSync(targetPath, contents)
  }
}

// -------- Report --------

console.log(`\nPort report (mode=${mode}${dryRun ? ", DRY RUN" : ""}):`)
console.log(`  source: ${sourceDir}`)
console.log(`  target: ${targetDir}`)
console.log(`  files: ${totalFiles}`)
console.log(`  renamed: ${totalRenames}`)
console.log(`  total rule applications: ${totalRulesApplied}\n`)

for (const row of reportRows) {
  const arrow = row.renamed ? "→" : " "
  const rulesStr = row.rules.length ? `  [${row.rules.join(", ")}]` : ""
  console.log(`  ${row.src} ${arrow} ${row.target}${rulesStr}`)
}

console.log(`\nNext steps:`)
console.log(`  1. Read 2-3 ported files as a sanity check.`)
console.log(`  2. Run 'npm run typecheck' in the target project.`)
console.log(`  3. Fix remaining issues with surgical Edit calls — do not rewrite files.`)
console.log(`  4. Structural transformations (state, routing, raw-HTML→shadcn) remain manual.`)
