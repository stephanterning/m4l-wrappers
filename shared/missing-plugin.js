let failureDetail = "";

function status(value) {
    if (phase !== value) gainChanged();
    phase = value;
    const enabled = value === "ready" ? 1 : 0;
    for (const name of pointerControls) patch.getnamed(name).message("active", enabled);
    if (!enabled) setMatchAvailability([false,false,false]);
    if (value !== "loaderror") failureDetail = "";
    showPanelStatus(value);
}

function load() {
    audition(0);
    status("loading");
    outlet(0, "load");
}
function action() {
    if (phase === "ready") outlet(0, "openPlugin");
}

function isLoadFailure(value) { return value === "missing" || value === "loaderror"; }

function showPanelStatus(value) {
    panel().message("status", value);
    const overlay = patch.getnamed("warningOverlay");
    const visible = isLoadFailure(value) || value === "loading";
    overlay.hidden = !visible;
    overlay.ignoreclick = !visible;
    if (visible) patch.bringtofront(overlay);
    overlay.message("status", value, failureDetail);
}
function missing() {
    recordFailure("missing", "");
}
function loaderror(reason) {
    recordFailure("loaderror", String(reason || "The VST3 host could not initialize the plug-in."));
}
function recordFailure(value, detail) {
    if (phase !== "loading") return;
    failureDetail = detail;
    status(value);
    let track = "Unknown track", set = "local";
    try {
        const device = new LiveAPI(null, "this_device");
        key = "d" + device.id; set = String(new LiveAPI(null, "live_set").id);
        for (let i = 0; Number(device.id) && i < 64; i++) {
            if (device.type === "Track") { track = String(device.get("name")); break; }
            device.goto("canonical_parent");
        }
    } catch(e) { key = "d" + Date.now() + "_" + Math.random(); }
    queue = new Dict("m4l_wrappers_warning_v2_" + set);
    queue.set(key, JSON.stringify([pluginName, track, detail])); queue.set("last", String(Date.now())); warningTask.schedule(650);
}
function clear() {
    warningTask.cancel();
    if (queue && key && queue.contains(key)) queue.remove(key);
    key = "";
}
function flush() {
    if (!queue || !queue.contains("last")) return;
    const elapsed = Date.now() - Number(queue.get("last"));
    if (elapsed < 600) { warningTask.schedule(650 - elapsed); return; }
    const keys = [].concat(queue.getkeys() || []).filter(k => k !== "last");
    const groups = new Map();
    for (const k of keys) {
        const [name, track, detail] = JSON.parse(String(queue.get(k)));
        const reason = JSON.stringify([name,detail]);
        if (!groups.has(reason)) groups.set(reason, new Set());
        groups.get(reason).add(track);
    }
    queue.clear();
    if (!groups.size) return;
    const paragraphs = [];
    for (const [reason, tracks] of groups) {
        const [pluginName, detail] = JSON.parse(reason);
        paragraphs.push(detail ? "An error occurred while loading " + pluginName + " (VST3).\n" + detail
                               : pluginName + " (VST3) was not found.");
        paragraphs.push("Tracks:\n" + Array.from(tracks).join("\n"));
    }
    paragraphs.push("Audio passes through dry. Check the VST3 installation, then reopen this Live Set to restore your settings.");
    outlet(1, "symbol", paragraphs.join("\n\n"));
}
