// Feed a known 0, 64 or 110 sample delay. Any uncompensated ramp leaves a residual.
inlets = 1;
outlets = 3;
let active = false, measuring = false, stats, token = 0;
const jobs = [];
function later(ms, fn) {
    const job = new Task(fn, this);
    jobs.push(job);
    job.schedule(ms);
}
function log(data) {
    const f = new File(fileName, 'readwrite');
    f.position = f.eof;
    f.writestring(JSON.stringify(data) + '\n');
    f.close();
}
function sample(name, ch, v) {
    if (!measuring) return;
    stats[name][ch] = Math.max(stats[name][ch], v);
    stats.count++;
}
function gainChanged() { measuring = false; } // DSP restart invalidates the run.
function levels(epoch, valid, settled, il, ir, ip, ol, orms, op) {
    if (measuring && valid && epoch === token) stats.meter = [il-ol, ir-orms, ip-op];
}
function bang() {
    if (active) return;
    active = true;
    log('start');
    outlet(1, 'compensate', 1);
    outlet(1, 'wet', 1);
    const display = this.patcher.getnamed('display');
    display.message('set','Checking alignment…');
    [0,64,110].forEach((delay,i) => {
        const t = 500 + i*4800;
        later(t, () => {
            outlet(2, delay);
            outlet(1, 'latency', delay);
            outlet(1, 'metering', 2*(++token)+1);
            stats = {delay, error:[0,0], peak:[0,0], input:[0,0], count:0};
        });
        later(t+300, () => { measuring = true; });
        [24,-24,24,-24,0].forEach((db,k) => later(t+500+250*k, () => outlet(0,'output',db)));
        later(t+4350, () => { measuring = false; log(stats); });
    });
    // The comparison delay goes to zero while the production stage still uses 110.
    later(14900, () => {
        outlet(1,'metering',0);
        outlet(1,'wet',0);
        outlet(1,'output',12);
        outlet(0,'output',24);
        outlet(2,0);
        stats = {delay:'dry', error:[0,0], peak:[0,0], input:[0,0], count:0};
    });
    later(15200, () => { measuring = true; });
    later(15900, () => { measuring = false; log(stats); display.message('set','Finished. See alignment.jsonl'); });
}
function notifydeleted() { jobs.forEach(t=>t.cancel()); }
