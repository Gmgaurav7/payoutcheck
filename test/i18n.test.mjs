import test from 'node:test';import assert from 'node:assert';
import {LANGUAGES,STRINGS,t,langMeta} from '../src/i18n.mjs';
import fs from 'node:fs';
test('14 languages incl Urdu RTL',()=>{assert.equal(LANGUAGES.length,14);assert.equal(langMeta('ur').dir,'rtl');assert.deepEqual(LANGUAGES.map(l=>l.code),['en','hi','hinglish','bn','ta','te','kn','ml','mr','gu','pa','or','as','ur'])});
test('all keys translated non-empty',()=>{const keys=Object.keys(STRINGS.en);for(const l of LANGUAGES){assert.deepEqual(Object.keys(STRINGS[l.code]).sort(),[...keys].sort(),l.code);for(const k of keys)assert.ok(STRINGS[l.code][k].trim(),l.code+' '+k)}});
test('fallback english',()=>assert.equal(t('xx'),STRINGS.en));
test('index dropdown persist RTL',()=>{const h=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');assert.match(h,/id="langEn"/);assert.match(h,/id="langHi"/);assert.match(h,/==='hi'\?'hi':'en'/);assert.match(h,/payoutcheck-lang/);assert.match(h,/document\.documentElement\.dir/);assert.match(h,/data-i18n="tagline"/)});
