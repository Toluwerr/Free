const BASE="https://cdn.jsdelivr.net/pyodide/v0.28.3/full/";
const SOURCE="import ast, builtins, inspect, json, keyword\ndef signature(obj):\n    try:\n        return [str(p) for p in inspect.signature(obj).parameters.values()]\n    except (TypeError, ValueError):\n        return None\n\ndef catalog():\n    result = []\n    for name in dir(builtins):\n        if name.startswith(\"_\"):\n            continue\n        obj = getattr(builtins, name)\n        doc = inspect.getdoc(obj) or \"\"\n        result.append(dict(name=name, kind=\"class\" if isinstance(obj, type) else \"function\" if callable(obj) else \"variable\", parameters=signature(obj), detail=doc.split(\"\\n\")[0]))\n    result.extend(dict(name=name,kind=\"keyword\") for name in keyword.kwlist)\n    return json.dumps(result)\n\ndef analyze(source):\n    result = {\"symbols\": [], \"errors\": []}\n    try:\n        tree = ast.parse(source)\n        compile(tree, \"<editor>\", \"exec\")\n    except SyntaxError as error:\n        result[\"errors\"].append(dict(line=error.lineno or 1, column=error.offset or 1, endLine=error.end_lineno or error.lineno or 1, endColumn=error.end_offset or (error.offset or 1)+1, message=error.msg))\n        return json.dumps(result)\n    for item in tree.body:\n        if isinstance(item, (ast.FunctionDef, ast.AsyncFunctionDef)):\n            args = item.args\n            params = []\n            positional = args.posonlyargs + args.args\n            defaults = [None] * (len(positional)-len(args.defaults)) + list(args.defaults)\n            for index, (arg, default) in enumerate(zip(positional, defaults)):\n                value = ast.unparse(arg)\n                if default is not None:\n                    value += \"=\" + ast.unparse(default)\n                params.append(value)\n                if index + 1 == len(args.posonlyargs):\n                    params.append(\"/\")\n            if args.vararg:\n                params.append(\"*\" + ast.unparse(args.vararg))\n            elif args.kwonlyargs:\n                params.append(\"*\")\n            for arg, default in zip(args.kwonlyargs, args.kw_defaults):\n                params.append(ast.unparse(arg) + (\"=\" + ast.unparse(default) if default is not None else \"\"))\n            if args.kwarg:\n                params.append(\"**\" + ast.unparse(args.kwarg))\n            result[\"symbols\"].append(dict(name=item.name, kind=\"function\", parameters=params, detail=(ast.get_docstring(item) or \"\").split(\"\\n\")[0], line=item.lineno))\n        elif isinstance(item, ast.ClassDef):\n            result[\"symbols\"].append(dict(name=item.name, kind=\"class\", detail=(ast.get_docstring(item) or \"\").split(\"\\n\")[0], line=item.lineno))\n        elif isinstance(item, (ast.Import, ast.ImportFrom)):\n            for alias in item.names:\n                if alias.name != \"*\":\n                    result[\"symbols\"].append(dict(name=alias.asname or alias.name.split(\".\")[0], kind=\"module\", line=item.lineno))\n        elif isinstance(item, (ast.Assign, ast.AnnAssign)):\n            targets = item.targets if isinstance(item, ast.Assign) else [item.target]\n            for target in targets:\n                for part in ast.walk(target):\n                    if isinstance(part, ast.Name) and isinstance(part.ctx, ast.Store):\n                        result[\"symbols\"].append(dict(name=part.id, kind=\"variable\", line=item.lineno))\n    return json.dumps(result)\n";
let runtime;
async function initialize(){
  if(!runtime)runtime=(async()=>{
    const local=new URL('runtime/0.28.3/',self.location.href).href;
    let base=BASE;
    try{const response=await fetch(local+'pyodide.js',{method:'HEAD'});if(response.ok)base=local;}catch{}
    importScripts(base+"pyodide.js");
    const py=await self.loadPyodide({indexURL:base});
    py.runPython(SOURCE);
    self.postMessage({type:"catalog",items:JSON.parse(py.runPython("catalog()"))});
    return py;
  })();
  return runtime;
}
const pending=new Map();
let busy=false;
async function drain(){
  if(busy)return;
  busy=true;
  try{
    const py=await initialize();
    while(pending.size){
      const [id,data]=pending.entries().next().value;
      pending.delete(id);
      try{
        const fn=py.globals.get("analyze");
        try{self.postMessage({type:"result",id,version:data.version,...JSON.parse(fn(data.source))});}
        finally{fn.destroy();}
      }catch(error){self.postMessage({type:"error",id,version:data.version,message:String(error.message||error)});}
      await new Promise(resolve=>setTimeout(resolve,0));
    }
  }catch(error){
    for(const [id,data] of pending)self.postMessage({type:"error",id,version:data.version,message:String(error.message||error)});
    pending.clear();
    runtime=null;
  }finally{
    busy=false;
    if(pending.size)drain();
  }
}
self.onmessage=({data})=>{
  pending.set(data.id,data);
  drain();
};
