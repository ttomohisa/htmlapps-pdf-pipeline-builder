'use strict';

const assert=require('node:assert/strict'), fs=require('node:fs'), vm=require('node:vm'), path=require('node:path');
const {pathToFileURL}=require('node:url');
const pw=require('playwright');
const pdf=vm.createContext({Uint8Array,ArrayBuffer,TextEncoder,TextDecoder,console});
vm.runInContext(require('../tests/helpers/built-writer.cjs'),pdf);
const docApi=vm.runInContext('PDFLib.PDFDocument',pdf);

async function documentBytes(name,n){
  const source=await docApi.create();
  for(let i=0;i<n;i++){
    const page=source.addPage();
    page.drawText(name+' · page '+(i+1),{x:48,y:690,size:30});
    page.drawRectangle({x:48,y:460,width:110*(i+2),height:145,color:vm.runInContext('PDFLib.rgb(.086,.384,.310)',pdf)});
  }
  return Buffer.from(await source.save());
}

async function testView(browser,{entry,phone,lang,fixture,directory,encrypted}){
  const context=await browser.newContext({locale:lang,reducedMotion:'reduce',acceptDownloads:true,colorScheme:'dark',
    viewport:phone?{width:393,height:852}:{width:1360,height:900},hasTouch:phone});
  const p=await context.newPage(),errors=[],web=[];
  p.setDefaultTimeout(9_000);
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',c=>{if(c.type()==='error')errors.push(c.text().slice(0,150))});
  p.on('request',r=>{if(/^https?:/.test(r.url())&&r.resourceType()!=='document')web.push(r.url())});
  const G=()=>p.evaluate(()=>PDFPipelineBuilderApp.getGraph());
  const stable=async()=>p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  const L=s=>p.locator(s);
  const click=s=>phone?L(s).tap():L(s).click();
  const waitText=async(sel,re)=>p.waitForFunction(({sel,source})=>new RegExp(source).test(document.querySelector(sel)?.textContent||''),{sel,source:re.source});
  const node=id=>click('.nec-node[data-node-id="'+id+'"]');
  const port=({nodeId,portId})=>L('.nec-port[data-node-id="'+nodeId+'"][data-port-id="'+portId+'"]');
  async function closeInspector(){
    if(phone){await click('.inspector .mobile-sheet-done');await L('.inspector').waitFor({state:'hidden'});await stable()}
  }
  async function selectEdge(id){
    const pos=await L('.nec-edge-hit[data-edge-id="'+id+'"]').evaluate(path=>{
      // The paired cubic control points make the bounding-box midpoint a point on the edge.
      // getScreenCTM() does not account for the CSS ancestor scale reliably on WebKit.
      const rect=path.getBoundingClientRect(),x=rect.left+rect.width/2,y=rect.top+rect.height/2;
      if(document.elementFromPoint(x,y)!==path)throw new Error('Connection is not touchable at its rendered midpoint');
      return {x,y};
    });
    if(phone)await p.touchscreen.tap(pos.x,pos.y);
    else await p.mouse.click(pos.x,pos.y);
    await L('#insertStepButton').waitFor({state:'visible'});
    assert.equal(await L(phone?'.inspector .mobile-sheet-title':'#inspectorHeading').innerText(),lang==='ja'?'接続':'Connection');
    const edge=(await G()).edges.find(e=>e.id===id);
    const labels=await Promise.all([edge.source,edge.target].map(endpoint=>port(endpoint).getAttribute('aria-label')));
    assert.deepEqual(await L('.edge-card strong').allTextContents(),labels);
  }
  const sameGraph=async expected=>{const {nodes,edges}=await G();assert.deepEqual({nodes,edges},{nodes:expected.nodes,edges:expected.edges})};
  const openResult=async()=>{
    await click('#viewOutputButton');await L('#outputPreviewDialog').waitFor({state:'visible'});
    await waitText('#outputPreviewOrigin',/Review notes\.pdf/);
  };
  async function run(){
    await click(phone?'#mobileRunButton':'#runButton');
    await p.waitForFunction(()=>!document.querySelector('#savePdfButton').disabled);
  }
  const label=[phone?'mobile':'desktop',lang,entry.split('/').at(-1)].join(' ');
  let step='startup';
  try{
    await p.goto(entry.startsWith('https://')?entry:pathToFileURL(path.resolve(entry)).href);
    await p.waitForFunction(()=>globalThis.PDFPipelineBuilderApp?.appVersion);
    if(await L('html').getAttribute('lang')!==lang)await click('#languageButton');
    await stable();
    assert.equal(await p.evaluate(()=>PDFPipelineBuilderApp.appVersion),require('../app.config.json').version);
    assert.equal(await p.evaluate(()=>getComputedStyle(document.documentElement).colorScheme),'light');
    for(const selector of ['#toast','.inspector','.nec-node']){
      assert.equal(await L(selector).first().evaluate(el=>getComputedStyle(el).transitionDuration),'0s');
    }

    step='reject duplicate connection with a localized explanation';
    const original=(await G()).edges.find(edge=>edge.id==='edge-1');
    for(const endpoint of [original.source,original.target]){
      if(phone)await port(endpoint).tap();
      else await port(endpoint).press('Enter');
    }
    await waitText('#toast',lang==='ja'?/すでに/:/already connected/);
    await p.keyboard.press('Escape');
    if(!phone){
      step='reject a drag that would create a loop';
      const before=await G();
      await port({nodeId:'rotate-1',portId:'out'}).dragTo(port(original.target));
      await waitText('#toast',lang==='ja'?/ループ/:/loop/);
      await sameGraph(before);
    }

    step='benign invalid inputs and loaded file retention';
    await node('input-1');
    await waitText('.inspector .preview-state',/PDF Input/);
    assert.equal(await L('.inspector .preview-state.error').count(),0);
    const input=L('.inspector .file-picker input');
    const inputNote='.inspector .pdf-input-notice';
    const pdfFile=(buffer,name)=>({name,mimeType:'application/pdf',buffer});
    await input.setInputFiles(pdfFile(Buffer.alloc(0),'empty.pdf'));
    await waitText(inputNote,lang==='ja'?/中身のない/:/file is empty/);
    assert.equal(await p.evaluate(()=>PDFPipelineBuilderApp.fileStoreSize()),0);
    const wrong=pdfFile(Buffer.from('Office note rather than a PDF file.'),'unreadable.pdf');
    await input.setInputFiles(wrong);
    await waitText(inputNote,lang==='ja'?/PDFの形式/:/read as a PDF/);
    if(encrypted){
      await input.setInputFiles(encrypted);
      await waitText(inputNote,lang==='ja'?/保護されたPDF/:/PDF is protected/);
    }
    await input.setInputFiles(pdfFile(fixture,'Review notes.pdf'));
    await p.waitForFunction(()=>PDFPipelineBuilderApp.fileStoreSize()===1);
    await input.setInputFiles(wrong);
    await waitText(inputNote,lang==='ja'?/前に読み込んだPDF/:/previously loaded PDF/);
    assert.equal((await G()).nodes.find(n=>n.id==='input-1').data.filename,'Review notes.pdf');
    await closeInspector();

    step='duplicate and restore accepted PDF inputs';
    const originalInput=L('.nec-node[data-node-id="input-1"]');
    if(phone){
      await node('input-1');
      await click('.node-actions-section .tool-button');
      await closeInspector();
    }else await originalInput.press('Control+d');
    assert.equal(await p.evaluate(()=>PDFPipelineBuilderApp.fileStoreSize()),2);
    assert.equal(await L('#inputFileList .file-chip.loaded').count(),2);
    await click(phone?'#mobileUndoButton':'#undoButton');
    if(phone){
      await node('input-1');
      await click('.node-actions-section .danger-button');
      await click('#confirmAcceptButton');
      await closeInspector();
    }else await originalInput.press('Delete');
    assert.equal(await p.evaluate(()=>PDFPipelineBuilderApp.fileStoreSize()),0);
    if(phone)await click('#mobileUndoButton');
    else await L('#canvas').press('Control+z');
    assert.equal(await p.evaluate(()=>PDFPipelineBuilderApp.fileStoreSize()),1);
    assert.match(await originalInput.locator('.node-summary').innerText(),/Review notes\.pdf/);

    step='choose pages and preview';
    await node('select-1');
    const range=L('.inspector input[type=text]');
    await range.fill('3,1,3');await range.press('Enter');
    await p.waitForFunction(()=>PDFPipelineBuilderApp.getGraph().nodes.find(n=>n.id==='select-1').data.range==='3,1,3');
    await closeInspector();
    await run();
    if(phone){await p.keyboard.press('Escape');await L('.result-bar').waitFor({state:'hidden'})}
    const before=await G();

    step='cancel inserting a step, keep the original output';
    await selectEdge('edge-3');await click('#insertStepButton');await L('#insertStepDialog').waitFor({state:'visible'});
    assert.ok(await L('#confirmStepInsert').isDisabled());
    assert.equal(await L('#insertStepSelect option[value=split-pages]').count(),0);
    await L('#insertStepSelect').selectOption('rotate-pages');
    await click('#cancelStepInsert');await L('#insertStepDialog').waitFor({state:'hidden'});
    assert.equal(await L('#viewOutputButton').getAttribute('hidden'),null);
    await sameGraph(before);
    await closeInspector();

    step='insert blank page, undo once, redo';
    await selectEdge('edge-3');await click('#insertStepButton');
    await L('#insertStepSelect').selectOption('insert-blank-page');
    await click('#confirmStepInsert');await L('#insertStepDialog').waitFor({state:'hidden'});
    assert.equal(await L('#viewOutputButton').getAttribute('hidden'),'');
    const inserted=await G(), newNode=inserted.nodes.find(n=>n.type==='insert-blank-page');
    assert.ok(newNode);
    assert.deepEqual(inserted.edges.find(e=>e.id==='edge-3').target,{nodeId:'output-1',portId:'in'});
    assert.deepEqual(inserted.edges.find(e=>e.id==='edge-3').source,{nodeId:newNode.id,portId:'out'});
    assert.ok(inserted.edges.some(e=>e.source.nodeId==='rotate-1'&&e.target.nodeId===newNode.id));
    await closeInspector();
    await click(phone?'#mobileUndoButton':'#undoButton');await sameGraph(before);
    if(phone){await click('#mobileMoreButton');await click('#mobileRedoButton');await p.keyboard.press('Escape');await L('#mobileToolsSheet').waitFor({state:'hidden'})}
    else await click('#redoButton');
    await sameGraph(inserted);
    await click(phone?'#mobileFitButton':'#fitButton');
    await stable();

    step='show provenance in output inspector and full result';
    await node('output-1');
    const originLabels=L('.inspector .source-caption');
    await p.waitForFunction(()=>document.querySelectorAll('.inspector .source-caption').length===4);
    const labels=await originLabels.allTextContents();
    assert.match(labels[0],/Review notes\.pdf.*3/);assert.match(labels[1],/Review notes\.pdf.*1/);
    const pageNumber=await L('.inspector .source-page-index').first().evaluate(el=>({
      text:el.textContent,w:el.getBoundingClientRect().width,scroll:el.scrollWidth
    }));
    assert.ok(pageNumber.w>0&&pageNumber.scroll<=pageNumber.w+1&&pageNumber.text.includes('3'));
    assert.equal(labels[2],labels[0]);assert.match(labels[3],lang==='ja'?/空白ページ/:/blank page/);
    await closeInspector();
    await run();
    await openResult();
    assert.match(await L('#outputPreviewOrigin').innerText(),/Review notes\.pdf.*3/);
    const clipped=await p.evaluate(()=>{
      const d=document.querySelector('#outputPreviewDialog').getBoundingClientRect();
      return ['#outputPreviewOrigin','#outputPreviewNextButton','#outputPreviewSaveButton'].filter(s=>{
        const b=document.querySelector(s).getBoundingClientRect();
        return b.top<d.top||b.bottom>d.bottom||b.left<d.left||b.right>d.right
      });
    });
    assert.deepEqual(clipped,[],'The page source, navigation and Save PDF must all be in view.');
    if(phone)for(const [width,height] of [[320,568],[393,252],[393,852]]){
      await p.setViewportSize({width,height});await stable();
      const state=await p.evaluate(()=>{
        const d=document.querySelector('#outputPreviewDialog').getBoundingClientRect();
        return ['#outputPreviewOrigin','#outputPreviewNextButton','#outputPreviewSaveButton'].every(s=>{
          const b=document.querySelector(s).getBoundingClientRect();
          return b.height>0&&b.top>=d.top&&b.bottom<=d.bottom&&b.left>=d.left&&b.right<=d.right;
        });
      });
      assert.ok(state,'portrait/landscape resize clips a result control at '+width+'x'+height);
    }
    if(directory&&phone&&lang==='ja'){await p.waitForTimeout(550);await p.screenshot({path:path.join(directory,'v116-phone-result.png')})}
    for(const regex of [/Review notes\.pdf.*1/,/Review notes\.pdf.*3/,lang==='ja'?/空白ページ/:/blank page/]){
      await click('#outputPreviewNextButton');
      await waitText('#outputPreviewOrigin',regex);
    }
    await p.waitForFunction(()=>document.querySelector('#outputPreviewNextButton').disabled);
    const [download]=await Promise.all([p.waitForEvent('download'),click('#outputPreviewSaveButton')]);
    assert.equal(download.suggestedFilename(),'Review notes-processed.pdf');
    const pdfBytes=new Uint8Array(fs.readFileSync(await download.path()));
    const saved=await docApi.load(pdfBytes);
    assert.equal(saved.getPageCount(),4);
    assert.deepEqual(Array.from(saved.getPages(),page=>page.getRotation().angle),[90,90,90,90]);
    if(directory)await download.saveAs(path.join(directory,phone?'v116-phone-export.pdf':'v116-desktop-export.pdf'));
    await click('#outputPreviewCloseButton');
    if(phone){
      await p.keyboard.press('Escape');await L('.result-bar').waitFor({state:'hidden'});
      await click('#mobileMoreButton');await click('#mobileRecipeButton');
    }else await click('#recipeButton');
    step='Quick Recipe separate run keeps Canvas and page references';
    await L('#recipeNameInput').fill('Review');await click('#saveRecipeButton');
    await L('.quick-recipe-toggle').waitFor({state:'attached'});
    if(await L('#recipeDialog').isVisible())await click('#recipeCloseButton');
    if(phone&&await L('#mobileToolsSheet').isVisible()){await p.keyboard.press('Escape');await L('#mobileToolsSheet').waitFor({state:'hidden'})}
    await click('.quick-recipe-toggle');
    await L('.quick-recipe-picker input').setInputFiles(pdfFile(Buffer.alloc(0),'empty.pdf'));
    const use='.quick-recipe-actions .primary-button';
    await click(use);
    await waitText('#toast',lang==='ja'?/中身のない/:/file is empty/);
    await L('.quick-recipe-picker input').setInputFiles(pdfFile(fixture,'Second review.pdf'));
    await click(use);await L('#outputPreviewDialog').waitFor({state:'visible'});await waitText('#outputPreviewOrigin',/Second review\.pdf.*3/);
    await sameGraph(inserted);
    await click('#outputPreviewCloseButton');

    if(!phone){
      step='save and reopen an unfinished Split, then explain why it cannot run';
      await click('[data-add-node="split-pages"]');
      const split=(await G()).nodes.find(n=>n.type==='split-pages');
      await port(original.source).press('Enter');
      await port({nodeId:split.id,portId:'in'}).press('Enter');
      const draft=await G();
      assert.ok(draft.edges.some(e=>e.target.nodeId===split.id));
      const [json]=await Promise.all([p.waitForEvent('download'),click('#saveGraphButton')]);
      await L('#loadGraphInput').setInputFiles({
        name:json.suggestedFilename(),mimeType:'application/json',buffer:fs.readFileSync(await json.path())
      });
      await p.waitForFunction(()=>PDFPipelineBuilderApp.fileStoreSize()===0);
      await sameGraph(draft);
      await originalInput.press('Enter');
      await input.setInputFiles(pdfFile(fixture,'Review notes.pdf'));
      await p.waitForFunction(()=>PDFPipelineBuilderApp.fileStoreSize()===1);
      await click('#runButton');
      await waitText('#resultMessage',lang==='ja'?/分岐.*選択.*残り/:/Selected or Rest.*Split/);
      assert.ok(await L('#savePdfButton').isDisabled());
      await click('#languageButton');
      await waitText('#resultMessage',lang==='ja'?/Selected or Rest.*Split/:/分岐.*選択.*残り/);
    }

    assert.deepEqual(errors,[]);assert.deepEqual(web,[]);
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
    console.log('PASS',label, 'connections + input duplication/undo + insertion/undo/redo + rejected inputs + source labels + PDF + Quick Recipe');
  }catch(e){throw new Error(label+' · '+step+' · '+e.message.slice(0,310),{cause:e})}
  finally{await context.close()}
}

(async()=>{
  const engine=process.env.PPB_ENGINE||'chromium',pwc=process.env.PW_COMPAT?require(process.env.PW_COMPAT):pw;
  const browser=await (engine==='chromium'?pw:pwc)[engine].launch(),fixture=await documentBytes('REVIEW NOTES',3);
  try{
    const entries=process.env.PPB_ENTRY?[process.env.PPB_ENTRY]:['dist/index.html','dist/index.self-extract.html'];
    const directory=process.env.PPB_EVIDENCE;
    if(directory)fs.mkdirSync(directory,{recursive:true});
    for(const entry of entries)for(const phone of [false,true]){
      const languages=process.env.PPB_ALL_LOCALES?['ja','en']:[phone?'ja':'en'];
      for(const lang of languages)await testView(browser,{entry,phone,lang,fixture,directory,encrypted:process.env.PPB_ENCRYPTED_PDF||'tests-fixtures/protected.pdf'});
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e.message);process.exitCode=1});
