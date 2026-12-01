import assert from 'node:assert/strict';
import { chromium, webkit, devices } from 'playwright';
import { spawn } from 'node:child_process';
import { get } from 'node:http';
import { mkdir } from 'node:fs/promises';
import { setTimeout as delay } from 'node:timers/promises';

const base = process.env.TEST_URL || 'http://127.0.0.1:8765/';
const server = process.env.TEST_URL ? null : spawn('python3', ['-m','http.server','8765','--bind','127.0.0.1'], { stdio:'ignore' });
let browser;
const checks=[];
const pass = label => { checks.push(label); console.log('PASS '+label); };
async function ready(page) {
  await page.goto(base, {waitUntil:'domcontentloaded'});
  await page.waitForFunction(() => typeof loadState !== 'undefined' && loadState === 'ready', null, {timeout: 60000});
}
async function activeText(page) {
  return page.evaluate(() => editor.getModel()?.getValue());
}
async function setText(page,text) {
  await page.evaluate(value => editor.getModel().setValue(value),text);
}
async function create(page,kind,name) {
  await page.locator('#new-'+kind).click();
  await page.locator('#node-input').fill(name);
  await page.locator('#submit').click();
  await page.locator('#file-dialog').waitFor({state:'hidden'});
}
async function openFile(page,path) {
  await page.locator('.node-main[title="'+path+'"]').click();
}
async function run(page,expected) {
  await page.locator('#run').click();
  await page.waitForFunction(() => ['Finished','Error','Runtime error','Timed out','Unavailable'].includes(document.getElementById('run-state').textContent),null,{timeout:135000});
  const status=await page.locator('#run-state').textContent();
  const output=await page.locator('#output-text').textContent();
  assert.equal(status,expected,output);
  return output;
}
async function checkBounds(page) {
  const [host,workspace]=await Promise.all([page.locator('#monaco-host').boundingBox(),page.locator('.workspace').boundingBox()]);
  assert.ok(host && workspace && host.width>100 && host.height>100,'Monaco must have a visible layout');
  assert.ok(host.x>=workspace.x-1 && host.x+host.width<=workspace.x+workspace.width+1,'Monaco must remain inside workspace');
}

