// Check every packaged wrapper, including devices added after these tests were written.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const frozen = require('./frozen.cjs');
const devices = path.join(__dirname, '../devices');
const shared = file => fs.readFileSync(path.join(__dirname, '../shared', file), 'utf8');
const template = JSON.parse(shared('wrapper.maxpat')).patcher;
const names = ['inputMeter', 'collapseButton', 'preDrive', 'driveLink', 'compensateOutputLabel',
    'postOutput', 'compensationLabel', 'compensationReadout', 'outputMeter', 'deltaListen',
    'match0', 'match1', 'match2'];
const sideIds = new Set(template.boxes.map(r => r.box).filter(b => names.includes(b.varname)).map(b => b.id));
for (const id of ['deltaListenCtl', 'ox-preDrivectl', 'ox-postOutputctl', 'ox-driveLinkCtl',
    'ox-match0ctl', 'ox-match1ctl', 'ox-match2ctl', 'ox-theme', 'ox-redraw', 'ox-collapse-msg',
    'ox-pretrim', 'ox-posttrim']) sideIds.add(id);

function wiring(patch, faceId) {
    return patch.lines.map(r => r.patchline)
        .filter(l => sideIds.has(l.source[0]) || sideIds.has(l.destination[0]))
        .map(l => JSON.stringify([l.source, l.destination, l.order], (_, v) => v === faceId ? 'face' : v))
        .sort();
}

