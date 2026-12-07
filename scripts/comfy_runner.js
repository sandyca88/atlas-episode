// Paste into the ComfyUI page (javascript_tool) with the "MiniMax H3 (Image to Video)" workflow loaded.
// Builds the API template from the loaded graph and defines window.__runSet(key, JOBS, {imgDir, outDir}).
// Settings: 0.4 MP, Turbo LoRA 8 steps, LoRA strength 1.0, no last frame. Chained jobs continue from the previous clip's last frame.
const P=(await window.app.graphToPrompt()).output;
const T=JSON.parse(JSON.stringify(P));T['115'].inputs.megapixels=0.4;T['105:125'].inputs.value=8;T['105:126'].inputs.value=true;T['105:121'].inputs.strength_model=1.0;delete T['105:104'].inputs.last_frame;
window.__heartTpl=T;window.__sets=window.__sets||{};
window.__runSet=function(key,JOBS,{imgDir,outDir,tpl=T}){const S=window.__sets[key]={log:[],status:{},files:{},JOBS};const log=m=>S.log.push(new Date().toLocaleTimeString()+' '+m);
 JOBS.forEach((j,k)=>{if(j.chained)j.prev=JOBS[k-1].name;});
 function build(job){const p=JSON.parse(JSON.stringify(tpl));p['114'].inputs.image=imgDir+job.image;
  if(job.chained){p['200']={class_type:'LoadVideo',inputs:{file:S.files[job.prev]+' [output]'}};p['201']={class_type:'GetVideoComponents',inputs:{video:['200',0]}};p['202']={class_type:'ImageFromBatch',inputs:{image:['201',0],batch_index:-1,length:1}};p['105:104'].inputs.first_frame=['202',0];}
  p['105:104'].inputs.prompt=job.prompt;p['105:111'].inputs.value=job.duration;p['105:15'].inputs.noise_seed=job.seed||20261206;p['92'].inputs.filename_prefix=outDir+job.name;return p;}
 async function queue(p){const r=await fetch('/prompt',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({prompt:p,client_id:'claude'})});const j=await r.json();if(!j.prompt_id)throw new Error(JSON.stringify(j).slice(0,300));return j.prompt_id;}
 async function waitOut(id,node){for(;;){await new Promise(r=>setTimeout(r,15000));const h=await fetch('/history/'+id).then(r=>r.json());const e=h[id];if(!e)continue;const st=e.status||{};if(st.status_str==='error')throw new Error('comfy error');if(st.completed||st.status_str==='success'){const o=(e.outputs[node]||{});const f=(o.images||o.videos||o.gifs||[]).find(x=>x.filename);if(f)return f;throw new Error('no output');}}}
 async function runJob(job,tries=0){S.status[job.name]='queued';try{const id=await queue(build(job));log('queued '+job.name);const f=await waitOut(id,'92');S.files[job.name]=f.subfolder+'/'+f.filename;S.status[job.name]='done';log('done '+job.name);const nx=JOBS.find(j=>j.prev===job.name);if(nx)runJob(nx);}catch(err){if(tries<1){log('retry '+job.name+' '+err.message);return runJob(job,tries+1);}S.status[job.name]='FAILED';log('FAILED '+job.name+': '+err.message);}}
 JOBS.filter(j=>!j.chained).forEach(j=>runJob(j));return S;};
if(!document.querySelector('#heartup')){const i=document.createElement('input');i.type='file';i.multiple=true;i.id='heartup';i.setAttribute('aria-label','heart story image upload');i.style.cssText='position:fixed;left:0;top:0;width:1px;height:1px;opacity:0';document.body.appendChild(i);}
// Upload: file_upload tool -> #heartup, then POST each file to /upload/image with subfolder 'epN' (overwrite=true).
// Download outputs: fetch '/view?filename=..&subfolder=..&type=output' -> blob -> <a download> (lands in ~/Downloads), <=18 files per call.
