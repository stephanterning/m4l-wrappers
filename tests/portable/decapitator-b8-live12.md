# Decapitator V2 i Live 12 – samplingsfrekvens och AutoGain

22 december 2026 · macOS · Live 12.4.17 Suite · Max 9.1.5 · Soundtoys Decapitator VST3 5.5.5.19885 · Lives ljudbuffert 2 048 sampel · Max signalvektor 64 sampel

**Bedömning inför 2.0.** Avvakta med stabil Decapitator för 48 och 96 kHz. Vid båda frekvenserna gav ljudvägen genom Max samma bearbetning som en oberoende referens vid 44,1 kHz. Fyra minimala prov utan V2-kod gav samma resultat som b8 vid 96 kHz. Delta-referensen ligger rätt. Den lokala ändringen gäller samtidig automation av Drive och OutputTrim. Ljudvägen, latenskompensationen och panelen är oförändrade.

## Samplingsfrekvens

[Mätningar med alla tre frekvenser](decapitator-b8-rates.tsv). Varje frekvens provades i ett eget set med nya instanser. Samma periodiska stereosignal gick växelvis genom en aktiv enhet och den andra avstängd, med tystad utgång. Normalvärden, neutrala yttre gainsteg, Mix 0 % och sedan tillbaka till 100 %. Tabellen gäller det senare läget (Wet). Differensen är RMS för wrapper minus direkt VST3, utan extra tidsjustering mellan dem.

| Live | Rapporterat direkt / wrapper i sampel | Wrapperns nivå relativt direkt | Differens, dBFS | Differens vid Mix 0 %, dBFS |
|---|---:|---:|---:|---:|
| 44,1 kHz | 62 / 62 | < 0,001 dB i belopp | −148,43 | −188,66 |
| 48 kHz | 62 / 62 | −0,106 dB | −54,16 | −214,20 |
| 96 kHz | 110 / 62 | −0,770 dB | −36,27 | digital tystnad |

Vid 96 kHz gav korskorrelationen ett sampels försprång för wrapperns bearbetade ljud i båda kanalerna. Den torra signalen låg rätt även där. Ett sampels fast fördröjning skulle flytta torrsignalen fel. Nivåskillnaden beror på testmaterialet. Med två sinustoner var skillnaden i toppnivå ungefär 0,11 dB vid 96 kHz och grundinställningar.

### Oberoende kontroll av ljudet

En separat värd med Steinbergs VST3-SDK laddade samma installerade plugin med 32-bitars flyttal, stereo och 64 sampel per block. Den anropade `setupProcessing` vid 44 100, 48 000 respektive 96 000 Hz och spelade 32 perioder per körning. Vi jämförde sista perioden efter att ha räknat bort respektive rapporterad latens. För Live-inspelningarna bestämdes startpositionen med Mix 0 %. Samma cirkulära förskjutning tillämpades på båda vägarna och alla andra inställningar.

| Live | Wrapper mot SDK 44,1 kHz | Wrapper mot SDK vid Lives frekvens | Direkt mot SDK vid Lives frekvens |
|---|---:|---:|---:|
| 48 kHz | −153,83 dBFS | −54,16 dBFS | −159,92 dBFS |
| 96 kHz | −153,80 dBFS | −36,27 dBFS | −173,67 dBFS |

Den nära överensstämmelsen med 44,1 kHz gäller samma insampel i samma ordning. Max rapporterade korrekt DSP-frekvens. Resultatet visar hur pluginen bearbetar ljudet i den testade kombinationen. Det visar inte vilka anrop Max gör internt eller vilken leverantör som behöver åtgärda felet. För Live vid 44,1 kHz avvek själva testsignalen från SDK-underlaget med −74,09 dBFS. Därför används bara den interna jämförelsen i Live vid den frekvensen.

För att upprepa SDK-provet, använd följande 8 192 sampel per kanal. `b` anger heltalsmultiplar av periodens grundfrekvens. Runda slutresultatet till float32.

```python
import numpy as np

def signal(channel):
    bins = ([3,4,5,7,9,13,21,43,85,171,343,683,1025,1365,1537],
            [2,5,6,8,11,15,29,53,97,181,353,677,1033,1357,1549])[channel]
    phase = np.arange(8192) / 8192
    pulse = 0.19 * (phase == 0.25 + 0.125 * channel)
    tones = sum((0.012 if b < 10 else 0.009) *
                np.sin(2*np.pi*phase*b + round((b*b*0.27+channel) % 6, 4))
                for b in bins)
    return (pulse + tones).astype(np.float32)
```

### Minimalt omprov utan wrapper

