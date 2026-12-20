// Test instrumentation. The log is append-only and never used for restoration.
inlets = 3;
outlets = 1;
const patch = this.patcher;
const host = patch.getnamed('maxPlugin');
const key = Date.now() + '-' + Math.floor(Math.random() * 100000);
const jobs = [];
let stage = '', names = [], params = [], peak = -240, ready = false;

function log(event, data) {
    const f = new File(cfg.log, 'readwrite');
    if (!f.isopen) return;
    f.position = f.eof;
    f.writestring(JSON.stringify([Date.now(), cfg.label, key, event, data]) + '\n');
    f.close();
}
function later(ms, fn) {
    const t = new Task(fn, this);
    jobs.push(t);
    t.schedule(ms);
}
function current() { return host.getattr('currentplug'); }
function lookup() { outlet(0, 'plug_vst3', cfg.name); }

function boot() {
    log('boot', current());
    if (cfg.dynamic && !current()) {
        log('lookup', cfg.name);
        lookup();
    }
    readHost('init');
    // Observation points only. Max Tasks can run later than requested.
    later(150, () => readHost('150ms'));
    later(1500, () => readHost('settled'));
    later(5000, () => readHost('5s'));
}
function anything() {
    if (inlet === 1 && stage === 'names') names.push(messagename);
}
function list(i, v) {
    if (inlet !== 2) return;
    params[i] = v;
    if (!stage && ready && i > 0) {
        log('report', [names[i - 1], v]);
        display();
    }
}
function dialValue() {
    return cfg.panel === null ? null : patch.getnamed('dial').getvalueof();
}
function display() {
    const n = params[names.indexOf(cfg.target) + 1];
    if (!Number.isFinite(n)) return;
    patch.getnamed('display').message('set', cfg.target + ' ' + (100 * n).toFixed(3) + ' %');
    if (cfg.panel === null || cfg.feedback === 'never') return;
    if (cfg.feedback === 'changed' && Math.abs(dialValue() - 100 * n) < 0.0001) return;
    patch.getnamed('dial').message('set', 100 * n);
}
function readHost(tag) {
    if (!current()) {
        log(tag, 'empty');
        return;
    }
    const before = dialValue();
    names = [];
    params = [];
    stage = 'names';
    outlet(0, 'params');
    stage = 'read';
    for (let i = 1; i <= names.length; i++) outlet(0, 'get', i);
    outlet(0, 'get', -10);
    stage = '';
    display();
    const values = {};
    names.forEach((s, i) => values[s] = params[i + 1]);
    log(tag, {current: current(), values, latency: params[-10], peak, before, after: dialValue()});
    ready = true;
}
function level(value) {
    const db = 20 * Math.log10(Math.max(1e-12, value));
    if (Math.abs(db - peak) <= 0.0005) return;
    peak = db;
    patch.getnamed('metertext').message('set', 'Peak ' + db.toFixed(4) + ' dBFS');
    if (ready) log('peak', peak);
}
function check() { readHost('check'); }
function retry() {
    log('retry', current());
    if (!current()) lookup();
    later(1100, check);
}
function put(name, n) {
    const i = names.indexOf(name) + 1;
    if (i > 0) {
        log('write', [name, n]);
        outlet(0, [i, n]);
    } else log('missing', name);
}
function panelEdit(v) {
    log('dial', [v, ready]);
    if (ready) put(cfg.target, v / 100);
}
function change(b) {
    if (cfg.name === 'Spectre') {
        put('Dry Wet', b ? 0.88 : 0.26);
        put('Output', b ? 0.25 : 0.75);
        put('Quality', b ? 1 : 0);
    } else {
        put('Effect', b ? 0.74 : 0.23);
        if (cfg.name === 'Oxford Inflator') {
            put('Output Gain', b ? 0.25 : 0.75);
            put('Curve', b ? 0.72 : 0.32);
            put('Band Split', b ? 1 : 0);
        }
    }
    later(1100, check);
}
function testA() { change(false); }
function testB() { change(true); }
function notifydeleted() { jobs.forEach(t => t.cancel()); }
