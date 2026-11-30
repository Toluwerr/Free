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
const debuggerSource="import sys, json, os, runpy, reprlib\nfrom itertools import islice\nfrom pathlib import Path\n\ndef _workspace_debug_run(path, breakpoint_json, pause):\n    points = {name: set(lines) for name, lines in json.loads(breakpoint_json).items()}\n    command = 2 if not any(points.values()) else 1\n    previous = None\n    previous_depth = 0\n    formatter = reprlib.Repr()\n    formatter.maxstring = 160\n    formatter.maxother = 100\n    formatter.maxlist = 8\n    formatter.maxtuple = 8\n    formatter.maxdict = 8\n    formatter.maxset = 8\n    safe = (str, bytes, int, float, complex, bool, type(None))\n    containers = (list, tuple, dict, set, frozenset)\n    def display(value, depth=0):\n        try:\n            kind = type(value)\n            if kind in safe:\n                return formatter.repr(value)\n            if kind in containers and depth < 2:\n                if kind is dict:\n                    text = \", \".join(display(k, depth+1) + \": \" + display(v, depth+1) for k,v in islice(value.items(), 8))\n                    return \"{\" + text + (\", ...\" if len(value)>8 else \"\") + \"}\"\n                if kind is list or kind is tuple:\n                    left, right = (\"[\", \"]\") if kind is list else (\"(\", \")\")\n                    text = \", \".join(display(v, depth+1) for v in value[:8])\n                    return left + text + (\", ...\" if len(value)>8 else \"\") + right\n            return \"<\" + kind.__name__ + \">\"\n        except Exception:\n            return \"<unavailable>\"\n    def frames_for(frame):\n        frames = []\n        while frame:\n            filename = frame.f_code.co_filename\n            if filename.startswith(\"/workspace/\"):\n                values = []\n                for name, value in frame.f_locals.items():\n                    if name.startswith(\"__\"):\n                        continue\n                    values.append({\"name\": name, \"type\": type(value).__name__, \"value\": display(value)})\n                    if len(values) >= 60:\n                        break\n                frames.append({\"path\": filename.removeprefix(\"/workspace/\"), \"line\": frame.f_lineno, \"name\": frame.f_code.co_name, \"locals\": values})\n            frame = frame.f_back\n            if len(frames) >= 20:\n                break\n        return frames\n    def trace(frame, event, arg):\n        nonlocal command, previous, previous_depth\n        filename = frame.f_code.co_filename\n        if not filename.startswith(\"/workspace/\"):\n            return None\n        if event != \"line\":\n            return trace\n        depth = 0\n        parent = frame\n        while parent:\n            if parent.f_code.co_filename.startswith(\"/workspace/\"):\n                depth += 1\n            parent = parent.f_back\n        relative = filename.removeprefix(\"/workspace/\")\n        at_breakpoint = frame.f_lineno in points.get(relative, ())\n        stepping = command == 2 or (command == 3 and depth <= previous_depth) or (command == 4 and depth < previous_depth)\n        if at_breakpoint or stepping:\n            frames = frames_for(frame)\n            previous, previous_depth = frame, depth\n            command = pause(json.dumps({\"frames\": frames}))\n        return trace\n    os.chdir(\"/workspace\")\n    sys.argv = [path]\n    sys.path.insert(0, \"/workspace\")\n    sys.path.insert(0, str(Path(path).parent))\n    try:\n        sys.settrace(trace)\n        runpy.run_path(path, run_name=\"__main__\")\n    except SystemExit as exc:\n        if exc.code not in (None, 0):\n            raise\n    finally:\n        sys.settrace(None)\n        sys.stdout.flush()\n        sys.stderr.flush()\n_workspace_debug_run(__workspace_script, __workspace_breakpoints, __workspace_pause)\n";
function createDebugPause(buffer){
  if(!buffer)throw Error("Debugging requires an isolated browser session.");
  const command=new Int32Array(buffer);
  return snapshot=>{
    Atomics.store(command,0,0);
    send("debug-paused",JSON.parse(snapshot));
    while(Atomics.load(command,0)===0)Atomics.wait(command,0,0);
    return Atomics.load(command,0);
  };
}
async function execute(message){
  const {entries,entry,inputBuffer,mode,base=DEFAULT_BASE,requirements=[],debugBuffer,breakpoints={}}=message;
  const script=mode==="script"||mode==="debug"?checkedPath(entry):null;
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
      if(mode==="debug"){
        py.globals.set("__workspace_breakpoints",JSON.stringify(breakpoints));
        py.globals.set("__workspace_pause",createDebugPause(debugBuffer));
        await py.runPythonAsync(debuggerSource);
      }else await py.runPythonAsync(mode==="repl"?repl:bootstrap);
    }
  }finally{stdout.finish();stderr.finish();}
  return true;
}
self.addEventListener("message",async event=>{
  if(event.data?.type!=="run")return;
  try{if(await execute(event.data))send("done",{ok:true});}
  catch(error){output("stderr",error?.message??String(error));send("done",{ok:false});}
},{once:true});
