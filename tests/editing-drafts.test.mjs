import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const html=fs.readFileSync(process.env.PDF_PIPELINE_TEST_HTML || new URL('../src/index.template.html',import.meta.url),'utf8');
const core=fs.readFileSync(new URL('../src/vendor/node-editor-core.mjs',import.meta.url),'utf8').replace('export default NodeEditorCore;','');
function between(start,end){
  const i=html.indexOf(start),j=html.indexOf(end,i+start.length);
  assert.ok(i>=0 && j>i,start);
  return html.slice(i,j);
}

// Keep the real editor selection, clipboard, history and callbacks. Only omit painting.
function setup(){
  const context=vm.createContext({assert});
  const run=code=>vm.runInContext(code,context);
  run(core+`
    const Core=NodeEditorCore,noop=()=>{};
    let language='ja';
    const renderInspector=noop,renderNodeTexts=noop,syncToolbar=noop,invalidateOutput=noop;
    const toasts=[],showToast=(text,error)=>toasts.push({text,error});
    const runtimeStore=new Core.RuntimeStatusStore();
  `+between('    const fileStore=', '    let resultState=')+
    between('    const messages={','    const AppConfirm=')+
    between('    function readEditablePipeline(', '    async function runQuickRecipe(')+
    between('    const OVERLAY_POSITIONS=', '    const translator=')+
    between('    function linearGraph(', '    function overlayPositionLabel(')+
    between('    function clearRuntimeFiles(', '    function renderNodeTexts(')+
    between('    class AppNodeCanvas extends', '    canvas=new AppNodeCanvas(')+
    between('    function recipeGraphFromCurrent(', '    function readRecipes(')+
    between('    async function evaluateGraph(', '    async function evaluatePipeline(')+`
    const canvas=Object.create(AppNodeCanvas.prototype);
    Object.assign(canvas,{registry,interactive:true,graph:linearGraph(),selectedNodeIds:new Set(['input-1']),
      selectedNodeId:'input-1',selectedEdgeId:null,historyLimit:3,clipboardOffset:{x:24,y:24},runtimeStatusStore:runtimeStore,
      onChange:`+between('onChange:(_graph,change,metadata)=>',',onConnectionResult:').slice('onChange:'.length)+`
    });
    for(const key of ['_syncNodes','_renderEdges','_applyViewport','_notifySelection','_applyValidationStyles',
      '_syncRuntimeStatus','_updateSelectionStyles','_syncNodeToolbar','focusCanvas'])canvas[key]=noop;
    canvas.clearHistory();
    const pdf=(value)=>({name:'same.pdf',bytes:new Uint8Array([value]),size:1,pageCount:1});
    const first=pdf(7),second=pdf(9);
    const attach=(id,file)=>{
      fileStore.set(id,file);
      canvas.graph=Core.applyChange(canvas.graph,{type:'node.data',nodeId:id,data:{filename:file.name,pageCount:file.pageCount}});
    };
    const split=registry.create('split-pages',{id:'split',data:{range:'1'}});
    const draft=Core.createGraph({appId:'pdf-pipeline-builder',nodes:[canvas.graph.nodes[0],split,canvas.graph.nodes.at(-1)],
      edges:[Core.createEdge({id:'before',source:{nodeId:'input-1',portId:'pages'},target:{nodeId:'split',portId:'in'}})]});
  `);
  return run;
}

test('Split drafts reopen from JSON and Recipes but execution still requires a branch',async()=>{
  const run=setup();
  await run(`(async()=>{
    canvas.graph=draft;
    for(const json of [Core.serializeGraph(draft),JSON.stringify(recipeGraphFromCurrent())]){
      const graph=readEditablePipeline(json);
      assert.deepEqual(graph,draft);
      assert.equal(Core.validateGraph(graph,{registry})[0].code,'SPLIT_OUTPUT_REQUIRED');
      const files=new Map([['input-1',first]]);
      language='ja';
      await assert.rejects(evaluateGraph(graph,files),/分岐/);
      language='en';
      await assert.rejects(evaluateGraph(graph,files),/Split/);
      for(const portId of ['selected','rest']){
        const fixed=Core.applyChange(graph,{type:'edge.add',edge:Core.createEdge({source:{nodeId:'split',portId},target:{nodeId:'output-1',portId:'in'}})});
        assert.equal(Core.validateGraph(fixed,{registry}).length,0);
      }
    }
  })()`);
});

test('missing connections do not excuse invalid settings, ports or cycles',()=>{
  setup()(`
    const badRange=Core.applyChange(draft,{type:'node.data',nodeId:'split',data:{range:''}});
    const badPort=Core.applyChange(draft,{type:'edge.reconnect',edgeId:'before',target:{nodeId:'split',portId:'missing'}});
    const cycle=Core.applyChange(draft,{type:'edge.add',edge:Core.createEdge({source:{nodeId:'split',portId:'rest'},target:{nodeId:'split',portId:'in'}})});
    assert.throws(()=>readEditablePipeline(JSON.stringify(badRange)),{validationKey:'SPLIT_RANGE_REQUIRED'});
    assert.throws(()=>readEditablePipeline(JSON.stringify(badPort)),{validationKey:'invalid'});
    assert.throws(()=>readEditablePipeline(JSON.stringify(cycle)),err=>err.issues?.some(issue=>issue.code==='CYCLE'));
  `);
});

