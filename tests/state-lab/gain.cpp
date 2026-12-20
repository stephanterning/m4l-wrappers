// Disposable macOS fixture for missing-file tests. Never installed globally.
#include "public.sdk/source/vst/vstsinglecomponenteffect.h"
#include "public.sdk/source/main/pluginfactory.h"
#include "pluginterfaces/vst/ivstparameterchanges.h"
#include "pluginterfaces/base/ibstream.h"
#include <atomic>

using namespace Steinberg;
using namespace Steinberg::Vst;

class StateLabGain final : public SingleComponentEffect {
    std::atomic<double> gain{0.5};
public:
    static FUnknown* create(void*) { return static_cast<IAudioProcessor*>(new StateLabGain); }

    tresult PLUGIN_API initialize(FUnknown* context) override {
        auto result = SingleComponentEffect::initialize(context);
        if (result == kResultOk) {
            addAudioInput(STR16("Input"), SpeakerArr::kStereo);
            addAudioOutput(STR16("Output"), SpeakerArr::kStereo);
            parameters.addParameter(STR16("Effect"), nullptr, 0, 0.5, ParameterInfo::kCanAutomate, 1);
        }
        return result;
    }
    tresult PLUGIN_API getState(IBStream* stream) override {
        double g = gain.load();
        return stream->write(&g, sizeof(g));
    }
    tresult PLUGIN_API setState(IBStream* stream) override {
        double g;
        int32 n = 0;
        if (stream->read(&g, sizeof(g), &n) != kResultOk || n != sizeof(g) ||
            !(g >= 0.0 && g <= 1.0)) return kResultFalse;
        gain.store(g);
        return setParamNormalized(1, g);
    }
    tresult PLUGIN_API canProcessSampleSize(int32 size) override {
        return size == kSample32 || size == kSample64 ? kResultTrue : kResultFalse;
    }
    tresult PLUGIN_API process(ProcessData& data) override {
        auto changes = data.inputParameterChanges;
        for (int32 i = 0; changes && i < changes->getParameterCount(); ++i) {
            auto q = changes->getParameterData(i);
            int32 offset;
            double v;
            if (q && q->getParameterId() == 1 && q->getPointCount() > 0 &&
                q->getPoint(q->getPointCount()-1, offset, v) == kResultOk) gain.store(v);
        }
        if (!data.numSamples || !data.numInputs || !data.numOutputs) return kResultOk;
        double g = gain.load();
        for (int c = 0; c < data.outputs[0].numChannels; ++c) {
            for (int i = 0; i < data.numSamples; ++i) {
                if (data.symbolicSampleSize == kSample64)
                    data.outputs[0].channelBuffers64[c][i] = g * data.inputs[0].channelBuffers64[c][i];
                else
                    data.outputs[0].channelBuffers32[c][i] = g * data.inputs[0].channelBuffers32[c][i];
            }
        }
        data.outputs[0].silenceFlags = data.inputs[0].silenceFlags;
        return kResultOk;
    }
};

BEGIN_FACTORY_DEF("M4L Wrappers tests", "", "")
    DEF_CLASS2(INLINE_UID(0x74EAE340,0xB0CD4C77,0xA546FC61,0x10CFA831),
               PClassInfo::kManyInstances,kVstAudioEffectClass,"StateLabGain",0,"Fx","1.0",kVstVersionString,StateLabGain::create)
END_FACTORY
