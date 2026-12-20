# Plan för att föra över piloten till Spectre

> Historik från tidigare V2-arbete. [Aktuella beslut](atgardsplan-v2.md) gäller för nya wrappers. Vid laddningsfel öppnas setet igen efter åtgärd. Retry är borttagen.

10 december 2026 · Bygger på den [godkända piloten i Oxford](pilot-oxford.md) och 2.0-b5

## Syfte

Spectre ska få samma grundprincip som Oxford: varje värde har en ägare, och varje ändring har en väg. Oxfords lösning är godkänd av QA, så den delade koden finns redan. Arbetet handlar om det som skiljer Spectre från Oxford.

## Skillnader mot Oxford

- **39 reglage i stället för 8.** Flera av dem är val, till exempel band på eller av och bearbetningsläge.
- **En egen bandpanel i wrappern.** Ett drag i panelen skrivs till Lives reglage och sparar dessutom hela pluginpaketet. Ett drag i XY-läge ändrar två reglage samtidigt, frekvens och gain.
- **En ny instans sparar paketet direkt**, som Oxford gjorde före piloten.
- **Vyläget** sparas som en vanlig parameter och skapar troligen en Undo-post, som i Oxford före piloten.

## Beslut

- **Överföringen är godkänd, 11 december.** QA godkände `4944bea`. Spectre och Oxford följer nu samma väg. Nästa steg enligt genomlysningen är Decapitator.
- **Allt som behövs för att återskapa Spectre finns bland wrapperns 39 reglage.** Det har ägaren bekräftat. Paketet behövs alltså inte för en ny instans eller under redigering. Paketet i ett äldre set läses fortfarande in och finns kvar om setet sparas om medan pluginen saknas.
- **A/B och presetnamn i Wavesfactorys fönster följer inte med**, som i Oxford.
- **Live 12.4 och Max 9.1.4 blir lägsta krav för Spectre**, så att vyläget kan hållas utanför Undo.

## Steg i ordning

Varje steg blir en egen commit och provas i Live innan nästa påbörjas.

### Steg 0 · Mät utgångsläget

Bygg en testversion av Spectre med oförändrat beteende som loggar till `/tmp/m4l-spectre-trace.log` (`python3 tests/pilot/trace_spectre.py`):
- varje värde pluginen rapporterar och det senaste värde wrappern skickade till samma parameter
- varje ändring i wrapperns panel
- varje skrivning till Live och varje paketskrivning

Prova:
- om Spectre ekar värden som wrappern skickar
- att öppna Wavesfactorys fönster
- Undo efter ett drag i Wavesfactorys fönster och efter ett drag i wrapperns panel
- en ny instans
- att fälla ihop och fälla ut panelen

#### Resultat av steg 0, 10 december

Proven gjordes i Live 12.4.16 med ljudmotorn igång och transporten stoppad, med 2.0-b5:s Spectre-kod. `tests/pilot/trace_oxford.py` och `tests/pilot/trace_spectre.py` delar nu sin loggkod i `tests/pilot/pilot_trace.py`.

| Prov | Resultat |
|---|---|
| Ny instans, två gånger | Två Undo-poster varje gång: först "Change in "Spectre Trace"" och sedan "Insert Device". Den första är paketet som sparas när instansen är klar. |
| Ekon | Varje värde som wrappern skickar rapporteras tillbaka direkt, inom samma millisekund, med en avrundningsskillnad på högst ungefär 4·10⁻⁹. |
| Öppna Wavesfactorys fönster | Inga rapporter från pluginen. |
| Drag i Wavesfactorys fönster, band 2 | Varje ändring gav 17 rapporter: frekvens, gain och Q för alla fem band samt Input, Output och Mix. Bara frekvens och gain för band 2 skilde sig från det wrappern redan hade. Draget gav en paketskrivning, och Undo-menyn visade "Change in "Spectre Trace"" ovanpå "Change "Band 2 Frequency"". |
| Undo med fönstret öppet | Paketposten ångrades utan att något hände. Nästa Undo nådde pluginen, och fönstret visade startvärdet. Ingen ny paketpost skapades, och Redo fanns kvar. |
| Drag i wrapperns panel, band 3 i XY-läge | Två rörelser. Mellan dem skrev wrappern värdena till Live en gång till och sparade paketet. Det gav två paketposter ovanpå "Change "Band 3 Frequency"", så Undo krävde tre steg. Det sista steget ångrade både frekvens och gain och gav pluginen rätt startvärden. |
| Fel efter samma panel-drag | Lives svar på den extra skrivningen kom efter den andra rörelsen och skickade det gamla gain-värdet till pluginen. Efteråt visade panelen och pluginen +1,3 dB, medan Lives parameter stod på 7,85 dB. Setet hade alltså sparats med ett annat värde än det som hördes. |
| Andra panel-draget, band 4 | Båda rörelserna hann före den fördröjda skrivningen. En paketskrivning och inget fel. Felet beror alltså på timingen. |
| Stänga fönstret | Paketet sparades igen. Det var oförändrat och gav ingen post. |
| Fälla ihop panelen | En ny post, "Change in "Spectre Trace"", och Redo försvann. |

