// Foreground panel shared by every wrapper.
inlets = 1;
outlets = 0;
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

let panelStart = Number(jsarguments[1]);
let panelWidth = Number(jsarguments[2]);
let phase = "loading";
let detail = "";
function status(value, reason) {
    reason = String(reason || "");
    if (phase === value && detail === reason) return;
    phase = value;
    detail = reason;
    mgraphics.redraw();
}

function panelbounds(start, width) {
    panelStart = start;
    panelWidth = width;
    mgraphics.redraw();
}
function compactview(value) {
    panelStart = value ? 0 : Number(jsarguments[1]);
    panelWidth = value ? 1 : Number(jsarguments[2]);
    mgraphics.redraw();
}
function cardSize() {
    if (phase === "loading") return [218, 48];
    return phase === "loaderror" ? [panelWidth === 1 ? 218 : 280, 100] : [218, 72];
}

function drawReason(width) {
    const g = mgraphics;
    g.select_font_face("Arial", "normal", "normal");
    g.set_font_size(10);
    const words = detail.trim().split(/\s+/);
    for (let line = 0; line < 2 && words.length; line++) {
        let s = words.shift();
        while (words.length && g.text_measure(s + " " + words[0])[0] <= width) s += " " + words.shift();
        if (g.text_measure(s)[0] > width || (line === 1 && words.length)) {
            while (s && g.text_measure(s + "…")[0] > width) s = s.slice(0, -1);
            s += "…";
        }
        text(s, 12, 53 + line * 13, 10, false, false);
    }
}

function rounded(x, y, width, height, radius) {
    mgraphics.rectangle_rounded(x, y, width, height, radius, radius);
    mgraphics.fill();
}

function text(value, x, baseline, size, bold, centered) {
    mgraphics.select_font_face("Arial", "normal", bold ? "bold" : "normal");
    mgraphics.set_font_size(size);
    mgraphics.move_to(centered ? x - mgraphics.text_measure(value)[0] / 2 : x, baseline);
    mgraphics.show_text(value);
}

function paint() {
    if (phase !== "missing" && phase !== "loaderror" && phase !== "loading") return;
    const g = mgraphics, [w, h] = g.size;
    const [cardWidth, cardHeight] = cardSize();
    const loading = phase === "loading";
    g.set_source_rgba(0.07, 0.08, 0.11, 0.40);
    g.rectangle(w * panelStart, 0, w * panelWidth, h);
    g.fill();
    g.set_source_rgba(0.07, 0.08, 0.11, 0.20);
    g.rectangle(0, 0, w * panelStart, h);
    g.rectangle(w * (panelStart + panelWidth), 0, w * (1 - panelStart - panelWidth), h);
    g.fill();
    g.save();
    g.translate(w * (panelStart + panelWidth / 2) - cardWidth / 2, (h - cardHeight) / 2);
    if (loading) g.set_source_rgba(0.70, 0.70, 0.72, 1);
    else g.set_source_rgba(0.95, 0.61, 0.55, 1);
    rounded(0, 0, cardWidth, cardHeight, 5);
    if (loading) g.set_source_rgba(0.28, 0.27, 0.29, 1);
    else g.set_source_rgba(0.46, 0.18, 0.17, 1);
    rounded(1, 1, cardWidth - 2, cardHeight - 2, 4);
    g.set_source_rgba(1, 1, 1, 1);
    g.set_line_width(1.25);
    g.ellipse(12, 16, 16, 16);
    g.stroke();
    text(loading ? "…" : "!", 20, 29, 12, true, true);
    text(loading ? "Looking for VST3…" : phase === "loaderror" ? "VST3 load error" : "VST3 missing", 36, 21, 13, true, false);
    text("Audio passes through dry.", 36, 36, 10, false, false);
    if (phase === "loaderror") drawReason(cardWidth - 24);
    if (!loading) {
        text("Check the VST3 installation, then", 12, cardHeight - 21, 10, false, false);
        text("reopen this Live Set to restore settings.", 12, cardHeight - 8, 10, false, false);
    }
    g.restore();
}