let sharedAudio;
for (const device of fs.readdirSync(devices)) {
    if (!fs.existsSync(path.join(devices, device, 'device.json'))) continue;
    const {patch, boxes, entries} = frozen(device);
    const audio = [boxes.driveRamp.patcher, boxes.wrapperOutput.patcher];
    if (!sharedAudio) sharedAudio = audio;
    assert.deepEqual(audio, sharedAudio, device+' must share Pre, Post, Delta and metering');
    assert.match([...entries.keys()][0], / Wrapper V2\.amxd$/, device+' framework name');
    const width = boxes.face.presentation_rect[2];
    assert.deepEqual(boxes.face.presentation_rect, [136, 0, width, 169]);
    assert.equal(patch.devicewidth, width + 338);
    assert.deepEqual(boxes.inputMeter.presentation_rect, [0, 0, 56, 169]);
    assert.deepEqual(boxes.outputMeter.presentation_rect, [136 + width + 81, 0, 120, 169]);
    assert.deepEqual(boxes.warningOverlay.jsarguments.slice(0, 2), [136/patch.devicewidth, width/patch.devicewidth]);
    for (const {box} of patch.boxes) {
        if (!box.presentation || box === boxes.warningOverlay || names.includes(box.varname)) continue;
        const [x,y,w,h] = box.presentation_rect;
        assert(x >= 136 && x+w <= 136+width && y >= 0 && y+h <= 169, device+' '+box.id);
    }

    // Compare every property and wire to the template, accounting for the width of the slot
    // and the historical automation names in existing Sets.
    for (const id of sideIds) {
        const expected = structuredClone(template.boxes.find(r => r.box.id === id).box);
        const actual = patch.boxes.find(r => r.box.id === id).box;
        const rect = expected.presentation_rect;
        if (rect && rect[0] >= 136 + 320) rect[0] += patch.devicewidth - template.devicewidth;
        if (['oxford-inflator','spectre'].includes(device) && ['preDrive','postOutput'].includes(expected.varname)) {
            expected.saved_attribute_attributes.valueof.parameter_longname = expected.varname === 'preDrive' ? 'Drive' : 'Output Trim';
        }
        assert.deepEqual(actual, expected, device+' '+id);
        if (actual.parameter_enable) assert.equal(patch.parameters[id][0], actual.saved_attribute_attributes.valueof.parameter_longname);
    }
    assert.deepEqual(wiring(patch, boxes.face.id), wiring(template, 'ox-face'), device);
    for (const [file, source] of [['wrapper-meter.js','meter-ui.js'], ['wrapper-transparent.js','transparent.js'],
        ['wrapper-warning-overlay.js','warning-overlay.js']]) assert.equal(entries.get(file).toString(), shared(source));
    for (const file of ['wrapper.js','meter-controls.js']) assert(boxes.ctrl.code.includes(shared(file)));
    const panel = entries.get(boxes.face.filename).toString();
    assert(panel.includes(shared('compact.js')));

    // Drive the real controller through both transitions, without a running audio engine.
    const messages = [];
    for (const [name, obj] of Object.entries(boxes)) {
        obj.message = (...args) => messages.push([name,...args]);
        obj.setboxattr = (key, value) => { obj[key] = Array.from(value); };
    }
    const ctx = vm.createContext({Task:class {repeat(){}},
        patcher:{getnamed:name=>boxes[name], bringtofront(){}},
        outlet:()=>assert.fail('View change sent a host command')});
    vm.runInContext(boxes.ctrl.code, ctx);
    const config = JSON.parse(fs.readFileSync(path.join(devices, device, 'device.json')));
    const primary = config.primaryWidth ?? width;
    if (config.primaryWidth) {
        const view = boxes.wrapperView;
        assert.equal(view.saved_attribute_attributes.valueof.parameter_mmax,3);
        for (const saved of [0,1,2,3,0]) {
            view.getvalueof = () => saved;
            ctx.restoreLayout();
            assert.equal(boxes.face.presentation_rect[2], saved & 1 ? 224 : saved & 2 ? width : primary);
            if (saved & 1) {
                ctx.wrapperLayout(0);
                assert.equal(boxes.face.presentation_rect[2],saved & 2 ? width : primary);
            }
        }
        assert.equal(boxes.outputMeter.presentation_rect[0], 217+primary);
        assert.deepEqual(boxes.face.presentation_rect,[136,0,primary,169]);
        for (const box of Object.values(boxes).filter(b=>/^param\d+$/.test(b.varname)))
            assert.equal(box.hidden,box.presentation_rect[0]>=136+primary);
        ctx.toggleSecondary();
        assert.equal(boxes.outputMeter.presentation_rect[0],217+width);
        assert(messages.some(m=>String(m)==='wrapperView,int,2'));
    }
    for (const compact of [true,false]) {
        messages.length = 0;
        ctx.wrapperLayout(Number(compact));
        for (const name of names) assert.equal(boxes[name].hidden, compact, device+' '+name);
        const w = compact ? 224 : patch.devicewidth;
        assert.deepEqual(boxes.face.presentation_rect, compact ? [0,0,224,169] : [136,0,width,169]);
        assert.deepEqual(boxes.warningOverlay.presentation_rect, [0,0,w,169]);
        for (const expected of [['init','setwidth',w], ['face','layoutmode',Number(compact)],
            ['warningOverlay','compactview',Number(compact)]]) assert(messages.some(m => String(m) === String(expected)));
    }
    if (config.primaryWidth) {
        assert(messages.some(m=>String(m)==='wrapperView,int,2'));
        ctx.toggleSecondary();
        assert.equal(boxes.outputMeter.presentation_rect[0],217+primary);
    }
    // Keep measuring for mapped Gain Match without updating hidden meter displays.
    ctx.wrapperLayout(1);
    messages.length=0;
    vm.runInContext('phase="ready";playing=true',ctx);
    for(let i=0;i<30;i++)ctx.levels(0,1,1,-18,-21,-3,-12,-15,-2,0);
    assert.deepEqual(Array.from(vm.runInContext('canMatch',ctx)),[true,true,true]);
    assert(!messages.some(m=>m[0]==='inputMeter'||m[0]==='outputMeter'));
    ctx.wrapperLayout(0);
    assert(messages.some(m=>String(m)==='inputMeter,levels,-18,-19.6,-3'));
    assert(messages.some(m=>String(m)==='outputMeter,levels,-12,-13.6,-2'));
    assert(messages.some(m=>String(m)==='outputMeter,available,1,1,1'));
    const events = [], labels = [];
    const graphics = new Proxy({size:[224,169], text_measure:s=>[s.length*5], show_text:s=>labels.push(s),
        pattern_create_linear:()=>({add_color_stop_rgba(){}})},
        {get:(obj,key)=>obj[key] ?? (()=>{})});
    const ui = vm.createContext({mgraphics:graphics, outlet:(...event)=>events.push(event)});
    vm.runInContext(panel, ui);
    ui.status('ready');
    ui.layoutmode(1);
    ui.pretrim(6);
    ui.posttrim(2);
    for (const linked of [0,1]) {
        labels.length = 0;
        ui.driveLinkChanged(linked);
        ui.paint();
        assert.deepEqual(labels.slice(-3), ['Expand','Pre Gain +6.0 dB   Post Gain ',linked ? '-4.0 dB' : '+2.0 dB']);
    }
    events.length = 0;
    ui.onclick(150,156,1);
    ui.onclick(32,156,1);
    assert.deepEqual(events, [[0,'wrapperLayout',0]]);
    console.log(device, 'shared side panels, wiring, view changes and compact gains passed.');
}