test('validation and rejected connection messages follow the selected language and hide unknown codes',()=>{
  const run=setup();
  const codes=[...between('    const registry=new Core.NodeRegistry()', '    const translator=').matchAll(/validationIssue\('([A-Z_]+)'\)/g)].map(match=>match[1]);
  assert.ok(codes.includes('SPLIT_OUTPUT_REQUIRED'));
  run(`
    for(const code of ${JSON.stringify([...codes,'REQUIRED_SOURCE_PORT','REQUIRED_TARGET_PORT'])}){
      language='ja';
      assert.match(validationError({code}).message,/[ぁ-んァ-ヶ一-龯]/,code);
      language='en';
      assert.match(validationError({code}).message,/[a-z]/,code);
    }
    showRejectedConnection({valid:true});
    assert.equal(toasts.length,0);
    for(language of ['ja','en']){
      showRejectedConnection({code:'DUPLICATE_CONNECTION',valid:false});
      assert.deepEqual(toasts.pop(),{text:t('DUPLICATE_CONNECTION'),error:true});
      showRejectedConnection({code:'NOT_A_PUBLIC_MESSAGE'});
      assert.deepEqual(toasts.pop(),{text:t('connectionRejected'),error:true});
    }
  `);
});

test('Undo restores only accepted inputs and Redo removes them, even during a pending replacement',()=>{
  setup()(`
    attach('input-1',first);
    fileLoadRequests.set('input-1',{graphGeneration});
    inputErrors.set('input-1',{key:'pdfEmpty'});
    canvas.deleteSelection({metadata:{source:'keyboard'}});
    assert.equal(fileStore.size,0);
    assert.equal(fileLoadRequests.size,0);
    for(let i=0;i<2;i++){
      canvas.undo();
      assert.equal(fileStore.get('input-1'),first);
      assert.equal(canvas.getRuntimeStatus('input-1').status,'ready');
      assert.equal(inputErrors.size,0);
      assert.equal(fileLoadRequests.size,0);
      canvas.redo();
      assert.equal(fileStore.size,0);
    }
    clearRuntimeFiles();
    canvas.undo();
    assert.equal(fileStore.size,0,'page exit discards file references');
  `);
});

test('a grouped edit restores every deleted input on cancellation or Undo',()=>{
  setup()(`
    canvas.graph=mergeGraph();
    attach('input-a',first);
    attach('input-b',second);
    for(const cancel of [true,false]){
      canvas.beginTransaction();
      canvas.dispatch({type:'node.remove',nodeId:'input-a'});
      canvas.dispatch({type:'node.remove',nodeId:'input-b'});
      assert.equal(fileStore.size,0);
      if(cancel)canvas.cancelTransaction();
      else{canvas.commitTransaction();canvas.undo()}
      assert.equal(fileStore.get('input-a'),first);
      assert.equal(fileStore.get('input-b'),second);
    }
  `);
});

test('multi-selection duplication maps files in graph order and shares no mutable input state',()=>{
  setup()(`
    canvas.graph=mergeGraph();
    attach('input-a',first);
    attach('input-c',second);
    canvas.selectedNodeIds=new Set(['input-c','select-a','input-b','input-a']);
    const [a,b,c,step]=canvas.duplicateSelection({metadata:{source:'keyboard'}});
    assert.equal(fileStore.get(a),first);
    assert.equal(fileStore.get(c),second);
    assert.equal(fileStore.has(b),false);
    assert.equal(fileStore.has(step),false);
    assert.equal(canvas.getRuntimeStatus(a).status,'ready');
    assert.equal(canvas.getValidationResult().valid,false);
    canvas.undo();
    assert.equal(fileStore.size,2);
    canvas.redo();
    assert.equal(fileStore.get(a),first);
    assert.equal(fileStore.get(c),second);
    attach(a,second);
    assert.equal(fileStore.get('input-a'),first);
    canvas.deleteSelection();
    canvas.undo();
    assert.equal(fileStore.get(a),second);
    assert.doesNotMatch(Core.serializeGraph(canvas.graph),/"bytes"/);
    assert.doesNotMatch(JSON.stringify(recipeGraphFromCurrent()),/same.pdf|"bytes"/);
  `);
});

test('a new edit or an imported graph cannot recover a file from a discarded redo branch',()=>{
  setup()(`
    attach('input-1',first);
    const [id]=canvas.duplicateSelection();
    const imported=Core.serializeGraph(canvas.graph);
    canvas.undo();
    assert.equal(fileStore.has(id),false);
    canvas.dispatch({type:'node.add',node:registry.create('pdf-input',{id,data:{filename:first.name,pageCount:1}})});
    assert.equal(canvas.canRedo(),false);
    assert.equal(fileStore.has(id),false);
    clearRuntimeFiles();
    canvas.setGraph(readEditablePipeline(imported),{resetHistory:true});
    canvas.selectNode(id);
    canvas.duplicateSelection();
    assert.equal(fileStore.size,0);
  `);
});
