# Genomlysning av M4L Wrappers 2.0-b6

> Historik från tidigare V2-arbete. [Aktuella beslut](atgardsplan-v2.md) gäller för nya wrappers. Vid laddningsfel öppnas setet igen efter åtgärd. Retry är borttagen.

12 december 2026 · Oxford Inflator, Spectre och Decapitator · Git `595f316`

**Jag skulle behålla den gemensamma värden `vst~` och prioritera ljudvägen och återställningen innan jag bygger fler enheter på mallen.** Två separata gainramper kan tillsammans ge en kraftig nivåhöjning. Peak Match kan göra en tillfällig skillnad mellan två mätfönster till en permanent höjning av Post Gain. Decapitator använder dessutom tiden mellan meddelanden för att avgöra vad användaren avsåg att spara och automatisera.

Den mest värdefulla förenklingen är att låta signalen bära sin egen gainkurva och tidsreferens. Den näst viktigaste är att sluta använda UI-kön som bevis för att ett ljudblock har bearbetats eller att flera värden kom från samma Undo.

## Vad underlaget visar

- **Kod** avser den aktuella patchen, inklusive det som byggs in av Python. Jag jämförde genererad patch och alla resurser i minnet med `dist/v2`, `dist/v2.0-b6` och innehållet i de tre befintliga b6-zipparna. Innehållet stämmer. Alla befintliga parameternamn (Long Name) från b5 finns kvar. Gain Match tillkom, Oxford Delta blev automatiserbar och de tre vylägena ändrade synlighet. Äldre filer i projektroten ingår inte i bedömningen av b6.
- **Prov** avser [det medföljande skriptet](granskning-b6.cjs). Det läser JavaScript ur de tre frysta enheterna, simulerar Max- och Live-svar och räknar på de inbäddade Gen-uttrycken. Det kör varken Gen-kompilatorn, en riktig VST3 eller Live. Ett prov visar vad koden gör *om* händelserna kommer i angiven ordning.
- **Tidigare Live-prov** hänvisar till namngivna byggen i projektets mätprotokoll. Jag gjorde inga nya ljud-, CPU-, latens-, spar- eller Undo-mätningar i Live. En tidigare godkänd körning gäller de vägar som kördes i det bygget.

