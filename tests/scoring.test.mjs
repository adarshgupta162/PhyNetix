import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';
async function load(path) {
  const source = await readFile(new URL('../' + path, import.meta.url), 'utf8');
  const js = ts.transpileModule(source, {compilerOptions: {target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText;
  return import('data:text/javascript;base64,' + Buffer.from(js).toString('base64'));
}
const cases = [
 ['single_choice','A','A',4], ['single_choice','A',0,4], ['single_choice','A','0junk',-1],
 ['single_choice','A',['A','B'],-1], ['single_choice','A','',0],
 ['integer','12','12abc',-1], ['integer','12','12.0',4], ['integer','0','0',4],
 ['integer','0','0x0',-1], ['integer','1e2','100',4], ['integer','0',[],0],
 ['multiple_choice',['A','C'],['A','C'],4], ['multiple_choice',['A','C'],['A'],1],
 ['multiple_choice',['A','C'],['A','B'],-1], ['multiple_choice',[],['A'],-1],
];
for (const file of ['src/lib/testScoring.ts','supabase/functions/_shared/scoring.ts']) {
  test(file, async () => {
    const {evaluateQuestionScore} = await load(file);
    for (const [sectionType,correctAnswer,userAnswer,expected] of cases) {
      assert.equal(evaluateQuestionScore({sectionType,correctAnswer,userAnswer}).marksObtained,expected,JSON.stringify([sectionType,correctAnswer,userAnswer]));
    }
    assert.equal(evaluateQuestionScore({sectionType:'integer',correctAnswer:2,userAnswer:'',isBonus:true}).marksObtained,4);
  });
}
