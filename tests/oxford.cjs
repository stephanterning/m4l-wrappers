const vm=require('node:vm'), fs=require('node:fs'), assert=require('node:assert/strict');
const seen=[], objects=new Map(), observers={};let currentDate=9000,transportValue=0,callback;
const patcher={bringtofront(){},getnamed(name){
    if(!objects.has(name)){
        objects.set(name,{value:0,getvalueof(){return this.value;},setboxattr(key,value){this[key]=value;},getboxattr(key){return this[key];},message(type,...values){
            seen.push([name,type,...values]);
            if(type==='set')this.value=values[0];
            if(type==='float'||type==='int'){
                this.value=values[0];
                if(name==='postOutput')vm.runInContext('outputTrim('+this.value+')',context);
                if(name==='preDrive')vm.runInContext('drive('+this.value+')',context);
                if(name==='driveLink')vm.runInContext('driveLinkChanged('+this.value+')',context);
            }
        }});
    }
    return objects.get(name);
}};
class LiveAPI{
    constructor(onUpdate,path){if(onUpdate&&path==='live_set')callback=onUpdate;if(onUpdate)observers[path]=onUpdate;}
    get(field){
        return [transportValue];
    }
}
const context=vm.createContext({patcher,Task:class{cancel(){} schedule(){} repeat(){}},LiveAPI,Date:{now:()=>currentDate},outlet:(...msg)=>seen.push(msg)});
vm.runInContext(['devices/oxford-inflator/controller.js','shared/editor-state.js','shared/missing-plugin.js','shared/meter-controls.js'].map(file=>fs.readFileSync(__dirname+'/../'+file,'utf8')).join('\n'),context);
function run(s){vm.runInContext(s,context);}
function play(state){transportValue=state;callback(['is_playing',state]);}
run('syncGains();watchTransport();phase="ready"');
assert.deepEqual(seen.filter(r=>r[0]===0).slice(-3),[[0,'drive',0],[0,'output',0],[0,'compensate',0]]);
play(1);
assert.deepEqual(seen.at(-1),[0,'metering',3]);
run('levels(1,1,1,-18,-21,-3,-12,-14,-2,matchRevision)');
assert.deepEqual(seen.find(r=>r[0]==='inputMeter'&&r[1]==='levels'),['inputMeter','levels',-18,-19.6,-3]);
run('levels(1,1,1,-16,-20,-3,-12,-14,-2,matchRevision);levels(1,1,1,-17,-20,-3,-12,-14,-2,matchRevision)');
assert.equal(seen.filter(r=>r[0]==='inputMeter'&&r[1]==='levels').length,1);
run('levels(1,1,1,-18,-21,-3,-12,-14,-2,matchRevision)');
const smoothed=seen.filter(r=>r[0]==='inputMeter'&&r[1]==='levels').at(-1);
assert.ok(smoothed[2]>-18&&smoothed[2]<-17.5);
run('gainmatch(0);gainmatch(0)');
assert.equal(patcher.getnamed('postOutput').value,-6);
assert.deepEqual(seen.at(-1),[0,'metering',5]);
assert.equal(seen.filter(r=>r[1]==='clear').length,4);
assert.equal(seen.filter(r=>r[0]==='postOutput'&&r[1]==='float').length,1);
currentDate+=3500;
run('levels(1,1,1,-3,-3,-3,-4,-4,-4,matchRevision)');
assert.equal(vm.runInContext('latestLevels',context),null);
run('levels(2,1,1,-18,-21,-3,-18,-19,-2,matchRevision)');
play(0);
const before=seen.filter(r=>r[0]==='inputMeter'&&r[1]==='levels').length;
run('levels(2,1,1,-3,-3,-3,-4,-4,-4,matchRevision)');
assert.equal(seen.filter(r=>r[0]==='inputMeter'&&r[1]==='levels').length,before);
run('gainmatch(1)');assert.equal(patcher.getnamed('postOutput').value,-8);
assert.deepEqual(seen.at(-1),[0,'metering',6]);
play(1);
assert.deepEqual(seen.at(-1),[0,'metering',9]);
run('meter_reset()');assert.deepEqual(seen.at(-1),[0,'metering',11]);
currentDate+=3500;
run('levels(5,1,1,-2,-4,-6,-9,-9,-100,matchRevision);gainmatch(2)');
assert.equal(patcher.getnamed('postOutput').value,24);
assert.deepEqual(seen.at(-1),[0,'metering',13]);
const driveDial=patcher.getnamed('preDrive');
const outputDial=patcher.getnamed('postOutput');
const linkControl=patcher.getnamed('driveLink');
const readout=patcher.getnamed('compensationReadout');
const audioOutput=()=>seen.filter(r=>r[0]===0 && r[1]==='output').at(-1)[2];
const compensationOpacity=()=>['compensationReadout','compensationLabel'].map(name=>
    seen.findLast(([target,message])=>target===name&&message==='textcolor').at(-1));
