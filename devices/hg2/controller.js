const pluginName = "Black Box Analog Design HG-2";
const restoreOrder = parameters.map((_, i) => i);
function render() {
    // Slot zero on the panel is the effective processing state. Keep Live's
    // Power value independent so bypass changes never overwrite automation.
    panel().message("values", bypassActive ? 0 : values[0], ...values.slice(1));
}
