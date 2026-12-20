# Plan för piloten i Oxford Inflator

> Historik från tidigare V2-arbete. [Aktuella beslut](atgardsplan-v2.md) gäller för nya wrappers. Vid laddningsfel öppnas setet igen efter åtgärd. Retry är borttagen.

10 december 2026 · Utgår från [genomlysningen](genomlysning-v2.md#målarkitektur-raka-rör) och 2.0-b5

## Syfte

Piloten ska visa att grundprincipen "varje värde har en ägare, och varje ändring har en väg" fungerar i praktiken. Oxford Inflator är bäst att börja med, av två skäl. Alla dess inställningar syns som åtta reglage i Live, så pluginen har inget dolt tillstånd som wrappern måste hålla reda på. Den har heller inget motsvarande Decapitators AutoGain.

Piloten rör bara Oxford. Där koden delas med Spectre och Decapitator styrs det nya beteendet av en inställning per enhet, så att de två andra fungerar som i dag tills piloten är godkänd.

## Hur Oxford fungerar i dag

Det här är förenklat, men räcker för att förstå vad som ändras.

1. **Från Live till pluginen.** Flyttar du ett reglage i wrappern eller i Live skickas värdet till pluginen. Den här vägen fungerar och ändras inte.
2. **Från pluginfönstret till Live.** Ändrar du något i Sonnox eget fönster går värdet en omväg:
   - wrapperns reglage uppdateras direkt
   - värdet läggs i en kö
   - i nästa varv skrivs kön till Live via Lives programmeringsgränssnitt (LiveAPI)
   - samtidigt sparas hela pluginens tillstånd som ett paket i setet
3. **Bevakning av pluginfönstret.** Wrappern frågar fyra gånger i sekunden efter fönstrets position och storlek för att gissa om det är öppet. Medan det är öppet stängs wrapperns egna reglage av, och ett mörkt lager med texten "Click to close plug-in window" visas. Om fönstret räknas som öppet avgör om ändringar från pluginen skickas till Live.
4. **Det sparade paketet** skrivs när en ny instans skapas, vid varje ändring medan pluginfönstret är öppet och när fönstret stängs.

## Vad QA har visat

- **Undo.** Efter ett drag i pluginfönstret gick det inte att ångra tillbaka till startvärdet, och Redo försvann. Undo-menyn visade nästan bara "Change in Oxford Inflator Wrapper V2", alltså skrivningar av det sparade paketet. Samma drag med Oxford direkt i Live gav ett Undo och ett Redo.
- **Automation.** Bara att öppna pluginfönstret tog över en pågående automation. Med Oxford direkt i Live hände det inte.
- **Fälla ut och fälla ihop panelen** skapar också en Undo-post ("Change in …").

Båda felen pekar på omvägen i punkt 2 och på paketskrivningarna i punkt 4.

## Målbild för Oxford

1. **Från Live till pluginen** som i dag.
2. **Från pluginfönstret till Live i ett steg.** En ändring i pluginfönstret blir en vanlig ändring av Lives reglage, direkt, utan kö och utan att hela paketet sparas. Om Live inte tar emot ändringen, för att ett Rack Macro styr parametern, skickas Lives värde tillbaka till pluginen, som i b5.
3. **Ingen bevakning av fönstret.** Wrappern behöver inte veta om pluginfönstret är öppet. Reglagen fungerar hela tiden. Knappen "Open plug-in" öppnar fönstret eller tar fram det.
4. **Paketet sparas inte.** Lives åtta reglage återställer Oxford när setet öppnas, även för en ny instans. Ett paket som finns i ett äldre set läses fortfarande in, och det finns kvar om setet sparas om medan pluginen saknas.

## Lager som tas bort eller behålls

| Lager | I piloten | Skäl |
|---|---|---|
| Kö för editorvärden och fördröjd skrivning via LiveAPI | Tas bort | Orsaken till att gamla värden kan skriva över nya |
| Direkt uppdatering av wrapperns reglage med `set` | Ersätts av en enda skrivning till Live | Tros vara orsaken till att automationen tas över |
| Paketskrivning under redigering och vid stängning av fönstret | Tas bort | Fyller Undo-historiken och tar bort Redo |
| Bevakning av fönstret, det mörka lagret och avstängda reglage | Tas bort | Gissning, inte ett gränssnitt |
| Återställning till macrots värde | Behålls | Godkänd i b5 |
| Paketet vid ny instans | Tas bort | Gav en extra Undo-post direkt efter att enheten lagts till |
| Paketet vid laddning av äldre set | Behålls | Behövs när pluginen saknas |
| Retry, varningar och torr signal | Oförändrat | Hör till steg 3 i planen |
| Vyläget (utfälld eller kompakt) som Undo-post | Flyttas utanför Undo | Att byta vy är ingen ändring av ljudet |

## Öppna frågor som kräver mätning

1. **Blir ett drag ett Undo-steg?** `vst~` berättar inte när ett drag börjar och slutar. Det är den informationen direkt VST3 i Live använder för att samla ett drag till ett steg. Om Live ändå slår ihop täta ändringar av samma reglage blir ett drag ett steg. Annars kan ett drag bli flera steg, men alla går att ångra, och Redo finns kvar. Det skulle vara klart bättre än i dag men inte lika bra som direkt VST3.
2. **Ekon.** Rapporterar Oxford tillbaka de värden som wrappern själv skickar, till exempel under automation? I så fall måste wrappern känna igen dem. Annars tolkas de som användarens ändringar och tar över automationen.
3. **Ljudmotorn av.** Kommentaren i koden säger att Live kan behålla det gamla värdet när ljudmotorn är av, även när reglaget har tagit emot det nya. Det var skälet till LiveAPI-omvägen. Det måste provas igen med det nya sättet att skriva.
4. **Dolt tillstånd i Oxford.** Planen förutsätter att de åtta reglagen beskriver allt. Det kontrolleras genom att jämföra paketet efter redigering i pluginfönstret med paketet från en ny instans med samma värden.

## Steg i ordning

Varje steg blir en egen commit och provas innan nästa påbörjas. Går ett steg fel kan det tas tillbaka utan att de andra påverkas.

### Steg 0 · Mät utgångsläget

Bygg en testversion av Oxford som räknar och loggar, utan att ändra beteendet:
- varje värde pluginen rapporterar, med tidpunkt
- det senaste värde wrappern skickade till samma parameter
- varje skrivning till Live
- varje paketskrivning

Kör tre prov på b5 och på testversionen:
- Undo efter ett drag i pluginfönstret
- att öppna pluginfönstret under automation
- samma två prov med Oxford direkt i Live

Det besvarar fråga 2 och ger siffror att jämföra mot.

#### Resultat av steg 0, 10 december

Testversionen byggs med `python3 tests/pilot/trace_oxford.py` och skriver till `/tmp/m4l-oxford-trace.log`. Proven gjordes i Live 12.4.16 med ljudmotorn igång och transporten stoppad, med 2.0-b5:s Oxford-kod.

- **Ekon.** Varje värde som wrappern skickar till Oxford rapporteras tillbaka direkt, inom samma millisekund, med en avrundningsskillnad på ungefär 4 × 10⁻⁹. Wrappern känner redan igen dem som oförändrade värden.
- **Att öppna pluginfönstret** gav inga rapporter från Oxford. Att automationen tas över när fönstret öppnas måste därför höra ihop med uppspelning. Det är inte provat än.
- **Ett drag i Sonnox-fönstret** gav två rapporter. Wrapperns reglage uppdaterades med `set`, och Live hade därmed redan det nya värdet. Den fördröjda LiveAPI-skrivningen behövde inte skriva något. Därefter sparades paketet, och Undo-menyn visade "Change in Oxford Trace".
- **Orsaken till att Undo och Redo går sönder** är en återkoppling: Undo av paketposten får Live att skicka om det dolda reglaget VST3 Bypass. Pluginen ekar värdet, och med pluginfönstret öppet behandlar wrappern ekot som en editorändring och sparar paketet igen. Det blir en ny Undo-post, och Redo försvinner. Varje Undo upprepar förloppet, så startvärdet nås aldrig.
- **Med pluginfönstret stängt** fungerade historiken. Första Undo ångrade paketposten, och Redo fanns kvar. Nästa Undo ("Change Effect") ångrade hela draget i Sonnox-fönstret i ett steg, och pluginen fick tillbaka det tidigare värdet.

Slutsatsen är att paketskrivningarna under redigering är huvudorsaken, och att ett drag i pluginfönstret kan bli ett enda Undo-steg i Live. Draget gav bara två rapporter. Ett längre drag med fler rapporter behöver bekräfta att Live slår ihop dem.

### Steg 1 · Sluta spara paketet under redigering

Ta bort paketskrivningen medan pluginfönstret är öppet och när det stängs. Gör jämförelsen i fråga 4. Upprepa Undo-provet. Om Undo-menyn nu visar ändringar av Effect i stället för "Change in …" är huvudorsaken bekräftad.

#### Resultat av steg 1, 10 december

Oxford slutar spara paketet under redigering och när pluginfönstret stängs (`editorEditsSaveBank = false` i `devices/oxford-inflator/controller.js`). Kön som för editorvärden till Live finns kvar, eftersom den behövs med ljudmotorn av och för Rack Macro.

Proven visade ett andra fel som b5 också har. **Undo med pluginfönstret öppet nådde aldrig pluginen.** Wrappern stänger av sina egna reglage medan fönstret är öppet, och ett avstängt `live.*`-reglage tar inte emot Lives Undo. Live satte Effect till 0 medan reglaget och pluginen stod kvar på 78 %, så setet skulle ha sparats med ett annat värde än det som hördes. Reglagen förblir därför aktiva i Oxford (`editorDeactivatesControls = false`). Det mörka lagret över panelen finns kvar och tar emot klick.

Spectre och Decapitator har oförändrat beteende. Båda inställningarna finns kvar med sina gamla värden där.

Prov i Live 12.4.16 med ljudmotorn igång:

| Prov | Resultat |
|---|---|
| Drag i Sonnox-fönstret, Effect 0 → 78,4 % | Ingen paketskrivning. Undo-menyn visade "Change Effect". |
| Undo med pluginfönstret öppet | Ett steg. Live, wrappern och pluginen gick till 0 %. Redo fanns kvar. |
| Redo med pluginfönstret öppet | Live, wrappern och pluginen gick till 78,4 %. |
| Spara med pluginfönstret öppet och öppna igen | Setet innehöll Effect 78,36. Vid öppning lästes det äldre paketet in med Effect 0, och därefter skrevs Lives värden. Sonnox-fönstret visade 78,4 %. |

**Beslut om dolt tillstånd:** Sonnox-fönstret har en A/B-jämförelse och ett presetnamn som bara finns i pluginens interna paket. Oxford Inflator exponerar inga parametrar för dem, bara de åtta som wrappern redan mappar. Wrappern hanterar därför inte A/B. Den följer bara vad varje parameter har för värde vid varje tillfälle. Det du hör följer alltid med setet, eftersom ett A/B-byte i Sonnox-fönstret ändrar de åtta parametrarna. Innehållet i det inaktiva A/B-läget och presetnamnet följer inte med när setet öppnas igen, och det är godtaget.

### Steg 2 · Raka vägen från pluginfönstret till Live

Ersätt `set`, kön och den fördröjda LiveAPI-skrivningen med en enda skrivning till Live när pluginen rapporterar en ändring. Filtrera bort ekon enligt resultatet från steg 0. Prova:
- Undo efter ett drag
- att öppna fönstret under automation
- Rack Macro
- ljudmotorn av
- att spara med fönstret öppet och öppna igen

#### Resultat av steg 2, 10 december

En ändring i Sonnox-fönstret skrivs nu direkt till Lives parameter via LiveAPI, i samma ögonblick som Oxford rapporterar den. `set` på wrapperns reglage, kön och den fördröjda skrivningen används inte längre i Oxford. Spectre och Decapitator har kvar den gamla vägen.

Wrappern minns två saker per parameter:
- **Vilket värde pluginen har.** En rapport med det värdet är ett eko av något wrappern själv skickade, och den skrivs inte till Live. Oxford ekar varje värde direkt, med en avrundningsskillnad på ungefär 10⁻⁸.
- **Vilka värden wrappern har skrivit till Live men ännu inte fått tillbaka.** Live svarar via wrapperns reglage 3–11 ms efter skrivningen. Under ett drag hinner pluginen rapportera nästa värde innan dess. Utan den här listan skickade wrappern det äldre värdet tillbaka till pluginen, som då hoppade bakåt mitt i draget. Det syntes i det första provet under uppspelning och är rättat. Ett nytt test i `tests/editor-state.cjs` täcker det.

Prov i Live 12.4.16:

| Prov | Resultat |
|---|---|
| Drag i pluginfönstret, Undo | Ett Undo-steg, även när draget gav två rapporter. Live slår ihop täta skrivningar till samma parameter. Pluginen fick tillbaka startvärdet. |
| Öppna pluginfönstret under automation | Automationen fortsatte. Fyra automationsändringar nådde pluginen, och ingen skrevs tillbaka till Live. |
| Drag i pluginfönstret under automation | Automationen togs över (`automation_state` 2) och Re-Enable Automation tändes, som med direkt VST3. Inget äldre värde skickades till pluginen. Re-Enable Automation gav pluginen automationens värde igen. |
| Ljudmotorn av | Draget skrevs till Live. Undo ändrade Lives värde, men pluginen fick det först när ljudmotorn slogs på igen. Live skickar inga reglagevärden med ljudmotorn av, och vägen från Live till pluginen är densamma som i b5. |
| Spara med pluginfönstret öppet, öppna igen | Setet innehöll Curve 28,4949. Efter omladdningen fick pluginen samma värde, och Sonnox visade 28,5. |

Undo-menyn visar "Undo Change" i stället för "Change Effect". Med ljudmotorn av visas parameterns namn.

Kvar att prova:
- Rack Macro, som QA gör.
- Ett långt drag för hand med många rapporter. Datorstyrningen ger högst två rapporter per drag.
- En gång gick ett klick på lagret "Click to close plug-in window" igenom till CLIP 0 dB under lagret. Det gick inte att återskapa i två nya försök. Lagret tas bort i steg 3.

### Steg 3 · Ta bort bevakningen av fönstret

Ta bort pollningen av fönstret, det mörka lagret och avstängningen av reglagen för Oxford. Kontrollera att Gain Match fortfarande spärras efter en ändring i pluginfönstret. Det sker nu via den vanliga vägen för ändrade reglage.

#### Resultat av steg 3, 10 december

Oxford vet inte längre om pluginfönstret är öppet. Det styrs av `untrackedEditor` i `devices/oxford-inflator/device.json`. Knappen "Open plug-in" frågar inte efter fönstrets storlek och startar ingen bevakning. Eftersom inget fönsterläge rapporteras visas aldrig det mörka lagret, och reglagen är aktiva hela tiden. Varje rapport från pluginen som inte är ett eko skrivs till Live, oavsett om fönstret är öppet. Inställningarna `editorEditsSaveBank` och `editorDeactivatesControls` behövs därför inte längre i Oxford. Spectre och Decapitator bevakar fönstret som förut.

Proven visade en följd av att lagret är borta. **Ett klick i Live lägger Sonnox-fönstret bakom Lives huvudfönster**, eftersom Max fönster inte flyter ovanpå Live. `open` tar inte fram ett fönster som redan är öppet. I b5 märktes det inte, eftersom ett klick i wrappern stängde fönstret. Knappen stänger nu fönstret och öppnar det igen. Då kommer det fram oavsett var det låg.

Prov i Live 12.4.16:

| Prov | Resultat |
|---|---|
| Öppna pluginfönstret | Fönstret öppnades. Loggen visade bara `openPlugin`, inget fönsterläge och ingen bevakning. Inget mörkt lager. |
| Wrapperns reglage med pluginfönstret öppet | Effect följde med till pluginen. Ekot skrevs inte tillbaka till Live. |
| Fönstret bakom Live, klick på "Open plug-in" | Fönstret kom fram igen. |
| Drag i pluginfönstret | En skrivning till Live per rapport, som i steg 2. |
| Gain Match efter drag i pluginfönstret, under uppspelning | Knapparna spärrades i samma ögonblick som Sonnox rapporterade ändringen och blev tillgängliga igen 3,2 s senare. |
| Gain Match med pluginfönstret öppet | Fungerar. Post Gain sattes till -1,7 dB. Tidigare var Gain Match spärrad så länge fönstret var öppet. |
| Undo två gånger | Först Gain Match, sedan hela Curve-draget i ett steg. Pluginen fick tillbaka Curve 0. |

Med fönstret stängt beter sig ändringar från pluginen likadant som med fönstret öppet i steg 2, så automationsproven där gäller även nu. Oxfords ekon skiljer sig bara med flyttalsavrundning, ungefär 3·10⁻⁸, långt under gränsen på 10⁻⁶.

### Steg 3b · Vyläget utanför Undo

`oxfordView` byter från läget Stored Only till Visible (`parameter_invisible` 3) med `parameter_visible_undoable` 0, samma läge som Decapitators `trimOrigin`. Oxford kräver därför Live 12.4 och Max 9.1.4. Spectre och Decapitator har kvar sina vylägen.

#### Resultat av steg 3b, 10 december

Prov i Live 12.4.16:

| Prov | Resultat |
|---|---|
| Fälla ihop och fälla ut | Undo-menyn visade fortfarande den tidigare posten, "Undo Delete Device(s)". |
| Automationsväljaren | "Compact view" finns inte bland Oxfords parametrar. |
| Spara ihopfälld, öppna igen | Panelen öppnades ihopfälld. Setet sparar parametern med `IsUndoable` false och `IsStored` true. |

Parametern är markerad `Remoteable` i setet, så Push och andra kontrollytor kan visa den, på samma sätt som "Trim source" i Decapitator. Det är inte provat på en kontrollyta.

### Steg 4 · Fullständig QA och beslut

QA kör hela provet mot b5 och mot Oxford direkt i Live, enligt [överlämningen](../tests/portable/oxford-pilot-qa-handover.md).

#### Första QA-körningen, 10 december: underkänd

[QA:s rapport](../tests/portable/oxford-pilot-independent-qa.md) underkände prov 6. En ny instans gav två Undo-poster: först "Change in "Oxford Inflator Wrapper V2"" och sedan "Insert Device". Den första kom från paketet som Oxford sparade så fort en ny instans var klar. Det har funnits sedan första versionen, när paketet var det som återställde pluginen. Mina egna prov missade det, eftersom jag aldrig läste Undo-menyn direkt efter att enheten lagts till.

Oxford sparar nu inget paket för en ny instans. Lives åtta reglage återställer allt, och A/B och presetnamnet är redan godkända som undantag. `tests/oxford.cjs` fångar felet om skrivningen kommer tillbaka. I mitt eget prov i Live 12.4.16 gav två insättningar på ett tomt ljudspår var sin post, "Undo Insert Device", och ett Undo tog bort enheten. Övriga prov hann QA inte köra, så de görs i omprovet. Godkänns piloten förs mönstret över till Spectre. Inställningen per enhet tas sedan bort, så att bara den nya vägen finns kvar.

#### Andra QA-körningen, 10 december: underkänd

[QA:s omprov](../tests/portable/oxford-pilot-independent-retest.md) godkände alla prov utom prov 3, Rack Macro. Ny instans gick nu igenom två gånger, och ett långt drag med 1 625 rapporter från Sonnox gav ett enda Undo-steg. Med Effect styrd av Macro 1 på 4/127 drog QA i Sonnox-fönstret 20 gånger. Efter 19 drag gick Sonnox tillbaka till 3,1 %. Efter drag 20 stod Sonnox kvar på 70 %, medan Live och makrot visade 3,15 %. Ljudet låg 2,45 dB för högt tills makrot flyttades. b5 gick tillbaka korrekt på alla 24 drag.

Orsaken är att rättningen skickades för tidigt. När makrot styr parametern får Live inte ändra den, så wrappern skickar makrots värde tillbaka till pluginen. I piloten skedde det direkt, medan Sonnox fortfarande rapporterade sin egen ändring. Pluginen kan då lägga sin ändring ovanpå det värde som just skickats. b5 väntade till nästa varv i Max och fick därför aldrig felet.

Rättningen väntar nu till nästa varv, som i b5. Alla vanliga ändringar skrivs fortfarande till Live direkt. `tests/editor-state.cjs` fångar felet om rättningen skickas inne i rapporten igen. I mitt eget prov i Live 12.4.16 mappade jag Effect till Macro 1 på 0 och drog fyra gånger i Sonnox-fönstret. Varje gång kom rättningen först efter pluginens sista rapport. Pluginen bekräftade 0, fönstret visade 0 %, och dragen gav inga Undo-poster. Felet kom bara i ett av 20 drag hos QA, så mitt prov kan inte visa att det är borta. Det avgör QA genom att mäta ljudet efter varje drag.

#### Tredje QA-körningen, 10 december: godkänd

[QA:s andra omprov](../tests/portable/oxford-pilot-second-retest.md) godkände piloten. Det byggde på `19eaa10`. Med en ny makromappning på 4/127 gick Sonnox tillbaka till 3,1 % efter alla drag:

- 30 av 30 drag med Curve på 0, och nivån efter Oxford var −24,266 dBFS före och efter varje drag
- 30 av 30 drag med Curve på +18,62, med nivån −24,221 dBFS
- 6 av 6 drag i det sparade och återöppnade setet

b5 klarade 18 av 18 jämförelsedrag. [Mätvärdena efter varje släpp](../tests/portable/oxford-pilot-second-retest-peaks.csv) finns i en egen fil. Korta utslag under själva draget förekommer i båda versionerna.

Prov 1, 2 och 9 gick också igenom:

- Ett Undo och ett Redo återställde hela draget i Sonnox. I b5 gick det inte.
- Ett drag tog över automationen, och Re-Enable lämnade tillbaka den. I b5 stod Sonnox och ljudet kvar på 100 % efter Re-Enable, medan Live följde kurvan. Piloten följde kurvan.
- Alla tre Gain Match-knapparna fungerade med pluginfönstret öppet och gav −24,402 dBFS mot −24,400 in.

Övriga prov har kvar sina godkända resultat från förra körningen.

## Godkännande

| Prov | Krav |
|---|---|
| Undo efter ett drag i pluginfönstret | Startvärdet nås och Redo når slutvärdet. Inga "Change in …"-poster. Lika få steg som direkt VST3 är målet. Fler steg är godtagbart om alla går att ångra och göra om. |
| Att öppna pluginfönstret under automation | Automationen fortsätter, som med direkt VST3 |
| Drag i pluginfönstret under automation | Automationen tas över, som med direkt VST3 |
| Rack Macro | Som i b5: pluginen återgår till macrots värde |
| Spara med pluginfönstret öppet, öppna igen | Samma värden och samma ljud |
| Ljudmotorn av | En ändring i pluginfönstret sparas och återkommer |
| Ny instans | Ett Undo-steg för att lägga till enheten |
| Fälla ut och fälla ihop | Ingen Undo-post. Vyläget återkommer efter spara och öppna igen. |
| Gain Match | Spärras efter ändring i pluginfönstret |
| Saknad plugin och Retry | Som i b5 |
| Antal skrivningar | Per drag: noll paketskrivningar och högst en skrivning till Live per rapporterat värde |

## Vem testar vad

Under stegen provade jag själv i Live genom att läsa Edit-menyn och reglagens värden på skärmen. Godkännandet gör QA-agenten, som kör alla prov oberoende, inklusive nivåmätning, Rack Macro och den fullständiga jämförelsen.

## Beslut

**Piloten är godkänd, 10 december.** QA godkände `19eaa10` efter tre körningar. Nästa steg är att föra över mönstret till Spectre.

**Fälla ut och fälla ihop ingår i piloten.** I dag skapar det en Undo-post. Vyläget får samma parameterläge som Decapitator använder för `trimOrigin`: lagrat med setet men utanför Undo. Oxford kräver då Live 12.4 och Max 9.1.4 i stället för Live 12.0. Det görs som ett eget steg efter steg 3 och provas med samma Undo-prov.

**Panelen ritar egna hörn runt den valda parametern, 12 december.** Live 12 markerar den valda parametern med ljusgrå hörn. De syns mot Output-kolumnen och Post Gain men inte mot Oxfords ljusa kolumner och knappar, så ägaren såg ingen markering på Input, Effect, Curve och knapparna. Oxford följer `selected_parameter` på `live_set view` och ritar mörka hörn runt samma reglage, utom i den ihopfällda vyn. Provat i Live på Effect, Curve och Band Split, och hörnen flyttade med valet. Spectre och Decapitator har mörka paneler där Lives hörn bör synas, så de har inte fått samma ändring. Det är inte provat.
