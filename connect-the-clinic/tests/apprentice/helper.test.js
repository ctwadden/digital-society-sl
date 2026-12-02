/** The live address helper splits only addresses the model itself accepts (T13 finding F1). */
import test from 'node:test';
import assert from 'node:assert/strict';
import {halves} from '../../dist/apprentice/ui.js';
import {parseIPv4} from '../../dist/engine.js';

test('helper rejects every address the model rejects, including leading zeroes',()=>{
  for(const bad of ['10.12.1.040','010.12.1.40','10.12.1','10.12.1.256','10.12.1.4a','10.12. 1.40','',null])assert.equal(halves(bad,'255.255.255.0'),null,String(bad));
  assert.equal(halves('10.12.1.40','255.255.255.00'),null,'mask grammar too');
});
test('helper splits valid addresses by whole-number masks and agrees with the model parser',()=>{
  assert.deepEqual(halves(' 172.20.8.77 ','255.255.255.0'),{street:'172.20.8',house:'77',k:3});
  assert.deepEqual(halves('172.20.9.5','255.255.0.0'),{street:'172.20',house:'9.5',k:2});
  assert.deepEqual(halves('172.20.8.77','255.255.255.128'),{odd:true});
  for(const a of ['0.0.0.0','10.12.1.40','255.255.255.255'])assert.notEqual(parseIPv4(a),null);
});
