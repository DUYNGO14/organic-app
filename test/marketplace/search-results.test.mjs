import assert from 'node:assert/strict';
import test from 'node:test';
import { searchDemoProducts } from '../../src/features/products/api/fixtures/search-products.data.ts';
import { selectSearchResults } from '../../src/features/products/utils/search-results.ts';
import { emptyProductFilters } from '../../src/features/products/product-filters.ts';
import { getProductDetailSpec } from '../../src/features/products/api/fixtures/product-detail.data.ts';
import { resolveProductPack } from '../../src/features/products/utils/purchasable-product.ts';

const select=(query='',sort='relevant',quick=[],filters=emptyProductFilters,shop)=>selectSearchResults(searchDemoProducts,query,filters,sort,quick,Date.now(),shop);
test('reference produce fixtures use supplied prices and URLs and preserve selected SKU through detail/cart',()=>{
  assert.deepEqual(searchDemoProducts.map(p=>p.price),[45000,52000,48000,65000]);
  for(const product of searchDemoProducts){
    assert.ok(product.image.startsWith('https://'));
    const pack=getProductDetailSpec(product).packages[0];
    assert.equal(pack.price,product.price);
    assert.equal(resolveProductPack(product,pack).sku.id,product.skus[0].id);
  }
});
test('search applies all tokens and real price/popularity ordering',()=>{
  assert.equal(select('CA CHUA').length,4);
  assert.equal(select('cà chua bi').length,2);
  assert.equal(select('không tồn tại').length,0);
  assert.deepEqual(select('','price-asc').map(p=>p.price),[45000,48000,52000,65000]);
  assert.deepEqual(select('','price-desc').map(p=>p.price),[65000,52000,48000,45000]);
  assert.deepEqual(select('','sold').map(p=>p.soldCount),[1800,1100,920,650]);
});
test('quick filters, categories, price bands and shop scope combine without inventing matches',()=>{
  assert.equal(select('','relevant',['fast','sale']).length,2);
  assert.equal(select('','relevant',[],{...emptyProductFilters,certifications:['Organic']}).length,1);
  assert.equal(select('','relevant',[],{...emptyProductFilters,categoryIds:['greens']}).length,1);
  assert.equal(select('','relevant',[],{...emptyProductFilters,priceBand:'25-50'}).length,2);
  assert.equal(select('','relevant',[],emptyProductFilters,'adigo-tech').length,0);
});
