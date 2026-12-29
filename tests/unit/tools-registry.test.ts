import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  CATEGORIES,
  INDUSTRY_VERTICALS,
  TOOLS,
  BATCH_TOOLS,
  IMAGE_MEDIA_TOOLS,
  PDF_DOCUMENTS_TOOLS,
  DEVELOPER_CODE_TOOLS,
  CRYPTO_SECURITY_TOOLS,
  FINANCIAL_TOOLS,
  TEXT_SEO_TOOLS,
  getToolsByVertical,
  getVerticalCounts,
  getToolsByBatch,
  getDeclarativeSpec,
} from '@/config/tools';
import { VERTICALS } from '@/config/verticals';

describe('src/config/tools/ registry invariants', () => {
  it('exports at least 100 tools (up to 1,000) and 6 categories', () => {
    assert.ok(TOOLS.length >= 100 && TOOLS.length <= 1000);
    assert.equal(CATEGORIES.length, 6);
  });

  it('matches per-category Batch 100 counts plus incremental BATCH_TOOLS in exact order', () => {
    assert.equal(IMAGE_MEDIA_TOOLS.length, 20);
    assert.equal(PDF_DOCUMENTS_TOOLS.length, 15);
    assert.equal(DEVELOPER_CODE_TOOLS.length, 25);
    assert.equal(CRYPTO_SECURITY_TOOLS.length, 10);
    assert.equal(FINANCIAL_TOOLS.length, 15);
    assert.equal(TEXT_SEO_TOOLS.length, 15);

    const combined = [
      ...IMAGE_MEDIA_TOOLS,
      ...PDF_DOCUMENTS_TOOLS,
      ...DEVELOPER_CODE_TOOLS,
      ...CRYPTO_SECURITY_TOOLS,
      ...FINANCIAL_TOOLS,
      ...TEXT_SEO_TOOLS,
      ...BATCH_TOOLS,
    ];
    assert.deepEqual(TOOLS, combined);
  });

  it('has sequential unique IDs (1..N) and unique kebab-case slugs', () => {
    const slugs = new Set<string>();
    const kebabRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

    TOOLS.forEach((tool, idx) => {
      assert.equal(tool.id, idx + 1, `Expected tool at index ${idx} to have id ${idx + 1}`);
      assert.match(tool.slug, kebabRegex, `Invalid kebab-case slug: ${tool.slug}`);
      assert.equal(slugs.has(tool.slug), false, `Duplicate slug detected: ${tool.slug}`);
      slugs.add(tool.slug);
    });
  });

  it('maps every tool to a valid category and populates all required metadata fields', () => {
    const validCategories = new Set<string>(CATEGORIES);

    for (const tool of TOOLS) {
      assert.equal(
        validCategories.has(tool.category),
        true,
        `Unknown category "${tool.category}" on ${tool.slug}`
      );
      assert.ok(tool.name.trim().length > 0, `Empty name on ${tool.slug}`);
      assert.ok(tool.tech.trim().length > 0, `Empty tech on ${tool.slug}`);
      assert.ok(tool.description.trim().length > 0, `Empty description on ${tool.slug}`);
    }
  });

  it('assigns valid +100 batch increments, valid industry verticals (>= 10/vertical), and matching declarative specs', () => {
    const validVerticals = new Set<string>(INDUSTRY_VERTICALS);
    assert.equal(VERTICALS.length, 6);
    assert.equal(getToolsByBatch(100).length, 100);

    for (const tool of TOOLS) {
      assert.ok(
        tool.batch >= 100 && tool.batch <= 1000 && tool.batch % 100 === 0,
        `Expected valid +100 batch (100..1000) on ${tool.slug}, got ${tool.batch}`
      );
      assert.ok(
        Array.isArray(tool.verticals) && tool.verticals.length >= 1 && tool.verticals.length <= 3,
        `Expected 1..3 verticals on ${tool.slug}`
      );
      const unique = new Set(tool.verticals);
      assert.equal(unique.size, tool.verticals.length, `Duplicate verticals on ${tool.slug}`);
      for (const v of tool.verticals) {
        assert.equal(validVerticals.has(v), true, `Unknown vertical "${v}" on ${tool.slug}`);
      }

      if (tool.engineKind && tool.engineKind !== 'custom') {
        const spec = getDeclarativeSpec(tool.slug);
        assert.ok(spec, `Missing DeclarativeToolSpec for ${tool.slug} (${tool.engineKind})`);
        assert.equal(
          spec.kind,
          tool.engineKind,
          `Mismatched spec.kind "${spec.kind}" vs engineKind "${tool.engineKind}" on ${tool.slug}`
        );
      }
    }

    const counts = getVerticalCounts();
    for (const vertical of VERTICALS) {
      const mapped = getToolsByVertical(vertical.slug);
      assert.equal(
        mapped.length,
        counts[vertical.slug],
        `Count mismatch for vertical "${vertical.slug}"`
      );
      assert.ok(
        mapped.length >= 10,
        `Expected at least 10 tools in vertical "${vertical.slug}", got ${mapped.length}`
      );
    }
  });
});
