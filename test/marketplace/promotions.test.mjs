import assert from 'node:assert/strict';
import test from 'node:test';
import { findVoucherRule } from '../../src/constants/buyer-vouchers.ts';
import { buyerPromotionTotals, allocateDiscount } from '../../src/utils/buyer-promotion-totals.ts';
import { claimVoucherReason, voucherUseReason } from '../../src/utils/voucher-eligibility.ts';
import { vietnamDay } from '../../src/utils/demo-promotion-clock.ts';
import { canDisplayCampaign } from '../../src/features/campaigns/utils/campaign-eligibility.ts';
import { useVoucherStore, getVoucherBuyer } from '../../src/features/vouchers/store/voucher.store.ts';
import { useCartStore } from '../../src/features/cart/store/cart.store.ts';
import { useDemoOrderStore } from '../../src/features/marketplace/store/demo-orders.store.ts';

const chicken = { id: 'thien-thao-chicken', name: 'Gà Thiên Thảo', price: 390000, shopId: 'thien-thao',
  skus: [{ id: 'whole', label: 'Nguyên con', price: 390000, stock: 20 }] };
const kale = { id: 'kale', name: 'Kale', price: 32000, shopId: 'dalat',
  skus: [{ id: 'bag', label: '300g', price: 32000, stock: 20 }] };
const lines = [chicken, kale].map((product, index) => ({ product, pack: product.skus[0], quantity: index ? 2 : 1 }));
const buyer = { signedIn: true, collectedIds: ['chicken-35', 'dalat-10', 'organic-welcome', 'cold-freeship'],
  usedIds: [], purchasedShopIds: [] };
const selected = { product: 'ORGANICVIET', shipping: 'FREESHIP', shops: { 'thien-thao': 'THIENTHAO35', dalat: 'DALAT10' } };

test('shop discounts precede platform discount and shipping; each split total reconciles', () => {
  const total = buyerPromotionTotals(lines, selected, buyer);
  assert.deepEqual(total.errors, []);
  assert.equal(total.shopDiscount, 142900);
  assert.equal(total.platformDiscount, 77775);
  assert.equal(total.total, 263325);
  assert.equal(total.groups.reduce((sum, group) => sum + group.total, 0), total.total);
  assert.equal(total.groups.find(group => group.shopId === 'dalat').shopDiscount, 6400);
});

test('voucher conditions reject wrong shop, product, minimum spend, ownership, usage and expiry', () => {
  const rule = findVoucherRule('chicken-35');
  assert.ok(voucherUseReason(rule, [lines[1]], buyer));
  assert.ok(voucherUseReason(rule, [{ ...lines[0], product: { id: 'eggs', shopId: 'thien-thao' } }], buyer));
  assert.ok(voucherUseReason(findVoucherRule('dalat-10'), [{ ...lines[1], quantity: 1 }], buyer));
  assert.ok(voucherUseReason(rule, lines, { ...buyer, collectedIds: [] }));
  assert.ok(voucherUseReason(rule, lines, { ...buyer, usedIds: [rule.id] }));
  assert.ok(voucherUseReason(rule, lines, buyer, rule.expiresAt));
  assert.ok(buyerPromotionTotals(lines, { ...selected, shops: { dalat: 'THIENTHAO35' } }, buyer).errors.length);
});

test('new-to-shop eligibility is checked on claim; previously claimed vouchers remain usable', () => {
  const rule = findVoucherRule('chicken-35');
  const returning = { ...buyer, collectedIds: [], purchasedShopIds: ['thien-thao'] };
  assert.ok(claimVoucherReason(rule, returning));
  assert.equal(claimVoucherReason(rule, { ...returning, purchasedShopIds: ['dalat'] }), null);
  assert.equal(voucherUseReason(rule, lines, { ...buyer, purchasedShopIds: ['thien-thao'] }), null);
  assert.ok(claimVoucherReason(rule, { ...returning, signedIn: false }));
  assert.ok(claimVoucherReason(findVoucherRule('sold-out'), { ...buyer, collectedIds: [] }));
  const stoppedClaim = { ...rule, claimUntil: rule.startsAt + 1 };
  assert.ok(claimVoucherReason(stoppedClaim, { ...buyer, collectedIds: [] }, rule.startsAt + 2));
  assert.equal(voucherUseReason(stoppedClaim, lines, buyer, rule.startsAt + 2), null);
});

test('integer allocation never exceeds a group and retains every dong', () => {
  for (let amount = 0; amount < 29; amount++) {
    const parts = allocateDiscount(amount, [0, 1, 7, 3, 17]);
    assert.equal(parts.reduce((a, b) => a + b, 0), Math.min(amount, 28));
    assert.ok(parts.every((part, index) => part >= 0 && part <= [0, 1, 7, 3, 17][index]));
  }
});

