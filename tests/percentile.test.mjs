import test from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';import ts from 'typescript';
const source=await readFile(new URL('../src/lib/percentilePrediction.ts',import.meta.url),'utf8');
const js=ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText;
const {parseCalibration,predictPercentile,readCalibration}=await import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'));
test('exact points and linear interpolation',()=>{const c=parseCalibration('hard','180,99\n100,90\n150,97');assert.equal(predictPercentile(150,c).percentile,97);assert.equal(predictPercentile(165,c).percentile,98);assert.equal(predictPercentile(90,c),null);assert.equal(predictPercentile(181,c),null);assert.deepEqual(readCalibration({percentilePrediction:c}),c);});
test('invalid curves rejected',()=>{for(const v of ['100,90\n100,99','100,90\n120,80','100,90\n120,101','100abc,90\n120,99','100,90'])assert.throws(()=>parseCalibration('medium',v));});
