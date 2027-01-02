import writerSource from './helpers/built-writer.cjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
const core=fs.readFileSync(new URL('../src/vendor/node-editor-core.mjs',import.meta.url),'utf8').replace('export default NodeEditorCore;','');

const source = fs.readFileSync(process.env.PDF_PIPELINE_TEST_HTML || new URL('../src/index.template.html', import.meta.url), 'utf8');
function between(from, to) {
  const start = source.indexOf(from), end = source.indexOf(to, start + from.length);
  assert.ok(start >= 0 && end > start, from);
  return source.slice(start, end);
}
function setup() {
  // Real Core, registry and bundled PDF parser; no filesystem/network input at runtime.
  const context = vm.createContext({ Uint8Array, ArrayBuffer, TextEncoder, TextDecoder, console: { warn() {}, error() {} } });
  vm.runInContext(writerSource, context);
  const run = code => vm.runInContext(code, context);
  run(core+`;const Core=NodeEditorCore;const t=(key,params={})=>key+JSON.stringify(params);const canvas={};\n`
      + between('    const OVERLAY_POSITIONS=', '    const translator=')+'\n'
      + between('    const INSERTABLE_STEPS=', '    function renderEdgeInspector(')+'\n'
      + between('    class PdfInputError', '    async function attachPdfFile(')+'\n'
      + between('    function parsePageOrder(', '    function visualPageSize(')+'\n'
      + between('    function linearGraph(','    function nodeTitle(')+'\n'
      + source.split('\n').find(l=>l.startsWith('    function mergeInputCount('))+'\n'
      + source.split('\n').find(l=>l.startsWith('    function mergeInputPortIds('))+'\n'
      + between('    function describePageSource(', '    function appendPageSource('));
  return { run, context };
}
const plain = v => JSON.parse(JSON.stringify(v));
test('only eligible unary page steps can splice one selected edge; coordinates/edge metadata survive', () => {
  const {run}=setup();
  const outcome=plain(run(`(()=>{
    const g=mergeGraph(), old=g.edges.find(e=>e.target.portId==='b');
    const enriched=Core.applyChange(g,{type:'edge.data',edgeId:old.id,data:{mark:'keep',color:'#abc'}});
    const edge=Core.getEdge(enriched,old.id);
    const ins=buildEdgeInsertion(enriched,edge.id,'reverse-pages',{x:420,y:380});
    const next=Core.applyChanges(enriched,ins.changes);
    return {edge,ins,node:Core.getNode(next,ins.nodeId),next,other:enriched.edges.filter(e=>e.id!==edge.id),
      refused:['nope','pdf-input','pdf-output','split-pages','merge-pages'].map(type=>buildEdgeInsertion(enriched,edge.id,type,{x:0,y:0})),
      noEdge:buildEdgeInsertion(enriched,'not-an-edge','rotate-pages',{x:0,y:0}),
      issues:Core.validateGraph(next,{registry})};
  })()`));
  const {edge,ins,node,next,other}=outcome;
  assert.equal(ins.changes.length,3);
  assert.equal(node.type,'reverse-pages');
  assert.deepEqual(node.position,{x:420,y:380});
  assert.deepEqual(next.edges.find(e=>e.id===edge.id),{...edge,source:{nodeId:node.id,portId:'out'}});
  assert.deepEqual(next.edges.filter(e=>other.some(x=>x.id===e.id)),other);
  assert.ok(next.edges.some(e=>e.source.nodeId===edge.source.nodeId&&e.source.portId===edge.source.portId&&e.target.nodeId===node.id&&e.target.portId==='in'));
  assert.deepEqual(outcome.refused,[null,null,null,null,null]);
  assert.equal(outcome.noEdge,null);
  assert.deepEqual(outcome.issues,[]);
});
test('inserting in a Split Rest connection preserves the precise outgoing port and the unaffected branch', () => {
  const {run}=setup();
  assert.equal(run(`(()=>{
    const g=linearGraph();
    const split=registry.create('split-pages',{id:'split',position:{x:230,y:340}});
    const edge=Core.createEdge({id:'rest-edge',source:{nodeId:'split',portId:'rest'},target:{nodeId:'rotate-1',portId:'in'}});
    const branch=Core.createEdge({id:'selected-edge',source:{nodeId:'split',portId:'selected'},target:{nodeId:'select-1',portId:'in'}});
    const upstream=Core.createEdge({id:'input-split',source:{nodeId:'input-1',portId:'pages'},target:{nodeId:'split',portId:'in'}});
    const withSplit=Core.createGraph({appId:'pdf-pipeline-builder',appSchemaVersion:1,nodes:[...g.nodes,split],edges:[upstream,edge,branch,g.edges[2]]});
    const ins=buildEdgeInsertion(withSplit,edge.id,'rotate-pages',{x:370,y:360});
    const next=Core.applyChanges(withSplit,ins.changes);
    return next.edges.some(e=>e.source.nodeId==='split'&&e.source.portId==='rest'&&e.target.nodeId===ins.nodeId)
      && JSON.stringify(Core.getEdge(next,branch.id))===JSON.stringify(branch);
  })()`),true);
});
test('invalid existing endpoint or incompatible target returns no graph change', () => {
  const {run}=setup();
  assert.equal(run(`(()=>{
    const g=linearGraph();
    const invalid=Core.applyChange(g,{type:'edge.reconnect',edgeId:'edge-1',target:{nodeId:'select-1',portId:'no-such-port'}});
    return buildEdgeInsertion(invalid,'edge-1','rotate-pages',{x:0,y:0})===null;
  })()`),true);
});
test('page lineage is derived from accepted input bytes, survives reordering and rotations, and identifies blanks', async () => {
  const {run}=setup();
  const out=plain(await run(`(async()=>{
    const pdf=await PDFLib.PDFDocument.create();for(let i=0;i<3;i++)pdf.addPage();
    const g=Core.applyChange(linearGraph(),{type:'node.data',nodeId:'select-1',data:{range:'3,1,3'}});
    const insertion=buildEdgeInsertion(g,'edge-3','insert-blank-page',{x:720,y:320});
    const graph=Core.applyChanges(g,insertion.changes);
    const files=new Map([['input-1',{name:'実際の長い名前.pdf',bytes:await pdf.save(),pageCount:3}]]);
    const evaluator=createPageEvaluator({graph,files,runtimeTarget:null});
    const pages=await evaluator.evalNode('output-1','in');
    return {origins:pages.map(ref=>describePageSource(ref,files)),
            rotations:pages.map(pageVisualRotation),empty:describePageSource(null,files),
            missing:describePageSource(pages[0],new Map()),
            impossible:describePageSource({...pages[0],index:20},files)};
  })()`));
  assert.deepEqual(out.origins,[{kind:'source',name:'実際の長い名前.pdf',page:3},{kind:'source',name:'実際の長い名前.pdf',page:1},{kind:'source',name:'実際の長い名前.pdf',page:3},{kind:'blank'}]);
  assert.deepEqual(out.rotations,[90,90,90,90]);
  for (const state of [out.empty,out.missing,out.impossible]) assert.deepEqual(state,{kind:'unknown'});
});
test('PDF read maps empty, wrong type, unparsable, encrypted, inaccessible and no-page inputs separately', async () => {
  const {run, context}=setup();
  context.protectedSamples=['protected','owner-only'].map(name=>new Uint8Array(fs.readFileSync(new URL(`../tests-fixtures/${name}.pdf`,import.meta.url))));
  const out=plain(await run(`(async()=>{
    const file=(text,{name='ordinary.pdf',type='application/pdf'}={})=>({name,type,arrayBuffer:async()=>new TextEncoder().encode(text).buffer});
    const result=async f=>{try{return await readPdfInput(f,()=>true)}catch(error){return error.key}};
    const bad=await Promise.all([result(file('')),result(file('scan',{name:'not-a-pdf.txt',type:'text/plain'})),
      result(file('just ordinary text')),result({...file(''),arrayBuffer:()=>Promise.reject(Error('read failed'))})]);
    const zero=await PDFLib.PDFDocument.create();
    bad.push(await result({...file(''),arrayBuffer:()=>zero.save({addDefaultPage:false})}));
    for(const bytes of protectedSamples)bad.push(await result({...file(''),arrayBuffer:async()=>bytes.buffer}));
    return bad;
  })()`));
  assert.deepEqual(out,['pdfEmpty','fileTypeError','pdfMalformed','pdfReadFailed','pdfNoPages','pdfEncrypted','pdfEncrypted']);
});
test('stale reads stop before parsing and unknown open errors are not called corrupt', async () => {
  const {run}=setup();
  assert.deepEqual(plain(await run(`(async()=>{
    const file={name:'normal.pdf',type:'application/pdf',arrayBuffer:async()=>new Uint8Array([1,2,3]).buffer};
    let n=0;const original=PDFLib.PDFDocument.load;PDFLib.PDFDocument.load=()=>{n++;throw Error('device error')};
    try{
      const stale=await readPdfInput(file,()=>false);
      let key;try{await readPdfInput(file,()=>true)}catch(e){key=e.key}
      return [stale,key,n];
    }finally{PDFLib.PDFDocument.load=original}
  })()`)),[null,'pdfOpenFailed',1]);
});

