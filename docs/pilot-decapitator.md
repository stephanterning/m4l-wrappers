# Plan för att föra över grunden till Decapitator

> Historik från tidigare V2-arbete. [Aktuella beslut](atgardsplan-v2.md) gäller för nya wrappers. Vid laddningsfel öppnas setet igen efter åtgärd. Retry är borttagen.

11 december 2026 · Bygger på den godkända grunden i [Oxford](pilot-oxford.md) och [Spectre](pilot-spectre.md) samt [genomlysningen](genomlysning-v2.md#föreslagen-ordning), punkt 5 och 6

## Syfte

Decapitator ska få samma grund som Oxford och Spectre: varje värde har en ägare, och varje ändring har en väg. AutoGain och den egna pluginvärden ska ligga i Decapitator som avgränsade tillägg, inte forma den gemensamma koden.

## Skillnader mot Oxford och Spectre

- **AutoGain.** När AutoGain är på räknar Soundtoys om OutputTrim inne i pluginen. Wrappern lagrar därför Drive och Punish från senaste gången AutoGain var på i `trimOrigin`, en dold parameter utanför Undo. Vid återställning återskapar den trimmet i rätt ordning (`reconcile` i värden). Live-värdet för OutputTrim hoppas över när AutoGain är på.
- **Egen pluginvärd på macOS i 2.0-b5**, borttagen i steg 7. `m4ldecapitator~` körde Decapitator med VST3 SDK i stället för Max `vst~`. Den rapporterade ändringar på ett annat sätt:
  - Den ekar inte värden som wrappern skickar.
  - Ändringar från Soundtoys fönster rapporteras med en kort fördröjning, via Max kö.
  - När pluginen själv ändrar sina värden rapporteras alla 11 på en gång.
- **Reglagen stängs av medan fönstret är öppet**, som i Oxford b5. I Oxford hindrade det Undo från att nå pluginen.
- **Paketet sparas** för en ny instans, under redigering och när fönstret stängs. Vyläget `decapView` skapar en Undo-post.
- **Redan gjort:** parametrarna finns i en lista, `parameters.json`, och lägsta version är Live 12.4.

## Beslut

- **Allt som behövs för att återskapa Decapitator finns bland wrapperns 11 reglage** och AutoGain-nivån som wrappern räknar fram. Det har ägaren bekräftat. Paketet i ett äldre set läses fortfarande in.
- **A/B och presets i Soundtoys fönster följer inte med**, som för Oxford och Spectre.
- **Decapitator körs i `vst~`, som Oxford och Spectre, 11 december.** Jämförelsen i steg 0 motbevisade de dokumenterade problemen för den portabla versionen. Ägaren valde att bygga Decapitator på samma sätt som de två andra. Den egna värden `m4ldecapitator~` tas bort.

## Öppna frågor

1. ~~**Vilken värd?**~~ Besvarad: `vst~`, se Beslut.
2. **Hur ska en AutoGain-ändring av OutputTrim synas i Live?** Med den raka vägen skulle Soundtoys ändring av trimmet skrivas till Lives OutputTrim och bli en egen Undo-post. Wrappern ska göra som Decapitator direkt i Live, och det måste mätas först.
3. **Räcker Lives reglage och `trimOrigin` utan paket?** Trimmet efter att AutoGain slagits av måste återskapas från pluginens grundläge. I b5 kom det från paketet. Felen +3,50 dB och −6,80 dB i genomlysningens avsnitt 5 måste provas igen.
4. ~~**Ekar `vst~` för Decapitator**~~ Besvarad: ja, se rapporterna nedan.

## Steg i ordning

Varje steg blir en egen commit.

### Steg 0 · Jämför värdarna och mät utgångsläget

Utvecklaren gör jämförelsen. QA gör sluttesterna. Testverktyget för baslinjen byggs med `python3 tests/pilot/trace_decapitator.py`. Det loggar till `/tmp/m4l-decapitator-trace.log`.

**Fasläge i realtid, Live 12.4.16, 11 december.** `python3 tests/max-host/host-comparison.py <mapp>` bygger Impulse Source och Alignment Probe.
- Impulse Source sitter först på fyra spår. Spåren är torrt, Decapitator direkt, portabel wrapper och egen värd.
- Alignment Probe sitter på Main. Den skickar spåren direkt till Main, panorerar torrt åt vänster och testspåren åt höger, sätter Mix till 0 % och slår på ett testspår i taget. När transporten stoppas slår den på alla testspår och slutar växla, så exporten kan göras direkt.
- Loggen finns i [decapitator-host-alignment.tsv](../tests/portable/decapitator-host-alignment.tsv).

| Läge | Decapitator direkt | Portabel `vst~` | Egen värd |
|---|---|---|---|
| 96 kHz från start | 110 rapporterat, 0 fel | 110, 0 | 110, 0 |
| Bytt till 48 kHz | 110 rapporterat, **48 sampel för tidigt** | 62, 0 | 62, 0 |
| Tillbaka till 96 kHz | 110, 0 | 110, 0 | 110, 0 |
| 176,4 kHz (UFX III) | 110 rapporterat, **95 sampel för sent** | 205, 0 | 205, 0 |
| 192 kHz | 110 rapporterat, **95 sampel för sent** | 205, 0 | 205, 0 |
| Tillbaka till 96 kHz | 110, 0 | 110, 0 | 110, 0 |

Decapitator direkt behåller latensen som rapporterades när den laddades, så Live kompenserar fel efter ett frekvensbyte. Båda wrappers rapporterar ny latens och ligger rätt. I realtid finns alltså ingen skillnad mellan värdarna.

**Export.** Analysen görs med `python3 tests/max-host/export-alignment.py <torr.wav> etikett=<fil.wav> …`. Underlaget är Lives export av alla spår var för sig i 32-bit float.

| Export | Decapitator direkt | Portabel `vst~` | Egen värd |
|---|---|---|---|
| Set i 96 kHz, export i 192 kHz | 95 sampel för sent, 31/31 impulser | 0, 31/31 | 0, 31/31 |
| Set i 44,1 kHz, export i 96 kHz | 0, 31/31 | 0, 31/31 | 0, 31/31 |
| Kallstart i 44,1 kHz, export i 96 kHz | **48 sampel för sent**, 32/32 | 0, 32/32 | 0, 32/32 |

I de två första exporterna laddades alla enheter vid 96 kHz. I den sista laddades de i ett set som redan gick i 44,1 kHz, och i realtid låg alla tre på 0 fel med 62 sampel. Den första impulsen ligger på exportens sampel noll, så latensen är på plats redan i första blocket.

Det dokumenterade felet på 48 sampel vid export från 44,1 till 96 kHz kommer från Decapitator direkt, inte från `vst~`. Den direkta pluginen rapporterar kvar 62 sampel när den egentligen har 110. Den tidigare mätningen saknade torrt referensspår, så felet tolkades som att `vst~` låg 48 sampel för tidigt.

**Varmt setbyte.** Det dokumenterade hänget vid varmt setbyte gällde den egna värden, där en extra `vst~` slår upp pluginen. Den portabla versionen har bara en `vst~`. Ett set med tre portabla instanser och Decapitator direkt laddades om fem gånger i följd i 44,1 kHz utan att Live hängde sig. Efter varje byte var alla tre instanser laddade och visade sin panel utan varning. Saknad VST3 och **Retry** provas av QA.

**Rapporter från Soundtoys i `vst~`, 11 december.** Den portabla testversionen med 2.0-b5:s kod, i Live 12.4.16 med transporten stoppad.

| Prov | Resultat |
|---|---|
| Ekon | Varje värde som wrappern skickar rapporteras tillbaka direkt, som i Oxford och Spectre. |
| Drag i Drive i Soundtoys fönster, AutoGain på | Soundtoys rapporterade ett nytt OutputTrim före varje nytt Drive-värde: −3,7 dB vid Drive 2,3 och −7,5 dB vid Drive 4,7. Wrappern skrev båda till Live. |
| Drag i Drive i wrapperns panel, AutoGain på | Ingen rapport om OutputTrim. En avläsning av OutputTrim med `get` gav fortfarande −7,5 dB efter Drive 9,0. |
| Punish och AutoGain i Soundtoys fönster, AutoGain på | Ingen rapport om OutputTrim. Avläsningen var oförändrad. |

Soundtoys rapporterar alltså trimmet bara när Drive dras i det egna fönstret. När Drive eller Punish ändras på något annat sätt räknar pluginen om trimmet utan att rapportera det, och `get` ger det senast rapporterade värdet. Lives OutputTrim kan därför inte hållas rätt. Den ursprungliga Drive och Punish i `trimOrigin` behövs fortfarande för att återskapa trimmet.

### Steg 1 · Sluta spara paketet

Inget paket för en ny instans, under redigering eller när fönstret stängs. Återställningen bygger på Lives reglage och `trimOrigin`.

### Steg 2 · Raka vägen från Soundtoys fönster till Live

Den gemensamma vägen från Oxford och Spectre, med en regel för OutputTrim enligt fråga 2.

### Steg 3 · Wrapperns panel utan omväg

Som i Spectre: en skrivning till Live per ändring, och Lives svar under ett drag når varken pluginen eller panelen.

### Steg 4 · Ta bort bevakningen av fönstret

Inget mörkt lager och inga avstängda reglage. **Open plug-in** tar fram fönstret. Med den egna värden kräver det att `showeditor` tar fram ett fönster som redan är öppet.

### Steg 5 · Vyläget utanför Undo

`decapView` får samma parameterläge som `oxfordView` och `spectreView`.

### Steg 6 · Ta bort den gamla vägen

När ingen enhet använder dem tas `editorEditsSaveBank`, `editorDeactivatesControls`, kön för editorvärden och bevakningen av fönstret bort ur den gemensamma koden.

### Steg 7 · Genomför värdbeslutet

- **Behålls den egna värden:** logga vilken tråd som kör varje anrop och flytta `process()` till ljudtråden, enligt genomlysningens avsnitt 4.
- **Väljs `vst~`:** ta bort `m4ldecapitator~` och den extra uppslagsinstansen.

### Resultat av steg 1–7, 11 december

Steg 7 gjordes först, så att resten bara behövde hantera `vst~`. Alla automatiska prov går igenom.

- **Värdbeslutet** (`8d53735`). `m4ldecapitator~`, den extra uppslagsinstansen, SDK-verktygen i `tests/max-host/sdk-latency` och flaggan `--decapitator-host` är borta. Decapitator byggs nu likadant på macOS och Windows, och bygget behöver varken VST3 SDK eller Max SDK.
- **Steg 1–4** (`996a092`), i en commit som för Spectre:
  - Inget paket sparas för en ny instans, under redigering eller när fönstret stängs.
  - En ändring i Soundtoys fönster blir en skrivning till Lives parameter. Ett drag i Drive med AutoGain på ger två: OutputTrim och Drive, i den ordning Soundtoys rapporterar dem.
  - Ett drag i panelen skickas till pluginen och skrivs en gång till Live. Lives svar på wrapperns egna skrivningar når varken pluginen eller panelen.
  - Fönstret bevakas inte, och **Open plug-in** tar fram det.
- **Steg 5** (`7b65ed5`). `decapView` hålls utanför Undo.
- **Steg 6** (`ad6846b`). Paketexporten, kön för editorvärden, bevakningen av fönstret och det mörka lagret är borta ur den gemensamma koden och adaptern. Oxford och Spectre använde dem inte längre.

**Svar på fråga 3: Lives reglage och `trimOrigin` räcker.** När wrappern laddas skickar den Lives värden till pluginen i Decapitators standardläge:
- AutoGain först.
- OutputTrim sist, och bara om det senaste trimmet var manuellt.
- När AutoGain har slagits av efter ett automatiskt trim återskapas det trimmet först. Wrappern slår då på AutoGain med den Drive och Punish som `trimOrigin` anger. Resten skickas när pluginen har bearbetat ljud.

Två saker kom fram i Live 12.4.16:
- Soundtoys räknar bara om trimmet när det bearbetar ljud. Skickas alla steg i samma ljudblock blir det inget trim.
- Medan ett set öppnas kör Max sina timers innan Live bearbetar de nya enheterna. Varken en fast väntan eller `dspstate~` räckte, och nivån blev 3,5 dB för hög. Patchen har därför `sig~ 1` till `edge~`, som meddelar adaptern när enhetens första ljudblock har bearbetats. Andra steget kommer 100 ms därefter, och under tiden går torr signal igenom.

Proven gjordes med Impulse Source, Mix 100 % och wrapperns egna mätare. Varje set sparades och öppnades igen.
- **AutoGain av efter ett automatiskt trim.** Drive ändrades med AutoGain på, sedan slogs AutoGain av och Drive ändrades igen. Efter omöppningen var nivån densamma som före sparningen. Utan väntan på ljud blev den 3,5 dB för hög.
- **AutoGain på med ett manuellt trim.** Trim −7,56 dB och Drive 1,57. Nivån var densamma efter omöppningen.

Någon annan bytte Live till 96 kHz under provet. Den inställningen är orörd.

Svar på fråga 2, delvis: med AutoGain på skrivs Soundtoys rapporterade trim till Lives OutputTrim. Ändras Drive på annat sätt följer inte Lives OutputTrim med, och panelen visar "Auto". Om ett drag i fönstret blir ett eller två Undo-steg, och vad Decapitator direkt i Live gör, är inte mätt.

### QA:s första körning, 11 december: underkänd

[QA-rapporten](../tests/portable/decapitator-transfer-independent-qa.md) hittade två fel.

**AutoGain av efter ett automatiskt trim kom tillbaka 1,60 dB för svagt**, och 1,10 dB med Punish. Wrappern skickade AutoGain av och Lives Drive inom samma ljudblock. Nivån efter omöppning var densamma som med AutoGain på vid den nya Drive. Soundtoys räknade alltså om trimmet med den nya Drive innan AutoGain slogs av. `17a5290` slår av AutoGain ensamt och skickar resten 100 ms senare. Rättningen är inte provad i Live. Samma orsak förklarar troligen b5-setet i QA:s test 8.

**Kandidaten låg 0,12 dB under b5 och direkt VST3 i alla fall** och rapporterade 62 sampel vid 96 kHz, där direkt VST3 och b5 rapporterade 110. Den verkliga fördröjningen var också 62. Det motsvarar Decapitator vid 44,1–48 kHz. Jag återskapade det i Live 12.4.17 (Max 9.1.5), som startades direkt i 96 kHz:
- `dspstate~` i enheten anger 96 000 Hz.
- Latensen är 62 när setet öppnas från disk.
- Den är fortfarande 62 efter `disable 1` och `disable 0`, efter `drop` och en ny `plug_vst3` medan ljudet går, och efter att enhetens ljudkedja kompilerats om.
- Den är fortfarande 62 efter ett byte till 48 kHz och tillbaka till 96 kHz.

I morse, i en annan Live-session, rapporterade `vst~` 110 vid 96 kHz och följde med vid varje frekvensbyte. Vad som skiljer sessionerna är inte känt. Den egna värden i b5 ställde in pluginen med frekvensen från ljudkedjan och låg inom 0,0001 dB från direkt VST3.

**Beslut:** ägaren behåller `vst~`. Tidsläget är rätt, eftersom den rapporterade latensen stämmer med den verkliga fördröjningen. En skillnad på 0,12 dB mot direkt VST3 motiverar inte en egen värd.

**Beslut om ljudmotorn av, test 7:** ändringar med musen i panelen sparas inte när ljudmotorn är av. Det gäller kandidaten, b5 och Oxford. Decapitator direkt i Live tappar också sådana ändringar. Ägaren har beslutat att wrappern inte behöver kunna mer än Decapitator direkt i Live här.

**Beslut om Drive styrd av en Macro, test 5:** med AutoGain på klarar inte heller Decapitator direkt i Live att hålla nivån när Drive dras i fönstret. Nivån varierade 12,5 dB och Lives OutputTrim mellan −15,9 och 0 dB, medan Drive stod kvar på Macrons värde. Wrappern bedöms därför mot Decapitator direkt i Live, som i test 7. Grundorsaken är att Soundtoys räknar om OutputTrim när AutoGain är på utan att alltid meddela värden. Se [buggrapporten till Soundtoys](soundtoys-decapitator-bug-report.md).

**Godkänd 11 december på `283ab90`.** I [QA:s sista körning](../tests/portable/decapitator-transfer-final-283ab90.md) gick alla prov igenom utom test 5 med AutoGain på. Där återvände wrappern till rätt nivå efter 18 av 20 drag, och Decapitator direkt i Live efter 0 av 20. Wrapperns största fel var 12,1 dB och Decapitators 11,4 dB. Ägaren godkände test 5 och därmed överföringen, eftersom wrappern i praktiken klarar det bättre än Decapitator direkt.

**Beslut om Macros, 12 december:** en ändring i pluginfönstret av en parameter som en Macro styr stannar i pluginen och hörs, medan Live behåller Macrons värde. Ett set som öppnas igen återställer Macrons värde. Så gör Live med en VST3 som laddats direkt. Wrapparna skickar inte längre Macrons värde tillbaka till pluginen (`51d8104`), och Decapitator väntar inte längre på Drive-rapporten innan trimmet skrivs.

**Ljudmotorn av, 12 december:** ägaren vill att ändringar i panelen sparas med ljudmotorn av, som de redan gör i Spectres graf. Det ersätter beslutet om test 7. Ett prov i Live visade orsaken. Med ljudmotorn av når ett drag i ett `live.*`-reglage pluginen men inte Lives parameter. Det blir ingen Undo-post och setet sparar det gamla värdet. Spectres graf skriver i stället via LiveAPI, och den ändringen sparas. När ljudmotorn är av skriver alla tre wrappers därför ett ändrat reglage till Live i slutet av UI-turen. Parametrar som en Macro styr hoppas över. `dspstate~` gick inte att använda för att känna av ljudmotorn: den rapporterade 1 när enheten laddades, trots att ljudmotorn var av. Wrappern ser i stället att Max schemaläggare står still, med en `Task` som körs var 250:e ms. Med ljudmotorn igång skriver wrappern inget eget, eftersom Live då tar värdet från reglaget själv några millisekunder senare.

Prov i Live 12 december med ljudmotorn av: ett drag i Oxford Effect, i Spectre band 3 Freq i inspektören och i Decapitator Tone gav "Undo Change" och sparades i setet. Varje skrivning blir ett eget Undo-steg. Ett drag kan alltså behöva ångras i flera steg, som draget i Spectres graf. Live skickar inte ett ångrat värde till reglaget eller pluginen förrän ljudmotorn startar. Med ljudmotorn igång, på BlackHole och 96 kHz, gav ett drag i Spectres Freq-ratt i panelen exakt ett Undo-steg, "Change "Band 3 Frequency"". Wrappern lade inte till någon egen skrivning.

### Att undersöka framöver: 0,1 dB mot Decapitator direkt

I en Live som startats direkt i 96 kHz låter wrappern ungefär 0,12 dB annorlunda än Decapitator direkt. Ägaren har beslutat att inte utreda det nu. Två förklaringar finns:
- **Olika inställning av pluginen.** Decapitator i `vst~` rapporterar då 62 sampel latens, vilket Decapitator har vid 44,1–48 kHz, mot 110 direkt i Live. Pluginen arbetar alltså troligen i ett annat internt läge.
- **Inbyggd variation i Decapitator**, till exempel en långsam modulering som efterliknar analog hårdvara. Två tidigare mätningar talar emot det. Den egna värden i b5 låg inom 0,0001 dB från Decapitator direkt i Live. I ett SDK-prov med två Decapitator-processorer skilde de sig mest −150 dBFS efter insvängningen, se [verification.md](../tests/portable/verification.md).

### Steg 8 · QA

Samma prov som för Spectre, plus AutoGain och återställning: [Decapitator-överlämningen](../tests/portable/decapitator-transfer-qa-handover.md).

## AutoGain i b6 och vad som återstår att besluta

**Beslut efter granskningen av b6.** Allt som rör Soundtoys AutoGain skjuts upp. Behåll nuvarande beteende, reglage, sparade värden och kompatibilitet med äldre set under arbetet med gemensamma funktioner. Den här anteckningen samlar problemet och alternativen inför ett senare beslut. Den ersätter beskrivningen av b5 i början av dokumentet för den som läser om b6.

Tre funktioner påverkar nivån på olika sätt. **AutoGain** är Soundtoys egen beräkning av OutputTrim utifrån bland annat Drive och Punish. Wrapperns **Compensate output** motverkar Pre Gain i ljudvägen. **Gain Match** mäter skillnaden mellan in och ut när användaren trycker på en knapp och ändrar Post Gain en gång. De två senare är gemensamma funktioner.

### Grundproblemet med OutputTrim

Pluginens hörbara trim kan avvika från värdet som Live har fått. Ett förenklat exempel är att Drive står på 8 med AutoGain på, Live visar 0 dB trim och pluginen tillämpar −12 dB. De siffrorna illustrerar skillnaden.

I [det isolerade VST3-provet](soundtoys-decapitator-autogain.md) var det manuella utgångsläget −10,5 dB. När värden ändrade Drive från 7,8 till 8,8 stod trimmet först kvar på −10,5 dB. Efter ett bearbetat block gick det att läsa −14 dB via SDK:t. Soundtoys skickade ingen motsvarande ändringsrapport. När värden skrev tillbaka sitt gamla värde steg nivån 3,50 dB. En läsning från Max `vst~` kan dessutom fortfarande visa ett tidigare värde. Även direkt i Live förekommer avvikelser mellan hörbart och visat trim. Se [jämförelsen med direkt VST3](soundtoys-decapitator-bug-report.md).

### 2A. Varför wrappern återskapar tidigare inställningar

1. Användaren slår på AutoGain och ställer Drive på 8.
2. Soundtoys beräknar ett trim med aktuell Drive och Punish.
3. Användaren slår av AutoGain. Den senaste kompensationen kan ligga kvar.
4. Användaren ändrar Drive till 4 och sparar.

Vid öppning säger Drive 4 och AutoGain av ingenting om vad som gav det kvarvarande trimmet. Därför minns [trimOrigin](../devices/decapitator/controller.js#L40) tidigare Drive och Punish. Värdet −1 anger manuellt trim, 0 är initialvärdet och ett värde från 1 till 4 kodar en automatisk beräkning. Informationen lagras utanför Undo.

När AutoGain är av och en automatisk kompensation ska återskapas gör [syncPlugin och restoreStep](../devices/decapitator/controller.js#L138) följande i b6.

1. Släpp igenom torrsignal och aktivera AutoGain i pluginen.
2. Skicka Drive och Punish som gav det tidigare trimmet.
3. Vänta in ljudstart om den ännu inte rapporterats och schemalägg nästa steg efter 100 ms.
4. Skicka AutoGain av separat. Om Drive ändras i samma ljudblock kan Soundtoys räkna om trimmet för den nya Drive-inställningen.
5. Schemalägg nästa steg efter ytterligare 100 ms. Skicka de aktuella reglagen och släpp fram det bearbetade ljudet.

De två väntetiderna ger ingen säker uppgift om hur länge användaren hör torrsignal. De bekräftar inte heller att pluginen har behandlat rätt block. [Abletons råd om initialisering](https://github.com/Ableton/maxdevtools/blob/main/m4l-production-guidelines/m4l-production-guidelines.md#initialization) och [Max Task](https://docs.cycling74.com/apiref/js/task/) förklarar tidsberoendet.

Automation kan börja under återställningen. Vid en ny initiering i samma instans kan den väntande uppgiften avbrytas. I [simuleringen av b6](granskning-b6.cjs) kom en ny initiering med AutoGain på innan den förra var klar. Styrenheten lämnade den tidigare spärren för torrsignal kvar utan ett väntande steg som kunde släppa den. Det återstår att kontrollera när Live återanvänder instansen på detta sätt. Panelens värden räcker inte för att avgöra vad som hörs.

### 2B. Sparning före den fördröjda skrivningen

Sedan `fe49d68` väntar styrenheten normalt 500 ms efter sista ändringen innan den skriver `trimOrigin`. Tidigare kunde en extra skrivning mellan varje steg i ett Macro- eller MIDI-drag dela upp gesten i många Undo-steg. När klockan bedöms stå still skrivs värdet direkt.

Även markeringen för manuellt trim kan därför komma senare än själva trimvärdet. Om användaren ställer trimmet manuellt vid 0 ms och sparar efter 100 ms kan setet innehålla rätt OutputTrim och den gamla markeringen. I simuleringen av en sådan sparpunkt skickades manuella −6 dB först när den sparade markeringen hunnit bli −1. Detta är ett möjligt sparläge. Förlust efter verklig sparning med b6 är inte fastställd. [Provet med Cmd+S efter 8 ms](../tests/portable/decapitator-transfer-retest-17a5290.md#L24) gällde en tidigare kodversion.

Ett intervall på 500 ms kan uppstå i vanligt arbete. Bedöm det separat från mycket ovanliga fall kring 10 ms. Bygg ingen extra bevakning av Lives sparkommando för att täcka ett sådant gränsfall. Ta upp frågan igen om problemet återkommer vid normal användning eller kan lösas genom att förenkla AutoGain.

### 2C. Samtidig automation och Undo

När AutoGain är på väntar [liveTurnEnded](../devices/decapitator/controller.js#L85) med OutputTrim från Live till slutet av en tur i Max lågprioritetskö. Om Drive eller Punish också ändrades under turen kan wrappern uppdatera panelen men hoppa över att skicka trimmet. Avsikten är att ett gammalt OutputTrim som följer med vid Undo av Drive inte ska skriva över Soundtoys nya beräkning.

Samma mönster kan uppstå när användaren avsiktligt automatiserar två parametrar. Drive 6 och trim −6 dB i samma tur skickade bara Drive i simuleringen. Med en kögräns mellan dem skickades båda. [deferlow](https://docs.cycling74.com/reference/deferlow/) anger ordning i kön och kan inte tala om varför Live skickade värdena. Undvik fler gissningar om avsikten. Om frågan tas upp igen, jämför samtidiga kurvor, hörbart Undo och Redo med direkt VST3.

### Möjlig förenkling för senare beslut

Ett alternativ är att avstå från AutoGain, hålla den avstängd i Soundtoys och erbjuda wrapperns Gain Match för manuell nivåmatchning. Det förändrar arbetsflödet. Gain Match följer inte Drive kontinuerligt. Om alternativet fungerar kan det minska behovet av `trimOrigin`, fördröjd lagring, återskapande av Drive och Punish, båda väntetiderna, särskilda Undo-regler och visningslägen för automatiskt eller okänt trim.

**Att ta bort knappen räcker inte.** VST3-fönstret ska finnas kvar. Prova vad som händer när användaren aktiverar AutoGain där eller laddar en preset med funktionen på. Om ett permanent avstängt läge kräver ständig övervakning och motstyrning kan förenklingen utebli. Kontrollera också befintliga set med AutoGain på, manuellt trim och kvarvarande automatiskt trim efter avstängning. Ändra inte deras ljud utan ett separat beslut om kompatibilitet. Det finns inget beslut att ta bort AutoGain.

[Granskningen av b6](granskning-b6.md#2-decapitator-behöver-skilja-på-ljudblock-parameterändring-och-sparning) skiljer de simulerade fallen från äldre Live-mätningar.
