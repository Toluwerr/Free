const DEFAULT_BASE="https://cdn.jsdelivr.net/pyodide/v0.28.3/full/";
const ROOT="/workspace";
const MAX_OUTPUT=160000;
let outputLength=0,outputMessages=0,truncated=false;
function send(type,data={}){self.postMessage({type,...data});}
function output(type,line){emitText(type,String(line)+"\n");}
function emitText(type,text){
  if(!text)return;
  if(truncated)return;
  const remaining=MAX_OUTPUT-outputLength;
  if(remaining<=0||outputMessages>=2000){truncated=true;send("notice",{text:"Output limit reached; remaining output was suppressed.\n"});return;}
  const chunk=text.slice(0,remaining);
  outputLength+=chunk.length;outputMessages++;
  send(type,{text:chunk});
  if(chunk.length<text.length){truncated=true;send("notice",{text:"\nOutput limit reached; remaining output was suppressed.\n"});}
}
function createWriter(type){
  const decoder=new TextDecoder();
  return {
    write(buffer){
      const text=decoder.decode(buffer,{stream:true});
      emitText(type,text);
      return buffer.length;
    },
    finish(){emitText(type,decoder.decode());}
  };
}
function checkedPath(path){
  if(typeof path!=="string"||path.split("/").some(part=>!part||part==="."||part===".."||part.includes("\\")||/[\u0000-\u001f\u007f]/.test(part)))throw new Error("Invalid workspace path");
  return ROOT+"/"+path;
}
function stageFiles(FS,entries){
  FS.mkdirTree(ROOT);
  for(const entry of entries){
    const path=checkedPath(entry.path);
    if(entry.kind==="folder")FS.mkdirTree(path);
    else if(entry.kind==="file"){
      FS.mkdirTree(path.slice(0,path.lastIndexOf("/")));
      FS.writeFile(path,entry.text);
    }else throw new Error("Unknown workspace entry");
  }
}
function createInput(buffer){
  if(!buffer)return ()=>{throw new Error("Interactive input is unavailable in this browser session. Open the editor in a regular supported browser tab.");};
  const header=new Int32Array(buffer,0,2);
  const bytes=new Uint8Array(buffer,8);
  const decoder=new TextDecoder();
  let eof=false;
  return ()=>{
    if(eof)return null;
    Atomics.store(header,0,0);
    send("input-request");
    while(Atomics.load(header,0)===0)Atomics.wait(header,0,0);
    if(Atomics.load(header,0)===2){eof=true;return null;}
    const length=Atomics.load(header,1);
    if(length<0||length>bytes.length)throw new Error("Invalid terminal input length");
    return decoder.decode(bytes.slice(0,length));
  };
}
const repl="import code, os, sys\nos.chdir(\"/workspace\")\nsys.path.insert(0, \"/workspace\")\nconsole = code.InteractiveConsole()\nmore = False\nwhile True:\n    try:\n        line = input(\"... \" if more else \">>> \")\n    except EOFError:\n        break\n    except KeyboardInterrupt:\n        console.resetbuffer()\n        more = False\n        continue\n    try:\n        more = console.push(line)\n    except SystemExit:\n        break\nsys.stdout.flush()\nsys.stderr.flush()\n";
const bootstrap="import os, sys, runpy\nfrom pathlib import Path\n__path = __workspace_script\nos.chdir(\"/workspace\")\nsys.argv = [__path]\nsys.path.insert(0, \"/workspace\")\nsys.path.insert(0, str(Path(__path).parent))\ntry:\n    runpy.run_path(__path, run_name=\"__main__\")\nexcept SystemExit as exc:\n    if exc.code not in (None, 0):\n        raise\nfinally:\n    sys.stdout.flush()\n    sys.stderr.flush()\n";
async function execute(message){
  const {entries,entry,inputBuffer,mode,base=DEFAULT_BASE,requirements=[]}=message;
  const script=mode==="script"?checkedPath(entry):null;
  send("phase",{phase:"loading"});
  let py;
  try{
    importScripts(base+"pyodide.js");
    py=await self.loadPyodide({indexURL:base,packageBaseUrl:DEFAULT_BASE,stdout:line=>output("stdout",line),stderr:line=>output("stderr",line)});
  }catch(error){send("startup-error",{message:error?.message??String(error)});return false;}
  const stdout=createWriter("stdout"),stderr=createWriter("stderr");
  py.setStdout({write:buffer=>stdout.write(buffer)});
  py.setStderr({write:buffer=>stderr.write(buffer)});
  stageFiles(py.FS,entries);
  {
    const next=createInput(inputBuffer);
    const encoder=new TextEncoder();
    let pending=new Uint8Array(0),offset=0;
    py.setStdin({read(buffer){
      if(offset===pending.length){
        const line=next();
        if(line===null)return 0;
        pending=encoder.encode(line+"\n");
        offset=0;
      }
      const count=Math.min(buffer.length,pending.length-offset);
      buffer.set(pending.subarray(offset,offset+count));
      offset+=count;
      return count;
    }});
  }
  if(script)py.globals.set("__workspace_script",script);
  try{
    if(requirements.length){
      send("phase",{phase:"packages"});
      await py.loadPackage("micropip");
      py.globals.set("__workspace_requirements",JSON.stringify(requirements));
      await py.runPythonAsync("import json, micropip\nawait micropip.install(json.loads(__workspace_requirements))");
      output("notice","Dependencies ready.");
    }
    if(mode!=="packages"){
      send("phase",{phase:"running"});
      await py.runPythonAsync(mode==="repl"?repl:bootstrap);
    }
  }finally{stdout.finish();stderr.finish();}
  return true;
}
self.addEventListener("message",async event=>{
  if(event.data?.type!=="run")return;
  try{if(await execute(event.data))send("done",{ok:true});}
  catch(error){output("stderr",error?.message??String(error));send("done",{ok:false});}
},{once:true});