test('merge and Split Rest preserve each accepted source name, while repeated Split Selected refs keep their source ordinal', async () => {
  const {run}=setup();
  const result=plain(await run(`(async()=>{
    const edge=(a,port,b,dst)=>Core.createEdge({source:{nodeId:a,portId:port},target:{nodeId:b,portId:dst}});
    const graph=Core.createGraph({appId:'pdf-pipeline-builder',appSchemaVersion:1,nodes:[
      registry.create('pdf-input',{id:'first',data:{filename:'stale-name.pdf',pageCount:99}}),
      registry.create('pdf-input',{id:'second'}),
      registry.create('split-pages',{id:'split',data:{range:'3,1,3'}}),
      registry.create('merge-pages',{id:'merge',data:{inputCount:3}}),
      registry.create('pdf-output',{id:'output'})
    ],edges:[
      edge('first','pages','split','in'),edge('split','rest','merge','a'),
      edge('second','pages','merge','b'),edge('split','selected','merge','c'),edge('merge','out','output','in')
    ]});
    const make=async name=>{
      const doc=await PDFLib.PDFDocument.create();for(let i=0;i<4;i++)doc.addPage();
      return {name,bytes:await doc.save(),pageCount:4};
    };
    const files=new Map([['first',await make('Chapter A.pdf')],['second',await make('Chapter B.pdf')]]);
    const evaluator=createPageEvaluator({graph,files,runtimeTarget:null});
    return (await evaluator.evalNode('output','in')).map(ref=>describePageSource(ref,files));
  })()`));
  assert.deepEqual(result.map(o=>[o.name,o.page]),[
    ['Chapter A.pdf',2],['Chapter A.pdf',4],
    ['Chapter B.pdf',1],['Chapter B.pdf',2],['Chapter B.pdf',3],['Chapter B.pdf',4],
    ['Chapter A.pdf',3],['Chapter A.pdf',1],['Chapter A.pdf',3]
  ]);
});

