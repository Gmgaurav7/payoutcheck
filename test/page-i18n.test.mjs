import test from 'node:test';import assert from 'node:assert';
import {PAGE_REGIONAL} from '../src/page-i18n.mjs';
import fs from 'node:fs';
const LANGS=['mr','kn','ta','te','bn','gu','ml','pa','or','as','ur'];
test('all regional languages present, same keys',()=>{
  assert.deepEqual(Object.keys(PAGE_REGIONAL).sort(),[...LANGS].sort());
  const keys=Object.keys(PAGE_REGIONAL.mr).sort();
  for(const l of LANGS){assert.deepEqual(Object.keys(PAGE_REGIONAL[l]).sort(),keys,l);
    for(const k of keys)assert.ok(PAGE_REGIONAL[l][k].trim().length>2,l+' '+k);}
});
test('same facts every language: price, refund, 48h, 30d, OTP',()=>{
  for(const l of LANGS){const p=PAGE_REGIONAL[l];
    assert.ok(p.manualTitle.includes('₹999'),l+' price');
    assert.ok(p.manualBody.includes('₹999')&&p.manualBody.includes('48'),l+' refund/48h');
    assert.ok(p.privacyLine.includes('OTP')&&p.privacyLine.includes('30'),l+' privacy');
    assert.ok(p.limitMsg.includes('3')&&p.limitMsg.includes('₹999'),l+' limit');
    assert.ok(p.hook.includes('Swiggy/Zomato'),l+' hook');}
});
test('no affiliation or recovery guarantee claim',()=>{
  for(const l of LANGS){const all=Object.values(PAGE_REGIONAL[l]).join(' ');
    assert.ok(!/partner of Swiggy|official partner|guaranteed recovery|100% refund guarantee/i.test(all),l);}
});
test('index dropdown default english, urdu rtl via langMeta',()=>{
  const h=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
  assert.match(h,/id="lang"/);assert.match(h,/value="ur"/);assert.match(h,/value="as"/);
  assert.match(h,/:'en'/);assert.match(h,/document\.documentElement\.dir/);
  assert.match(h,/aria-label="Language/);
});
test('legal pages english authoritative summary all languages',()=>{
  for(const f of ['terms.html','privacy.html','refund.html','contact.html']){
    const h=fs.readFileSync(new URL('../'+f,import.meta.url),'utf8');
    assert.match(h,/id="lang"/,f);assert.match(h,/const SUM=/,f);
    for(const l of LANGS)assert.ok(h.includes('"'+l+'"'),f+' '+l);}
});
