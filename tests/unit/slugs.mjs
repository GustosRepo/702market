import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveEventSlug, decodeEventSlugParam } from '../../src/lib/slugs.ts';

test('an edited event keeps its existing public URL', () => {
  assert.equal(resolveEventSlug('New name', 'legacy_URL', 'legacy_URL'), 'legacy_URL');
});
test('new events normalize the title or a custom path', () => {
  assert.equal(resolveEventSlug("  Mother's Day / 702! ", ''), 'mothers-day-702');
  assert.equal(resolveEventSlug('April', ' Spring  Market '), 'spring-market');
});
test('encoded event paths decode and malformed paths fail safely', () => {
  assert.equal(decodeEventSlugParam('night%20market'), 'night market');
  assert.equal(decodeEventSlugParam('%zz'), undefined);
});
