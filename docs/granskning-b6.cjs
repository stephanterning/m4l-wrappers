// Reproducerbara observationer för b6. Kör bara med projektets egna, betrodda filer.
// Node simulerar meddelanden. Inget ljud, ingen Live-process och ingen filskrivning.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const devices = ['Oxford Inflator', 'Spectre', 'Decapitator'];
const box = (p,id) => p.boxes.find(b => b.box.id === id).box;
function readPatch(device) {
    const file = path.join(__dirname,'..','dist','v2',device+' Wrapper V2.amxd');
    const data = fs.readFileSync(file);
    assert.equal(data.toString('ascii',32,36),'mx@c');
    const start = 32 + data.readUInt32BE(36);
    return JSON.parse(data.toString('utf8',start,data.indexOf(0,start))).patcher;
}
const patches = devices.map(readPatch);

// Återanvänd Gen-kodens skalära uttryck. Inga MSP-vektorer eller VST-effekter simuleras.
function gainCode(p,id) {
    return box(box(box(p,id).patcher,'trim').patcher,'gain').code;
}
function stage(code) {
    const [init,body] = code.split('desired = target;');
    const values = {pow:Math.pow,max:Math.max,floor:Math.floor,samplerate:96000,
        clamp:(v,lo,hi)=>Math.min(hi,Math.max(lo,v)),in1:1,in2:1,in3:1,in4:1,in5:1,in6:1};
    for (const [,name,start] of init.matchAll(/(?:Param|History) (\w+)\((.+?)\);/g)) values[name]=Number(start);
    const ctx = vm.createContext(values);
    const step = new vm.Script('desired = target;'+body);
    return (targetDb,wet=1) => {
        Object.assign(ctx,{targetDb,wet});
        step.runInContext(ctx);
        return ctx.out1;
    };
}
for (const id of ['driveRamp','wrapperOutput'])
    assert.equal(new Set(patches.map(p=>gainCode(p,id))).size,1);
function transition(from,to,delay,dry=false) {
    const pre=stage(gainCode(patches[0],'driveRamp')), post=stage(gainCode(patches[0],'wrapperOutput'));
    const history=[];
    for (let i=0;i<960;i++) {history.push(pre(from));post(-from);}
    if (dry) for (let i=0;i<960;i++){history.push(pre(to));post(-to,0);}
    const db=[];
    for (let i=0;i<960;i++) {
        history.push(pre(to));
        db.push(20*Math.log10(history.at(-1-delay)*post(-to)));
    }
    return [Math.max(...db),Math.min(...db),db[0]].map(x=>x.toFixed(3));
}
for(const [a,b] of [[0,6],[0,12],[0,24],[-24,24],[24,0]])
    for (const delay of [0,110]) console.log('Pre',a,b,'delay',delay,'max/min/first dB',transition(a,b,delay));
console.log('After dry 0 -> 12, max/min/first dB',transition(0,12,0,true));

