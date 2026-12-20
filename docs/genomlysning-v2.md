# Genomlysning av M4L Wrappers v2

> Historik från tidigare V2-arbete. [Aktuella beslut](atgardsplan-v2.md) gäller för nya wrappers. Vid laddningsfel öppnas setet igen efter åtgärd. Retry är borttagen.

9 december 2026. Granskningen gäller 2.0-b4, incheckad i `82e8995` och `3c37a12` (merge `b61e6ce`). Den är uppdaterad efter implementationsagentens svar, `overlamning-v2.md`, med rättelser och de fynd därifrån som har bekräftats i koden.

## Sammanfattning

Wrapparna är noggrant verifierade, men stabiliteten vilar delvis på empiriskt framtagna tidsfönster och på flera parallella källor till samma värde. [Max for Live Production Guidelines](https://github.com/Ableton/maxdevtools/blob/main/m4l-production-guidelines/m4l-production-guidelines.md) förespråkar uttrycklig ordning, färdigsignaler och återhållsamhet med interna parameterskrivningar. Den avgörande frågan i flera avsnitt nedan är **vilket värde som ska vinna vid en konflikt**.

De största riskerna, i prioritetsordning:

1. **Nivå och tid i ljudvägen.** Kompensationen ger en nivåspik på upp till +13 dB vid ett steg på Pre, och mätarna jämför in- och utgång utan att ta hänsyn till pluginens latens. Båda inträffar även när pluginen har laddats normalt (avsnitt 1).
2. **En äldre editorändring kan skriva över en nyare Live-ändring** (avsnitt 2).
3. **Felvägarna vid uppstart och Retry kräver schemaläggaren.** Med ljudmotorn av fastnar en enhet med saknad plugin i "Looking for VST3…" (avsnitt 3).
4. **Decapitators SDK-värd** kör `process()` och livscykelanrop på andra trådar än VST3 föreskriver. Den har samtidigt mätbar nytta, och ett beslut kräver en ny jämförelse (avsnitt 4).

**Underlag.** All källkod, patchstrukturen i `devices/*/device.maxpat`, verifieringsdokumenten, Ableton-guiden och Max-referenserna som följer med Live 12 (Max 9.1.5) och Live 13 beta (Max 9.2.1). Implementationsagentens nya fynd har kontrollerats mot koden och, för kompensationsspiken, räknats om. Enheterna kördes inte under granskningen. Påståenden om körbeteende bygger på koden, projektets mätprotokoll och dokumentationen.

**Status 10 december.** 2.0-b5 innehåller de snabba rättningarna: träffytor för Gain Match, lägsta versioner, plattformsflaggor, varningsrutans storlek, storleksgräns för sparat pluginpaket, och att Rack Macro-styrda parametrar återförs till Lives värde. Live-proven bekräftade avsnitt 2: efter ett drag i pluginfönstret i Oxford och Spectre gick det inte att ångra tillbaka till startvärdet, och Undo-menyn fylldes av ändringar i enheten. Beteendet fanns redan i b4. Det är dokumenterat som en känd begränsning och hör till piloten. [Verifiering av 2.0-b5](../tests/portable/verification.md#20-b5-release-candidate)

**Huvudslutsats.** Ja, wrapparna är överbyggda, och flera av de bekräftade felen uppstår just *därför* att samma värde har flera vägar eller flera ägare. Den mest hållbara vägen framåt är att förenkla grunden enligt [målarkitekturen nedan](#målarkitektur-raka-rör) och lösa felen genom att ta bort lager, inte genom att lägga till fler.

---

## Målarkitektur: raka rör

Det här avsnittet beskriver hur wrapparna bör fungera, utan att man behöver kunna koden.

### Varför det har blivit komplicerat

En wrapper har tre parter som alla vill ha ett ord med i laget: **Live** (reglagen, automationen, Undo och det sparade setet), **Max** (som laddar och kör pluginen) och **pluginen själv** (med sitt eget fönster och sitt eget interna tillstånd). Varje gång dessa har varit oense om ett värde, eller om *när* något har hänt, har vi lagt till en mekanism som håller reda på det: en kö, en timer, en spegling, en kontrollmätning. Var för sig löste de ett verkligt problem. Tillsammans har de blivit så många att de börjar krocka med varandra. Ett exempel: en ändring som gjordes i pluginfönstret kan skrivas till Live först efter att en nyare ändring redan har kommit, och då vinner det gamla värdet.

En stor del av dessa mekanismer infördes för Decapitator. Soundtoys AutoGain ändrar en nivå inne i pluginen utan att berätta det för omvärlden, och då måste wrappern gissa. Det är ett verkligt problem, men det gäller **bara Decapitator**. Oxford och Spectre har inget motsvarande. Ändå har lösningarna hamnat i den gemensamma grunden som alla tre delar.

### Grundprincipen

**Varje värde har en ägare, och varje ändring har en väg.**

1. **Reglagen ägs av Live.** Allt som syns som ett reglage i Live, och som kan automatiseras eller mappas, har sitt sanna värde i Live. Ändrar du ett reglage i wrappern går värdet raka vägen till pluginen. Ändrar du något i pluginens eget fönster går värdet raka vägen tillbaka till Lives reglage, som en vanlig ändring. Det finns ingen extra kö, ingen fördröjd efterskrivning och ingen parallell kopia.
2. **Resten av pluginens tillstånd ligger i ett sparat paket.** Pluginen har inställningar som inte syns som reglage. De sparas som ett helt paket i setet. Paketet fångas vid ett fåtal tydliga tillfällen, inte vid varje musrörelse. När setet öppnas läses paketet in först, och därefter får Lives reglage bestämma.
3. **Laddningen är en rak kedja.** Leta upp pluginen, läs in paketet, klart eller fel. Varje steg startar när det förra har svarat, inte efter en viss tid. Retry kör samma kedja igen. Det gör att wrappern beter sig likadant oavsett om datorn är långsam, om ljudmotorn är av eller om en licensdialog dyker upp.
4. **Ljudet har en väg.** Pre Gain, pluginen och Post Gain med kompensation i en följd. När pluginen saknas passerar den oförändrade signalen förbi.

### Vad det ger

- **Undo blir förutsägbart.** Ableton varnar för att interna skrivningar till reglage fyller Undo-historiken. När bara användarens egna ändringar skrivs till Live, ger varje gest ett steg att ångra.
- **Färre fel som beror på timing.** Utan köer och timers finns det inget "gammalt värde som kommer fram för sent".
- **Mindre att testa.** Ett beteende per sak i stället för flera vägar som måste stämma överens.
- **Lättare att bygga nästa wrapper.** En ny plugin följer samma mönster från början.

### Decapitator som undantag

Decapitators AutoGain-hantering och den egna pluginvärden ska ligga **i Decapitator**, som tydligt avgränsade tillägg ovanpå grunden. Grunden ska inte formas efter dem. Om ett tillägg inte klarar sig utan att grunden blir krångligare för alla, är det ett tecken på att tillägget behöver göras om, inte grunden.

### Det som måste bevisas

Varje lager som tas bort ska klara de fall som en gång motiverade det: de set som tidigare gav fel, ljudet från första samplet, Undo och Redo, Retry, och redigering med ljudmotorn avstängd. Den osäkra punkten i förväg är om en ändring i pluginfönstret, skickad till Live som en vanlig ändring, ger ett Undo-steg per gest eller ett per liten rörelse. Det mäts i första steget.

---

## 1. Nivå och tid i ljudvägen

### Kompensationen ger en nivåspik vid steg på Pre

Pre och kompensationen rampas i två separata gen~-steg, var och en linjärt i amplitud under 5 ms. Målvärdena stämmer i dB, men produkten gör det inte under rampen. Halvvägs i ett steg från 0 till +24 dB är faktorerna 8,42 och 0,532, vilket ger 4,48 gånger, alltså +13,0 dB, i stället för 1. Beräknade toppar vid 96 kHz med transparent kedja, noll latens, Post 0 och kompensationen på:

| Steg på Pre | Beräknad topp |
|---|---:|
| 0 → +6 dB | +1,02 dB |
| 0 → +12 dB | +3,85 dB |
| 0 → +24 dB | +13,02 dB |
| −24 → +24 dB | +36,03 dB |

Post-rampen står dessutom still medan signalen går torrt (`left > 0 && wet != 0` i `host/portable_audio.py`), medan Pre fortsätter. Har Pre hunnit till +12 dB kan första bearbetade samplet få nästan hela steget. `tests/portable/gain.py` förväntar sig i dag pausen. Med latens hamnar kompensationen dessutom tidigare än den signal den ska kompensera.

**Förslag:** använd en gemensam kurva för Pre och inversen av samma kurva, fördröjd med pluginens latens, som kompensation. Låt manuell Post vara oberoende, som i dag. Låt båda nå sina mål även när signalen går torrt. Mät varje sample vid 0, 60, 64 och 110 samples latens.

### Mätarna jämför in- och utgång utan tidsjustering

Mätarens ingångar kopplas direkt från `plugin~` i `host/portable_audio.py`, medan utgångssidan har gått genom pluginen. Med latens jämförs alltså olika material. För LUFS och RMS över tre sekunder är felet litet. För Peak Match kan det bli stort: en topp nära fönstrets slut kommer bara med på ingångssidan. I implementationsagentens beräkning med 110 samples latens satte Decapitator Post till **+24 dB**, medan tidsjusterade fönster gav 0 dB. Spectre har också lägen med latens.

**Förslag:** fördröj mätarens kopia av ingången med rapporterad latens och kassera fönstret när latensen ändras.

### Hårda byten mellan torrt och bearbetat

```python
# host/portable_audio.py, rad 87–88
    elif post:
        code += "out1 = wet ? in3 * value : in1;\nout2 = wet ? in4 * value : in2;"
```

Delta-varianten (rad 77–78) växlar lika hårt. `wet` byts momentant vid ready, fail och Retry, och vid `nativeFailure` efter en DSP-omstart. Den torra grenen är ofördröjd medan den bearbetade har pluginens latens, och device-latensen ändras samtidigt mellan 0 och N. Guidelines checklista kräver "no unintended audio clicks" och "plays in sync".

**Förslag:** gör en kort övertoning i samma gen~. Den behöver en **egen** fördröjning av den råa ingången. `dryDelay` kan inte återanvändas, eftersom Delta-referensen tas efter Pre och skulle ändra nivån.

### Tre olika signaler kallas torra

- **Saknad plugin** går förbi både Pre och Post och återger rå stereo med oförändrad nivå. Det är rätt.
- **Delta-referensen** i `dryDelay` tas efter Pre.
- **Ett internt processfel i SDK-värden** kopierar ingången efter Pre till utgången, medan Post och kompensation fortfarande verkar. Med Pre och Post på +12 dB blir resultatet +12 dB med kompensationen på och +24 dB med den av. Den yttre signalvägen behöver få veta när ett block är ogiltigt.

## 2. En äldre editorändring kan skriva över Live

`edited()` lägger editorvärden i `pendingEditorValues`, och `flushEditorValues()` i `shared/editor-state.js` skriver dem senare till Live via `api.set("value")`. Funktionen jämför bara mot Lives nuvarande värde. Kommer en nyare ändring till samma parameter innan dess, från Live, automation eller ett macro, skriver den tillbaka det äldre värdet. Implementationsagentens simulering:

| Parameter | Nyare värde | Fördröjt skrivförsök |
|---|---:|---:|
| Oxford Effect | 75 % | 25 % |
| Spectre Band 1 Gain | +9 dB | +3 dB |
| Decapitator Drive | 7,5 | 2,5 |

Koden hoppar bara över parametrar med `automation_state === 1`. Den kontrollerar inte `is_enabled`, så även parametrar som styrs av ett Rack Macro skrivs. [DeviceParameter](https://docs.cycling74.com/apiref/lom/deviceparameter/) skiljer på de två tillstånden.

**Förslag:** låt en nyare Live-ändring ogiltigförklara väntande värde för samma parameter, och hoppa över parametrar med `is_enabled = 0`. Behåll LiveAPI-speglingen bara där provet med avstängd ljudmotor visar att den behövs.

Undo-proven täcker paneldrag och automationsuppspelning. Det finns inget fullständigt prov på ett **drag i leverantörens pluginfönster**, där varje `performEdit` kan bli ett eget Undo-steg. Guidelines checklista: "Live's undo menu is never 'flooded'".

## 3. Uppstart, Retry och felvägar

**Guidelines, *Initialization*:** "The fix for this is usually **not** to use time- or stack-based objects like `[delay]` or `[deferlow]`… time-sensitive operations… are not executed when Live's audio engine is off."

Redigering utan ljudenhet är en fungerande funktion och ska behållas. Med *No Device* har både Spectre, Oxford och Decapitator sparats med leverantörens fönster öppet och lästs tillbaka korrekt. Lösningen leder dock bara den lyckade vägen genom `deferlow` (`uiQueueStartup`). Felvägarna kör fortfarande på `Task`:

```js
// host/adapter.js, rad 175–178
function inspect() {
    const id = loadedName();
    if (!id && ++attempts < 12) { inspectTask.schedule(250); return; }
    if (!id) { fail("Install the VST3 in a standard VST3 folder so Max can find it."); return; }
```

Med ljudmotorn av ger koden följande. Implementationsagenten har bekräftat det i simulering: alla tre enheterna blev kvar i `discovering` utan `loaderror`.

- **Saknad plugin** löser aldrig ut `fail()`. `hostStep("inspect")` körs bara en gång, och 12×250 ms-pollningen kräver schemaläggaren. `loadTimeout` (15 s) och `warningTask` (650 ms) är också `Task`. Följden blir "Looking for VST3…" för evigt, utan varning.
- **Retry** schemalägger själva uppslaget med `retrySearch.schedule(50)` i `shared/missing-plugin.js` och hamnar därför i samma läge. Det finns inget stöd för väntan på 50 ms före uppslaget eller för en sekunds spärr av Retry-panelen.

Med ljudet på uppstår motsatt problem vid tunga set:

- `loadTimeout` på 15 s kan slå till medan Live fortfarande laddar, till exempel vid en iLok- eller licensdialog. Då köas en felvarning.
- När `ready` kommer senare tar `clear()` bort posten, men bara om `flush` inte redan har visat dialogen. Utfallet beror på timing.
- Pollningen på 3 s räknar avfyrade ticks, inte faktisk tid.

Om `plug_vst3` är synkron behövs ingen pollning. Om den är asynkron föreskriver guidelines att man väntar på objektets egen färdigsignal. En vända genom `deferlow` bekräftar varken ett färdigt pluginuppslag eller ett bearbetat ljudblock. Hoppet `live.thisdevice → deferlow → initialized` bör utredas separat. [Live API](https://docs.cycling74.com/userguide/m4l/live_api_overview/) har egna skäl att låta en notifiering bli klar innan man skriver.

**Förslag:** låt Retry börja direkt och behåll `loadTicket` som skydd mot gamla svar. Ingen felväg ska kräva schemaläggaren. Skilj beslutet om fel från tidpunkten då flera varningar visas ihop. Den samlade engelska varningen, torrsignalen och varje instans egna inställningar ska vara kvar, men varningen behöver inte vara modal.

**Varningskön** i `shared/missing-plugin.js` använder numeriska Live-ID:n för både set och avsändare i en delad Dict. Live API garanterar ID:n inom en enhet. Prova snabba setbyten, identiska spårnamn och flera instanser på samma spår.

## 4. Decapitators egen VST3-värd (`m4ldecapitator~`)

### Nyttan är mätbar

Den tidigare formuleringen att värden "rättar ett fall där Lives egen VST3-hantering har samma fel" var missvisande. Mätt mot en parallell torrkanal i samma körning ligger SDK-värden rätt där direkt VST3 i Live ligger fel:

- Export 44,1 → 96 kHz: fyra exporter i Live 12.4.16 gav 95 av 95 impulser rätt, även på sample noll. Live rapporterade 62 → 110 → 62.
- Fysiskt frekvensbyte till 96 kHz under uppspelning: direktpluginen låg 48 samples efter torrkanalen på tre av tre impulser. SDK-värden låg rätt.
- När ny latens rapporterades i en uppskjuten callback låg de första två impulserna 48 samples sent. Att flytta hela förloppet till `qelem` riskerar därför att återinföra felet.

AGENTS-regeln säger att latensen ska verifieras mot samma VST3 direkt i Live. Om målet är paritet med direkt VST3 eller korrekthet mot torrsignalen är ett produktbeslut.

**Förslag:** innan värden ersätts, kör portabel v2 med `vst~`, SDK-värden, direkt VST3 och torrsignal i samma körning. Det äldre försöket saknade samtidig torrreferens och räcker inte för slutsatsen.

### Trådmodellen

Enligt VST3-SDK:t (`ivstaudioprocessor.h`, `ivstcomponent.h`) ska `setupProcessing` och `setActive` anropas på UI-tråden, `setProcessing` på valfri av de två och `process()` på bearbetningstråden. Koden gör annorlunda:

- `dsp()` kör `prepare()` från `dsp64`. Huvudtråden kontrolleras först efter `prepare()`, och det är inte visat vilken tråd som kör varje omställning. **Logga det på väg in.**
- `set()` anropar `process()` från huvudtråden innan enheten är redo:

```cpp
// devices/decapitator/native/external.mm, rad 91–95
    // Reconcile controller-dependent parameters in order before enabling wet audio.
    if(!c.ready) {
        std::lock_guard lock(c.lifecycle);
        if(c.vector>0)c.engine->process(nullptr,nullptr,c.vector);
    }
```

Syftet är begripligt: Drive, Punish och AutoGain måste få effekt i ordning, och `Engine.h` behåller bara sista värdet per parameter till nästa block. Ordningen kan ändå bevaras på ljudtråden. Ett alternativ är att lägga ändringarna på stigande sample-offset i samma block. Ett annat är att köra några avstämningsblock på ljudtråden medan signalen fortfarande går torrt, vilket den redan gör före ready.

- `dsp()` skriver patcherns `latency`-attribut medan Live bygger ljudgrafen. Attributet är [dokumenterat](https://docs.cycling74.com/reference/patcher/), men inte tidpunkten då Live tar emot en skrivning inifrån `dsp64`. Det fungerar enligt mätningarna.

### Kostnad och distribution

- `perform` tar `try_lock`. När huvudtråden håller låset, eller `process()` misslyckas, går signalen ofördröjd medan Live kompenserar för rapporterad latens. Det ger ett hopp och ett klick.
- Varje instans har en extra, avstängd `vst~` med en andra Decapitator, cirka 21 MiB styck efter den första. Den behölls efter att Live hängde när Max frigjorde en VST-instans vid ett varmt setbyte. Händelsen visar inte att varje instans måste behållas för alltid.
- `build.py` väljer värd efter byggmaskinens plattform (`sys.platform`). Samma filnamn, "Decapitator Wrapper V2", kan därför vara två olika enheter. macOS-filen innehåller ett macOS-only-external men anger `platform_compatibility = 0` (All). Det strider mot *OS Compatibility*. Ett saknat external kan dessutom slå ut Retry för saknad VST3. Sätt flaggan per verifierad byggvariant och skeppa varianterna under olika namn.

## 5. Plugintillståndet och vilket värde som vinner

Tillståndet hålls på flera ställen:

- Live-parametrarna (`live.dial` m.fl.).
- `bankState`, en base64-`.vstpreset` i en `pattr`-blob.
- `vst~`-instansens interna tillstånd.
- Probvärden (0,25/0,75) som skrivs tillfälligt för att avgöra om `read` lyckades. De sparas inte.
- Decapitators `trimOrigin`.

**Oxford och Spectre följer redan huvudprincipen.** När banken har lästs in skickar styrenheterna tillbaka 8 respektive 39 värden från Live, så att en nyare Live-ändring vinner över en äldre bank. Banken i `pattr` behövs för att ett set ska kunna sparas om medan pluginen saknas och ska finnas kvar.

**Probvärdena.** [vst~ read](https://docs.cycling74.com/reference/vst~/) ger ingen dokumenterad bekräftelse. Proben förutsätter att pluginen accepterar 0,25/0,75 inom 0,01, och en kvantiserad parameter skulle ge ett falskt "could not restore". I den alternativa Decapitator-versionen med `vst~` jämförs först sparade data och proben används vid avvikelse, eftersom markörens värde kom tillbaka med *No Device* trots korrekt komponentdata. Prova likvärdiga och skadade banker innan de två kontrollerna slås ihop.

**Bankexport under drag.** I Spectre och Decapitator går varje paneldrag via `param()` till `snapshotSoon()`. Varje `deferlow`-varv skriver då en preset till disk med `vst~ write`, läser filen, base64-kodar den och skickar resultatet som symbol. Det finns inget starkt skäl till detta för ändringar som Live redan kan återskapa. **Separera `flushEditorValues()` från `snapshot` först.** De ligger i samma funktion, och ett borttaget anrop kan annars slå ut sparning av editorvärden med avstängd ljudmotor. Spara internt tillstånd även när användaren trycker Spara med editorn öppen, och prova med två presets som skiljer sig i en oexponerad inställning.

**Symbolstorlek.** De verkliga bankerna är cirka 1–1,2 kB, så minnestillväxten i symboltabellen är liten. Den tidigare uppskattningen på hundratals kB per bank byggde på ett Node-test och var fel. I stället finns en gräns: [Max dokumenterar](https://docs.cycling74.com/userguide/strings/) högst 32 767 tecken per symbol, vilket efter `preset1_` och base64 ger cirka 24 kB bankdata. `encode()` och `snapshot()` saknar längdkontroll. En större bank ska ge en engelsk felstatus i stället för att sparas felaktigt.

### Decapitators OutputTrim är ett avgränsat undantag

Med AutoGain på räknar Soundtoys om trimmet efter ett bearbetat block utan att rapportera det. Att skriva tillbaka Live-värdet höjde ljudet 3,50 dB. Två fel i riktiga set behöver hållas isär:

1. **Ny Drive och för gammal automatisk trim, +3,50 dB.** Löst: banken återställs, AutoGain tillämpas, Drive och Punish stäms av, och Live-värdet för OutputTrim hoppas över när AutoGain är på. Att skriva tillbaka alla exponerade värden ovillkorligt skulle återinföra felet.
2. **Ny manuell trim medan AutoGain är på, −6,80 dB.** Vid sparning cirka 20 ms efter ändringen innehöll Live det nya värdet och banken gamla data. Sedan b3 ersätts den tidigare väntan på 150 ms av `bankTurn` via `deferlow`, men UI-kön ger ingen kvittens på att processorn har tagit emot ändringen. Fallet behöver mätas om i b4.

**`trimOrigin`** fyller en verklig lucka: efter att AutoGain har slagits av och Drive ändrats igen räcker inte slutlig Drive för att räkna ut kvarvarande nivå. Det tidigare förslaget att ta en bank när AutoGain slås av löser inte fall 2. Ett möjligt alternativ till talkodningen: kontrollern rapporterar rätt trim efter ett bearbetat block, så trimmet kan läsas efter det blocket när AutoGain slås av och skrivas till Lives OutputTrim. Det är ett försök med egna Undo-frågor, inget färdigt förslag.

`trimOrigin` använder läget **Visible** (`parameter_invisible: 3`) med `parameter_visible_undoable: 0` och `parameter_mappable: 0`. Det är det dokumenterade sättet att lagra ett värde utan Undo-steg, vilket Stored Only inte klarar. Kvar är att Push och andra kontrollytor kan se värdet "Trim source". Kontrollera om det syns på Push.

## 6. Paneler, fönster och återställning

- **Separata Pre och Post ska behållas.** Försök att länka dem i Live gav trasig Undo och Redo. Post är nu en fristående Live-parameter och kompensationen beräknas i ljudvägen. Rättelsen i avsnitt 1 ska bevara den uppdelningen.
- **De genomskinliga Live-reglagen** löste ett verkligt mappningsfel, men Decapitators Drive är ritad 68 px bred medan dess `live.dial` täcker 32 × 28 px i mitten och kanten har en egen JS-gest. Ge hela ratten samma Live-kontroll. Spectres XY-gest är äkta och kan vara kvar.
- **Spectres Input Compensation** (`param33`) har en Live-parameter men ingen presentationsyta över kedjesymbolen, så den går inte att mappa från panelen.
- **Gain Match-knapparna** i Oxford och Decapitator sitter 13,5 px för långt åt höger: `live.text` på x 609,5 respektive 797,5, medan meter-ui ritar knappen på 596 respektive 784. Ett klick i vänstra delen kan hamna på mätarens återställning. Spectre ligger rätt. Halvpixelvärdena bryter dessutom mot guidelines krav på hela pixlar.
- **Varningslagret** har olika bredd i Patching och Presentation: 630/656 px i Oxford, 922/948 i Spectre och 818/844 i Decapitator. Kompaktläget ändrar bara Presentation.
- **Stängning av pluginfönstret upptäcks genom pollning.** `checkEditorWindow` frågar fönsterrektangeln var 250 ms och antar att leverantören återställer storleken vid stängning. Med en oförändrad giltig rektangel rapporterade Oxford och Spectre öppet och sedan stängt medan fönstret stod kvar. Eftersom `editorShowing` styr om `edited()` uppdaterar Live kan en ny öppning föra tillbaka gamla värden. Låt geometrin bara styra visningen.
- **Presetbyte.** [live.thisdevice](https://docs.cycling74.com/reference/live.thisdevice/) kan banga igen vid presetbyte. I läget `ready` gav en ny bank följd av `initialized()` ingen bankladdning i någon av styrenheterna. Prova A → B → A med identiska synliga värden och olika internt tillstånd.
- **Fönster och fullskärm.** Den inbyggda editorn är ett vanligt `NSWindow` i Max-processen, och startvarningen är en modal `dialog`. Guidelines *Pop-out Windows* varnar för att icke-flytande fönster tar Live ur fullskärmsläge. Prova båda i fullskärm.

## 7. Struktur som ökar skörheten

- **Egen `.amxd`-packare** (`freeze()` i `build.py`, och `iLaX`-poster för `.mxo` i `devices/decapitator/native/package.py`). Containerformatet är inte dokumenterat. Det ger reproducerbara byggen, men ingen grind fångar en formatändring i Max. Jämför mot [Max Freeze](https://docs.cycling74.com/userguide/m4l/live_freezing/) och öppna slutfilen utan projektmappar i sökvägen.
- **Kodfiler som klistras ihop.** Kontroller och `shared/*.js` blir en enda `v8.codebox` med implicita globala variabler över filgränserna: `phase`, `queue`, `key`, `editorShowing`, `pointerControls`, och `pluginEditorMessage`, som byggsteget skriver över. Behåll meddelandenamnet `openPlugin`, eftersom `v8.codebox` själv hanterar `open`.
- **Spectres två parameterlistor** på 39 rader, en i `controller.js` och en i `device.json`, hålls bara ihop av index. Ett namnfel ger tyst fel beteende.

## 8. Avvikelser från checklistan

- **Lägsta version saknas.** `minimum_live_version` och `minimum_max_version` är tomma, men koden kräver `v8.codebox`/`v8ui`, alltså Max 9. Med Max 8 laddas enheten utan JS, utan varning och med död panel. Patcherna är sparade med Max 9.2.1 från Live 13 beta, medan Live 12.4 använder 9.1.5.
- **Push 3 Standalone** saknar `vst~`. Det är väntat för en VST3-wrapper men bör anges.
- **Delta Listen** är `Hidden` i Oxford och nollställs vid laddning, medan Spectre och Decapitator har gjorts automatiserbara. I kompakt vy syns det inte att Delta är aktiv i Decapitator och Spectre.
- **Modulationsläge.** 29 parametrar har uttryckligen 0 och 39 saknar värde. Guidelines föreslår Bipolar för float och Absolute för int. Bedöm latenspåverkande Quality och lyssningsläget Delta separat.
- **Färger och typsnitt följer inte Lives teman.** Arial och hårdkodade gråtoner används i överlägget, kompensationsetiketten och `showCompensationState`. Mätarna gör rätt via `max.getcolor`.
- **Breddblink vid laddning.** `devicewidth` är 948/844/656 px, medan ett set sparat i kompakt läge laddas fullbrett och sedan krymper.
- **Mätarna räknar bara när transporten går**, vilket gör Gain Match oanvändbar vid medhörning. Testerna visar inget behov av att utesluta medhörning.
- **Mappningar** behöver provas genom att ett helt rack sparas och öppnas igen i stabila Live 12. Det senaste mappningsprovet gjordes i Live 13 beta.

## Det som fungerar bra

- Stabila Long Names och separata V2-filnamn, så som guidelines rekommenderar under *Updates*.
- `live.*`-objekt för allt som ska automatiseras, och genomskinliga Live-reglag som gör panelerna mappningsbara.
- Fristående Post Gain med kompensation i ljudvägen, vilket gav korrekt Undo och Redo.
- Epoch- och revisionsmärkta mätpaket för Gain Match.
- Redigering och sparning med ljudmotorn avstängd.
- Mycket grundliga mätningar av latens, CPU och återställning mot direkt VST3 och torrsignal.

## Föreslagen ordning

Ordningen utgår från [målarkitekturen](#målarkitektur-raka-rör). De bekräftade felen löses i första hand genom att ta bort lager. Grunden byggs i Oxford och Spectre, och Decapitator kommer sist.

1. **Pilot i Oxford enligt grundprincipen.** Låt reglagen gå raka vägen till pluginen och ändringar i pluginfönstret gå raka vägen tillbaka till Lives reglage. Ta bort den extra kön för editorvärden, LiveAPI-speglingen, fönsterstatusen som styr hur värden hanteras, och bankexporten under drag. Felet där ett gammalt editorvärde skriver över ett nyare (avsnitt 2) och problemen med fönsterdetekteringen (avsnitt 6) ska då försvinna. Mät Undo per gest, sparning med fönstret öppet och redigering med ljudmotorn av.
2. **Ett enda gain-steg.** Räkna kompensationen ur Pre Gain i stället för att låta två ramper gå var för sig, och låt mätarna jämföra in- och utgång vid samma tidpunkt. Det löser nivåspiken och felet i Peak Match (avsnitt 1). Lägg in en kort övertoning vid byte mellan torrt och bearbetat i samma steg.
3. **Laddning och Retry som en rak kedja utan timers** (avsnitt 3).
4. **Överför grunden till Spectre.** Samla parametrarna i en lista och låt koden delas som moduler i stället för globala variabler (avsnitt 7).
5. **Decapitator ovanpå grunden.** Bygg om Decapitator på samma grund och lägg AutoGain-hanteringen (`trimOrigin` och regeln om OutputTrim) som ett avgränsat tillägg i Decapitator (avsnitt 5).
6. **Beslut om Decapitators egen pluginvärd.** Kör fyrvägsjämförelsen mot direkt VST3 och torrsignal. Behålls värden: logga trådarna och flytta `process()` till ljudtråden (avsnitt 4).
7. **Polering.** Lägsta version, plattformsflaggor, träffytor för Gain Match, en verifieringsmekanism för inläsning och övriga checklistepunkter (avsnitt 5, 6 och 8).

Om en enklare implementation klarar de set som tidigare gav fel, första samplet, Undo och Retry, bör den väljas.

## Referenser

- [Max for Live Production Guidelines](https://github.com/Ableton/maxdevtools/blob/main/m4l-production-guidelines/m4l-production-guidelines.md)
- [Max for Live – Live 12 Manual](https://www.ableton.com/en/live-manual/12/max-for-live/)
- [Creating Max for Live Devices](https://docs.cycling74.com/userguide/m4l/live_creatingdevices/)
- [Live API Overview](https://docs.cycling74.com/userguide/m4l/live_api_overview/)
- [Live Object Model – DeviceParameter](https://docs.cycling74.com/apiref/lom/deviceparameter/)
- [Automation](https://docs.cycling74.com/userguide/m4l/live_automation/)
- [vst~ Reference](https://docs.cycling74.com/reference/vst~/)
- [Max Freeze](https://docs.cycling74.com/userguide/m4l/live_freezing/)
