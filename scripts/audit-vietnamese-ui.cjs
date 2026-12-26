const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');

const sourceRoot = path.join(__dirname, '..', 'src');
const vi = require('../src/localization/locales/vi.json');
const en = require('../src/localization/locales/en.json');
const vietnamese = /[À-ỹĐđ]/u;
const translated = new Set();

function collectTranslations(vietnameseNode, englishNode) {
  for (const [key, value] of Object.entries(vietnameseNode)) {
    const englishValue = englishNode?.[key];
    if (typeof value === 'string' && typeof englishValue === 'string') translated.add(value);
    else if (value && typeof value === 'object') collectTranslations(value, englishValue);
  }
}
collectTranslations(vi, en);

function filesUnder(folder) {
  return fs.readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(folder, entry.name);
    if (entry.isDirectory()) return filesUnder(file);
    return /\.(ts|tsx)$/.test(entry.name) ? [file] : [];
  });
}

const findings = [];
for (const file of filesUnder(sourceRoot)) {
  const source = ts.createSourceFile(file, fs.readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true,
    file.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  function visit(node) {
    let value;
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node) || ts.isJsxText(node)) value = node.text.trim();
    if (value && vietnamese.test(value) && !translated.has(value)) {
      const line = source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1;
      findings.push({ file: path.relative(sourceRoot, file).replace(/\\/g, '/'), line, value: value.replace(/\s+/g, ' ').slice(0, 110) });
    }
    ts.forEachChild(node, visit);
  }
  visit(source);
}

const groups = new Map();
for (const finding of findings) groups.set(finding.file, (groups.get(finding.file) ?? 0) + 1);
console.log(`${findings.length} Vietnamese literals without an exact vi/en translation in ${groups.size} files.`);
console.log('Most affected files:');
for (const [file, count] of [...groups].sort((a, b) => b[1] - a[1]).slice(0, 25)) console.log(`${count}\t${file}`);
if (process.argv.includes('--all')) {
  for (const { file, line, value } of findings) console.log(`${file}:${line}\t${value}`);
}