Slutsatser:

- **Paketskrivningarna är huvudorsaken till de extra Undo-posterna**, som i Oxford. De kommer vid ny instans, vid drag i Wavesfactorys fönster och vid drag i wrapperns panel.
- **Spectre har inte Oxfords återkoppling vid Undo.** Spectre stänger bara av Pre Gain, Post Gain, länken och Delta medan fönstret är öppet, inte sina 39 parameterreglage. Därför når Undo pluginen även med fönstret öppet.
- **Wrapperns panel har samma fel som Oxfords fönster hade före steg 2.** Panelen skriver varje värde två gånger: direkt till reglaget och sedan fördröjt via LiveAPI. Hamnar den fördröjda skrivningen mitt i ett drag kommer Lives svar för sent och skickar ett gammalt värde till pluginen. Det rättas i steg 3.
- **Spectres många rapporter per ändring är ekon**, utom de värden som faktiskt ändrats. Oxfords igenkänning av ekon räcker, eftersom den jämför varje rapport med det värde pluginen redan har.

Att öppna fönstret under uppspelning med automation är inte provat. Pluginen rapporterade ingenting när fönstret öppnades med transporten stoppad.

### Steg 1 · Sluta spara paketet

Inget paket sparas under redigering i Wavesfactorys fönster eller i wrapperns panel, och inget för en ny instans.

### Steg 2 · Raka vägen från Wavesfactorys fönster till Live

Slå på Oxfords väg för Spectre: en skrivning till Live per rapport, igenkänning av ekon och av Lives returer, och återgång till Lives värde när ett Rack Macro styr parametern.

### Steg 3 · Wrapperns panel utan omväg

Ett drag i panelen blir en enda skrivning till Lives reglage, utan den fördröjda extra skrivningen och utan paket. Lives svar under ett drag får inte nå pluginen, som i Oxford. I steg 0 ångrade ett enda Undo både frekvens och gain efter ett XY-drag, så draget bör bli ett steg när paketposterna är borta.

### Steg 4 · Ta bort bevakningen av fönstret

Inget mörkt lager och inga avstängda reglage. **Open plug-in** tar fram fönstret, som i Oxford.

### Steg 5 · Vyläget utanför Undo

`spectreView` får samma parameterläge som `oxfordView`. Lägsta version blir Live 12.4 och Max 9.1.4.

### Steg 6 · En lista med parametrar

De 39 namnen finns i dag i både `controller.js` och `device.json` och hålls bara ihop av ordningen. Samla dem på ett ställe.

### Resultat av steg 1–6, 11 december

Ägaren kunde inte godkänna skärmstyrning, så stegen gjordes utan prov i Live. De automatiska proven täcker beteendet, och QA gör proven i Live.

