import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { needsWebBuild, selectVitestCommands } from './agent-plan.mjs';

describe('web planner', () => {
  it('runs the whole suite on a wide diff', () => {
    const files = Array.from({ length: 31 }, (_, i) => `src/features/x/file-${i}.ts`);
    const plan = selectVitestCommands(files, files, 'web');
    assert.equal(plan.wide, true);
    assert.deepEqual(
      plan.commands.map(([label]) => label),
      ['unit tests (all)', 'typecheck', 'lint'],
    );
  });

  it('runs related tests for a source file and not the architecture suite', () => {
    const file = 'src/features/cart/cart.ts';
    const plan = selectVitestCommands([file], [file], 'web');
    const labels = plan.commands.map(([label]) => label);
    assert.equal(labels.includes('vitest related'), true);
    assert.equal(labels.includes('test:arch'), false);
    assert.equal(labels.includes('format'), false);
  });

  it('names a production build only for route and config files', () => {
    assert.equal(needsWebBuild(['src/app/(shop)/cart/page.tsx']), true);
    assert.equal(needsWebBuild(['next.config.ts']), true);
    assert.equal(needsWebBuild(['src/features/cart/cart.ts']), false);
  });
});
