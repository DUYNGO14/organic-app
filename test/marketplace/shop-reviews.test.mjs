import assert from 'node:assert/strict';
import test from 'node:test';
import { shopReviewFixtures } from '../../src/features/marketplace/api/fixtures/shop-reviews.data.ts';
import { filterShopReviews, summarizeShopReviews } from '../../src/features/marketplace/utils/shop-review-summary.ts';

test('shop rating, histograms and tag counts derive from the displayed review source',()=>{
  const summary=summarizeShopReviews(shopReviewFixtures);
  assert.equal(summary.total,3);
  assert.equal(summary.rating,14/3);
  assert.deepEqual(summary.distribution.map(row=>row.count),[2,1,0,0,0]);
  assert.equal(summary.tags.find(tag=>tag.label==='Sản phẩm tươi ngon').count,3);
  const empty=summarizeShopReviews([]);
  assert.equal(empty.rating,0);
  assert.ok(empty.distribution.every(row=>row.percent===0));
});
test('review filters combine media, star, comment, text and tag constraints',()=>{
  assert.equal(filterShopReviews(shopReviewFixtures,'media','',null).length,2);
  assert.equal(filterShopReviews(shopReviewFixtures,'5star','',null).length,2);
  assert.equal(filterShopReviews(shopReviewFixtures,'4star','',null)[0].id,'dalat-r3');
  assert.equal(filterShopReviews(shopReviewFixtures,'all','bo sap',null)[0].id,'dalat-r2');
  assert.equal(filterShopReviews(shopReviewFixtures,'4star','', 'Đóng gói cẩn thận').length,0);
  assert.equal(filterShopReviews(shopReviewFixtures,'text','không có đánh giá này',null).length,0);
});
