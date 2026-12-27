import { assertNoNetworkCalls } from './helpers/runtime-contract.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const source=fs.readFileSync(new URL('../src/index.template.html',import.meta.url),'utf8');
const core=fs.readFileSync(new URL('../src/vendor/node-editor-core.mjs',import.meta.url));
const favicon=fs.readFileSync(new URL('../assets/favicon.svg',import.meta.url));

function loadHandler(){
  const start=source.indexOf("$('#loadGraphButton').onclick");
  const end=source.indexOf("$('#runButton').onclick",start);
  assert.ok(start>=0 && end>start,'Pipeline load handler must exist');
  return source.slice(start,end);
}

test('v0.9.0 release candidate confirms destructive Pipeline JSON replacement',()=>{
  const handler=loadHandler();
  assert.match(handler,/readEditablePipeline\(await file\.text\(\)\)/);
  assert.match(source,/registry\.migrateGraph\(Core\.deserializeGraph\(serialized\)\)/);
  assert.match(handler,/graph\.app\.id!==['"]pdf-pipeline-builder['"]/);
  assert.match(handler,/canvas\.isDirty\(\)&&!await AppConfirm\.ask\(t\(['"]confirmGraphLoad['"]\),\{confirmKey:['"]confirmReplace['"]\}\)/);
  const confirmIndex=handler.indexOf("AppConfirm.ask(t('confirmGraphLoad')");
  const clearIndex=handler.indexOf('clearRuntimeFiles()');
  const setGraphIndex=handler.indexOf('canvas.setGraph(');
  assert.ok(confirmIndex>=0 && clearIndex>confirmIndex && setGraphIndex>confirmIndex,'confirmation must happen before clearing runtime files or replacing the graph');
});

test('v0.9.0 Pipeline import cancellation can return before any destructive mutation',()=>{
  const reset=source.match(/function clearRuntimeFiles\(\)\{([^\n]+)\}/)?.[1]||'';
  for(const mutation of ['fileStore.clear()','inputErrors.clear()','runtimeStore.clearAll()'])assert.ok(reset.includes(mutation));
  const handler=loadHandler();
  const guard="if(canvas.isDirty()&&!await AppConfirm.ask(t('confirmGraphLoad'),{confirmKey:'confirmReplace'}))return;";
  assert.ok(handler.includes(guard));
  const guardIndex=handler.indexOf(guard);
  for(const mutation of ['clearRuntimeFiles()','canvas.setGraph(']){
    assert.ok(handler.indexOf(mutation)>guardIndex,`${mutation} must happen only after confirmation`);
  }
});

test('v0.9.0 keeps application confirmations in-app and runtime local',()=>{
  assert.doesNotMatch(source,/\b(?:window\.)?(?:confirm|alert|prompt)\s*\(/);
  assert.match(source,/connect-src 'none'/);
  assert.match(source,/frame-src blob:/);
  assertNoNetworkCalls(source);
});

test('release keeps Core compatibility and About information linked to app metadata',()=>{
  assert.ok(core.length>1000);
  assert.ok(favicon.length>20);
  assert.match(source,/coreVersion:'1\.0\.0'/);
  assert.match(source,/id="buildVersion"/);
  assert.match(source,/id="footerVersion"/);
  assert.match(source,/\$\('#buildVersion'\)\.textContent\s*=\s*APP_CONFIG\.version/);
  assert.match(source,/\$\('#footerVersion'\)\.textContent\s*=\s*'v'\s*\+\s*APP_CONFIG\.version/);
  assert.match(source,/new Date\(BUILD_MANIFEST.generatedAtUtc/);
});
