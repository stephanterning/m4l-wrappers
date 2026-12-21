// The builder derives frame from the shared patch and the inserted center panel.
inlets = 1;
outlets = 2;
const patch = this.patcher;
let phase = "cold", queue = null, key = "";
const warningTask = new Task(flush, this);
const pointerControls = ["preDrive", "postOutput", "driveLink", "deltaListen", ...frame.controls];
let compactView = false, secondaryOpen = false;
function panel() { return patch.getnamed("face"); }

function applyView(compact) {
    const expanding = compactView && !compact;
    compactView = compact;
    const drawer = frame.drawer;
    const shift = drawer && !secondaryOpen ? drawer.width : 0;
    const width = compact ? 224 : frame.width - shift;
    const rect = frame.face.slice();
    rect[2] -= shift;
    if (drawer && !compact) {
        for (const [name, original] of Object.entries(drawer.right)) {
            const moved = original.slice();
            moved[0] -= shift;
            patch.getnamed(name).setboxattr("presentation_rect", moved);
        }
    }
    const height = frame.face[3];
    for (const name of frame.sides) patch.getnamed(name).hidden = compact;
    for (const name of frame.controls) {
        const control = patch.getnamed(name);
        control.hidden = compact || !!(shift && drawer.controls.includes(name));
        if (!control.hidden && !frame.ignoreClick) patch.bringtofront(control);
    }
    const face = panel(), overlay = patch.getnamed("warningOverlay");
    face.setboxattr("presentation_rect", compact ? [0,0,width,height] : rect);
    if (frame.ignoreClick) face.ignoreclick = compact ? 0 : 1;
    overlay.setboxattr("presentation_rect",[0,0,width,height]);
    overlay.message("compactview",Number(compact));
    if (drawer) {
        face.message("secondaryview", Number(secondaryOpen));
        if (!compact) overlay.message("panelbounds", rect[0]/width, rect[2]/width);
    }
    face.message("layoutmode",Number(compact));
    if (!compact) patch.bringtofront(patch.getnamed("collapseButton"));
    patch.getnamed("init").message("setwidth",width);
    if (expanding) {
        showMeterLevels();
        showMatchAvailability();
    }
    if (!overlay.hidden) patch.bringtofront(overlay);
    if (typeof panelViewChanged === "function") panelViewChanged();
}
function wrapperLayout(value) {
    const compact = Number(value) === 1;
    if (compactView === compact) return;
    saveLayout(compact);
}
function toggleSecondary() {
    if (!frame.drawer || compactView) return;
    secondaryOpen = !secondaryOpen;
    saveLayout(false);
}
function saveLayout(compact) {
    patch.getnamed(frame.view).message("int", Number(compact) + (secondaryOpen ? 2 : 0));
    applyView(compact);
}
function restoreLayout() {
    const view = Number(patch.getnamed(frame.view).getvalueof());
    secondaryOpen = !!(frame.drawer && (view & 2));
    applyView(!!(view & 1));
}
function initialized() {
    restoreLayout();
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