Koppla `plugin~` via `vst~ 2 2` till `plugout~` i en Max for Live-ljudeffekt. Mata båda kanalerna. Verifiera `currentplug`, DSP-frekvens och [get -10](https://docs.cycling74.com/reference/vst~/). Testa var för sig med `plug_vst3 Decapitator` vid `live.thisdevice`, samma meddelande 1 600 ms senare, pluginen som `C74_VST3:/Decapitator` i objektet och samma objekt med `@legacytransport 1`. I alla fyra fallen identifierades VST3, DSP visade 96 000 Hz och `vst~` svarade 62 sampel. De minimala enheterna rapporterade ingen egen latens till Live. Efter separat justering med dessa 62 sampel avvek de från b8 med −201 dBFS i grundläget.

I TSV-filen är Release det publicerade bygget, After en testkopia med laddning vid första ljudvektorn, Bare en kopia utan initiala parameterskrivningar och Reader en kopia med Studers läsare. Bare är alltså en annan kontroll än de fyra minimala enheterna. Positivt `direct_lag` betyder att den direkta vägen låg senare. NA betyder att jämförelsen inte gjordes.

Testföljd efter Wet, med övriga värden kvar från föregående steg, var Drive 7,8, manuell trim −10,5 dB, Drive 8,8, AutoGain av, Drive 4, trim 0, AutoGain på, Punish på och av, Drive 0 och High Cut 2 kHz.

## AutoGain, sparning och återöppning

[Avlästa värden och ljudnivåer](decapitator-b8-recall.tsv). Vid 96 kHz spelades toner på 997 och 1 209 Hz med amplitud 0,025 på separata kanaler. Varje fall hade ett eget spår för direkt VST3 och ett för wrappern. Toppvärdet är medianen av avläsningar från vänster kanal med 100 ms mätfönster. Vi sparade vanliga Live-set, bytte till ett tomt set och öppnade igen i samma Live-process. Provet omfattade stabila nivåer efter återöppning. Uppstartstransienter, kallstart, offlineexport och Windows ingick inte.

Utgå från AutoGain på, Drive 7,8 och manuell OutputTrim −10,5 dB.

| Fall | Fortsatta steg | Resultat efter öppning |
|---|---|---|
| Manual | Inga | −10,5 dB manuellt trim |
| Auto | Drive 8,8 | −14 dB effektivt trim |
| Hold | Som Auto, sedan AutoGain av, Drive 4 | −14 dB ligger kvar |
| OnOff | Som Hold, sedan trim 0, AutoGain på och av, Drive 2 | −6,4 dB ligger kvar |

Ljudnivån återkom inom 0,001 dB i varje fall, både för b8, den ändrade wrappern och direkt VST3, jämfört med respektive egen nivå före sparning. Vid Auto och Hold visade Live −10,5 dB före sparning på båda spåren. Efteråt visade den direkta parametern −14 dB medan wrapperns Live-parameter fortfarande var −10,5 dB. Panelen visar A eller ett streck när den saknar en bekräftad siffra.

### Manuell ändring från A

I Auto efter återöppning visade panelen A. Verktyget för musdrag kunde inte genomföra draget. Lives tillgänglighetskommando Decrement sänkte wrapperns OutputTrim från −10,5 till −11,5 dB med AutoGain på. Uppmätt topp gick från −19,307 till −16,807 dBFS. Ett Undo gav −15,807 dBFS. Ändringen utgick från ett äldre värde och Undo återställde det värdet. I den direkta pluginen gick motsvarande steg från −14,0 till −14,2 dB och Undo återställde den uppmätta nivån. Stegstorlekarna skiljde sig. Detta prov gäller den första redigeringen efter återöppning. Även direkt VST3 kan behålla äldre trim i Live efter nya Drive-ändringar.

### Studers läsare

En separat testkopia använde [den gemensamma läsaren](../../host/processor-readback.js). Den spelande instansen laddades aldrig om. Efter Drive 8,8 gav läsaren −14 dB trots att `get` gav −10,5 dB. Rätt värde låg kvar efter AutoGain av och Drive 4. Med trim 0 och AutoGain på sjönk toppen från −20,757 till −27,157 dBFS, men läsaren gav fortfarande 0 dB vid båda avläsningarna, även drygt två sekunder efter bytet. Efter AutoGain av och Drive 2 var skillnaden mot manuellt 0 dB fortfarande 6,4 dB. Både b8-testkopian och den ändrade kopian gav samma avvikelse. En läsare räcker därmed inte som enda källa. Ingen läsare har lagts till i produkten.

### Två samtidiga automationskurvor

Två par spår spelade Drive 2 → 8 → 2. På det ena paret spelade också OutputTrim −3 → −9 → −3 dB med AutoGain på. Kurvorna gick mellan slag 4 och 8 och tillbaka mellan slag 16 och 20, vid 120 BPM. I tabellfilen anger Curve enbart Drive och Both båda kurvorna. Suffixen 1, 10 och 22 avser mätfönstren 1–3, 10–15 och 22–24 slag. NA anger att kurvorna inte spelades upp på nytt efter återöppningen av just b8.

På mittplatån höjde trimkurvan direkt VST3 med 3,70 dB relativt spåret med enbart Drive. b8 gav 0,00 dB trots att Live visade −9 dB. Den lokala kandidaten gav 3,70 dB både före och efter återöppning. Vid Drive 2 blev motsvarande skillnad 0,20 dB för både kandidaten och direkt VST3. Undo och Redo var tomma under uppspelningen. Jämförelsen gäller platåerna, inte varje sampel under ramperna.

Den tidigare Undo-hanteringen kunde kasta en avsiktlig trimändring samtidigt med Drive eller Punish. Nu ger [styrenheten](../../devices/decapitator/controller.js) företräde åt [aktiv automation](https://docs.cycling74.com/apiref/lom/deviceparameter/) även under återställning. Avstängd eller överstyrd automation behåller tidigare Undo-skydd. [Styrtestet](../decapitator.cjs) omfattar också Punish. Ingen ny timer eller extra skrivning till Live behövs.

SHA-256 för b8-enheten var `72078242df0f0c3445d195b175d9b0efc9638597c7033fcadd38b9d5d729b2f6`. Den testade kandidatens var `ebd47608dbf2a7f6e667491ac0a4d2db376a6808c95a03da16916da293af1ab8`. Båda har b8-etiketten. En ny körning av byggaren kan ändra Max-arkivets tidstämplar.
