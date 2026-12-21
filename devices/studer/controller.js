const pluginName = "UADx Studer A800 Tape Recorder";
// Only these eleven controls have Live automation. UADx supplies the other six.
const restoreOrder = [16,2,3,4,5,6,0,1,13,14,15];
const trims = [7,8,9,10,11,12];
const setup = [3,4,6,16]; // Cal Level alone keeps the existing calibration.
const automatic = [], editorTrims = new Map(), protectedTrims = new Set();
let attemptsLeft = 0, generation = 0;
const calibrationRead = new Task(function () {
    if (phase === "ready" && attemptsLeft) {
        --attemptsLeft;
        outlet(0, "readProcessor", generation);
    }
}, this);
function cancelRead() {
    generation++;
    calibrationRead.cancel();
    attemptsLeft = 0;
    protectedTrims.clear();
}
function requestCalibration() {
    attemptsLeft = 3;
    calibrationRead.schedule(100);
}

// Recalibration invalidates the previous manual edits without writing to the
// undoable list. Slot zero is the revision, then one normalized value per trim.
// -1 means "use the value UADx calculated", including after Undo.
function trimRevision() { return Number(patch.getnamed("trimRevision").getvalueof()); }
function manualValues() {
    const saved = patch.getnamed("trimEdits").getvalueof();
    const revision = trimRevision();
    return Array.isArray(saved) && saved.length === 7 && saved[0] === revision
        ? saved : [revision, -1, -1, -1, -1, -1, -1];
}
function commitTrim(index, value, revision) {
    if (phase !== "ready" || revision !== trimRevision()) return;
    const edits = manualValues();
    edits[index - 6] = value;
    patch.getnamed("trimEdits").message("list", ...edits);
}
function showTrimValue(i, v) {
    pluginValues[i] = v;
    noteParameter(i, v);
    updateControl(i, v, "display");
    parameter(i).message("set", toLive(i, v));
}
// The pattr outlet is deferred until Live has finished restoring its controls.
function recallTrims() {
    if (phase !== "ready") return;
    const edits = manualValues();
    for (const i of trims) {
        const manual = edits[i - 6];
        const v = manual < 0 ? automatic[i] : manual;
        if (v === undefined) continue;
        if (manual >= 0) protectedTrims.add(i);
        sendToPlugin(i, v);
        showTrimValue(i, v);
    }
}
function beforeRestore(saved) {
    cancelRead();
    editorTrims.clear();
    automatic.length = 0;
    // With Auto Cal off, the current tape may differ from the last calibration.
    // Recreate that setup first, then let the ordinary restore order turn it off.
    const source = Number(patch.getnamed("calibrationSource").getvalueof()) - 1;
    if (phase === "ready" && !saved[16] && source >= 0) {
        control(16, 1, true);
        control(3, source & 3, true);
        control(4, (source >> 2) & 3, true);
        control(6, source >> 4, true);
    }
}
function afterRestore() {
    recallTrims();
    requestCalibration();
}

// UADx reports trims before the tape, speed or EQ that caused them. Show
// them immediately but wait one low-priority turn before treating them as edits.
function handleEditorEdit(i, v) {
    if (!trims.includes(i)) return false;
    if (!pluginTakes(i, v)) return true;
    showTrimValue(i, v);
    if (!editorTrims.size) patch.getnamed("trimTurn").message("flushEditorTrims");
    editorTrims.set(i, v);
    return true;
}
function flushEditorTrims() {
    if (phase !== "ready" || !editorTrims.size) return;
    const edits = manualValues();
    for (const [i, v] of editorTrims) {
        protectedTrims.add(i);
        edits[i - 6] = v;
    }
    editorTrims.clear();
    patch.getnamed("trimEdits").message("list", ...edits);
}
function directControlChanged(i, v, origin) {
    if (trims.includes(i) && origin === "live") {
        protectedTrims.add(i);
        editorTrims.delete(i);
        // Only storage passes through mousefilter. The shared control path
        // forwards every movement to the audio processor and panel.
        patch.getnamed("trimRelease").message("commitTrim", i, v, trimRevision());
    }
    if (!setup.includes(i)) return;
    cancelRead();
    if (i === 16 && !v) {
        // Two bits each for IPS and tape, one for EQ. Zero means no saved source.
        const source = toLive(3, values[3]) + 4 * toLive(4, values[4]) + 16 * toLive(6, values[6]);
        patch.getnamed("calibrationSource").message("int", 1 + source);
        return;
    }
    if (i !== 16 && !values[16]) return;
    patch.getnamed("trimRevision").message("int", (trimRevision() + 1) % 16777216);
    editorTrims.clear();
    automatic.length = 0;
    if (origin === "live") requestCalibration();
    else for (const t of trims) automatic[t] = values[t];
}
function processorValues(request, ...actual) {
    if (request !== generation || phase !== "ready") return;
    if (actual.length !== parameters.length || setup.some(i => Math.abs(actual[i]-values[i]) > 1e-6)) {
        if (attemptsLeft) calibrationRead.schedule(150);
        else error("Studer A800: Auto Cal readback unavailable. Check trims in the plug-in.\n");
        return;
    }
    for (const i of trims) {
        if (protectedTrims.has(i) || editorTrims.has(i)) continue;
        automatic[i] = actual[i];
        showTrimValue(i, actual[i]);
    }
}
function render() {
    panel().message("values", Number(bypassActive || !values[2] || !values[3]), ...values);
}
function panelTransportChanged(playing) {
    panel().message("playstate", Number(playing));
}
function panelCleanup() {
    cancelRead();
    editorTrims.clear();
    panel().message("status", "closed");
}
