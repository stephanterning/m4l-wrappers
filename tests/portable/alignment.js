// Each pair gives the simulated audio delay and the latency sent to the wrapper.
inlets = 1;
outlets = 3;
let active = false, measuring = false, stats, token = 0;
const jobs = [];
let checkingDelta = false;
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
    if (checkingDelta && name === 'peak') {
        stats.delta[ch] = Math.max(stats.delta[ch], v);
        stats.deltaCount[ch]++;
    }
    if (!measuring) return;
    stats[name][ch] = Math.max(stats[name][ch], v);
    stats.count++;
}
function gainChanged() { measuring = checkingDelta = false; } // DSP restart invalidates the run.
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
    let t = 500;
    cases.forEach(([delay, reported]) => {
        // Allow a newly allocated delay to fill at any tested rate >= 44.1 kHz.
        const fill = Math.ceil(delay/44.1);
        later(t, () => {
            outlet(2, delay);
            outlet(1, 'latency', reported);
            outlet(1, 'metering', 2*(++token)+1);
            stats = {delay, reported, error:[0,0], peak:[0,0], input:[0,0], count:0};
        });
        t += fill;
        later(t+300, () => { measuring = true; });
        [24,-24,24,-24,0].forEach((db,k) => later(t+500+250*k, () => outlet(0,'output',db)));
        t += fill;
        // The simulated plug-in only delays Pre. Audition must null both channels
        // during a fresh trim ramp, including when Compensate is active.
        later(t+4350, () => {
            measuring = false;
            stats.delta = [0,0];
            stats.deltaCount = [0,0];
            outlet(1,'audition',1);
        });
        // Keep peakamp~ windows straddling the audition fade out of the measurement.
        later(t+4700, () => { checkingDelta = true; });
        later(t+4800, () => outlet(0,'output',-18));
        later(t+4950, () => outlet(0,'output',0));
        t += fill;
        later(t+5150, () => {
            checkingDelta = false;
            outlet(1,'audition',0);
            log(stats);
        });
        t += 5250;
    });
    // The comparison delay goes to zero while the production stage stays delayed.
    const dryStart = t;
    later(dryStart, () => {
        outlet(1,'metering',0);
        outlet(1,'wet',0);
        outlet(1,'output',12);
        outlet(0,'output',24);
        outlet(2,0);
        stats = {delay:'dry', error:[0,0], peak:[0,0], input:[0,0], count:0};
    });
    later(dryStart+300, () => { measuring = true; });
    later(dryStart+1000, () => { measuring = false; log(stats); display.message('set','Finished. See alignment.jsonl'); });
}
function notifydeleted() { jobs.forEach(t=>t.cancel()); }