- **Gemensam kod för Oxford och Spectre** (`15d6ec7`). Minnet av vilket värde pluginen har och vilka skrivningar Live ännu inte har svarat på flyttades från Oxfords controller till `shared/editor-state.js`. Oxfords beteende är oförändrat, och dess prov går igenom som förut.
- **Steg 1–4** (`91bde38`). Stegen gjordes i en commit, eftersom de gamla inställningarna per enhet bara behövs medan fönstret bevakas.
  - En ny instans sparar inget paket.
  - En ändring i Wavesfactorys fönster blir en skrivning till Lives parameter, som i Oxford.
  - Ett drag i panelen skickar värdet till pluginen och skriver det en gång till Live. Den fördröjda extra skrivningen är borta.
  - Lives svar på wrapperns egna skrivningar når varken pluginen eller panelen. Panelen räknar varje rörelse relativt det värde den visar, så ett gammalt svar skulle annars flytta tillbaka utgångspunkten mitt i draget.
  - Ett val från panelen, till exempel färg eller kanal, avrundas till Lives steg innan det når pluginen, så att båda har samma värde.
  - `untrackedEditor` slår av bevakningen av fönstret, och **Open plug-in** tar fram det.
- **Steg 5** (`d6161d9`). `spectreView` hålls utanför Undo. Alla tre wrappers kräver nu Live 12.4 och Max 9.1.4.
- **Steg 6** (`4944bea`). Parametrarna finns nu bara i `devices/spectre/parameters.json`, med både VST3-namnet och namnet i Live, som för Decapitator. Både Oxford och Spectre skickar nu själva "openPlugin" till värden. Tidigare lade bygget till den raden i efterhand.

`tests/editor-state.cjs` kör samma prov för Oxford och Spectre:
- ändringar i fönstret skrivs till Live
- ekon och Lives svar når inte pluginen
- Rack Macro
- inga paketskrivningar

För Spectre finns dessutom ett prov för panel-drag där Live svarar sent. Det provet underkänner den gamla controllern.

`tests/spectre.cjs` kontrollerar:
- att en ny instans inte sparar paketet
- att **Open plug-in** går till värden
- att ändringar i fönstret skrivs till Live utan paket och tar över automationen
- att Gain Match spärras efter en ändring i fönstret

Kvar att mäta i Live:
- om ett XY-drag blir ett Undo-steg med den nya skrivvägen
- att Lives svar inte flyttar panelen under ett långt drag för hand
- att det fungerar med ljudmotorn av
- Rack Macro i både fönstret och panelen
- automation

### Steg 7 · QA

Överlämning med Oxfords prov, prov för wrapperns panel och en kontroll av att Decapitator fortfarande fungerar som i b5: [Spectre-överlämningen](../tests/portable/spectre-transfer-qa-handover.md).

#### QA-körningen, 11 december: godkänd

[QA:s rapport](../tests/portable/spectre-transfer-independent-qa.md) godkände `4944bea` i Live 12.4.16. Alla tolv provområden gick igenom, och kontrollerna av Oxford och Decapitator också.

- **Undo.** Ett långsamt XY-drag i Wavesfactorys fönster gav ett Undo-steg och ett Redo-steg som återställde både frekvens och gain. Samma sak gällde ett drag i wrapperns panel. Det XY-steg som var den öppna frågan blev alltså ett steg, som med direkt VST3 i Live.
- **Panelfelet från steg 0 kom inte tillbaka.** Alla 20 snabba släpp stämde mellan Live, panelen, Wavesfactorys fönster och en oberoende ljudreferens. Panelen följde musen under långa drag.
- **Rack Macro.** 30 släpp i fönstret och 30 i panelen gick alla tillbaka till makrots värde, med samma nivå som b5.
- **Automation.** Att öppna fönstret tog inte över automationen. Ett drag i fönstret eller panelen tog över, och Re-Enable lämnade tillbaka kontrollen. Under uppspelning skrevs ingenting till Live och inget paket sparades.
- **Ny instans, vyläget och fönstret.** En ny instans gav ett Undo-steg. Att fälla ihop panelen lämnade historiken orörd. Inget mörkt lager visades, och **Open plug-in** tog fram fönstret.
- **Gain Match** fungerade med fönstret öppet, och QA:s mätare bekräftade korrigeringarna.
- **Ljudmotorn av, spara med fönstret öppet, Retry och latens** betedde sig som i b5 eller bättre.

QA hittade också ett fel i b5: ett set som sparats ihopfällt efter att en paketpost ångrats öppnades med ett fel vid återställningen och torr signal. Kandidaten har inte den paketposten. [Mätvärdena för alla 160 släpp](../tests/portable/spectre-transfer-release-peaks.csv) finns i en egen fil.
