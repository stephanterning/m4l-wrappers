// Included in each panel script. Coordinates are relative to the 224 x 169 overview.
var compact = false, preDb = 0, postDb = 0, compensateOn = false;

function layoutmode(v) {
    compact = Number(v) === 1;
    if (typeof panelLayoutChanged === "function") panelLayoutChanged();
    mgraphics.redraw();
}
function driveLinkChanged(v) { compensateOn = Number(v) !== 0; if (compact) mgraphics.redraw(); }
function pretrim(v) { preDb = Number(v); if (compact) mgraphics.redraw(); }
function posttrim(v) { postDb = Number(v); if (compact) mgraphics.redraw(); }

function overviewClick(x, y, onTitle) {
    if (onTitle) outlet(0, "action");
    else if (y < 145 || (x >= 5 && x <= 59 && y >= 148 && y <= 166)) outlet(0, "wrapperLayout", 0);
}

function drawWrapperFooter() {
    var g = mgraphics, gray = [.28,.29,.30], fg = [.89,.91,.91];
    function color(c) { g.set_source_rgba(c[0], c[1], c[2], 1); }
    function db(n) { return (n >= .05 ? "+" : "") + (Math.abs(n) < .05 ? 0 : n).toFixed(1) + " dB"; }
    color(gray);
    g.rectangle(0,145,224,24); g.fill();
    color([.52,.55,.56]);
    g.rectangle_rounded(5,148,54,18,3,3); g.fill();
    color(gray);
    g.rectangle_rounded(6,149,52,16,2,2); g.fill();
    color(fg);
    g.select_font_face("Arial","normal","bold");
    g.set_font_size(10);
    g.move_to(32 - g.text_measure("Expand")[0] / 2, 161);
    g.show_text("Expand");

    var prefix = "Pre Gain " + db(preDb) + "   Post Gain ";
    var value = db(postDb - (compensateOn ? preDb : 0));
    g.select_font_face("Arial","normal","normal");
    var required = g.text_measure(prefix)[0] + g.text_measure(value)[0];
    g.set_font_size(Math.min(10, 10 * (218 - 64) / required));
    var valueX = 218 - g.text_measure(value)[0];
    g.move_to(valueX - g.text_measure(prefix)[0], 161);
    g.show_text(prefix);
    if (compensateOn) color([1,159/255,64/255]);
    g.move_to(valueX, 161);
    g.show_text(value);
}