Huvudkällan är [Abletons Max for Live Production Guidelines](https://github.com/Ableton/maxdevtools/blob/main/m4l-production-guidelines/m4l-production-guidelines.md). Råden anger vad som ska fungera i Live. Prioriteringen, felmodellerna och de föreslagna implementationerna nedan är min bedömning.

| Prioritet | Fynd | Berör | Starkaste belägg |
|---|---|---|---|
| 1 | Kompensationen förstärker under rampen och vid återgång från torrsignal | Alla | Beräkning ur b6 |
| 1 | Peak Match kan lägga på +24 dB för en ren tidsförskjutning | Spectre och Decapitator vid latens | Signaldragning och prov |
| 1 | Manuellt trim kan förbises vid snabb sparning eller samtidig automation | Decapitator | Prov med två ordningsföljder |
| 1 | Återställning kan lämna ljudet torrt trots klar panel | Decapitator | Prov vid förnyad initiering |
| 2 | Saknad VST3 och Retry kan fastna med ljudmotorn av | Alla | Prov med stoppade Tasks |
| 2 | Gain Match kan återutföra en åtgärd vid parameteruppspelning | Alla | Patchens koppling, kräver Live-prov |
| 2 | Returer och ändringar med ljudmotorn av kan förväxlas | Alla | Prov under angivna villkor |
| 2 | Oxford Bypass saknar säker väg från pluginen till lagrat värde | Oxford | LOM, parameterläge och prov |
| 3 | Extra latensfrågor, äldre presetlogik och egen paketering | Alla | Kod och tidigare mätningar |

## 1. Gain, tidsjustering och torrsignal

### 1.1 Två gainramper som ska ta ut varandra förstärker signalen

[Gain-koden](../host/portable_audio.py#L34) räknar om dB till amplitud och går linjärt till målet på 5 ms. [Styrenheten](../shared/meter-controls.js#L65) skickar först Pre och sedan Post minus Pre. Även om båda startar på samma sampel blir deras produkt fel mellan ändpunkterna.

**Prov.** Transparent processor, 96 kHz, Post 0 dB och kompensation på. Tabellen visar maximal avvikelse uppåt från oförändrad nivå. Kolumnen med 110 sampel använder en ren fördröjning. Detta isolerar wrapperns bidrag från avsiktlig mättnad i pluginen.

| Ändring av Pre | 0 sampel | 110 sampel |
|---|---:|---:|
| 0 → +6 dB | +1,016 dB | 0 dB¹ |
| 0 → +12 dB | +3,852 dB | +1,289 dB |
| 0 → +24 dB | +13,022 dB | +9,103 dB |
| +24 → 0 dB | +13,022 dB | +16,217 dB |
| −24 → +24 dB | +36,028 dB | +31,547 dB |

¹ I detta fall uppstår i stället en sänkning på 1,054 dB.

Halvvägs från 0 till +24 dB ger Pre faktorn 8,42 och Post 0,532. Produkten är 4,48. Ett snabbt Macro-hopp eller en stegformad automationskurva kan därför ge ett helt annat resultat än ett långsamt drag. Efter en period med torrsignal är det ännu enklare att få en avvikelse. Pre fortsätter sin ramp medan Post väntar på `wet`. Efter ett steg till +12 dB under väntan blev första bearbetade samplet **+11,986 dB** i provet utan latens.

[Det befintliga gain-provet](../tests/portable/gain.py#L21) matar stegen separat och förväntar sig att Post pausar. Det bekräftar de lokala ramperna. Det testar aldrig att stegen tar ut varandra. Den [äldre granskningen](genomlysning-v2.md#1-nivå-och-tid-i-ljudvägen) identifierade grundproblemet. Det kvarstår i b6.

**Ändra först.** Skapa en faktisk gainfaktor per sampel i Pre. Skicka samma faktor som en extra intern signal till utgångssteget, tidsjustera med pluginens fördröjning och multiplicera med dess invers när kompensationen är aktiv. Håll manuell Post separat och rampa även själva in- och urkopplingen av kompensation. Se till att fördröjningsminnet har en giltig faktor från start. Låt båda ramperna gå klart även i torrt läge. Behåll Post som egen Live-parameter så att Pre aldrig skapar en extra Post-redigering i Undo. [Tidigare försök med länkade Live-reglage](overlamning-v2.md#L92) visar varför.

För kontinuerlig Pre/Post-automation är [live.param~](https://docs.cycling74.com/userguide/m4l/live_automation/#parameter-automation-data-at-audio-rates) värt ett avgränsat försök. Det ger tillgång till automation i signaldomänen. Det löser inte självt två felaktiga kurvor och ersätter inte VST3-parametermappningen. Verifiera särskilt sparade startvärden och övergångar enligt [Abletons checklista för klick, rendering och samplingsfrekvens](https://github.com/Ableton/maxdevtools/blob/main/m4l-production-guidelines/m4l-production-guidelines.md#final-checklist).

### 1.2 Peak Match mäter olika delar av materialet

[Mätarens ingång](../host/portable_audio.py#L129) tar råsignalen direkt. Utgången kommer efter VST3. [Gen](../host/meter.genexpr#L79) summerar båda samtidigt. Vid latens ligger de på olika ställen i musikmaterialet. Lives fördröjningskompensation justerar andra signalvägar i setet. Den flyttar inte mätpunkterna inom denna patch.

**Prov.** Bakgrund −42 dBFS, en topp på −6 dBFS 30 sampel före tresekundersfönstrets slut. Utgången är exakt samma signal 60 sampel senare. Den första mätningen innehåller toppen bara på ingången. Efter transportstopp gav b6:s [gainmatch](../shared/meter-controls.js#L118) **+24 dB Post**, eftersom skillnaden 36 dB begränsades till reglagets max. Med tidsjusterade fönster blev resultatet **0 dB**. Provet matar beräknade toppvärden till den riktiga styrenheten. Det är ett gränsfall, inte ett mått på hur ofta användaren råkar ut för det. Stopp låser senaste mätningen, vilket även [testsviten förväntar sig](../tests/oxford.cjs#L48).

**Åtgärd.** Fördröj mätarens kopia av råsignalen med aktuell pluginlatens. Nollställ mätfönstret även vid en ren latensändring. [Nuvarande latenshantering](../shared/device-latency.js#L2) uppdaterar patchern och en separat kabel uppdaterar Delta. Ingen av dem ogiltigförklarar mätningen på egen hand. Behåll kontrollen av mätperiod, revision och insvängning. Den skyddar mot gamla värden. Se [Ableton om latens](https://github.com/Ableton/maxdevtools/blob/main/m4l-production-guidelines/m4l-production-guidelines.md#latency) och [vst~ get −10](https://docs.cycling74.com/reference/vst~/).

### 1.3 Håll isär råsignal, Delta och återgång efter Retry

[Den levererade Delta-grenen](../host/portable_audio.py#L68) rampas i 5 ms. Själva `wet` gör däremot ett hårt val mellan råsignalen och den bearbetade signalen. Vid Retry kan både nivå och tidsläge ändras på ett sampel. Ett hörbart klick är en risk att mäta. Delta-referensen tas efter Pre och kan därför inte användas som neutral torrsignal.

Behåll exakt ofördröjd stereo vid saknad plugin och rapportera då noll latens. För övergången till bearbetning behöver råsignal och bearbetad signal först ligga rätt i tid. Prova därefter en kort övertoning och mät också när Live ändrar kompensationen. En övertoning mellan tidsförskjutna grenar kan själv färga ljudet. Prova med Pre/Post skilda från noll, Delta på och av samt parallell torrkedja.

## 2. Decapitator behöver skilja på ljudblock, parameterändring och sparning

Soundtoys kan ändra hörbart OutputTrim utan att rapportera det nya värdet. [Det separata pluginprovet](soundtoys-decapitator-autogain.md) ger ett verkligt skäl att minnas hur trimmet uppkom. Följande tre risker uppstår i wrapperns egen hantering.

### 2.1 En halv sekund då sparat trim och dess betydelse kan skilja sig

Efter `fe49d68` väntar [rememberTrimSource](../devices/decapitator/controller.js#L44) 500 ms med att skriva `trimOrigin` när ljudklockan går. Väntan ska hålla ett Macro-drag i ett Undo-steg. Även markeringen −1 för *manuellt* trim fördröjs. [sendLiveValues](../devices/decapitator/controller.js#L178) skickar enbart sparat OutputTrim när markeringen är negativ.

**Prov.** Start med AutoGain på, Drive 2,3 och ursprung 1,23. Ändra enbart OutputTrim till −6 dB. Ta två kopior av de lagringsbara värdena och initiera om från respektive kopia.

| Tidpunkt | OutputTrim | trimOrigin | Vad värden fick vid återläsning |
|---|---:|---:|---|
| Före den väntande skrivningen | −6 dB | 1,23 | Inget manuellt trim |
| Efter skrivningen | −6 dB | −1 | Normaliserat 0,75, alltså −6 dB |

Det visar ett möjligt inkonsekvent sparläge. För att fastställa faktisk dataförlust måste Live hinna spara just det läget. [Det tidigare provet med Cmd+S efter 8 ms](../tests/portable/decapitator-transfer-retest-17a5290.md#L24) gjordes före denna ändring. [Det nya testet](../tests/decapitator.cjs#L254) kör klart uppgiften före slutkontrollen.

**Minsta försök.** Skriv markeringen för manuell trim när dess innebörd ändras. Undvik upprepade skrivningar under samma drag. Prova om det över huvud taget behövs löpande Drive-skrivningar till `trimOrigin` medan AutoGain är på. För en fryst automatisk trim är övergången till av det viktiga tillfället. Testa också AutoGain på med en tidigare manuell trim. Den måste upphöra att vara manuell när Soundtoys tar över igen. Kontrollera samtidigt Macro, MIDI och Undo. [Parameter Visibility och Undo When Visible](https://docs.cycling74.com/reference/live.numbox/) styr lagring och historik, men garanterar inte att flera ändringar bildar en gest.

### 2.2 En UI-tur får avgöra om OutputTrim ska höras

[liveTurnEnded](../devices/decapitator/controller.js#L85) ska skydda mot gammalt trim som Live skickar med vid Undo av Drive. Den sorterar även bort ett avsiktligt trimvärde om Drive eller Punish ändrats under samma tur med AutoGain på.

**Prov.** Drive 6 och OutputTrim −6 dB i samma tur skickade bara Drive 0,6 till pluginen. Med en kögräns mellan värdena skickades även OutputTrim 0,75. Båda fallen ger samma avsedda parametervärden. Den första vägen ritar dessutom trimmet i panelen. [deferlow](https://docs.cycling74.com/reference/deferlow/) ordnar arbete i lågprioritetskön. Det identifierar varken ett Undo-kommando eller en automationsgest.

**Åtgärd.** Spela först in exakt vad direkt VST3 gör med två samtidiga automationskurvor. Jämför samma passage med öppen och stängd editor, realtid, Freeze och export. Särskilj en aktiv trimkurva via [DeviceParameter.automation_state](https://docs.cycling74.com/apiref/lom/deviceparameter/#automation_state) i diagnostiken. Utgå inte från att den egenskapen identifierar Undo. Bestäm en dokumenterad prioritet för explicit trim mot AutoGain och behåll det tidigare hörbara Undo-provet. Att alltid skicka trim sist kan återinföra [det tidigare nivåfelet](../tests/portable/decapitator-transfer-retest-17a5290.md#L5).

### 2.3 Två väntetider och en spärr som kan bli kvar

[Återställningen](../devices/decapitator/controller.js#L138) av tidigare automatisk trim med AutoGain av gör tre saker. Den återskapar Drive och Punish med AutoGain på, slår sedan av AutoGain ensamt och skickar sist övriga värden. Ordningen är motiverad. Det riskabla är hur stegen skiljs åt.

- **Prov.** `holdWet 1` följdes av **två** schemaläggningar om 100 ms före `holdWet 0`. [Ändringsloggen](changelog.md#L26) och README anger en tiondels sekund. Inte heller 200 ms är ett löfte om hörbar varaktighet. [Task](https://docs.cycling74.com/apiref/js/task/) kör med variabel fördröjning och den första ljudvektorn kan komma före uppspelning.
- **Prov.** Under väntan simulerade jag ett nytt `initialized()` i samma instans med AutoGain på. `syncPlugin()` avbröt uppgiften och satte `restoringTrim=false`. Snabbvägen gick då förbi enda utskicket av `holdWet 0`. Resultatet var en kvarvarande spärr och inga fler schemalagda steg. [Adaptern](../host/adapter.js#L251) kan därmed fortsätta skicka torrsignal fast panelen visar klar. [live.thisdevice](https://docs.cycling74.com/reference/live.thisdevice/) kan initiera igen vid presetbyte. Kontrollera i Live vilka byten som återanvänder instansen.
- [audioFlowing](../host/adapter.js#L335) markerar första vektorn en gång per instans. Flaggan ligger kvar efter stopp eller Retry. Den bevisar inte att den nya pluginen bearbetat ett block med de återställda värdena. Under spärren rapporteras dessutom pluginlatens trots att råsignalen saknar den fördröjningen.

**Åtgärd.** Låt varje avslutad återställning uttryckligen ange önskat ljudläge, även när en föregående återställning avbryts. Gör panelen klar när rätt ljudläge är klart. Knyt de två nödvändiga gränserna till nya bearbetade signalvektorer efter respektive skrivning och verifiera mot Soundtoys. En ensam [edge~](https://docs.cycling74.com/reference/edge~/) på konstanten 1 kan visa att kedjan startat. Den kvitterar inte pluginens interna tillstånd. Testa särskilt A → B → A medan DSP står still, följt av export med ljud från första samplet. [Abletons råd om initialisering](https://github.com/Ableton/maxdevtools/blob/main/m4l-production-guidelines/m4l-production-guidelines.md#initialization) och [uppspelning](https://github.com/Ableton/maxdevtools/blob/main/m4l-production-guidelines/m4l-production-guidelines.md#playback) är direkt relevanta.

## 3. Saknad VST3 och Retry måste fungera utan ljudklocka

**Simulerat prov i samtliga tre enheter.** Med tomt `currentplug` och tömd UI-kö stannade [adaptern](../host/adapter.js#L118) i `discovering`. Enda vägen vidare var en väntande Task på 250 ms. Tolv försök, styrenhetens 15-sekundersgräns, den gemensamma varningen och [Retry](../shared/missing-plugin.js#L38) är alla beroende av tidsstyrda anrop. Vid separat simulerat fel gav ett Retry-klick noll nya uppslag före körning av Tasks. Uppslaget väntar 50 ms och panelen hålls kvar i en sekund. Att pluginen finns vid första uppslaget är ett annat fall som redan har en fungerande UI-väg.

[Ableton beskriver just risken med avstängd ljudmotor](https://github.com/Ableton/maxdevtools/blob/main/m4l-production-guidelines/m4l-production-guidelines.md#initialization). [Ett tidigare Live-prov](../tests/portable/verification.md#spectre-20-b5-without-an-audio-device) visar att en minimal värd kunde ladda Spectre i detta läge. [Adaptertestet](../tests/max-host/adapter.cjs#L131) täcker lyckad inläsning med stoppad klocka. Testa också tomt uppslag, återställning av installationen och Retry med samma stoppade klocka.

**Förenkla utan att förlora skydden**

1. Låt knapptrycket starta ett nytt namngivet uppslag omedelbart eller på nästa UI-tur. Omritning och visningstid får aldrig vara villkor för sökningen. Behåll `loadTicket` för gamla svar och låt samma laddningsförsök äga sin felstatus. Den separata timeouten ändrar i dag panelens fas utan att avbryta adaptern.
2. Verifiera med den installerade Max-versionen om `plug_vst3` ger ett slutligt resultat direkt. [vst~-referensen](https://docs.cycling74.com/reference/vst~/) beskriver `currentplug`, `params`, `read` och `write`. Jag hittar ingen generell garanti att en UI-tur är en färdigsignal. Vid synkront svar räcker explicit ordning. Vid fördröjt svar behövs en belagd kontroll som också fungerar utan DSP. Undvik en obegränsad självupprepande UI-kö.
3. Visa fel per instans direkt och samla spårnamnen separat. [Nuvarande Dict](../shared/missing-plugin.js#L59) töms efter en tyst period. Två grupper som blir klara med mer än cirka 650 ms mellanrum kan ge två dialoger. En felaktig klass och en saknad plugin tar olika lång tid att konstatera. Prova dem i samma set. Testa även två lika namngivna spår eftersom `Set` slår ihop namnen.
4. Behåll engelsk status, en samlad varning, torr stereo och återställning per instans. [Det fysiska Spectre-provet](../tests/portable/verification.md#L166) är stark evidens för nuvarande torrsignal och nytt namnuppslag. Global omskanning har tidigare öppnat ytterligare en dialog. Vid fel *efter* att en plugin laddats lämnar [fail](../host/adapter.js#L109) den ansluten. Prova `disable 1` på den misslyckade instansen så att den inte fortsätter bearbeta i bakgrunden. Behåll den oberoende råsignalen.

## 4. Live-parametrar, automation och Undo

### 4.1 Gain Match är en åtgärd som lagras som ett tillstånd

Alla nio knappar är automatiserbara `live.text` i Toggle-läge. Både Off och On går till samma fasta meddelande, till exempel [gainmatch 0 i Oxford](../devices/oxford-inflator/device.maxpat#L1481). [Mottagaren](../shared/meter-controls.js#L129) skriver sedan ett nytt värde till den automatiserbara parametern Post Gain.

**Konsekvens.** En sparad knappställning säger inget om vilken korrigering som utfördes. Ett återspelat 1 → 0 kan utlösa en ny beräkning på annat ljud. Under de första tre sekunderna kan samma ändring ignoreras. Även vid otillgänglig mätning kan själva toggle-parametern ändras. Vid Undo kan en återkommen knappändring efter ett nytt mätfönster därför bete sig annorlunda än ett omedelbart Undo. Själva kopplingen är säkerställd. Utfallet för Undo, Redo och automatiserad Post kräver Live-prov.

**Förslag.** Prova först en knapp och en aktiv flank för en av funktionerna. Separera vad som är en användaråtgärd från vad som ska sparas i Post. Behåll MIDI-, tangent- och Rack-mappning som uttryckliga krav. [Visible (Not Stored)](https://docs.cycling74.com/reference/live.text/) är intressant för tillfälliga reglage men saknar automation. Byt inte läge utan att verifiera alla mappningarna. [Abletons råd om Hidden i Button-läge](https://github.com/Ableton/maxdevtools/blob/main/m4l-production-guidelines/m4l-production-guidelines.md#undo-history) kan inte direkt överföras till de här mappningsbara reglagen.

Testa en 0 → 1 → 0-kurva med fyra sekunder mellan kanterna. Gör sedan Undo direkt och efter fyra sekunder, med Post fri, Macro-styrd respektive automatiserad. Logga faktiskt Post-värde, `automation_state`, senaste Undo och om Redo finns kvar. Upprepa i Freeze och export. Ett avsiktligt Gain Match-tryck får ändra Post. Ren återläsning ska inte göra en ny mätbaserad redigering.

### 4.2 Samma värde kan vara ett eko eller en ny ändring

[editor-state.js](../shared/editor-state.js#L1) minns senaste pluginvärdet och en lista av väntande Live-returer. Det är en förbättring jämfört med den tidigare kön av fördröjda skrivningar till Live. Två villkor är dock fortfarande obevisade.

| Simulerad följd med normaliserade värden | Resultat i alla tre b6-styrenheterna |
|---|---|
| Editorn skickar 0,7 och 0,3. Inga returer levereras. Nästa oberoende Live-ändring är 0,7. | Värdet förbrukas som gammal retur. Inget skickas till pluginen. Cachen står kvar på 0,3. |
| Live skickar 0,2 och sedan 0,8. Pluginen rapporterar först därefter 0,2. | Rapporten räknas som ny redigering. Till Live skrivs Oxford Effect 20 %, Spectre Band 1 Gain 2,4 dB respektive Decapitator Drive 2. |

Detta är motexempel på algoritmens antaganden. De visar inte att just dessa pluginversioner levererar sena ekon. I [tidigare Spectre-prov](../tests/portable/spectre-transfer-independent-qa.md#L11) gav 2 826 anrop under automation noll återskrivningar. Det talar emot ett generellt påstående om Undo-problem vid vanlig uppspelning.

**Förenkla först efter en kort spårning.** Mät ordning och uteblivna eller sammanslagna svar vid snabbt drag, Undo och presetbyte. Om pluginrapporter alltid kommer inom anropet kan ett lokalt skydd runt den skrivningen räcka. Om returer faktiskt fördröjs, begränsa dem till pågående redigering och ogiltigförklara dem vid byte av källa eller preset. Undvik ytterligare en tidsgräns. Respektera [is_enabled](https://docs.cycling74.com/apiref/lom/deviceparameter/#is_enabled) och det [beslutade beteendet för Macro](pilot-decapitator.md#L163). En avsiktlig editorändring får ta över automation. Att ett fönster öppnas eller att värden ekar får inte göra det.

### 4.3 En utebliven Task används som sensor för ljudmotorn

[clockTask](../shared/editor-state.js#L55) går fyra gånger per sekund per instans. Första värdet är 0, och mer än en sekund sedan senaste tick tolkas som avstängd motor. Det ger tre osäkra perioder. Före första tick antas avstängt läge, kort efter ett stopp antas påslaget läge och en lång UI-fördröjning kan se ut som ett stopp.

**Prov.** Ett lokalt reglage ändrades 400 ms efter sista tick. Ingen styrenhet begärde en senare `controlsChanged`-skrivning. Att sedan passera en sekund tar inte upp ändringen igen. [Projektets Live-prov](pilot-decapitator.md#L165) visade att ett lokalt `live.*`-värde ibland aldrig når Live med ljudmotorn av. Provet visade även att `dspstate~` kunde ange aktiv kedja i det läget. Ett rakt byte till det objektet saknar därför stöd.

**Lucka i omfattningen.** Reservvägen anropas från pluginreglagens `control()`. Pre, Post, kompensationsknappen och Delta har egna vägar genom [meter-controls.js](../shared/meter-controls.js#L11). De omfattas inte av samma räddning. [Ändringsloggen](changelog.md#L19) lovar mer än de tre dokumenterade panelproven visar. Testa alla fyra vid motor av, direkt efter stopp och efter omstart. Inkludera även Oxford där [synced()](../devices/oxford-inflator/controller.js#L33) skickar samtliga återlästa reglage genom samma kod som användarändringar.

**Rekommendation.** Skilj initiering från fysisk redigering. Kontrollera i en avgränsad pilot om användarens avslutade gest och faktiskt Live-värde kan räcka för en enda korrigerande skrivning där värdet saknas. Prova samtidigt en vanlig gest med motorn på och en nyare automationsändring. En generell efterskrivning kan trampa över den nyare ändringen. [LiveAPI](https://docs.cycling74.com/apiref/js/liveapi/) hör hemma efter initiering och i låg prioritet. [Live-notifieringar](https://docs.cycling74.com/userguide/m4l/live_api_overview/#notifications) kan behöva lämnas med `deferlow` innan en ändring görs. Ta därför inte bort alla köhopp mekaniskt.

### 4.4 Oxford Bypass går genom en lista där parametern kan saknas

[hostBypass](../devices/oxford-inflator/device.maxpat#L750) är Stored Only. Vid rapport från pluginen försöker [edited](../devices/oxford-inflator/controller.js#L40) hitta den genom `this_device.parameters`. [LOM för Device](https://docs.cycling74.com/apiref/lom/device/#parameters) beskriver automationsbara parametrar. [Testet](../tests/editor-state.cjs#L14) modellerar sju Oxford-namn och provar bara index 0–6.

**Prov.** Med en lista begränsad till automatiserbara parametrar gav rapporten Bypass på ett nytt cachevärde 1 men noll Live-skrivningar. Det lagrade reglaget stod kvar på 0. Konsekvensen för användaren beror på om Sonnox faktiskt kan ändra den åttonde parametern via editor eller preset. Kontrollera först den verkliga parameterlistan och ändringskällan. Om den ändras, uppdatera befintlig lagringsparameter med uttryckligt ekoskydd och kontrollera Undo. Behåll dess Long Name. Om värdet aldrig ändras externt räcker en uttalad begränsning av den vägen.

## 5. Vad jag skulle förenkla och vad jag skulle behålla

| Del | Bedömning |
|---|---|
| Gemensam VST3-värd | **Behåll.** [plug_vst3, params och normaliserade listor](https://docs.cycling74.com/reference/vst~/) är dokumenterade. Klasskontroll och entydiga parameternamn skyddar mot fel plugin och ändrad ordning. `get -8` ger ett heltal och är inte i sig belagt som ersättning för hela VST3-klass-ID:t. |
| Presetfiler och äldre banker | **Avgränsa.** [Adaptern](../host/adapter.js#L160) gör en filexport även för nya instanser för att validera klassen. Import, Base64, jämförelse av komponentdata och markörproven 0,25/0,75 gäller äldre sparat tillstånd. Ett ändrat provvärde bevisar inte full återställning. Behåll bakåtkompatibiliteten separat, verifiera även korrupt och likvärdigt omserialiserat preset. Mät laddtid med många instanser och kontrollera städning av temporära filer. |
| Väntetider i adaptern | **Ta bort oanvända alternativ efter prov.** Samtliga tre konfigurationer har `uiQueueStartup=true`. 100/120/150 ms-alternativen i [adaptern](../host/adapter.js#L184) hör inte till b6:s vanliga presetväg. De ska inte blandas ihop med den aktiva sökningen var 250 ms eller Decapitators två 100 ms-steg. Flytta testerna till den levererade vägen innan alternativen stryks. |
| Latens efter varje parameter | **Begränsa efter mätning.** [latencyAfterEdit](../host/adapter.js#L346) kan orsaka cirka 20 senare frågor per sekund och instans under kontinuerlig automation, plus direkta frågor. Prioritera laddning, DSP- och frekvensbyte samt belagda lägesbyten. Behåll snabb rapportering till [patcherns latency](https://docs.cycling74.com/reference/patcher/) och testa första impulsen. En enda fråga 50 ms senare bevisar inte att pluginen hunnit byta läge. |
| UI och CPU | **Mät separat.** Oxford observerar vald parameter globalt för mörka hörn. Decapitator skickar elva värden vid varje [render](../devices/decapitator/controller.js#L27). Kompakt vy döljer mätarna men stoppar inte DSP-arbetet. Prova att hoppa över dolda omritningar och begränsa grafikens uppdateringar. Behåll matchning via MIDI i kompakt vy. Stryp inte tidskritisk automation för att göra ritningen billigare. |
| Mappningsytor | **Behåll riktiga `live.*`-objekt ovanpå panelgrafiken.** [Tidigare försök](overlamning-v2.md#L94) visar varför ritade kontroller på egen hand inte räckte för MIDI Map Mode. Prova fysiska drag separat från simulerade meddelanden. |
| Delta och mappning | **Visa en aktiv Delta-indikator även ihopfälld.** Alla tre sparar Delta men gömmer knappen i kompakt vy. Panelerna får ingen explicit Delta-status att visa. Ett återöppnat set kan därför låta som en differenssignal utan synlig förklaring. Behåll Spectres separata mappmål per band. |
| Lagring och distribution | **Behåll stabila namn och separata V2-filer.** [Ableton om uppdateringar](https://github.com/Ableton/maxdevtools/blob/main/m4l-production-guidelines/m4l-production-guidelines.md#updates) förklarar varför Long Name spelar roll. [build.py](../build.py#L25) skriver arkivet själv. Den egna läsaren testar strukturen men kan dela samma antaganden. Jämför med [Max Freeze](https://docs.cycling74.com/userguide/m4l/live_freezing/) och öppna slutfilen på en maskin utan projektets sökvägar. Behåll ofrysta källor. |

**Rätta beskrivningen av sparning.** [README](../README.md#how-the-wrappers-work) beskriver ett sparat pluginpreset per instans. Nya b6-instanser förlitar sig på Live-parametrarna och i Decapitator även `trimOrigin`. Äldre banker läses fortfarande. [Oxfords inaktiva A/B-läge och presetnamn](pilot-oxford.md#L112) är uttryckligen undantagna. Förtydliga denna gräns och korrigera tidsuppgiften för Decapitator. Återinför inte kontinuerlig bankexport för att få texten att stämma.

## 6. Vad tidigare Live-mätningar faktiskt stödjer

| Test och miljö | Direkt VST3 | Wrapper | Tolkning |
|---|---:|---:|---|
| [Oxford b4](../tests/portable/verification.md#oxford-inflator-20-b4-compact-view), 96 kHz, 64 sampel, expanderad, Band Split av | 17,0 µs | 35,2 µs | Drygt dubbla tiden. 0 sampel för båda. Kompakt gav också 35,2 µs för wrappern. |
| [Spectre b5](../tests/portable/verification.md#spectre-20-b5-without-an-audio-device), samma frekvens och vektorstorlek, Normal / Good / Best | 15,0 / 73,4 / 135,3 µs | 26,5 / 82,5 / 143,7 µs | 0 / 60 / 64 sampel för båda. |
| [Decapitator 17a5290](../tests/portable/decapitator-transfer-retest-17a5290.md#L47), tre seriella instanser, Live Performance Impact | 0,1645 | 0,2368 | Cirka 44 % högre mätarvärde. Enheten är varken mikrosekunder eller systemets CPU-procent. |
| [Decapitator 283ab90](../tests/portable/decapitator-transfer-final-283ab90.md#L115), 96 kHz | 110 sampel | 62 sampel | Båda låg rätt relativt torrspåret efter kompensation. Olika rapporterad latens bevisar inte ett synkfel. |

Äldre siffror ger skäl att börja CPU-arbetet i Oxford. De isolerar inte kostnaden för JS, mätaren eller `vst~`. För Decapitator gällde [det tidigare godkännandet](pilot-decapitator.md#L161) en annan Macro-hantering. Resultatet 18 av 20 återgångar kan inte tillskrivas b6 efter `51d8104`. Skillnaden på cirka 0,12 dB i den tidigare jämförelsen är känd och har lämnats för senare utredning. Den är inte skäl att återinföra SDK-värden.

### Rekommenderad provordning i Live 12.4

1. **Signalväg.** Använd låg testnivå och spela in internt med medhörning av. Jämför transparent referens, direkt VST3 och wrapper. Prova båda riktningarna i tabellen, enstaka steg, snabb upprepad automation och återgång från torrsignal. Mät varje sampel, inte bara den stabila delen. Lägg en impuls precis på båda sidor om mätfönstrets gräns vid 0, 60, 62, 64 och 110 sampel. Enbart fördröjning ska inte aktivera Gain Match.
2. **Decapitator.** Spara vid 0, 50, 450 och 700 ms efter manuellt trim samt efter AutoGain av med och utan Punish. Öppna på nytt från disk och jämför både första transienten och stabil nivå. Duplicera och byt preset under återställning. Två instanser ska behålla olika värden. Kör separata och samtidiga kurvor för Drive och OutputTrim.
3. **Undo och automation.** Kontrollera ett Undo vid infogning, en fysisk gest, Redo efter ren uppspelning, editoröppning, Macro, MIDI, Gain Match och vybyte. Jämför med direkt VST3. Se [Abletons Undo-prov](https://github.com/Ableton/maxdevtools/blob/main/m4l-production-guidelines/m4l-production-guidelines.md#undo-history). Notera både hörbar nivå och Live-värde.
4. **No Device och Retry.** Simulera saknad VST3 i en separat testkopia med flera spår och olika fördröjda felsvar. Spara, öppna igen, återställ uppslaget och tryck Retry utan ljudmotor. Verifiera en engelsk varning, korrekta spår, oförändrad stereo och rätt återställd inställning på varje spår när ljudet återkommer.
5. **Slutfil och prestanda.** Följ [Abletons CPU-råd](https://github.com/Ableton/maxdevtools/blob/main/m4l-production-guidelines/m4l-production-guidelines.md#cpu-load). Kör samma musik, buffert, frekvens och automation med en respektive flera instanser. Växla ordning på direkt VST3 och wrapper. Redovisa median och toppar för realtidsarbetet samt separat UI-respons. Kontrollera rapporterad latens i Live, impuls mot torr parallellgren, Freeze och export från sampel noll. Prova också frekvensbyte, Band Split, Quality och Bypass. Öppna konsolen och kontrollera slutfilen på macOS och Windows x64.

## Reproducera kodgranskningens prov

Kör från projektroten med de befintliga b6-filerna i `dist/v2`. De första sex kommandona gick igenom. Det sista skriver observationer från de extra proven. Det är ett diagnostiskt underlag, ingen automatisk godkännandestämpel.

```sh
python3 tests/package.py dist/v2
node tests/max-host/adapter.cjs
node tests/decapitator.cjs
node tests/oxford.cjs
node tests/editor-state.cjs
node tests/spectre.cjs "dist/v2/Spectre Wrapper V2.amxd"
node docs/granskning-b6.cjs
```
