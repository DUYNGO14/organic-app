const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');

const root = path.resolve(__dirname, '..');
const sourceRoot = path.join(root, 'src');
const vi = require('../src/localization/locales/vi.json');
const en = require('../src/localization/locales/en.json');
const contentEn = require('../src/localization/locales/content.en.json');
const uiEn = require('../src/localization/locales/ui.en.json');
const translatedContent = { ...contentEn, ...uiEn };
function flattenEntries(value, prefix = '') {
  return Object.entries(value).flatMap(([key, entry]) => {
    const name = prefix ? `${prefix}.${key}` : key;
    return entry && typeof entry === 'object' && !Array.isArray(entry)
      ? flattenEntries(entry, name)
      : [[name, entry]];
  });
}
const viToEn = new Map(flattenEntries(vi).map(([key, value]) => [value, flattenEntries(en).find(([enKey]) => enKey === key)?.[1]]));

function flatten(value, prefix = '') {
  return Object.entries(value).flatMap(([key, entry]) => {
    const name = prefix ? `${prefix}.${key}` : key;
    return entry && typeof entry === 'object' && !Array.isArray(entry)
      ? flatten(entry, name)
      : [name];
  });
}

function walk(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const file = path.join(directory, entry.name);
    return entry.isDirectory() ? walk(file) : [file];
  });
}

const viKeys = new Set(flatten(vi));
const enKeys = new Set(flatten(en));
const usedKeys = new Map();
const hardcoded = new Map();
const visible = new Map();
const humanText = /[À-ỹ]/u;
const visibleAttributes = new Set(['title', 'subtitle', 'label', 'placeholder', 'message', 'confirmLabel', 'cancelLabel', 'helperText', 'empty', 'accessibilityLabel', 'accessibilityHint', 'pickerTitle', 'actionLabel', 'backdropLabel', 'text1', 'text2']);

for (const file of walk(sourceRoot).filter(name => /\.[jt]sx?$/.test(name))) {
  const source = ts.createSourceFile(file, fs.readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true,
    file.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const relative = path.relative(root, file).replace(/\\/g, '/');
  function visit(node) {
    if (ts.isCallExpression(node) && node.arguments.length && ts.isStringLiteral(node.arguments[0])) {
      const callee = node.expression.getText(source);
      if (callee === 't' || callee === 'i18n.t') {
        const key = node.arguments[0].text;
        if (!usedKeys.has(key)) usedKeys.set(key, []);
        usedKeys.get(key).push(relative);
      }
    }
    const localized = ts.isStringLiteral(node) && ts.isCallExpression(node.parent) &&
      node.parent.expression.getText(source) === 'localizeContent';
    if (!localized && (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node) || ts.isJsxText(node)) && humanText.test(node.text)) {
      if (!hardcoded.has(relative)) hardcoded.set(relative, []);
      hardcoded.get(relative).push(node.text.trim());
    }
    if (ts.isJsxText(node) && humanText.test(node.text.trim()) ||
        ts.isJsxAttribute(node) && visibleAttributes.has(node.name.getText(source)) && node.initializer && ts.isStringLiteral(node.initializer) && humanText.test(node.initializer.text)) {
      const value = ts.isJsxText(node) ? node.text.trim() : node.initializer.text;
      if (!visible.has(relative)) visible.set(relative, []);
      visible.get(relative).push(value);
    }
    ts.forEachChild(node, visit);
  }
  visit(source);
}

const missingInVi = [...enKeys].filter(key => !viKeys.has(key));
const missingInEn = [...viKeys].filter(key => !enKeys.has(key));
const usedMissing = [...usedKeys].filter(([key]) =>
  !(viKeys.has(key) && enKeys.has(key)) &&
  !(viKeys.has(`${key}_one`) && viKeys.has(`${key}_other`) &&
    enKeys.has(`${key}_one`) && enKeys.has(`${key}_other`)));
const hardcodedFiles = [...hardcoded].filter(([, values]) => values.some(Boolean));
const uncovered = hardcodedFiles.map(([file, values]) => ({
  file,
  values: [...new Set(values.filter(Boolean))].filter(value => !Object.hasOwn(translatedContent, value)),
})).filter(item => item.values.length);
process.stdout.write(JSON.stringify({
  missingInVi,
  missingInEn,
  usedMissing,
  hardcodedFiles: hardcodedFiles.map(([file, values]) => ({ file, count: values.length, examples: values.slice(0, 4) })),
  uncoveredCount: uncovered.reduce((sum, item) => sum + item.values.length, 0),
  uncoveredLocaleMatch: uncovered.reduce((sum, item) => sum + item.values.filter(value => viToEn.has(value)).length, 0),
  uncovered: process.argv.includes('--uncovered') ? uncovered : undefined,
  visible: process.argv.includes('--visible') ? [...visible].map(([file, values]) => ({file, values: [...new Set(values)].filter(value => !Object.hasOwn(translatedContent, value))})).filter(item => item.values.length) : undefined,
}, null, 2) + "\n");
