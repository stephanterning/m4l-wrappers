# Studer och ändrad samplingsfrekvens vid export i Live 12

**Slutligt releasebeslut.** Studer A800 släpps som 2.0 med [dokumenterad rekommendation om exportfrekvens](../../docs/technical-notes.md#sample-rate-and-export). Decapitator kvarstår i beta som 2.0-b9. Bedömningarna nedan gjordes före beslutet.

22 december 2026 · macOS 27.3 · Live 12.4.17 Suite · Max 9.1.5 · UADx Studer A800 1.5.21 [1913] · CoreAudio 2 048 sampel · 48 kHz i Live

**Felet går att upprepa men uppstår inte varje gång.** Vid export till 96 kHz kan signalen genom Max ligga 32 sampel sent i början av filen. Direkt VST3 låg kvar i samma tidsläge. Ett set helt utan V2 gav samma fel på sex minimala Max-värdar och en fristående fördröjning samtidigt. Felet förekom också vid vanlig Main-export av ett enda spår med Studer Wrapper V2.

**Rekommendation.** Behåll Studer i beta tills vi tar ställning till den här specifika skillnaden mot direkt VST3. Välj önskad frekvens i Live före laddning och exportera med samma frekvens. För en annan leveransfrekvens kan den färdiga filen konverteras separat. Ingen ändring av gemensam ljudväg eller latensberäkning är motiverad av provet. [Felunderlag för Ableton och Cycling ’74](../../docs/live-max-rate-export-report.md).

## Först samma test igen

Vi använde samma sparade femspårsset, samma inställningar, samma 4,125 sekunder och samma fem filer med verifierade [kontrollsummor från slutprovet](v2-rc-live12.md#byggkontroll). Samtliga tre serier började med All Individual Tracks till 48 kHz, därefter 44,1 och sist 96 kHz. I den andra serien behöll vi instanserna från den första. Inför den tredje laddade vi om originalsetet. De fem loggade parameteruppsättningarna och latenserna efter laddning överensstämde med ursprungsprovet.

| Serie | 48 → 48 | 48 → 44,1 | 48 → 96, Studer jämfört med direkt VST3 |
|---|---|---|---|
| Ret01 | I fas | I fas | I fas |
| Ret02 | I fas | I fas | +32 sampel till och med sampel 26 505 |
| Ret03 | I fas | I fas | I fas |

Samma fel inträffade i ursprungsfilen och Ret02. Differensen mellan de två felaktiga högerkanalerna var −141,48 dBFS över hela filen. Vänster kanal med direkt VST3 skilde sig bara −141,42 dBFS mellan ursprungsfilen och den korrekta Ret01. I Ret02 föll differensen under −139 dBFS när vi jämförde vänster kanal med höger 32 sampel senare fram till övergången. Därefter var differensen −141,47 dBFS utan förskjutning.

## Kontroller vid 48 → 96 kHz

[258 spårmätningar från 52 exporter](v2-rate-export-live12.tsv) inkluderar även referenser vid 48 och 44,1 kHz. Tabellen räknar exportkommandon till 96 kHz. Flera spår som påverkas i samma filomgång räknas en gång. De olika seten och upprepningarna på samma dator ger inget tillförlitligt mått på hur ofta detta händer i användarprojekt.

| Serie | Upplägg | Exporter med startfel | Tid innan Studer låg i fas |
|---|---|---:|---:|
| Ret | Ursprungliga fem spår | 1 av 3 | 276 ms |
| Ctl | Fem spår plus en till V2, två minimala Max-värdar och två direkta Studer i par | 1 av 2 | 191 ms |
| Pr | Separata par med V2, minimal Max, avläsning av patchens latens och direkt mot direkt | 2 av 2 | 148 och 276 ms |
| MS | Main, ett spår med direkt Studer mot V2 | 1 av 8 | 703 ms |
| MB | Main, ett spår med direkt Studer mot minimal Max | 0 av 4 | – |
| NoV | Sex minimala Max-värdar mot direkt Studer, ett direktpar och tre Max-fördröjningar. Ingen V2 | 1 av 4 | 468 ms |
| MD, Syn, Many | Enbart Max-fördröjningar, 1, 3 respektive 18 spår | 0 av 4, 0 av 3, 0 av 2 | – |

Alla fyra Main-exporter av Studer V2 till 48 kHz låg i fas. Tre gjordes direkt efter en export till 96 kHz. Även de tidigare proven med 44,1 → 44,1 och 96 → 96 gick igenom. Vi har inte visat att andra frekvensbyten eller buffertstorlekar är säkra.

### Vad som skiljer kontrollerna åt

- I NoV03 låg alla sex vägar med `vst~` 32 sampel sent fram till sampel 44 938 räknat från noll, där de åter låg i fas. I samma export fick en enkel `gen~`-fördröjning utan VST3 samma tillfälliga fel när den bytte från 86 till 118 sampel. Två direkta Studer och fördröjningen med fast latens 118 låg i fas hela tiden. Kontrollspåret som avsiktligt fortsatte rapportera 86 låg 32 sampel sent genom hela filen.
- I Pr01 och Pr02 jämfördes ordinarie och instrumenterade kopior. Efter att latensen satts läste testkopiorna tillbaka patchens `latency`. När den var 118 lades en konstant markör till ljudet. Markören fanns från första sparade samplet i både V2 och minimal Max. Den togs bort före ljudjämförelsen. Detta visar Max-patchens värde. Det säger inte när Live började kompensera för det.
- För Studer återkom rätt tidsläge vid exakt 7, 9, 13, 22 eller 33 gånger 2 048 sampel minus 118. Den faktiska Max-signalvektorn under offlineexport mättes inte. Tidigare mätning i samma miljö gav 64 sampel i Max. Sambandet med buffertgränserna är en ledtråd till när Live och Max tillämpar den nya latensen.
- Vi särredovisar bara giltiga kontroller. Tidiga syntetiska testkopior kunde rapportera sin första latens innan setet var färdigladdat. I vissa försök låg även kontrollen med fast latens fel. Dessa pilotserier, inklusive en direkt ersättning av enheterna i Pr-setet, används inte som bevis. För Pr redovisas bara Studer-paren. I MD, Syn, Many och NoV verifierades först en korrekt 48 kHz-export. Den fristående [testgeneratorn](../max-host/rate-export.py) väntar 1,5 sekunder en gång vid laddning inför det provet. Ändringar av frekvens rapporteras direkt.

## Kan övriga V2-enheter påverkas?

Alla fem använder [samma koppling från dspstate~](../../host/portable_audio.py) till [värdens latensavläsning](../../host/adapter.js). När `refreshLatency` körs läses `get -10` direkt. Den senare kontrollen efter normalt 50 ms fångar sena svar. Ett ändrat värde går i samma meddelandeomgång till referensvägen och [Max-patchens latens](../../shared/device-latency.js). Den extra kontrollen fördröjer inte första avläsningen. En fast korrigering skulle skapa ett fel i de korrekta exporterna och efter övergången i de drabbade filerna.

| Produkt | Vid de fem nya 48 → 96-exporterna med alla produkter, Ret och Ctl |
|---|---|
| HG-2 | 0 sampels avvikelse i alla fönster. Fast latens 32. |
| Oxford Inflator | 0 sampels avvikelse i alla fönster. Fast latens 0 i provet. |
| Spectre | 0 sampels avvikelse i alla fönster. Good låg på 60 i den tidigare frekvensjämförelsen. |
| Studer A800 | Latens 86 → 118. Två exporter med tillfällig avvikelse. |
| Decapitator | −49 sampel i korrelation i varje helt fönster i alla fem exporter. Detta är den [tidigare avvikelsen](v2-rc-live12.md#decapitator-och-frekvensbyte). Korrelationen på färgat ljud anger inte en ren latens. |

En Max-enhet vars latens ändras när exporten startar kan alltså vara utsatt även utan V2. Vi har inte sett samma startfel hos de andra fyra produkterna. Vi ändrade inte Quality, Bypass eller andra lägesval under exporten. Provserien säger därför inget om sådana växlingar mitt i en låt. Behåll tidigare bedömning för HG-2, Oxford, Spectre och Decapitator.

## Läsning av mätfilen

Vänster kanal är direkt VST3 eller torr referens. Höger är V2, minimal Max (`Bare`), en andra direktinstans (`Twin`) eller Max-fördröjningen. `Mark` och `MarkBare` är instrumenterade kopior. `Pair` är ordinarie V2. Positivt värde betyder att höger ligger senare. Vi sökte korrelationstoppen inom ±350 sampel i varje helt 4 096-sampelsfönster. Första och sista RMS-värdet gäller filens första respektive sista 4 096 sampel. `first_shift32_dbfs` jämför de första 4 096 samplen till vänster med de 4 096 som börjar 32 sampel senare till höger. Vid ett övergående fel anger sista kolumnen första index efter sista absoluta differens över 0,0001. Ett fönster som innehåller själva övergången kan ge en tvetydig korrelationstopp.
