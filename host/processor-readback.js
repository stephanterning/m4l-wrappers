// Some VST3s recalibrate their processor while "get" on the controller
// continues to return old values. Let the plug-in read its own export.
// Only the address of the temporary reader is shared. Each wrapper owns
// its export, validates its reply and keeps its audio instance untouched.
const pool = new Global("m4l.wrapper.readback.v1." + product.cid);
let reader, requestId, destination, sequence = 0;
const waiting = new Map();
let activeRead, reading;
const idleMs = 10000;
function tryExport(source, keep = false) {
    try { return exportState(source, keep); }
    catch (e) { return false; }
}
function clearRequest() {
    if (!destination) return;
    destination = null;
    timeout.cancel();
    const file = new File(scratch, "readwrite");
    try { if (file.isopen) file.eof = 0; }
    finally { file.close(); }
}
function releaseReader() {
    if (pool.owner === hostId) pool.owner = "";
    if (reader) reader.message("unplug");
    reader = null;
}
const idle = new Task(releaseReader, this);
const timeout = new Task(function () {
    // The owning track may have been deleted. Let the controller retry.
    if (pool.owner === destination) pool.owner = "";
    clearRequest();
    outlet(1, "processorValues", requestId);
}, this);
function readProcessor(request) {
    if (phase !== "ready") return;
    clearRequest();
    if (!sequence) patch.getnamed("readerInbox").message("set", hostId);
    sequence++;
    if (!pool.owner) {
        reader = patch.getnamed("stateReader");
        reader.message("plug_vst3", product.name);
        reader.message("disable", 1);
        if (!tryExport(reader)) {
            releaseReader();
            outlet(1, "processorValues", request);
            return;
        }
        pool.owner = hostId;
    }
    destination = pool.owner;
    requestId = request;
    if (!tryExport(null, true)) {
        clearRequest();
        if (reader) idle.schedule(idleMs);
        outlet(1, "processorValues", request);
        return;
    }
    timeout.schedule(1500);
    messnamed(destination, "decode", hostId, sequence);
}
function readerMessage(action, from, token, ...result) {
    if (action === "reply" && from === destination && token === sequence) {
        clearRequest();
        outlet(1, "processorValues", requestId, ...result);
    } else if (action === "decode" && reader && pool.owner === hostId &&
               /^m4l-host-\d+-[a-f0-9]+$/.test(from)) {
        idle.cancel();
        waiting.set(from, token);
        if (!activeRead) nextRead();
    }
}
function nextRead() {
    activeRead = waiting.entries().next().value;
    if (!activeRead) { idle.schedule(idleMs); return; }
    const [from] = activeRead;
    waiting.delete(from);
    reader.message("read", statePath(from));
    // Max defers "read" and only reports changed values. Ask for the full
    // mapping on a later UI turn before starting another instance's read.
    patch.getnamed("hostTurn").message("collectState");
}
function readerValue(index, value) {
    if (reading && inverse[index] !== undefined && Number.isFinite(value) && value >= 0 && value <= 1)
        reading[inverse[index]] = value;
}
function collectState() {
    if (!activeRead) return;
    const [from, token] = activeRead;
    try {
        reading = [];
        for (const index of mapping) reader.message("get", index);
        const result = mapping.every((_, i) => reading[i] !== undefined) ? reading : [];
        messnamed(from, "reply", hostId, token, ...result);
    } finally {
        // A disappearing requester must not stall other tracks.
        reading = null;
        nextRead();
    }
}
function closeReader() {
    idle.cancel();
    clearRequest();
    if (pool.owner === hostId) pool.owner = "";
    activeRead = null;
    waiting.clear();
}