test('source names remain literal and full names are available in the expanded preview',()=>{
  const render=between('    function appendPageSource(','    function setOutputPreviewAvailability(');
  const {run}=setup();
  const filename='技術資料 A & B '.repeat(20)+'.pdf';
  const result=plain(run(`(()=>{`+render+`;const el={};appendPageSource(el,{kind:'source',name:`+JSON.stringify(filename)+`,page:2});return [el.textContent,el.title,el.hidden]})()`));
  assert.ok(result[0].includes(filename));
  assert.equal(result[1],result[0]);assert.equal(result[2],false);
});

test('the starter and merge layouts account for the actual space between the side panels', () => {
  const stack=vm.runInNewContext('('+between('function stackNarrowCanvas(', '\n    function nodeTitle(').trim()+')');
  assert.equal(stack({clientWidth:278,clientHeight:620}),true);
  assert.equal(stack({clientWidth:461,clientHeight:600}),true);
  assert.equal(stack({clientWidth:462,clientHeight:452}),true);
  assert.equal(stack({clientWidth:470,clientHeight:360}),true);
  assert.equal(stack({clientWidth:568,clientHeight:600}),false);
  assert.equal(stack({clientWidth:778,clientHeight:600}),false);
  assert.equal(stack({clientWidth:340,clientHeight:190}),false);
  assert.equal(stack({clientWidth:0,clientHeight:0}),false);
});

test('the desktop minimap toggle is effective on touch tablets', () => {
  assert.ok(source.includes('@media (min-width:761px){#canvas .nec-minimap:not([hidden]){display:block}}'));
  assert.ok(source.includes("miniMap:{visible:isMobileLayout() || !stackNarrowCanvas($('#canvas'))}"));
});