function controller(p,initial={}) {
    const state={}, sent=[], jobs=new Map(), turns=[], writes=[];
    const visible=[];
    for(const {box:b} of p.boxes) {
        const meta=b.saved_attribute_attributes?.valueof;
        if(!meta) continue;
        state[b.varname]=meta.parameter_initial?.[0]??0;
        if(!meta.parameter_invisible)visible.push([b.varname,meta.parameter_shortname]);
    }
    Object.assign(state,initial);
    const live={...state};
    class Task {
        constructor(fn){this.fn=fn;}
        repeat(){} cancel(){jobs.delete(this);}
        schedule(ms){jobs.set(this,ms);}
    }
    class LiveAPI {
        constructor(_,p){this.id=p==='this_device'?1:Number(p.split(' ')[1]);}
        get(k){
            if(k==='parameters')return visible.flatMap((_,i)=>['id',i+100]);
            const [name,label]=visible[this.id-100];
            return {name:label,is_enabled:1,value:live[name]}[k];
        }
        set(k,v){const n=visible[this.id-100][0];live[n]=v;writes.push([n,v]);}
    }
    const ctx=vm.createContext({Task,LiveAPI,outlet:(...args)=>sent.push(args),patcher:{
        bringtofront(){},
        getnamed(n){return {setboxattr(){},getvalueof:()=>state[n],message(op,...args){
            if(n==='bankTurn')turns.push(op);
            if(['float','int'].includes(op))state[n]=args[0];
        }};}
    }});
    vm.runInContext(box(p,'ox-ctrl').code,ctx);
    const run=expr=>vm.runInContext(expr,ctx);
    run('lastClockTick=Date.now()');
    ctx.ready();
    const startup=sent.splice(0);
    const change=(i,value)=>{live[ctx.controlName(i)]=state[ctx.controlName(i)]=value;ctx.control(i,value);};
    const step=()=>{for(const t of [...jobs.keys()]){t.cancel();t.fn();}};
    return {ctx,run,state,live,startup,sent,jobs,turns,writes,change,step};
}
const decap=patches[2];
{
    const c=controller(decap,{trimOrigin:1.23,param1:2.3,param7:1,param10:0});
    c.change(10,-6); c.ctx.liveTurnEnded();
    const snapshot={...c.state};
    c.step();
    for(const s of [snapshot,c.state]){
        const reopened=controller(decap,s);
        console.log('saved trim, origin, replay slot 10',s.param10,s.trimOrigin,reopened.startup.filter(e=>e[1]==='param'&&e[2]===10));
    }
}
for(const together of [true,false]){
    const c=controller(decap,{param7:1});
    c.change(1,6);if(!together)c.ctx.liveTurnEnded();
    c.change(10,-6);c.ctx.liveTurnEnded();
    console.log('Drive & Trim together?',together,c.sent.filter(e=>e[1]==='param'));
}
{
    const c=controller(decap,{trimOrigin:1.23,param1:8,param7:0});
    c.ctx.audioStarted();
    for (let i=0;i<3;i++){
        console.log('restore step',i,'tasks (ms)',[...c.jobs.values()],'hold messages',c.startup.concat(c.sent).filter(e=>e[1]==='holdWet'));
        c.step();
    }
}
{
    const c=controller(decap,{trimOrigin:1.23,param1:8,param7:0});
    c.ctx.audioStarted();
    c.state.param7=1;
    c.run('transportObserver={}'); // Keep the existing transport observation.
    c.ctx.initialized(); // Same instance, new preset with AutoGain on, before restore is complete.
    c.step();
    console.log('second sync, hold messages and remaining tasks',c.startup.concat(c.sent).filter(e=>e[1]==='holdWet'),[...c.jobs.values()]);
}
for(const [i,p] of patches.entries()){
    const c=controller(p);
    c.run('lastClockTick=Date.now()-400');
    c.state[c.ctx.controlName(1)]=c.ctx.toLive(1,.75);
    c.ctx.control(1,c.state[c.ctx.controlName(1)]);
    c.run('lastClockTick=Date.now()-1500');
    console.log(devices[i],'engine stopped +400 ms: queued UI changes, writes',c.turns,c.writes);
    const a=controller(p);
    a.ctx.edited(1,.7);a.ctx.edited(1,.3);
    a.sent.length=0;
    a.change(1,a.ctx.toLive(1,.7)); // No intermediate returns, then an independent .7
    console.log(devices[i],'new .7 after missing returns, sent',a.sent.filter(e=>e[1]==='param'),'cached',a.run('pluginValues[1]'));
    const late=controller(p);
    late.change(1,late.ctx.toLive(1,.2));
    late.change(1,late.ctx.toLive(1,.8));
    late.ctx.edited(1,.2); // Older plug-in report arrives after the newer Live event.
    console.log(devices[i],'late .2 report after .8, Live writes',late.writes);
    const ui=[],jobs=[],events=[];
    const host=vm.createContext({outlet:(...a)=>events.push(a),Task:class{schedule(ms){jobs.push(ms);}cancel(){}},
        patcher:{getnamed(){return {getattr:()=>null,message:(...a)=>ui.push(a)};}}});
    vm.runInContext(box(p,'maxHostControl').code,host);
    host.load('-');
    while(ui.length){const [op,...args]=ui.shift();host[op](...args);}
    console.log(devices[i],'empty currentplug, UI drained, clock stopped',vm.runInContext('phase',host),jobs,events);
    const retry=controller(p);
    retry.run('phase="loaderror"');retry.ctx.retry();
    console.log('retry loads before Tasks',retry.sent.filter(e=>e[1]==='load').length,[...retry.jobs.values()]);
}
{
    const c=controller(patches[0]);
    c.ctx.edited(7,1);
    console.log('Oxford Bypass, automated parameters only',c.state.hostBypass,c.writes,c.run('pluginValues[7]'));
}
// A 3 s window of -42 dBFS with a -6 dBFS peak 30 samples before the end.
// At 60 samples delay, only the input window has seen the peak.
for(const aligned of [false,true]){
    const c=controller(patches[1]);
    c.ctx.setPlaying(true);
    const peak=delay=>-30+delay<0?-6:-42;
    c.ctx.levels(c.run('epoch'),1,1,-42,-42,peak(aligned?60:0),-42,-42,peak(60),c.run('matchRevision'));
    c.ctx.setPlaying(false); // The last window remains actionable after transport stop.
    c.ctx.gainmatch(2);
    console.log('Peak Match, aligned?',aligned,'Post dB',c.state.postOutput);
}
