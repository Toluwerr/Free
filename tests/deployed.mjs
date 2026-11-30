import assert from 'node:assert/strict';
import { chromium, webkit } from 'playwright';
import { readFile } from 'node:fs/promises';
import { setTimeout as delay } from 'node:timers/promises';

const url = new URL(process.env.TEST_URL || 'https://toluwerr.github.io/Free/');
const expected = await readFile('index.html','utf8');
let published=false;
for(let attempt=0;attempt<24;attempt++){
  try {
    const target=new URL(url);
    target.searchParams.set('verification',Date.now().toString());
    const response=await fetch(target,{cache:'no-store'});
    if(response.ok&&(await response.text()).trim()===expected.trim()){published=true;break;}
  }catch{}
  await delay(5000);
}
assert.ok(published,'Current commit is not yet served by GitHub Pages');
const browser=await (process.env.BROWSER==='webkit'?webkit:chromium).launch({headless:true});
try{
  const page=await browser.newPage({viewport:{width:1280,height:800}});
  page.on('console',message=>{if(message.type()==='error')console.log('Browser console:',message.text());});
  page.on('pageerror',error=>console.log('Browser error:',error.message));
  await page.goto(url.href,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>typeof loadState!=='undefined'&&loadState==='ready',null,{timeout:60000});
  assert.equal(await page.locator('#enable-terminal, #stdin-box, #terminal-setup').count(),0);
  const output=page.locator('#output-text');
  const status=page.locator('#run-state');
  async function start(source){
    await page.evaluate(text=>editor.getModel().setValue(text),source);
    await page.locator('#run').click();
  }
  async function finished(){
    await page.waitForFunction(()=>['Finished','Error','Runtime error','Unavailable'].includes(document.getElementById('run-state').textContent),null,{timeout:145000});
    assert.equal(await status.textContent(),'Finished',await output.textContent());
  }
  await start('print("Python works", 6 * 7)\n');
  await finished();
  assert.match(await output.textContent(),/Python works 42/);
  console.log('PASS deployed Python execution');
  assert.ok(await page.locator('#terminal-input').isHidden());
  await start('name = input("Name: ")\nnumber = int(input("Number: "))\nprint(name, number + 1)\n');
  await page.locator('#terminal-input').waitFor({state:'visible',timeout:145000});
  assert.match(await output.textContent(),/Name:/);
  await page.locator('#live-input').fill('Ada');
  await page.locator('#send-input').click();
  await page.locator('#terminal-input').waitFor({state:'visible',timeout:30000});
  assert.match(await output.textContent(),/Number:/);
  await page.locator('#live-input').fill('41');
  await page.locator('#send-input').click();
  await finished();
  assert.match(await output.textContent(),/Ada 42/);
  assert.ok(await page.locator('#terminal-input').isHidden());
  console.log('PASS deployed automatic repeated input and prompt visibility');
}finally{await browser.close();}
