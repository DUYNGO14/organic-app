import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const root = fileURLToPath(new URL('../../src/features/seller/products/', import.meta.url));
const walk = directory => readdirSync(directory, { withFileTypes: true }).flatMap(entry =>
  entry.isDirectory() ? walk(path.join(directory, entry.name)) : [path.join(directory, entry.name)]);
const files = walk(root).filter(file => /\.tsx?$/.test(file));
const imports = file => {
  const source = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true);
  return source.statements.filter(node => ts.isImportDeclaration(node) || ts.isExportDeclaration(node))
    .flatMap(node => node.moduleSpecifier && ts.isStringLiteral(node.moduleSpecifier) ? [node.moduleSpecifier.text] : []);
};

test('product layers stay separated and component root remains organized by responsibility', () => {
  assert.ok(readdirSync(path.join(root, 'components'), { withFileTypes: true }).every(entry => entry.isDirectory()));
  for (const file of files) {
    const relative = path.relative(root, file).replaceAll('\\', '/');
    for (const specifier of imports(file)) {
      const base = specifier.startsWith('.') ? path.resolve(path.dirname(file), specifier) : null;
      if (base) assert.ok([base, `${base}.ts`, `${base}.tsx`, path.join(base, 'index.ts'), path.join(base, 'index.tsx')].some(existsSync), `${relative}: unresolved ${specifier}`);
      if (!base?.startsWith(root)) continue;
      const target = path.relative(root, base).replaceAll('\\', '/');
      if (relative.startsWith('screens/') || relative.startsWith('components/')) assert.ok(!target.startsWith('api/'), `${relative} must access API through a hook`);
      if (relative.startsWith('hooks/')) assert.ok(!target.startsWith('components/'), `${relative} must not import components`);
      if (/^components\/(media|shared)\//.test(relative)) assert.ok(!/^components\/(editor|skus|preview|detail)\//.test(target), `${relative} depends on a higher-level component`);
    }
  }
});

test('product modules contain no circular dependencies', () => {
  const graph = new Map(files.map(file => [file, imports(file).flatMap(specifier => {
    if (!specifier.startsWith('.')) return [];
    const base = path.resolve(path.dirname(file), specifier);
    const target = [base, `${base}.ts`, `${base}.tsx`].find(candidate => files.includes(candidate));
    return target ? [target] : [];
  })]));
  const visited = new Set(), active = new Set();
  function visit(file, chain = []) {
    assert.ok(!active.has(file), `Circular import: ${[...chain, file].map(item => path.relative(root, item)).join(' -> ')}`);
    if (visited.has(file)) return;
    active.add(file);
    for (const target of graph.get(file)) visit(target, [...chain, file]);
    active.delete(file); visited.add(file);
  }
  for (const file of files) visit(file);
});
