// Run: node tests/card/keep.cjs (needs Playwright). Each editor change must leave every other set option as it was.
// Every editor control: a change to one field leaves every other set value as it was
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage();
const errs=[];p.on('pageerror',e=>{if(!/loadCardHelpers/.test(e.message))errs.push(e.message)});await p.goto('file://' + require('path').join(__dirname, 'page.html'));
const r=await p.evaluate(async()=>{
 const hass=makeHass();const out=[];
 const full={type:'custom:fog-machine-card',entity:'sensor.fog_machine_status',style:'brand',features_style:'console',expanded:true,show_chevron:true,mode_badge:false,active_mode_only:false,
  fog:{effect:false,opacity:0.4,text:'color',drift:false},
  wind:{direction:'weather.home',speed:'weather.home',machine:'input_number.machine',align:'north',caret:{default:'transparent'},rings:{opacity:0.3}},
  hold_action:{action:'none'},features:[{type:'custom:fog-machine-leds',leds:['red']}]};
 const flat=(o,pre='')=>Object.entries(o).flatMap(([k,v])=>v&&typeof v==='object'&&!Array.isArray(v)?flat(v,pre+k+'.'):[[pre+k,JSON.stringify(v)]]);
 const diff=(a,b)=>{const A=Object.fromEntries(flat(a)),B=Object.fromEntries(flat(b));return Object.keys(A).filter(k=>A[k]!==B[k]).map(k=>`${k}: ${A[k]} -> ${B[k]}`);};
 const fire=(form,value)=>form.dispatchEvent(new CustomEvent('value-changed',{detail:{value}}));
 const ed=document.createElement('fog-machine-card-editor');document.body.append(ed);ed.hass=hass;let last;ed.addEventListener('config-changed',e=>last=e.detail.config);
 const check=async(name,act,expect)=>{ed.setConfig(JSON.parse(JSON.stringify(full)));await new Promise(r=>setTimeout(r,50));last=undefined;await act(ed.shadowRoot);
   const d=last?diff(full,last).filter(x=>!expect.some(e=>x.startsWith(e))):['no change event'];out.push(`${name}: ${d.length?'LOST '+d.join('; '):'ok'}`);};
 await check('main: style',async(sr)=>{const m=sr.getElementById('main');fire(m,{...m.data,style:'none'});},['style']);
 await check('fog: effect on',async(sr)=>{const m=sr.getElementById('main');fire(m,{...m.data,fog:{...m.data.fog,effect:true}});},['fog.effect']);
 await check('fog: opacity',async(sr)=>{const m=sr.getElementById('main');fire(m,{...m.data,fog:{...m.data.fog,opacity:70}});},['fog.opacity']);
 await check('wind: align',async(sr)=>{const f=sr.querySelector('#wind ha-form');fire(f,{...f.data,align:'card'});},['wind.align']);
 await check('wind: direction',async(sr)=>{const f=sr.querySelector('#wind ha-form');fire(f,{...f.data,direction:'sensor.x'});},['wind.direction']);
 await check('caret: add range',async(sr)=>{[...sr.querySelectorAll('#wind ha-button')][0].click();},['wind.caret.ranges']);
 await check('rings: opacity',async(sr)=>{const fs=[...sr.querySelectorAll('#wind ha-form')];const f=fs.at(-1);fire(f,{opacity:60});},['wind.rings.opacity']);
 await check('rings: add',async(sr)=>{[...sr.querySelectorAll('#wind ha-button')][1].click();},['wind.rings.ranges']);
 await check('caret default',async(sr)=>{const f=[...sr.querySelectorAll('#wind ha-form')][1];fire(f,{default:'red'});},['wind.caret.default']);
 await check('caret: delete last range',async(sr)=>{ed.setConfig({...JSON.parse(JSON.stringify(full)),wind:{...full.wind,caret:{default:'transparent',ranges:[{from:0,color:'red'}]}}});await new Promise(r=>setTimeout(r,50));last=undefined;sr.querySelector('#wind .remove-icon').click();out.push('  caret default after delete: '+JSON.stringify(last?.wind?.caret));},['wind.caret']);
 await check('rings: opacity value',async(sr)=>{const f=[...sr.querySelectorAll('#wind ha-form')].at(-1);fire(f,{opacity:60});out.push('  rings after: '+JSON.stringify(last?.wind?.rings));},['wind.rings']);
 // feature editors
 const fe=document.createElement('fog-machine-feature-editor');document.body.append(fe);fe.hass=hass;fe.context={entity_id:'sensor.fog_machine_status'};let fl;fe.addEventListener('config-changed',e=>fl=e.detail.config);
 const fcheck=(name,cfg,formId,mut,expect)=>{fe.setConfig(JSON.parse(JSON.stringify(cfg)));fl=undefined;const f=fe.shadowRoot.getElementById(formId);fire(f,mut({...f.data}));const d=fl?diff(cfg,fl).filter(x=>!expect.some(e=>x.startsWith(e))):['no change'];out.push(`feature ${name}: ${d.length?'LOST '+d.join('; '):'ok'}`);};
 fcheck('manual controls',{type:'custom:fog-machine-manual',controls:['buttons'],buttons:['deadman'],button_icons:true,button_labels:false,styles:{burst_duration:'slider'}},'a',v=>({...v,controls:['buttons','burst_duration']}),['controls']);
 fcheck('manual show',{type:'custom:fog-machine-manual',controls:['buttons'],buttons:['deadman'],button_icons:true,button_labels:false,styles:{burst_duration:'slider'}},'show',v=>({...v,labels:true}),['button_labels']);
 fcheck('mode style',{type:'custom:fog-machine-mode',style:'buttons',icons:true,labels:false},'a',v=>({...v,style:'dropdown'}),['style']);
 fcheck('timer style',{type:'custom:fog-machine-timer',controls:['duration','interval'],styles:{duration:'slider',interval:'buttons'}},'b',v=>({...v,interval_style:'slider'}),['styles.interval']);
 fcheck('power entity',{type:'custom:fog-machine-power',entity:'switch.fog_machine_power'},'a',v=>({...v}),[]);
 return out;});
console.log(r.join('\n'));console.log('errors',errs);await b.close();if(errs.length||r.some(l=>/LOST/.test(l)))process.exit(1);})();