driveDial.message('float',0);
linkControl.message('int',1);
assert.equal(readout.value,'0.0 dB');
assert.deepEqual(compensationOpacity(),[1,1]);
linkControl.message('int',0);
assert.equal(readout.value,'0.0 dB');
assert.deepEqual(compensationOpacity(),[0.55,0.55]);
outputDial.message('float',2);driveDial.message('float',6);
assert.equal(audioOutput(),2);
const writesBefore=()=>seen.filter(r=>r[0]==='postOutput').length;
const manualWrites=writesBefore();
linkControl.message('int',1);
assert.equal(readout.value,'-6.0 dB');assert.equal(audioOutput(),2);
assert.deepEqual(seen.filter(r=>r[1]==='compensate').at(-1),[0,'compensate',1]);
driveDial.message('float',-6);
assert.equal(readout.value,'+6.0 dB');assert.equal(audioOutput(),2);
linkControl.message('int',0);
assert.equal(readout.value,'0.0 dB');assert.equal(audioOutput(),2);
assert.deepEqual(seen.filter(r=>r[1]==='compensate').at(-1),[0,'compensate',0]);
assert.equal(writesBefore(),manualWrites,'Derived changes must never edit Post Gain');
linkControl.message('int',1);
for(const [pre,post] of [[-24,24],[24,-24],[6,2]]){
    for(const preFirst of [true,false]){
        driveDial.message('float',0);outputDial.message('float',0);
        if(preFirst){driveDial.message('float',pre);outputDial.message('float',post);}
        else{outputDial.message('float',post);driveDial.message('float',pre);}
        assert.equal(audioOutput(),post);assert.equal(outputDial.value,post);
    }
}
run('syncGains()');assert.equal(audioOutput(),2);assert.equal(outputDial.value,2);
run('levels(epoch,1,1,-2,-4,-6,-3,-5,-8,matchRevision);gainmatch(2)');
assert.equal(outputDial.value,4);assert.equal(audioOutput(),4);
run('levels(epoch,1,1,-18,-21,-3,-17.9,-20.899,-3.099,matchRevision)');
assert.deepEqual(Array.from(vm.runInContext('canMatch',context)),[false,true,false]);
run('gainmatch(0);gainmatch(2)');assert.equal(outputDial.value,4);
console.log('Pre compensation, independent Post automation, Gain Match and trim limits passed');

// A panel edit changes only its Live parameter and the processor.
const snapshotCount=()=>seen.filter(m=>m[1]==="snapshot" || m[0]==="bankTurn").length;
const previousSnapshots=snapshotCount();
run('phase="ready"; control(1,26);');
assert.deepEqual(seen.at(-1),[0,'param',1,.26]);
assert.equal(snapshotCount(),previousSnapshots);
run('phase="missing"; control(1,81);');
assert.equal(snapshotCount(),previousSnapshots);
// Inserting a device must leave only Live's own Undo step.
run('phase="loading"; ready();');
assert.equal(snapshotCount(),previousSnapshots,'a new instance saved its bank');
// Delta Listen is a Live parameter. Loading suspends audition but keeps Live's value.
patcher.getnamed('deltaListen').value=1;
run('audition(1); load(); phase="loading"; ready();');
assert.equal(patcher.getnamed('deltaListen').value,1);
assert.deepEqual(seen.filter(r=>r[0]===0&&r[1]==='audition').slice(-3).map(r=>r[2]),[1,0,1]);
run('audition(0); phase="missing";');

run('phase="ready"; driveLinkChanged(0);');
// Replay a queued high-level report after an audible plug-in change.
run('meter_reset(); levels(epoch,1,1,-18,-18,-18,-12,-12,-12,matchRevision)');
const priorRevision=vm.runInContext('matchRevision',context);
run('control(1,56); edited(1,.56)');
assert.equal(vm.runInContext('matchRevision',context),priorRevision+1);
const previousOutput=outputDial.value;
for(let metric=0;metric<3;metric++){
    run('levels(epoch,1,1,-18,-18,-18,-12,-12,-12,'+priorRevision+'); gainmatch('+metric+')');
    assert.equal(outputDial.value,previousOutput);
}
run('levels(epoch,1,0,-18,-18,-18,-12,-12,-12,matchRevision)');
assert.deepEqual(Array.from(vm.runInContext('canMatch',context)),[false,false,false]);
run('levels(epoch,1,1,-18,-18,-18,-12,-12,-12,matchRevision)');
assert.deepEqual(Array.from(vm.runInContext('canMatch',context)),[true,true,true]);