test('wallets isolate buyers, disallow duplicate claims and retain purchases and used status', () => {
  const wallet = useVoucherStore.getState();
  wallet.switchBuyer('promotion-test-a');
  assert.equal(wallet.collect('chicken-35'), true);
  assert.equal(wallet.collect('chicken-35'), false);
  wallet.switchBuyer('promotion-test-b');
  assert.deepEqual(getVoucherBuyer().collectedIds, []);
  wallet.switchBuyer('promotion-test-a');
  assert.deepEqual(getVoucherBuyer().collectedIds, ['chicken-35']);
  wallet.redeem(['chicken-35'], ['thien-thao']);
  assert.equal(wallet.collect('chicken-35'), false);
  wallet.switchBuyer('guest');
  assert.equal(wallet.collect('chicken-35'), false);
});

test('checkout redeems only on success and repeat submission does not double redeem', () => {
  const wallet = useVoucherStore.getState(); wallet.switchBuyer('promotion-checkout');
  buyer.collectedIds.forEach(id => assert.equal(wallet.collect(id), true));
  const cart = useCartStore.getState(); cart.reset();
  cart.addProduct(chicken, chicken.skus[0], 1); cart.addProduct(kale, kale.skus[0], 2);
  const orders = useDemoOrderStore.getState(); orders.reset();
  orders.startCheckout(useCartStore.getState().lines, true);
  assert.equal(orders.placeOrder(null, {}, false, selected), null);
  assert.deepEqual(getVoucherBuyer().usedIds, []);
  const placed = orders.placeOrder({ name: 'Test', phone: '123', address: 'Test' }, {}, false, selected);
  assert.equal(placed.length, 2);
  assert.equal(placed.reduce((sum, order) => sum + order.total, 0), 263325);
  assert.equal(getVoucherBuyer().usedIds.length, 4);
  assert.deepEqual(orders.placeOrder({ name: 'Test', phone: '123', address: 'Test' }, {}, false, selected), placed);
  assert.equal(getVoucherBuyer().usedIds.length, 4);
});

test('checkout rejects an unclaimed or already-used voucher without creating orders', () => {
  const wallet = useVoucherStore.getState(); wallet.switchBuyer('promotion-invalid-checkout');
  const cart = useCartStore.getState(); cart.reset(); cart.addProduct(chicken, chicken.skus[0], 1);
  const orders = useDemoOrderStore.getState(); orders.reset();
  const address = { name: 'Test', phone: '123', address: 'Test' };
  const vouchers = { product: null, shipping: null, shops: { 'thien-thao': 'THIENTHAO35' } };
  orders.startCheckout(useCartStore.getState().lines, true);
  assert.equal(orders.placeOrder(address, {}, false, vouchers), null);
  assert.equal(useCartStore.getState().lines.length, 1);
  assert.equal(wallet.collect('chicken-35'), true);
  wallet.redeem(['chicken-35'], []);
  assert.equal(orders.placeOrder(address, {}, false, vouchers), null);
  assert.equal(useDemoOrderStore.getState().orders.length, 0);
});

test('campaign eligibility respects dates, membership, session and Vietnam day caps', () => {
  const at = Date.parse('2026-12-23T16:59:59Z');
  const campaign = { enabled: true, startsAt: at - 1, endsAt: at + 2000,
    placements: ['modal', 'mini'], audience: 'all' };
  const context = { at, signedIn: false, purchasedShopIds: [], dismissed: false, modalShown: false };
  assert.equal(canDisplayCampaign(campaign, 'modal', context), true);
  assert.equal(canDisplayCampaign(campaign, 'modal', { ...context, modalShown: true }), false);
  assert.equal(canDisplayCampaign(campaign, 'mini', { ...context, dismissed: true }), false);
  assert.equal(canDisplayCampaign(campaign, 'mini', { ...context, history: { day: vietnamDay(at), count: 3 } }), false);
  assert.equal(canDisplayCampaign(campaign, 'mini', { ...context, at: at + 1000,
    history: { day: vietnamDay(at), count: 3 } }), true);
  assert.equal(canDisplayCampaign(campaign, 'mini', { ...context, at: at + 2000 }), false);
  assert.equal(canDisplayCampaign({ ...campaign, audience: 'members' }, 'mini', context), false);
  assert.equal(canDisplayCampaign({ ...campaign, enabled: false }, 'mini', context), false);
  assert.equal(canDisplayCampaign({ ...campaign, audience: 'new-shop', shopId: 'thien-thao' }, 'mini',
    { ...context, signedIn: true, purchasedShopIds: ['thien-thao'] }), false);
});
