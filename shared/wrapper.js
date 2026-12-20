// The builder derives frame from the shared patch and the inserted center panel.
inlets = 1;
outlets = 2;
const patch = this.patcher;
let phase = "cold", queue = null, key = "";
const warningTask = new Task(flush, this);
const pointerControls = ["preDrive", "postOutput", "driveLink", "deltaListen", ...frame.controls];
let compactView = false;
function panel() { return patch.getnamed("face"); }

function applyView(compact) {
    compactView = compact;
    const width = compact ? 224 : frame.width;
    const height = frame.face[3];
    for (const name of frame.sides) patch.getnamed(name).hidden = compact;
    for (const name of frame.controls) {
        const control = patch.getnamed(name);
        control.hidden = compact;
        if (!compact && !frame.ignoreClick) patch.bringtofront(control);
    }
    const face = panel(), overlay = patch.getnamed("warningOverlay");
    face.setboxattr("presentation_rect", compact ? [0,0,width,height] : frame.face);
    if (frame.ignoreClick) face.ignoreclick = compact ? 0 : 1;
    overlay.setboxattr("presentation_rect",[0,0,width,height]);
    overlay.message("compactview",Number(compact));
    face.message("layoutmode",Number(compact));
    if (!compact) patch.bringtofront(patch.getnamed("collapseButton"));
    patch.getnamed("init").message("setwidth",width);
    if (!overlay.hidden) patch.bringtofront(overlay);
    if (typeof panelViewChanged === "function") panelViewChanged();
}
function wrapperLayout(value) {
    const compact = Number(value) === 1;
    if (compactView === compact) return;
    patch.getnamed(frame.view).message("int",Number(compact));
    applyView(compact);
}
function initialized() {
    applyView(Number(patch.getnamed(frame.view).getvalueof()) === 1);
    panel().message("driveLinkChanged",patch.getnamed("driveLink").getvalueof());
    panel().message("pretrim",patch.getnamed("preDrive").getvalueof());
    panel().message("posttrim",patch.getnamed("postOutput").getvalueof());
    syncGains();
    watchTransport();
    if (typeof panelInitialized === "function") panelInitialized();
    if (phase === "cold") { syncPlugin(); load(); }
    else if (phase === "ready") syncPlugin();
}
function ready() {
    status("ready");
    syncPlugin();
    audition(patch.getnamed("deltaListen").getvalueof());
}
function cleanup() {
    if (transportObserver) { transportObserver.property = ""; transportObserver = null; }
    resetEditorCapture();
    if (typeof panelCleanup === "function") panelCleanup();
    clear();
}