// Both layouts share the same Live parameters. Toggling the presentation may not
// post audio commands or turn an editor click into a plugin parameter write.
{
    const patch=JSON.parse(fs.readFileSync(__dirname+'/../devices/oxford-inflator/device.maxpat')).patcher;
    const boxes=Object.fromEntries(patch.boxes.map(({box})=>[box.varname,box]));
    assert.equal(patch.devicewidth,656);
    assert.deepEqual(boxes.oxfordView.restore,[0]);
    assert.deepEqual(boxes.oxfordView.saved_attribute_attributes.valueof.parameter_initial,[0]);
    const links=patch.lines.map(({patchline:p})=>[p.source[0],p.destination[0]].join('/'));
    for(const edge of ['ox-collapse/ox-collapse-msg','ox-collapse-msg/ox-ctrl','ox-face/ox-ctrl',
        'ox-preDrive/ox-pretrim','ox-pretrim/ox-face','ox-postOutput/ox-posttrim','ox-posttrim/ox-face'])assert.ok(links.includes(edge),edge);
    run('phase="ready";initialized()');
    assert.deepEqual(seen.filter(r=>r[1]==='setwidth').at(-1),['init','setwidth',656]);
    seen.length=0;
    run('oxfordLayout(1);oxfordLayout(1)');
    assert.deepEqual(seen.filter(r=>r[1]==='setwidth'),[['init','setwidth',224]]);
    assert.equal(patcher.getnamed('oxfordView').value,1);
    for(const name of ['amount','effectIn','input','output','clip','split','curve','preDrive','editorButton','collapseButton'])
        assert.equal(patcher.getnamed(name).hidden,true);
    assert.equal(patcher.getnamed('face').ignoreclick,0);
    run('oxfordLayout(0)');
    assert.equal(patcher.getnamed('face').ignoreclick,1);
    assert.equal(patcher.getnamed('amount').hidden,false);
    assert.equal(patcher.getnamed('oxfordView').value,0);
    assert.deepEqual(seen.filter(r=>r[1]==='setwidth').at(-1),['init','setwidth',656]);
    assert.ok(!seen.some(r=>r[0]===0));

    // Live's selected parameter gets dark corners on the pale panel, but not in the compact view.
    const selection=()=>seen.filter(r=>r[0]==='face'&&r[1]==='selected').at(-1);
    patcher.getnamed('curve').setboxattr('presentation_rect',[331,29,54,132]);
    run('editorParameter=i=>({id:String(20+i)})');
    observers['live_set view'](['selected_parameter','id',22]);
    assert.deepEqual(selection(),['face','selected',195,29,54,132]);
    run('oxfordLayout(1)');assert.deepEqual(selection(),['face','selected']);
    run('oxfordLayout(0)');assert.deepEqual(selection(),['face','selected',195,29,54,132]);
    observers['live_set view'](['selected_parameter','id',99]);
    assert.deepEqual(selection(),['face','selected']);

    const messages=[],triangles=[],g={size:[224,169],init(){},redraw(){},
        set_source_rgba(){},move_to(x,y){triangles.push([x,y])},line_to(){},close_path(){},fill(){},rectangle(){}};
    const face=vm.createContext({mgraphics:g,outlet:(...msg)=>messages.push(msg)});
    vm.runInContext(fs.readFileSync(__dirname+'/../devices/oxford-inflator/oxford-panel-v1.js','utf8'),face);
    face.selected(195,29,54,132);assert.deepEqual(Array.from(face.selection),[195,29,54,132]);
    face.selected();assert.equal(face.selection,null);
    face.status('ready');face.layoutmode(1);
    face.positionMark(g,28,0);face.positionMark(g,28,1);
    assert.equal(triangles[0][1]-triangles[1][1],40);
    for(const [x,y] of [[112,13],[25,86],[78,60],[112,129],[31,155],[177,156]])face.onclick(x,y,1);
    face.onclick(112,60,1,0,0,0,0,1);
    face.status('editor');face.onclick(112,15,1);
    face.layoutmode(0);face.status('ready');face.onclick(112,15,1);
    assert.deepEqual(messages,[[0,'action'],...Array.from({length:4},()=>[0,'oxfordLayout',0])]);
    console.log('Oxford fresh layout, persistent view, read-only markers, routing and hit targets passed.');
}
