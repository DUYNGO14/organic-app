import assert from 'node:assert/strict';
import test from 'node:test';
import { searchDemoProducts } from '../../src/features/products/api/fixtures/search-products.data.ts';
import { marketplaceDemoProducts } from '../../src/features/products/api/fixtures/marketplace-products.data.ts';
import { categoryDiscoveryGroups } from '../../src/features/products/api/fixtures/category-discovery.data.ts';
import { categoryGroupParams, categoryGroupProducts } from '../../src/features/products/utils/category-discovery.ts';
import { selectSearchResults } from '../../src/features/products/utils/search-results.ts';
import { emptyProductFilters } from '../../src/features/products/product-filters.ts';
import { promotionDemoEpoch } from '../../src/utils/demo-promotion-clock.ts';

const catalogProducts = [...searchDemoProducts, ...marketplaceDemoProducts];

test('discovery tile counts and grouped category links produce identical result sets', () => {
  for (const group of categoryDiscoveryGroups) {
    const params = categoryGroupParams(group);
    const results = selectSearchResults(catalogProducts, params.q, { ...emptyProductFilters, categoryIds: params.categoryId.split(',') }, 'relevant', [], promotionDemoEpoch);
    assert.deepEqual(results.map(product => product.id).sort(), categoryGroupProducts(catalogProducts, group).map(product => product.id).sort(), group.id);
    assert.ok(group.image.startsWith('https://'));
  }
  const combo = categoryDiscoveryGroups.find(group => group.id === 'combo');
  assert.deepEqual(categoryGroupProducts(catalogProducts, combo).map(product => product.id), ['tomato-salad-combo']);
});
