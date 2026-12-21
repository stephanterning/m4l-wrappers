# Studer A800 i Live 12 – kan vi spara enbart manuella trim?

21 december 2026 · Live 12.4.17 Suite · Max 9.1.5 · UADx Studer A800 1.5.21 · macOS · 96 kHz

**Ja, i de testade fallen.** UADx kunde återskapa kalibreringen och därefter ta emot bara de manuella avvikelserna. Det krävde att vi skilde reglagets visade värde från det som Live sparar. [Provet med musdrag](#ett-ångrasteg-per-musdrag) gav ett ångrasteg per drag på samtliga sex reglage. Den här rapporten avser prototyperna. Se även [uppföljningen med den byggda wrappern](studer-trim-release-live12.md).

## Vad går att känna igen?

* En ändring på ett av wrapperns sex trimreglage har en känd källa. Ett svar från den befintliga läsaren efter bandbyte är också känt. Wrappern kan visa läsarens värden direkt utan att skriva dem till ångrahistoriken.
* I UADx-fönstret rapporterade en ändring av Bias eller Repro HF ett enskilt värde. Vid tre bandbyten och två hastighetsbyten med Auto Cal på kom alla sex trimmen **före** respektive val. Det blev 30 trimmeddelanden, även för värden som var oförändrade. Ett separat prov visade också sex oförändrade värden när Auto Cal slogs av. Antalet meddelanden räcker därför inte för att avgöra vad användaren gjorde.
* [Max vst~](https://docs.cycling74.com/reference/vst~/) rapporterar parameter och värde. Vi såg ingen markering för manuellt eller automatiskt. Testkopian samlade ändrade värden till nästa tur i [Max lågprioritetskö](https://docs.cycling74.com/reference/deferlow/). Om ett kalibrerande val kom i samma omgång räknades de som automatiska. Det fungerade för alla fem valen. Ordningen är en observation i den här versionen och kan ändras. Presetinläsning och samtidiga manuella och automatiska ändringar är ännu oprövade.

Klassningen lade inte till någon timer. Proverna behöll den delade läsaren och [befintlig väntan på 100 ms](studer-live12-qa.md#behövs-100-ms) för att hämta processorns värden efter ändringar från Live. Testkopiorna begärde även avläsning vid öppning.

## Vad behöver Live spara?

I den fungerande testkopian fick de sex reglagen i Secondary visa aktuella värden utan egen lagring. En gemensam lista innehöll enbart manuella trim, med tomma platser för övriga. Ett löpnummer gjorde tidigare manuella värden ogiltiga när UADx kalibrerade om. En tidigare lista kan alltså finnas kvar i filen men ignoreras efter ny kalibrering. Vid Ångra lästes listan efter Lives uppdatering via `deferlow`. Utan den fördröjningen kunde reglaget stå kvar trots att ljudet gick tillbaka.

Med **Auto Cal av** måste vi även veta vilken kalibrering som låg kvar. [UA:s manual](https://help.uaudio.com/hc/en-us/articles/4419513099156-Studer-A800-Multichannel-Tape-Recorder-Manual) beskriver hur band, hastighet och Emphasis EQ påverkar Auto Cal. Vi stängde av funktionen med GP9, 30 IPS och NAB och bytte till 900. Vid öppning fick UADx först återskapa GP9-kalibreringen, därefter stänga av Auto Cal, välja 900 och till sist ta emot eventuella manuella trim. Testkopian sparade kombinationen av de tre valen som ett enda tal.

| Prov | Före stängning | Efter öppning |
|---|---:|---:|
| GP9, Auto Cal på, manuellt Repro HF 4,50 | 0,040788 | 0,040788 |
| 900, Auto Cal av, tidigare kalibreringsval saknas | 0,040165 | 0,041048 |
| 900, Auto Cal av, tidigare val sparade | 0,040165 | 0,040165 |
| Samma, med Bias 13,72 V och Repro HF 4,50 | 0,040373 | 0,040373 |

I det sista provet gav en första version 0,040165. Återskapandet av GP9 räknades som ett nytt bandbyte och gjorde båda manuella värdena ogiltiga. När även de tillfälliga valen gick genom den befintliga återställningsvägen gav samma sparade data rätt värden och nivå. Bara Bias och Repro HF hade numeriska trimvärden i listan. De övriga fyra platserna var markerade som tomma.

## Ångra och Gör om

| Prov | Utfall |
|---|---|
| Ett steg på wrapperns Repro HF | 3,50 → 4,50. Ett Ångra gav 3,50 och Gör om gav 4,50. Både reglage och nivå följde med. |
| Ett musdrag på Repro HF i UADx-fönstret | 3,50 → 7,65. Ett manuellt meddelande. Ett Ångra gav 3,50 och ursprunglig nivå. |
| GP9 med manuellt Repro HF 4,50 → 900 → manuellt steg | Första Ångra gav 900 med 3,50. Andra gav GP9 med 3,50. Den tidigare manuella inställningen på GP9 kom inte tillbaka. [Direkt VST3 tappade också manuella trim vid ångrat bandbyte](studer-undo-comparison.md). |
| Åtta automatiserade bandbyten på fyra sekunder | Inga nya steg, inga manuella trim registrerade. Väntande Gör om av en spårnamnsändring fungerade efteråt. |
| Första stresstestet med 24 separata värden på Repro HF under 0,93 s, utan musgest | 24 ångrasteg. Första steget gick från 6,50 till 6,375. Först efter 24 steg var 3,50 tillbaka. |

### Ett ångrasteg per musdrag

**Rekommendation för Studer.** Låt de sex trimreglagen dela ett [Max-objekt av typen `mousefilter`](https://docs.cycling74.com/reference/mousefilter/) per wrapper. Filtrera bara skrivningen till listan med manuella trim. Panelen och UADx får varje värde direkt. I Max 9.1.5 kom det sista värdet ut ur filtret när knappen släpptes. Lösningen behöver ingen ny timer eller egen ångrahistorik.

| Prov i Secondary | Resultat i Live 12 |
|---|---|
| Ett drag på vart och ett av de sex reglagen | Alla sex återgick med ett Cmd-Z var. Efter varje ångring var hela kalibreringen tillbaka på startvärdena och Undo tomt. |
| Två drag i följd på Repro HF | 6,50 → 2,50 → 5,50. Två Ångra gav 2,50 och 6,50. Två Gör om gav 2,50 och 5,50. |
| Därefter ett drag på Bias | Ångra och Gör om ändrade bara Bias. Efter återöppning stod Bias på 7,72 V och Repro HF på 5,50. Toppnivån var 0,047501 före och efter. |
| Tryck utan rörelse, sedan ett separat reglagesteg | Trycket lämnade historiken tom. Steget från 5,50 till 6,50 gick att ångra med ett Cmd-Z. |
| Åtta automatiserade bandbyten | Noll manuella skrivningar och noll nya ångrasteg. Ett väntande Gör om fungerade efteråt. |

**Kontroll av mellanvärden.** Varje uppmätt drag via musverktyget gav bara ett reglagevärde. För att pröva ett längre förlopp höll verktyget nere vänster musknapp på Repro HF medan testpatchen skickade 24 värden till samma `live.slider`. Alla 24 nådde UADx i båda körningarna.

| Lagring under nedtrycket | Skrivningar | Efter ett Ångra | Toppnivå efter Ångra |
|---|---:|---:|---:|
| Direkt | 24 | 6,375 med fler steg kvar | 0,040946 |
| Via `mousefilter` | 1 | 3,50 med tom Undo | 0,040691 |

Med filtret ändrades testtonens nivå under nedtrycket. Vid släpp registrerades 6,50 och ett steg. Gör om och återöppning gav båda 6,50 och 0,040955. Provet omfattar en vänsterknapp och ett reglage i taget. Filtret ska inte användas för att gruppera automation, separata meddelanden utan nedtryck eller ändringar från UADx-fönstret.

**Ändring i testkopian.** Koppla utgången från ett `mousefilter` med namnet `trimRelease` till styrenhetens ingång. Ersätt det direkta anropet till `manual` i testkopians `control` med följande rader. Löpnumret är samma som lagringsprototypen redan använder. Det skyddar mot att ett föråldrat värde sparas efter en ny kalibrering.

```js
if (!restoring && phase === "ready" && trims.includes(index))
    patch.getnamed("trimRelease").message("commitTrim", index, v, editRevision());
```

Styrenheten tar emot resultatet i en separat funktion.

```js
function commitTrim(index, value, revision) {
    if (phase === "ready" && revision === editRevision()) manual(index, value);
}
```

[Mätpunkter för musdragen](studer-trim-drag.tsv) visar alla sex trim, vänster toppnivå och Lives status för Ångra och Gör om. ManualDragRaw skrev varje värde. ManualDragGate använde filtret. Båda hade extra mätning av musknappen för stresstestet. ManualRelease och ManualReleaseTape körde med bara filtret för musgesten. Tiden räknas från första observationen per variant. Under rörelse kan mätfönstret för ljudet fortfarande innehålla föregående värde.

## Varför räckte inte de enklare varianterna?

* **Behåll alla Live-mappningar och hoppa över automatiska skrivningar.** Efter Auto Cal var Repro HF 3,50 men Live stod kvar på det förra manuella värdet 4,80. Nästa höjning gav 5,80 och Ångra gav 4,80. Det går alltså inte att enbart ändra vilka värden som återställs.
* **Stored Only och `assign`.** [Max live.slider](https://docs.cycling74.com/reference/live.slider/) kan visa ett värde utan att lagra det. Efter ett steg på Repro HF följt av Ångra gick även bland annat Bias och HF Record tillbaka till äldre värden. Nivån blev 0,044804 jämfört med 0,040691 från början.
* **Separat lagring av manuella trim.** I försöket med `Visible (Not Stored)` försvann de sex som egna parametrar från LiveAPI. De gick fortfarande att ändra i Secondary. Den accepterade kompromissen för Studer är att dessa sex saknar separat Live-automation och vanlig Rack Macro-mappning. Övriga elva pluginreglage behåller sin vanliga mappning.

## Underlag

[Mätpunkter från Live 12](studer-manual-trims.tsv) visar tidsförlopp från första observationen per variant, inklusive eventuella återöppningar. Select behöll mappningarna. ManualAssignStep provade `assign`. ManualC separerade reglagen från lagringen. ManualD lade till föregående kalibreringsval och ManualE rättade återställningsordningen. ManualDMove avser UADx-fönstret, ManualETape avser bandautomation och ManualBurst avser stresstestet.

Samma [mätmetod som i jämförelsen med direkt VST3](studer-undo-comparison.md) med Input +4 dB, Repro, Noise av och tystad testsignal efter mätning. Tabellen visar toppnivå på vänster kanal. En annan nivå kan avslöja ett fel. Samma nivå på en testton bevisar inte att alla ljudsignaler återges identiskt.