try {
  if(server){
    let connected=false;
    for(let i=0;i<40;i++){
      try{const ok=await new Promise((resolve,reject)=>{const request=get(base,response=>{response.resume();response.on('end',()=>resolve(response.statusCode===200));response.on('error',reject);});request.setTimeout(1500,()=>request.destroy(Error('Server readiness timed out')));request.on('error',reject);});if(ok){connected=true;break;}}catch{}
      await delay(250);
    }
    assert.ok(connected,'Static server failed to start');
  }
  browser=await (process.env.BROWSER==='webkit'?webkit:chromium).launch({headless:true});
  const page=await browser.newPage({viewport:{width:1280,height:800}});
  const errors=[];
  const monacoCancellations=[];
  page.on('pageerror',error=>{
    const stack=String(error.stack??'');
    // Monaco 0.52.2 can reject canceled work during model switching/disposal.
    // https://github.com/microsoft/monaco-editor/issues/4859
    // https://github.com/microsoft/monaco-editor/issues/5135
    const exactCancellation=(error.message==='Canceled'&&(error.name==='Canceled'||/^Canceled: Canceled(?:\r?\n|$)/.test(stack)))||/^Unhandled Promise Rejection: Canceled: Canceled(?:\r?\n|$)/.test(stack);
    const monacoOrigin=/https:\/\/cdn\.jsdelivr\.net\/npm\/monaco-editor@0\.52\.2\/min\/vs\//.test(stack);
    if(exactCancellation&&monacoOrigin){
      monacoCancellations.push(stack);
      console.log('Known Monaco cancellation (nonfatal): '+stack);
    }else{
      errors.push({name:error.name,message:error.message,stack});
      console.error('Unexpected page error: '+stack);
    }
  });
  await page.addInitScript(()=>{
    if(!localStorage.getItem('python-workspace.files.v2'))localStorage.setItem('python-workspace.main.py.v1','# legacy draft');
  });
  await ready(page);
  await checkBounds(page);
  assert.equal(await activeText(page),'# legacy draft');
  pass('Monaco initialization, layout and legacy draft migration');
  await page.waitForFunction(()=>analysisCatalog.some(item=>item.name==='print'),null,{timeout:60000});
  await setText(page,'def greet(name, count=1):\n    return name * count\n');
  await page.waitForFunction(()=>analysisResults.get(state.active)?.symbols.some(item=>item.name==='greet'),null,{timeout:30000});
  assert.deepEqual(await page.evaluate(()=>analysisResults.get(state.active).symbols.find(item=>item.name==='greet').parameters),['name','count=1']);
  await setText(page,'def broken(:\n    pass\n');
  await page.waitForFunction(()=>monaco.editor.getModelMarkers({owner:'python-syntax',resource:editor.getModel().uri}).length>0,null,{timeout:30000});
  await setText(page,'# legacy draft');
  await page.waitForFunction(()=>analysisResults.get(state.active)?.version===editor.getModel().getVersionId()&&monaco.editor.getModelMarkers({owner:'python-syntax',resource:editor.getModel().uri}).length===0,null,{timeout:30000});
  pass('Real Python parser, symbol analysis, and diagnostic recovery');
  await page.locator('#settings').click();
  await page.locator('#setting-fontSize').click();
  await page.locator('#settings-options').getByRole('option',{name:'20',exact:true}).click();
  await page.locator('#setting-tabSize').click();
  await page.locator('#settings-options').getByRole('option',{name:'2',exact:true}).click();
  await page.locator('#setting-wordWrap').check();

  await page.locator('#setting-lineNumbers').uncheck();
  await page.locator('#setting-minimap').check();
  await page.locator('#setting-suggestions').uncheck();
  await page.locator('#setting-pairBrackets').uncheck();
  await page.locator('#setting-terminalFont').click();
  await page.locator('#settings-options').getByRole('option',{name:'16',exact:true}).click();
  await page.locator('#setting-clearOutput').uncheck();
  assert.equal(await page.evaluate(()=>editor.getOption(monaco.editor.EditorOption.fontSize)),20);
  assert.equal(await page.evaluate(()=>editor.getModel().getOptions().tabSize),2);
  assert.equal(await page.evaluate(()=>editor.getOption(monaco.editor.EditorOption.wordWrap)),'on');
  assert.equal(await page.evaluate(()=>editor.getOption(monaco.editor.EditorOption.lineNumbers).renderType),0);
  assert.ok(await page.evaluate(()=>editor.getOption(monaco.editor.EditorOption.minimap).enabled));
  assert.equal(await page.evaluate(()=>editor.getOption(monaco.editor.EditorOption.suggestOnTriggerCharacters)),false);
  assert.equal(await page.evaluate(()=>editor.getOption(monaco.editor.EditorOption.autoClosingBrackets)),'never');
  assert.equal(await page.evaluate(()=>getComputedStyle(document.getElementById('output-text')).fontSize),'16px');
  await page.locator('#settings-done').click();
  await page.reload({waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>typeof loadState!=='undefined'&&loadState==='ready',null,{timeout:60000});
  assert.equal(await page.evaluate(()=>state.settings.fontSize),20);
  assert.equal(await page.evaluate(()=>editor.getModel().getOptions().tabSize),2);
  assert.equal(await page.evaluate(()=>state.settings.clearOutput),false);
  await page.locator('#settings').click();
  await page.locator('#settings-reset').click();
  assert.equal(await page.evaluate(()=>editor.getOption(monaco.editor.EditorOption.fontSize)),16);
  assert.equal(await page.evaluate(()=>editor.getModel().getOptions().tabSize),4);
  assert.equal(await page.evaluate(()=>state.settings.clearOutput),true);
  await page.locator('#settings-done').click();
  await page.mouse.move(0,0);
  pass('Live editor settings, persistence, terminal font and reset');
  await page.waitForFunction(()=>document.querySelector('.tool-group').getBoundingClientRect().width>0);
  const visual=await page.evaluate(()=>{
    const rect=id=>document.getElementById(id).getBoundingClientRect();
    const style=id=>getComputedStyle(document.getElementById(id));
    return {canvas:getComputedStyle(document.body).backgroundColor,sidebar:getComputedStyle(document.querySelector('.sidebar')).backgroundColor,run:style('run').backgroundColor,runRadius:style('run').borderRadius,sidebarRadius:getComputedStyle(document.querySelector('.sidebar')).borderRadius,headerOverlap:rect('tabs').right>rect('debug').left};
  });
  assert.deepEqual(visual,{canvas:'rgb(0, 0, 0)',sidebar:'rgb(20, 20, 20)',run:'rgb(255, 255, 255)',runRadius:'999px',sidebarRadius:'0px',headerOverlap:false});
  await mkdir('ui-screenshots',{recursive:true});
  await page.waitForFunction(()=>[...document.querySelectorAll('dialog')].every(d=>!d.open&&getComputedStyle(d).display==='none'));
  await page.screenshot({path:'ui-screenshots/desktop.png',animations:'disabled'});
  await page.locator('#settings').click();
  await page.waitForFunction(()=>getComputedStyle(document.getElementById('settings-dialog')).opacity==='1');
  await page.screenshot({path:'ui-screenshots/settings.png',animations:'disabled'});
  await page.locator('#settings-done').click();
  pass('Design tokens, grouped toolbar, and desktop layout');
  await page.locator('#quick-open').click();
  await page.locator('#quick-query').fill('main.py');
  await page.locator('#quick-results').getByRole('option').first().click();
  await page.locator('#quick-dialog').waitFor({state:'hidden'});
  assert.equal(await page.evaluate(()=>node(state.active).name),'main.py');
  pass('Quick open file navigation');

  const toolbar=page.locator('#toolbar-toggle');
  const restore=page.locator('#toolbar-restore');
  await toolbar.click();
  await page.waitForFunction(()=>document.getElementById('app').dataset.toolbarHidden==='true'&&document.getElementById('workspace-header').getBoundingClientRect().height<1);
  assert.equal(await restore.getAttribute('aria-expanded'),'false');
  assert.ok(await page.evaluate(()=>document.getElementById('workspace-header').inert));
  await restore.click();
  await page.waitForFunction(()=>document.getElementById('workspace-header').getBoundingClientRect().height>40);
  assert.equal(await toolbar.getAttribute('aria-expanded'),'true');
  pass('Toolbar collapse and restore');

  await page.locator('#toggle-output').click();
  await page.waitForFunction(()=>outputVisible&&outputAnimation===null);
  assert.ok(await page.locator('#output-panel').isVisible());
  await page.locator('#toggle-output').click();
  await page.locator('#toggle-output').click();
  await page.waitForFunction(()=>outputVisible&&outputAnimation===null);
  assert.ok(await page.locator('#output-panel').isVisible());
  await page.locator('#close-output').click();
  await page.locator('#output-panel').waitFor({state:'hidden'});
  await page.evaluate(()=>{window.__tabIdentity=document.querySelector('.doc-tab');window.__treeIdentity=document.querySelector('.node-row');renderTabs();renderTree();});
  assert.ok(await page.evaluate(()=>window.__tabIdentity===document.querySelector('.doc-tab')&&window.__treeIdentity===document.querySelector('.node-row')));
  assert.match(await page.locator('#editor-path').textContent(),/main\.py/);
  pass('Interruptible terminal motion, stable navigation nodes, and current file path');



  const color=selector=>page.locator(selector).evaluate(el=>({bg:getComputedStyle(el).backgroundColor,fg:getComputedStyle(el).color}));
  assert.deepEqual(await color('#run'),{bg:'rgb(255, 255, 255)',fg:'rgb(13, 13, 13)'});
  await page.locator('#run').hover();
  await page.waitForFunction(()=>getComputedStyle(document.getElementById('run')).backgroundColor==='rgb(230, 230, 230)');
  assert.equal((await color('#run')).fg,'rgb(13, 13, 13)');
  await page.mouse.move(0,0);
  await page.locator('#new-file').click();
  await page.waitForFunction(()=>getComputedStyle(document.getElementById('submit')).backgroundColor==='rgb(255, 255, 255)');
  assert.deepEqual(await color('#submit'),{bg:'rgb(255, 255, 255)',fg:'rgb(13, 13, 13)'});
  await page.locator('#submit').hover();
  await page.waitForFunction(()=>getComputedStyle(document.getElementById('submit')).backgroundColor==='rgb(230, 230, 230)');
  assert.equal((await color('#submit')).fg,'rgb(13, 13, 13)');
  await page.locator('#cancel').hover();
  await page.waitForFunction(()=>getComputedStyle(document.getElementById('cancel')).backgroundColor==='rgb(48, 48, 48)');
  assert.equal((await color('#cancel')).fg,'rgb(255, 255, 255)');
  await page.locator('#cancel').click();
  await page.locator('#file-dialog').waitFor({state:'hidden'});
  pass('Run and dialog control foreground/background hover colors');

  await page.evaluate(()=>{editor.focus();editor.setPosition({lineNumber:1,column:15});});
  await page.keyboard.press('End');
  await page.keyboard.insertText('!');
  assert.equal(await activeText(page),'# legacy draft!');
  const macBindings=await page.evaluate(()=>/Macintosh|Mac OS X/.test(navigator.userAgent));
  await page.keyboard.press(macBindings?'Meta+z':'Control+z');
  await page.waitForFunction(()=>editor.getModel().getValue()==='# legacy draft',null,{timeout:10000});
  await page.keyboard.press(macBindings?'Meta+Shift+z':'Control+y');
  await page.waitForFunction(()=>editor.getModel().getValue()==='# legacy draft!');
  pass('Real keyboard editing and native Monaco undo/redo');

  await page.locator('#toggle').click();
  await page.waitForFunction(()=>document.getElementById('app').dataset.collapsed==='true');
  await checkBounds(page);
  await page.locator('#toggle').click();
  await page.waitForFunction(()=>document.getElementById('app').dataset.collapsed==='false');
  pass('Sidebar collapse and editor sizing');

  await page.locator('#root').click();
  await create(page,'folder','src');
  await create(page,'file','util.py');
  await setText(page,'def value():\n    return 42\n');
  await openFile(page,'main.py');
  await setText(page,'from src.util import value\nprint(value())\n');
  assert.equal(await page.locator('#tabs .doc-tab').count(),2);
  await page.reload({waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>typeof loadState!=='undefined'&&loadState==='ready',null,{timeout:45000});
  assert.equal(await activeText(page),'from src.util import value\nprint(value())\n');
  assert.equal(await page.locator('#tabs .doc-tab').count(),2);
  pass('Nested files, independent documents, persistent content and tabs');

  assert.match(await run(page,'Finished'),/\b42\b/);
  pass('Real Pyodide WebAssembly execution and workspace imports');

  assert.equal(await page.locator('#enable-terminal, #stdin-box, #terminal-setup').count(),0);
  assert.ok(await page.evaluate(()=>crossOriginIsolated&&typeof SharedArrayBuffer==='function'));
  assert.ok(await page.locator('#terminal-input').isHidden());
  await setText(page,'name = input("Name: ")\nprint("Hello " + name, end="")\n');
  await page.locator('#run').click();
  await page.locator('#terminal-input').waitFor({state:'visible',timeout:135000});
  await page.locator('#live-input').fill('Ada');
  await page.locator('#send-input').click();
  await page.waitForFunction(()=>['Finished','Error','Runtime error'].includes(document.getElementById('run-state').textContent),null,{timeout:30000});
  assert.equal(await page.locator('#run-state').textContent(),'Finished',await page.locator('#output-text').textContent());
  assert.match(await page.locator('#output-text').textContent(),/Hello Ada/);
  assert.ok(await page.locator('#terminal-input').isHidden());
  pass('Python input and output without final newline');

  await setText(page,'raise ValueError("regression check")\n');
  assert.match(await run(page,'Error'),/ValueError: regression check/);
  pass('Python exception reporting');
  await page.locator('#packages').click();
  await page.locator('#package-name').fill('six==1.17.0');
  await page.locator('#package-install').click();
  await page.waitForFunction(()=>['Finished','Error','Runtime error','Timed out'].includes(document.getElementById('run-state').textContent),null,{timeout:240000});
  assert.equal(await page.locator('#run-state').textContent(),'Finished',await page.locator('#output-text').textContent());
  await page.reload({waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>typeof loadState!=='undefined'&&loadState==='ready',null,{timeout:60000});
  await page.locator('#packages').click();
  assert.match(await page.locator('#package-list').textContent(),/six==1\.17\.0/);
  await page.locator('#package-close').click();
  await setText(page,'import six\nprint(six.__version__)\n');
  assert.match(await run(page,'Finished'),/1\.17\.0/);
  await page.locator('#packages').click();
  await page.getByRole('button',{name:'Remove six==1.17.0',exact:true}).click();
  assert.match(await page.locator('#package-list').textContent(),/No packages installed/);
  await page.locator('#package-close').click();
  pass('Real package installation, restored dependency, import and removal');
  await setText(page,'def add(n):\n    value = n + 1\n    return value\nx = 40\nresult = add(x)\nprint(result)\n');
  await page.evaluate(()=>{editor.focus();editor.setPosition({lineNumber:5,column:1});});
  await page.keyboard.press('F9');
  await page.waitForFunction(()=>state.breakpoints[state.active]?.includes(5));
  await page.locator('#debug').click();
  await page.waitForFunction(()=>running?.paused&&running.frames[0]?.line===5,null,{timeout:135000});
  assert.match(await page.locator('#debug-values').textContent(),/x \(int\) = 40/);
  await page.locator('#debug-into').click();
  await page.waitForFunction(()=>running?.paused&&running.frames[0]?.line===2,null,{timeout:30000});
  assert.match(await page.locator('#debug-values').textContent(),/n \(int\) = 40/);
  await page.locator('#debug-over').click();
  await page.waitForFunction(()=>running?.paused&&running.frames[0]?.line===3,null,{timeout:30000});
  assert.match(await page.locator('#debug-values').textContent(),/value \(int\) = 41/);
  await page.locator('#debug-frames button').nth(1).click();
  assert.match(await page.locator('#debug-values').textContent(),/x \(int\) = 40/);
  await page.locator('#debug-out').click();
  await page.waitForFunction(()=>running?.paused&&running.frames[0]?.line===6,null,{timeout:30000});
  await page.locator('#debug-continue').click();
  await page.waitForFunction(()=>!running,null,{timeout:30000});
  assert.equal(await page.locator('#run-state').textContent(),'Finished',await page.locator('#output-text').textContent());
  assert.match(await page.locator('#output-text').textContent(),/41/);
  assert.ok(await page.locator('#debug-panel').isHidden());
  await page.evaluate(()=>toggleBreakpoint(5));
  pass('Real Python breakpoint, step into/over/out, variables and call stack');
  await page.evaluate(()=>{clearOutput();for(let i=0;i<10000;i++)appendOutput('0123456789','stdout');});
  assert.equal(await page.locator('#output-text').textContent(),'0123456789'.repeat(10000));
  assert.ok(await page.locator('#output-text > span').count()<20);
  await page.evaluate(()=>{for(let i=0;i<50;i++)appendOutput('z'.repeat(16000),'stdout');});
  assert.equal((await page.locator('#output-text').textContent()).length,400000);
  await page.locator('#clear-output').click();
  assert.equal(await page.locator('#output-text').textContent(),'');
  pass('Bounded terminal history and coalesced output');
  await setText(page,'# autosave immediately before reload');
  await page.reload({waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>typeof loadState!=='undefined'&&loadState==='ready',null,{timeout:60000});
  assert.equal(await activeText(page),'# autosave immediately before reload');
  pass('Debounced autosave flushes before reload');




  await setText(page,'while True:\n    pass\n');
  await page.locator('#run').click();
  await page.waitForFunction(()=>document.getElementById('run-state').textContent==='Running',null,{timeout:135000});
  await page.getByRole('button',{name:'Stop Python',exact:true}).click();
  assert.equal(await page.locator('#run-state').textContent(),'Stopped');
  await setText(page,'print("restarted")\n');
  assert.match(await run(page,'Finished'),/restarted/);
  pass('Worker termination and clean restart');

  await page.locator('#root').click();
  await page.locator('#new-file').click();
  await page.locator('#node-input').fill('main.py');
  await page.locator('#submit').click();
  assert.match(await page.locator('#dialog-error').textContent(),/already exists/);
  await page.locator('#cancel').click();
  await page.locator('#file-dialog').waitFor({state:'hidden'});
  await openFile(page,'src/util.py');
  await page.locator('.node-main[title="src/util.py"]').focus();
  await page.keyboard.press('F2');
  await page.locator('#node-input').fill('helper.py');
  await page.locator('#submit').click();
  await page.locator('#file-dialog').waitFor({state:'hidden'});
  assert.equal(await activeText(page),'def value():\n    return 42\n');
  assert.equal(await page.locator('.node-main[title="src/helper.py"]').count(),1);
  await page.locator('.node-main[title="src"]').focus();
  await page.keyboard.press('Delete');
  await page.locator('#submit').click();
  await page.locator('#file-dialog').waitFor({state:'hidden'});
  assert.equal(await page.locator('.node-main[title="src/helper.py"]').count(),0);
  assert.equal(await activeText(page),'print("restarted")\n');
  await page.getByRole('button',{name:'Close main.py',exact:true}).click();
  assert.ok(await page.locator('#empty').isVisible());
  assert.ok(await page.locator('#run').isDisabled());
  await openFile(page,'main.py');
  assert.equal(await activeText(page),'print("restarted")\n');
  pass('Duplicate rejection, rename, recursive deletion, close and reopen');

  await page.close();

  const mobile=await browser.newContext({...devices['iPhone 13']});
  const mobilePage=await mobile.newPage();
  await ready(mobilePage);
  assert.equal(await mobilePage.locator('#app').getAttribute('data-collapsed'),'true');
  await checkBounds(mobilePage);
  await mobilePage.locator('#toggle').click();
  await openFile(mobilePage,'main.py');
  assert.equal(await mobilePage.locator('#app').getAttribute('data-collapsed'),'true');
  await checkBounds(mobilePage);
  await mobilePage.waitForFunction(()=>document.querySelector('.sidebar').getBoundingClientRect().width<=49&&document.querySelector('.workspace').getBoundingClientRect().width>=innerWidth-60);
  const mobileLayout=await mobilePage.evaluate(()=>{
    const workspace=document.querySelector('.workspace').getBoundingClientRect();
    const run=document.getElementById('run').getBoundingClientRect();
    const tabs=document.getElementById('tabs').getBoundingClientRect();
    return {runVisible:run.right<=workspace.right+1&&run.width>=32,tabVisible:tabs.width>40,overflow:document.documentElement.scrollWidth>innerWidth+1};
  });
  assert.deepEqual(mobileLayout,{runVisible:true,tabVisible:true,overflow:false});
  await mobilePage.screenshot({path:'ui-screenshots/mobile.png',animations:'disabled'});
  pass('Mobile-sized layout and sidebar interaction (browser emulation)');
  await mobile.close();

  const retryContext=await browser.newContext({viewport:{width:1024,height:768},serviceWorkers:'block'});
  await retryContext.addInitScript(()=>sessionStorage.setItem('python-workspace.isolation.v3','attempted'));
  const retryPage=await retryContext.newPage();
  await retryContext.route('**/vs/loader.js',route=>route.abort());
  await retryPage.goto(base,{waitUntil:'domcontentloaded'});
  await retryPage.locator('#editor-retry').waitFor({state:'visible',timeout:35000});
  assert.ok(await retryPage.locator('#run').isDisabled());
  await retryContext.unroute('**/vs/loader.js');
  await retryPage.locator('#editor-retry').click();
  await retryPage.waitForFunction(()=>typeof loadState!=='undefined'&&loadState==='ready',null,{timeout:45000});
  await checkBounds(retryPage);
  pass('Editor CDN failure and retry recovery');
  await retryContext.close();

  const terminalContext=await browser.newContext({viewport:{width:1280,height:800}});
  const terminalPage=await terminalContext.newPage();
  await ready(terminalPage);
  assert.equal(await terminalPage.locator('#enable-terminal, #stdin-box, #terminal-setup').count(),0);
  await checkBounds(terminalPage);
  assert.ok(await terminalPage.evaluate(()=>typeof SharedArrayBuffer==='function'));
  await setText(terminalPage,'name = input("Name: ")\nprint("Hello " + name)\n');
  await terminalPage.locator('#run').click();
  await terminalPage.locator('#terminal-input').waitFor({state:'visible',timeout:135000});
  assert.match(await terminalPage.locator('#output-text').textContent(),/Name:/);
  await terminalPage.locator('#live-input').fill('Ada');
  await terminalPage.locator('#send-input').click();
  await terminalPage.waitForFunction(()=>['Finished','Error','Runtime error','Timed out'].includes(document.getElementById('run-state').textContent),null,{timeout:30000}).catch(async error=>{throw Error('Live input stalled: '+await terminalPage.locator('#run-state').textContent()+'\n'+await terminalPage.locator('#output-text').textContent(),{cause:error});});
  assert.equal(await terminalPage.locator('#run-state').textContent(),'Finished',await terminalPage.locator('#output-text').textContent());
  assert.match(await terminalPage.locator('#output-text').textContent(),/Hello Ada/);
  pass('Live Python input through worker synchronization');
  await terminalPage.locator('#start-repl').click();
  await terminalPage.locator('#terminal-input').waitFor({state:'visible',timeout:135000});
  await terminalPage.locator('#live-input').fill('x = 40');
  await terminalPage.locator('#send-input').click();
  await terminalPage.locator('#terminal-input').waitFor({state:'visible',timeout:30000});
  await terminalPage.locator('#live-input').press('ArrowUp');
  assert.equal(await terminalPage.locator('#live-input').inputValue(),'x = 40');
  await terminalPage.locator('#live-input').fill('x + 2');
  await terminalPage.locator('#send-input').click();
  await terminalPage.locator('#terminal-input').waitFor({state:'visible',timeout:30000});
  assert.match(await terminalPage.locator('#output-text').textContent(),/\n42\n/);
  await terminalPage.locator('#send-eof').click();
  await terminalPage.waitForFunction(()=>document.getElementById('run-state').textContent==='Finished',null,{timeout:30000});
  pass('Python REPL state, command history and EOF');
  await terminalContext.close();
  assert.deepEqual(errors,[]);
  pass('No unexpected desktop page errors');
  console.log('Known upstream Monaco cancellation count: '+monacoCancellations.length);
  console.log('Completed '+checks.length+' browser regression checks.');
} finally {
  await browser?.close();
  server?.kill();
}
