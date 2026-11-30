const CDN="https://cdn.jsdelivr.net/pyodide/v0.27.7/full/";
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
function inputReader(text){
  const lines=text===""?[]:text.replace(/\r\n?/g,"\n").split("\n");
  if(lines.length&&lines.at(-1)==="")lines.pop();
  let index=0;
  return ()=>index<lines.length?lines[index++]:null;
}
const bootstrap="import os, sys, runpy\nfrom pathlib import Path\n__path = __workspace_script\nos.chdir(\"/workspace\")\nsys.argv = [__path]\nsys.path.insert(0, \"/workspace\")\nsys.path.insert(0, str(Path(__path).parent))\ntry:\n    runpy.run_path(__path, run_name=\"__main__\")\nexcept SystemExit as exc:\n    if exc.code not in (None, 0):\n        raise\nfinally:\n    sys.stdout.flush()\n    sys.stderr.flush()\n";
async function execute(message){
  const {entries,entry,stdin}=message;
  const script=checkedPath(entry);
  send("phase",{phase:"loading"});
  const {loadPyodide}=await import(CDN+"pyodide.mjs");
  const py=await loadPyodide({indexURL:CDN,stdout:line=>output("stdout",line),stderr:line=>output("stderr",line)});
  const stdout=createWriter("stdout"),stderr=createWriter("stderr");
  py.setStdout({write:buffer=>stdout.write(buffer)});
  py.setStderr({write:buffer=>stderr.write(buffer)});
  stageFiles(py.FS,entries);
  py.setStdin({stdin:inputReader(stdin??"")});
  py.globals.set("__workspace_script",script);
  send("phase",{phase:"running"});
  try{await py.runPythonAsync(bootstrap);}
  finally{stdout.finish();stderr.finish();}
}
self.addEventListener("message",async event=>{
  if(event.data?.type!=="run")return;
  try{await execute(event.data);send("done",{ok:true});}
  catch(error){output("stderr",error?.message??String(error));send("done",{ok:false});}
},{once:true});
