import assert from 'node:assert/strict';
import test from 'node:test';
import { filterNotifications } from '../../src/features/notifications/utils/notification-filters.ts';
import { profileIdentity, profileMembership } from '../../src/features/account/profile/utils/profile-presentation.ts';

test('notification filters keep old kinds compatible and combine read state correctly',()=>{
  const items=['shopping','promotion','orders','farm','traceability','voucher'].map((kind,id)=>({id:String(id),kind}));
  assert.equal(filterNotifications(items,'all',[]).length,6);
  assert.deepEqual(filterNotifications(items,'promo',[]).map(item=>item.kind),['shopping','promotion']);
  assert.deepEqual(filterNotifications(items,'farm',[]).map(item=>item.kind),['farm','traceability']);
  assert.equal(filterNotifications(items,'voucher',[]).length,1);
  assert.equal(filterNotifications(items,'unread',['0','1']).length,4);
  assert.equal(filterNotifications(items,'unread',items.map(item=>item.id)).length,0);
});
test('profile uses buyer identity, masks contact and reserves sample rewards for explicit demo buyer',()=>{
  assert.equal(profileIdentity({phone:'0987654123',userData:{name:'  Nguyễn Văn A  '}}).name,'Nguyễn Văn A');
  assert.equal(profileIdentity({phone:'0987654123'}).contact,'098••••123');
  assert.equal(profileIdentity({userData:{email:'buyer@example.com'}}).contact,'buyer@example.com');
  assert.equal(profileIdentity(null).name,'Thành viên ADIGO');
  assert.equal(profileMembership('actual-buyer'),null);
  assert.equal(profileMembership('demo-repeat-buyer').nextLevel-profileMembership('demo-repeat-buyer').points,250);
});
