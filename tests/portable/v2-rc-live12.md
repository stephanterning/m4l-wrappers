# Slutprov i Live 12 för V2-kandidaterna

**Slutligt releasebeslut.** Studer A800 släpps som 2.0 med [dokumenterad rekommendation om exportfrekvens](../../docs/technical-notes.md#sample-rate-and-export). Decapitator kvarstår i beta som 2.0-b9. Bedömningarna nedan gjordes före beslutet.

22 december 2026 · utgångspunkt `ff85458` med lokal versionsstyrning per enhet · macOS 27.3 · Ableton Live 12.4.17 Suite · Max 9.1.5

## Rekommendation före publicering

| Wrapper | Byggd version | Testad VST3 | Bedömning på den här Macen |
|---|---|---|---|
| Black Box HG-2 | 2.0 | 1.10.2 | Godkänd. Samma tidsläge i alla 11 exportjämförelser. Största nivåskillnad 0,00006 dB. |
| Oxford Inflator | 2.0 | 4.04.0 [14181] | Godkänd. Samma tidsläge i alla 11 exportjämförelser. Differens högst −141,47 dBFS. |
| Spectre | 2.0 | 1.5.6 | Godkänd. Samma tidsläge i alla 11 exportjämförelser. Differens högst −141,45 dBFS. |
| Studer A800 | 2.0 | UADx 1.5.21 [1913] | Avvakta. [Uppföljningen](v2-rate-export-live12.md) bekräftar ett tillfälligt tidsfel vid 48 → 96 kHz även vid Main-export och i ett separat set utan V2. |
| Decapitator | 2.0-b9 | 5.5.5.19885 | Behåll i beta. Skillnader vid 48 och 96 kHz även i export. En minimal Max-enhet visar samma mönster vid frekvensbytet. |

Bedömningen avser lokala byggen. Inga nya filer har publicerats. Alla fem använder samma ljudväg som i [jämförelsen med direkt VST3](v2-parity-live12.md). Den nya versionsstyrningen ändrar versionsetiketten och behåller enheternas filnamn och parameteridentiteter.

## Export jämfört med direkt VST3

Live använde CoreAudio med 2 048 sampels ljudbuffert, förutom två Studer-prov med 512. Max signalvektor var 64 sampel i den föregående jämförelsen i samma miljö. Vi mätte inte om den under offlineexporten.

[Samtliga 97 WAV-mätningar från 17 exportkommandon](v2-rc-export.tsv) omfattar även separata kontrollspår. Tabellen visar första omgången. Varje cell anger **tidsläge i sampel / RMS för differensen i dBFS**. Positivt tidsläge betyder att höger kanal ligger senare. Tidsläget här gäller hela filen, vilket döljer startfelet hos Studer.

| Live → WAV, kHz | HG-2 | Oxford | Spectre | Studer | Decapitator |
|---|---:|---:|---:|---:|---:|
| 44,1 → 44,1 | 0 / −96,0 | 0 / −141,5 | 0 / −141,5 | 0 / −121,5 | 0 / −141,5 |
| 48 → 48 | 0 / −93,6 | 0 / −141,5 | 0 / −141,5 | 0 / −122,0 | 0 / −72,5 |
| 96 → 96 | 0 / −91,6 | 0 / −141,5 | 0 / −141,5 | 0 / −118,2 | −1 / −59,0 |
| 48 → 44,1 | 0 / −94,2 | 0 / −141,5 | 0 / −141,5 | 0 / −122,0 | 0 / −73,0 |
| 48 → 96 | 0 / −131,1 | 0 / −141,5 | 0 / −141,5 | **+32 i början**, 0 / −57,0 totalt | −49 / −52,7 |

### Så upprepas provet

1. Välj projektets samplingsfrekvens innan instanserna laddas. Skicka samma signal till båda kanalerna. Använd en pulssignal från `cycle~ 23.4375` över tröskeln 0,99997 med amplitud 0,05 och lägg till en ton på 7 999 Hz med amplitud 0,006.
2. Lägg två parallella kedjor i ett Audio Effect Rack per produkt. Panorera direkt VST3 till vänster och V2 till höger. Ställ Pre och Post på 0 dB. Stäng av Compensate och Delta. Använd dessa inställningar på båda sidor.

   | VST3 | Inställningar i femspårsprovet |
   |---|---|
   | HG-2 | Saturation In, Saturation 36 %, Pentode 68 %, Triode 54 %, Mix 100 % |
   | Oxford | Input +3 dB, Effect 65 %, Curve +8, Output 0 dB, Split av, Clip på |
   | Spectre | Good, Band 3 Gain +6 dB, Mix 50 %, De-Emphasis på |
   | Studer | Repro, 456, 15 IPS, +6, NAB, Auto Cal på, Noise av, båda nivåerna 0 dB |
   | Decapitator | Drive 0, Mix 100 % |

3. Exportera 4,125 sekunder från start med All Individual Tracks, stereo WAV 24 bitar och triangulär dither. Stäng av normalisering och Include Return and Main Effects. Vid 48 kHz, exportera först till 48, sedan 44,1 och sist 96 kHz utan att ladda om setet.
4. Subtrahera kanalerna utan tidsjustering. Beräkna också skillnaden i RMS-nivå, höger minus vänster. Sök korrelationstoppen inom ±350 sampel med cirkulär korskorrelation över hela filen och i varje helt, separat fönster på 4 096 sampel från filstart. `first_lag`, `min_lag` och `max_lag` gäller fönstren. `worst_dbfs` är den största differensen i ett sådant fönster. `after_500ms_dbfs` utesluter första halvsekunden. Ändrad klang kan flytta korrelationstoppen.
5. Upprepa efter omstart (`Repeat`). Jämför också mot råsignal (`dry`), två direktinstanser och en minimal Max-enhet utan V2-kod (`vst~`). Kontrollera kolumnerna `left` och `right` för varje mätpar. Max-kontrollen använder `plugin~` → `vst~ 2 2` → `plugout~` och läser latens med `get -10` vid frekvensbyte.

### Studer och första delen av exporten

I `Test48x96` visade alla sex första fönster +32 sampel, motsvarande 0,333 ms vid 96 kHz. Över de första 24 576 samplen var differensen −45,21 dBFS. När vi jämförde vänster med höger 32 sampel senare sjönk den till −139,66 dBFS. Vid 31 eller 33 sampel blev den −56,12 dBFS. Detta bekräftar en tidsförskjutning i mätparet.

| Intervall i WAV-filen, sampel från noll | Uppmätt resultat |
|---|---|
| 0–24 575 | V2 ligger 32 sampel senare i samtliga sex fönster. |
| 24 576–28 671 | Övergång. Sista absoluta differens över 0,0001 vid sampel 26 505, cirka 276 ms. |
| 28 672–32 767 | Samma tidsläge, −141,44 dBFS i differens. |
| Från 500 ms till slutet | −141,49 dBFS i differens. |

De sju övriga exporterna från 48 till 96 kHz gav samma tidsläge genom hela filen. De omfattade `Repeat`, `Iso`, `Ctrl` och `ShortA–D`. Totalt testades nio par direkt/V2 i åtta exporter eftersom `Ctrl` hade två par. `ShortA–B` använde 2 048 och `ShortC–D` 512 sampels buffert. Kontrollerna mot minimal Max och två direktinstanser fanns i uppföljningen. De saknades i exporten där felet inträffade. Två par vid 44,1 → 96 kHz och alla prov med oförändrad frekvens gick också igenom.

**Uppföljning 22 december.** [Nya mätningar med samma femspårsset och separata kontroller](v2-rate-export-live12.md) visar att det var signalen genom Max som låg sent. I en körning helt utan V2 påverkades också en fristående Max-fördröjning där latensen ändrades från 86 till 118 sampel. Rekommendationen är att välja önskad frekvens före laddning och exportera med samma frekvens.

### Decapitator och frekvensbyte

Vid samma projekt- och exportfrekvens var skillnaden i RMS-nivå mellan V2 och direkt VST3 0,000 dB vid 44,1 kHz, −0,059 dB vid 48 kHz och −0,367 dB vid 96 kHz. Siffrorna gäller denna testsignal.

Samtliga fyra jämförelser vid 48 → 96 kHz gav −49 sampel i korrelation och −0,367 dB i nivåskillnad. I `Iso48x96` låg korrelationstoppen mot råsignalen vid +50 för direkt VST3 och +1 för både minimal Max och V2. Minimal Max fick 62 sampel från pluginen vid både 48 och 96 kHz. Vid 96 kHz visar Live 110 för direkt VST3 och 62 för V2. Korrelationen på bearbetat ljud räcker inte för att välja en korrigering i sampel.

Lägg resultaten till underlaget för [frekvensproblemet hos Decapitator i Max](../../docs/decapitator-max-rate-report.md) vid kontakt med leverantörerna. Den tidigare [jämförelsen av samtidig automation](v2-parity-live12.md#samtidig-automation) och [provet av Output och AutoGain](decapitator-output-lock-live12.md) gäller fortfarande. Uppgraderingsprovet nedan täcker en separat automationskurva per produkt.

## Uppgradering från publicerad 2.0-b8 och omstart av Live

Vi kontrollerade de lokala b8-arkivens SHA-256 mot det tidigare leveransmanifestet och jämförde de uppackade filerna med arkiven. I Live sparade vi ett set med tio b8-instanser i ett eget testprojekt. Varje produkt hade ett spår med ett Rack-makro och ett annat med aktiv automation. Med setet stängt ersatte vi filerna på samma sökvägar, öppnade setet och spelade upp det igen. Vi höjde varje makro ett steg, sparade, avslutade Live helt och öppnade samma set på nytt.

| Produkt | Makro, före → efter ändring | Separat automation |
|---|---|---|
| HG-2 | Pentode 90 → 91 | Triode 62 → 39 → 62 % |
| Oxford | Effect 79 → 80 | Curve −23 → +16 → −23 |
| Spectre | Band 3 Gain 53 → 54 | Mix 31 → 77 → 31 % |
| Studer | Input Level 69 → 70 | Output Level −1 → −6 → −1 dB |
| Decapitator | Tone 61 → 62 | Drive 2 → 5 → 2 |

**Godkänt för alla tio instanser.** [Återläsning och nivåer](v2-rc-recall.tsv) visar värden på makroskalan 0–127 och i respektive parameter. Vid 120 BPM låg ramperna mellan slag 4–8 och 16–20. Vi tog ett parameterprov mitt i varje stabilt intervall och medianen av kanalernas toppnivåer över slag 1–3, 10–15 och 22–24. Insignalen var 997 respektive 1 209 Hz med amplitud 0,025. Toppmätningen använde 100 ms fönster.

Samtliga loggade parametervärden överensstämde mellan b8 och kandidaten före makroändringen. Den största skillnaden i median för toppnivån var 0,00017 dB. Värdena vid stopp efter makroändringen återkom efter omstart. Automation var aktiv och nådde alla tre platåer även efter omstart. Live visade inga tillgängliga Undo- eller Redo-steg under de två uppspelningarna av det nyöppnade kandidatsetet. Provet omfattar parametrarna i loggen och stabila avsnitt av ljudet. Det mäter inte varje sampel längs ramperna.

## Gemensamma funktioner

**Delta Listen och Compensate.** [63 fall vid 96 kHz](v2-rc-delta.tsv) med de ordinarie kandidatfilerna gav noll sampels fel i båda kanalerna. Vi växlade mellan torr signal, vanlig utgång, Delta och vanlig utgång igen med en periodisk stereosignal på 8 192 sampel. Den vanliga utgången efter Post Gain och eventuell kompensation minus Delta ska återge ingången före Pre Gain, tidsjusterad med rapporterad latens. Vi räknade med Lives fördröjning för avstängda enheter enligt [metoden för de frysta enheterna](delta-live12.md#testmetod).

Referensens nivåskillnad avrundades till 0,00 dB i alla fall. Den största differensen var −63,93 dBFS för HG-2 med Pre −6 dB och kompensation. Två vanliga tagningar i samma läge skilde sig med −60,89 dBFS. Ett avsiktligt fel på ett sampel gav cirka −38,6 dBFS. Provet visar att subtraktionen fungerar i stabil drift. Det utesluter inte fel när frekvensen växlar vid export.

**Saknad VST3 och återställning.** Vi ändrade enbart söknamnet vid laddning till ett obefintligt namn i fem testkopior. Live visade en gemensam varning med alla fem spårnamnen. Trots Pre +7 dB och Post +3 dB med kompensation av var topparna 0,025 på båda kanalerna och latensen noll i samtliga fall. Vi sparade i felläget, återställde de byteidentiska kandidaterna och öppnade setet igen. Alla loggade parametervärden återkom och bearbetningen startade.

**Gain Match.** [Återställning och 15 matchningar](v2-rc-gain.tsv) med transporten igång. Vi startade från Post +3 dB inför varje matchning. Peak, RMS och LUFS justerade Post Gain på alla fem enheter. Vid Peak låg högsta kanaltoppen inom 0,005 dB från insignalen på varje spår enligt den oberoende mätningen. RMS och LUFS funktionstestades. Kolumnen `peak_vs_input_db` visar enbart toppnivåskillnad även på dessa rader.

**Vyer, editor och historik.** Vi laddade de frysta filerna i en separat projektmapp på samma Mac. Vi gjorde en ändring per enhet via Lives parameterkontroller och provade Undo → Redo → Undo. Vi upprepade provet från respektive VST3-editor och följde värdet i både Live och pluginen. Varje steg gav det väntade värdet.

| Enhet | Live-reglage | Originalets editor |
|---|---|---|
| HG-2 | Pentode 68 → 69 % | Pentode 68 → 52,531 % |
| Oxford | Effect 65 → 66 % | Effect 65 → 43 % |
| Spectre | Band 3 Gain +6 → +7 dB | Mix 100 → 63 % |
| Studer | Input Level 0 → +1 dB | Input Level 0 → +5,039 dB |
| Decapitator | Tone 0 → 1 | Tone 0 → 2,6 |

I särskilda testkopior anropade vi de befintliga vy- och editorkommandona i Live och loggade svaren. Alla fem gick till kompakt mittpanel 224 × 169 med dolda sidopaneler och tillbaka. Studer växlade mellan bredderna 400 → 800 → 224 → 800 → 400 och återvände till Secondary vid Expand. För Oxford och Spectre använde vi editorns tillgänglighetsreglage, för de tre andra musdrag. Vi verifierade klickytorna automatiskt. Full manuell musprovning av varje specialritat reglage, fysisk MIDI-utrustning, Windows och en nyinstallerad dator ingick inte.

## Byggkontroll

De tio automatiska testerna i [README](../../README.md) gick igenom. Det omfattar paketering med kontroll av varje versionsetikett, klickytor, gemensamma sidopaneler, Max-värd, editoråterläsning och de fem produkttesterna. En andra byggning i en separat katalog gav identiskt innehåll i alla inbäddade filer. Max-arkivet innehåller även byggtid. Följande SHA-256 identifierar de faktiska testade filerna i `dist/v2`.

```text
28052096385da4b67bb2b097fac6e16b31c20773d86e64394e5f19d450dc6c0e  Black Box HG-2 Wrapper V2.amxd
49671440a3936d87cb26d0dfd03455ed37873f2170bb8e8396420562af9b1189  Decapitator Wrapper V2.amxd
4f64d6f65f15083b7edb1bff5190194f16c7f8f4c022ed73331a3ce4c322a9ec  Oxford Inflator Wrapper V2.amxd
4a8e2bbf82a7bb05ecd235c9af1078396321062dd3e741c437e9c7b6594bfc33  Spectre Wrapper V2.amxd
709101b24d0bf47880bc0a20dd7326e6ba09d962a60e4a1a226a494cdd59370d  Studer A800 Wrapper V2.amxd
```

## Distributionsfiler

| ZIP | SHA-256 |
|---|---|
| Black Box HG-2 Wrapper v2.0.zip | `8750db7bbdbceb96a79d1375c09d139a9d600bf7c46518da791614bde7c815af` |
| Oxford Inflator Wrapper v2.0.zip | `743173e3f9911cfbebdfa48d476e5abd3a0194b5bec78dfbabd87657dca23345` |
| Spectre Wrapper v2.0.zip | `75e7aac32d2ad527957642449b088ba32a57ac3af7670f55206b5ec48ae3a785` |
| Studer A800 Wrapper v2.0.zip | `c884bff6d552f63eee8d3793b849a312e9b9bfc4343f6890de66f93263a2f847` |
| Decapitator Wrapper v2.0-b9.zip | `a47b340e311036c609da5c181cb26d01fcc5fed34fd98665ab24e7a96cf6a6b9` |
