// The VST host reports samples. Publish a change in the same Max message turn.
let meterLatency = 0;
function latency(samples) {
    const value = Number(samples);
    if (!Number.isInteger(value) || value < 0) return;
    if (value !== meterLatency) {
        meterLatency = value;
        meter_reset();
    }
    if (Number(patch.getattr("latency")) !== value) patch.setattr("latency", value);
}
