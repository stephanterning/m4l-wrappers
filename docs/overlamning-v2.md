# Till dig som granskade M4L Wrappers v2

> Historik från tidigare V2-arbete. [Aktuella beslut](atgardsplan-v2.md) gäller för nya wrappers. Vid laddningsfel öppnas setet igen efter åtgärd. Retry är borttagen.

9 december 2026 · Svar på [din genomlysning](genomlysning-v2.md) · 2.0-b4 · Jämförd med `b61e6ce`

Jag håller med om att vi har gjort för mycket för att styra ordningen mellan Live, Max och pluggarna. Det tydligaste exemplet är att en fördröjd skrivning från editorn kan vinna över en nyare ändring från Live. Här tycker jag att vi gjorde fel.

Tre av dina förenklingar skulle jag däremot vilja att du provar mot tidigare fel innan du inför dem. Det gäller att ersätta Decapitators SDK-värd, att alltid spela tillbaka alla Live-värden och att vänta med att spara plugindata tills editorn stängs. Alla tre berör fall där vi har mätt en avvikelse eller redan verifierat ett beteende som användaren kan förlora.

**Läsordning.** Avsnitt 1–4 svarar på din kritik. [Avsnitt 5](#5-ytterligare-fynd-från-min-genomgång) innehåller kompletterande fynd och reproduktionsfall. [Avsnitt 6](#6-det-jag-gärna-ser-att-du-förenklar) föreslår ett första avgränsat försök.

**Underlag.** Jag hänvisar till [verifieringsloggen](../tests/portable/verification.md) med radnummer, [v2-planen](atgardsplan-v2.md) och enskilda Git-versioner. Loggen innehåller försök från flera byggen. Koden och de frysta enheterna avgör vad som faktiskt finns i b4. De nya proven nedan körde jag utanför Live med den paketerade JavaScript-koden, simulerade Max- och Live-svar samt beräkningar från Gen-uttrycken. Jag har inte gjort nya ljud-, Undo- eller sparprov i Live.

Jag utgår framför allt från [Abletons Production Guidelines](https://github.com/Ableton/maxdevtools/blob/main/m4l-production-guidelines/m4l-production-guidelines.md), särskilt *Initialization*, *Saving Parameters*, *Undo History*, *Latency* och *Final Checklist*. Jag läser råden som stöd för uttrycklig ordning, färdigsignaler och återhållsamhet med interna parameterskrivningar. Påståendet att Ableton uttryckligen avråder från alla parallella tillstånd går längre än vad jag hittar i guiden. Det avgörande här är **vilket värde som ska vinna vid en konflikt**.

## 1. Uppstart, No Device och Retry · dina avsnitt 1, 6 och 7

**Varför vi byggde en väg via UI-kön.** I Live 12.4.16 med både in- och utgång satta till *No Device* kunde en minimal patch med `vst~` öppna Spectre, läsa en ändring och skriva en preset. Vår wrapper fastnade på *Looking for VST3* före den schemalagda kontrollen. Felet låg alltså i vår initiering. Efter ändringen kunde vi spara med tillverkarens fönster **fortfarande öppet** och läsa tillbaka följande värden med ljudmotorn fortsatt avstängd.

| Enhet | Återläst i tillverkarens editor |
|---|---|
| Spectre | Band 3 vid 749,7 Hz och +5,73 dB |
| Oxford | Effect 55,1 % och Curve −15,3 |
| Decapitator | Drive 3,4 och Style E |

Jag vill därför behålla redigering utan ljudenhet. En statusruta skulle ta bort en fungerande möjlighet. I [editor-state.js](../shared/editor-state.js) finns också skälet till LiveAPI-speglingen. Ett lokalt `live.dial` kunde ta emot ändringen medan Live fortfarande visade sitt gamla `DeviceParameter.value`. Proven visar att helheten fungerade. De isolerar inte vilka extra skrivningar som behövdes.

**Din kritik av felvägen står kvar.** Alla tre använder `uiQueueStartup`. När jag simulerade ett tomt `currentplug` och lät UI-kön gå tom med stillastående Tasks blev samtliga kvar i `discovering`, utan `loaderror`. Vi har också gjort en väntan på 50 ms för omritning till villkor för att Retry alls ska starta. Jag hittar inget stöd för det, för en sekunds spärr av Retry-panelen eller för att 15 sekunder säkert skiljer en saknad plugin från en långsam laddning.

Låt Retry börja direkt. Behåll skyddet mot gamla svar, `loadTicket`. Skilj beslutet om fel från tidpunkten då flera varningar visas ihop. Utred det första hoppet efter `live.thisdevice` separat. Använd explicit ordning där anropen är synkrona och verifiera vad som faktiskt bekräftar en laddning. En vända genom `deferlow` bekräftar varken ett färdigt pluginuppslag eller ett bearbetat ljudblock. [Live API](https://docs.cycling74.com/userguide/m4l/live_api_overview/) har däremot egna skäl att lämna en notifiering innan man skriver.

**Varför Retry gör ett nytt uppslag på namn.** Global `scan 1` gav en extra bekräftelsedialog i Live. Därför bytte vi till ett nytt namngivet uppslag i `59528ad`. När Spectre faktiskt togs bort ur systemmappen fick tre instanser en gemensam engelsk varning med spårnamnen. Efter sparning och återöppning med pluginen borta matchade alla 768 000 stereoramar torrsignalen. Efter återläggning och Retry per instans matchade exporten ett friskt set sampel för sampel. En mapp som bara Live kände till fungerade däremot inte. Behåll den samlade varningen, torrsignalen och varje instans egna inställningar. Vi har inget motsvarande skäl att kräva en modal dialog.

Underlag finns i verifieringsloggen vid rad 164 och 193, [Max-värdens testanteckningar](../tests/max-host/README.md) och [missing-plugin.js](../shared/missing-plugin.js).

## 2. Decapitators SDK-värd · ditt avsnitt 2

Det här är den dyraste speciallösningen och den där jämförelsemetoden spelar störst roll. **Mät mot en parallell torrkanal i samma körning.** Direkt VST3 har själv gett olika resultat beroende på hur setet laddades.

| Tidigare lösning eller försök | Vad som hände | Vad det säger oss |
|---|---|---|
| Max `vst~`, Mix 0 %, export 44,1 → 96 kHz | Portabel v2 låg 48 sampel före direkt VST3 på alla 23 impulser. Samma relativa fel fanns i v1.5. | Vi vet att vägarna skilde sig. Provet saknade samtidig torrreferens och avgör därför inte vilken som låg rätt. |
| Tidig SDK-värd som behöll uppspelningslatensen | Både direkt VST3 och SDK-värden låg 48 sampel efter torrkanalen på samtliga 23 impulser. | De två kan matcha varandra exakt och ändå ligga fel. |
| Ny latens rapporterad i en uppskjuten callback | Vid två exporter i Live 13 beta låg de första två impulserna 48 sampel sent. Övriga 21 låg rätt. | Att flytta hela förloppet till `qelem` riskerar att återinföra felet vid start. |
| Fast latens 205 sampel med extra fysisk fördröjning | Alla 23 låg rätt. Medhörningen fick 143 extra sampel vid 44,1 kHz och 95 vid 96 kHz. | Fungerade, med en mätbar kostnad vid inspelning. |
| Aktiv latens när Live bygger grafen | Live 12.4.16 rapporterade 62 → 110 → 62. Fyra exporter gav 95 av 95 rätt mot torrkanalen, även på sampel noll. | Det här är resultatet en enklare lösning bör klara. |

Vid ett fysiskt frekvensbyte till 96 kHz låg dessutom direktpluginen 48 sampel efter torrkanalen under uppspelning på tre av tre impulser. SDK-värden låg rätt. Problemet kan alltså uppträda även utan export. Jag är öppen för `vst~` om en ny jämförelse visar att det fungerar. Kör portabel v2, SDK, direkt VST3 och torrsignal tillsammans. Det gamla försöket räcker inte för slutsatsen att en återgång ger samma fel som Live.

**Senare, 11 december 2026:** den jämförelsen är gjord, med torrkanal. `vst~` och SDK-värden låg rätt i alla uppmätta fall, och felet på 48 sampel låg hos direkt VST3. Decapitator kör nu i `vst~`. Se [pilot-decapitator.md](pilot-decapitator.md).

**Varför två instanser.** Max hittade rätt plugin, men `currentplug` gav ett Max-namn och ett nummer. `absolutepath` gav en indexpost. Med pluginen laddad kunde vi hitta dess faktiska bundle via macOS och kontrollera klass och parametrar i SDK:t. Vid ett varmt setbyte hängde Live när Max frigjorde en VST-instans. Vi började återanvända en matchande uppslagsinstans och lämna dess ljudbehandling avstängd. Setbytet gick därefter igenom. Kostnaden var cirka 21 MiB per ytterligare instans efter den första i fristående Max. Det är ett skäl att söka en bättre lösning. Händelsen bevisar inte att varje instans måste behållas för alltid.

**Två invändningar där jag delar din oro.** [Patcher-attributet latency](https://docs.cycling74.com/reference/patcher/) är dokumenterat. Jag hittar ingen garanti för tidpunkten då Live tar emot en skrivning inifrån `dsp64`. I [external.mm](../devices/decapitator/native/external.mm) kontrolleras huvudtråden först efter `prepare()`. Vi har inte visat vilken tråd som kör varje sådan omställning. Logga det på väg in. I det lokala VST3-SDK:t skiljer `pluginterfaces/vst/ivstaudioprocessor.h` och `ivstcomponent.h` på UI-tråden för `setupProcessing` och `setActive`, valfri av de två för `setProcessing` och bearbetningstråden för `process`.

Anropet till `process()` från `set()` före ready har ett begripligt syfte. Drive, Punish och AutoGain måste kunna få effekt i ordning. [Engine.h](../devices/decapitator/native/Engine.h) behåller bara sista värdet per parameter till nästa block och sätter tidspositionen till noll. Att stryka anropet direkt kan därför slå ihop flera avsiktliga steg. **Jag saknar belägg för att köra bearbetningen på UI-tråden.** Bevara ordningen vid en rättning. Ett äldre försök där vi hoppade över inledande tysta ljudblock tappade första impulsen. Det var ett annat försök och motiverar inte trådvalet vid återställning.

Se verifieringsloggen vid rad 53, 55, 68, 100, 104, 106, 108, 110, 120, 166 och 177.

## 3. Vilket värde ska vinna när ett set öppnas? · dina avsnitt 3 och 4

**Oxford och Spectre följer redan stora delar av ditt förslag.** När banken har lästs in skickar styrenheterna tillbaka 8 respektive 39 värden från Live. Det gör att en nyare Live-redigering kan vinna över en äldre bank. Den separata `pattr`-banken låter oss spara om ett set medan själva pluginen saknas. Proben är ett tillfälligt test av återläsningen. Den sparas inte som en extra inställning.

Det finns ett konkret skäl till den märkliga inställningen på `vst~`. När vi stängde av värdens parameterläge gav ett Oxford-drag ett extra generiskt Undo-steg. Med parameterläget på och den interna blobben uttryckligen Hidden gick ett fysiskt drag från 23 till 32,12896 att ångra och göra om i ett steg. Om du tar bort lagring, kontrollera även historiken. I macOS-versionen av Decapitator är Max-instansen bara till för uppslaget.

**Varför vi provar med 0,25 och 0,75.** Tidigare användes en parameternotifiering som tecken på återställning. Jag hittar inget Live-prov som visar att just den lösningen havererade. Däremot ger [vst~ read](https://docs.cycling74.com/reference/vst~/) ingen dokumenterad generell bekräftelse på att inläsningen lyckades. I `bb6d43e` började vi sätta en kontinuerlig parameter medan pluginljudet var bortkopplat och kontrollera att banken ersatte värdet. Det andra försöket hanterar en preset som råkar innehålla första testvärdet.

I **den alternativa Decapitator-versionen med vst~** återkom med *No Device* markörens värde trots att en ny export hade exakt rätt komponentdata. Därför jämför den vägen först sparade data och använder proben vid avvikelse. En positiv bytejämförelse är stark evidens. Olika serialisering kan ändå representera samma tillstånd. Prova likvärdiga och skadade banker innan du ersätter båda kontrollerna med en. Ordinarie SDK-värd på Mac använder `PresetFile::loadPreset`. Den kör inte markörprovet.

**Bankexport under drag.** Jag hittar inget starkt skäl att exportera en hel bank vid varje kövarv för en vanlig ändring som Live redan kan återskapa. Börja gärna med Oxford. Separera dock `flushEditorValues()` från `snapshot` först. De ligger i samma funktion och ett borttaget anrop kan annars samtidigt slå ut sparning av editorvärden med avstängd motor. Spara internt plugintillstånd även när användaren trycker Spara med editorn öppen. Prova med två presets som faktiskt skiljer sig i en oexponerad inställning. De tidigare öppna editorproven verifierade exponerade värden.

Diskkritiken gäller filvägen i [adapter.js](../host/adapter.js). SDK-värden gör sin snapshot i minnet. Båda skickar dock en symbol till Max. [Max dokumenterar](https://docs.cycling74.com/userguide/strings/) högst 32 767 tecken per symbol. Efter `preset1_` och Base64 ryms 24 567 byte. Våra provbanker var cirka 1–1,2 kB. Testet av 300 000 byte gick i Node och passerade aldrig Max. Mät antalet unika banker under ett långt drag. Det finns inget underlag för hundratals kB per faktiskt sparad bank i dagens enheter.

Se verifieringsloggen vid rad 146, 148, 164 och 212 samt [editor-state.js](../shared/editor-state.js).

### Decapitators OutputTrim är undantaget

I [det isolerade Soundtoys-provet](soundtoys-decapitator-autogain.md) satte vi OutputTrim manuellt till −10,5 dB med AutoGain på och ändrade Drive från 7,8 till 8,8. Direkt efteråt rapporterade kontrollern −10,5 dB. Efter ett bearbetat block var värdet −14 dB. Vi fick ingen trimnotifiering, ingen utgående parameterpunkt för trim och ingen begäran om omstart. Att skriva tillbaka det gamla värdet höjde ljudet 3,50 dB.

**Två olika fel i riktiga Live-set är viktiga att hålla isär.**

1. **Ny Drive och för gammal automatisk trim, +3,50 dB.** Live sparade nya reglage tillsammans med äldre information om trim. Nu återställer vi banken, tillämpar AutoGain och stämmer av Drive och Punish. När AutoGain är på hoppar vi över Live-värdet för OutputTrim. Med samma tidigare felande set matchade sedan samtliga 768 000 stereoramar ljudet före stängning. Att skriva tillbaka alla exponerade värden ovillkorligt riskerar att återinföra felet.
2. **Ny manuell trim medan AutoGain fortfarande är på, −6,80 dB.** Vid en sparning cirka 20 ms efter ändringen till −7,25 dB innehöll Live det nya värdet och banken gamla data. Vi provade också din närliggande idé att läsa banken omedelbart, inifrån trimnotifieringen. Bankens byte ändrades men efter öppning var ljudet fortfarande 6,80 dB svagare. Efter en färdig banklagring blev ljudet exakt rätt. Vi provade inte specifikt att ta banken när AutoGain slås av. Det skulle heller aldrig inträffa i det här fallet.

**Versionsrättelse.** Loggens 150 ms gällde b1, `010c302`. I b3, `d9ee51a`, ersattes väntan av `bankTurn` via `deferlow`. De 20 ms är en observation, ingen tröskel. Dagens UI-kö ger fortfarande ingen kvittens på att processorn har tagit emot ändringen. −6,80 dB är ett historiskt reproduktionsfall. Det behöver mätas om i b4.

**Varför `trimOrigin` finns.** Tänk att AutoGain beräknar en trim, användaren stänger av AutoGain och ändrar Drive igen. Slutlig Drive räcker nu inte för att räkna ut vilken nivå som ligger kvar. [Styrenheten](../devices/decapitator/controller.js) sparar därför senaste relevanta Drive/Punish-kombination eller markerar en manuell trim med −1. Live sparade hjälpvärdet utan Undo. SDK-proven omfattar bland annat äldre bank och senare Drive med AutoGain av. Det finns stöd för att bevara informationen. Själva talkodningen och återspelningen får du gärna ersätta om du kan visa samma resultat.

Prova snabb sparning före och efter första bearbetade blocket, med ljudmotorn av, efter AutoGain av följt av ny Drive och efter manuell trim följd av Punish. Jämför ljudet efter omstart. Värdena i panelen såg redan rätt ut i det felande fallet. [SDK-testet](../tests/max-host/sdk-latency/state.mm) bearbetar block och väljer en färsk bank i det manuella AutoGain-fallet. Det täcker inte kapplöpningen vid sparning. Se verifieringsloggen vid rad 146 och 162.

## 4. Undo, paneler och gain · dina avsnitt 4, 5 och 8

**Vi har redan provat att länka Pre och Post i Live.** När Pre ändrades till +1 dB flyttades Post till −1 dB. Första Undo återställde enbart Post. Nästa lämnade Pre på 0, Post på +1 och Redo försvann. Med Stored Only och `assign` fungerade Pre-gesten, men efter en manuell Post-ändring återställde Undo 0 i stället för −1. Därför är Post nu en fristående Live-parameter och kompensationen beräknas i ljudvägen. Det gav korrekt Undo, Redo och återöppning. Behåll den uppdelningen när du rättar ramperna nedan.

**De genomskinliga Live-reglagen löste ett verkligt mappningsfel.** Den målade Drive-ratten saknade mål i MIDI Map Mode. Med riktiga Live-objekt lärde sig Live CC för Drive, Spectre Band 3 Gain och Oxford Effect. Ett fysiskt Drive-drag gick att ångra i ett steg. Ett Spectre-drag återställde båda XY-axlarna. Däremot gav 60 simulerade panelanrop flera Undo-steg. Ett fysiskt drag, en följd av callbacks och ett drag i tillverkarens editor behöver testas separat. Det sista saknar jag ett fullständigt Undo-prov för. Automationsuppspelning med väntande Redo klarades på alla tre. Behåll det provet.

**Gen-mätaren har ett jämförelseprov.** Fyra Oxford-instanser i separat Max tog 102,6 µs per vektor med Gen och 118,4 µs med två `loudness~` per instans. Oxford har samtidigt högst uppmätt merkostnad i de senaste Live-proven, 35,2 µs mot 14,4–17,0 direkt vid 96 kHz med Band Split av. Isolera delarna innan du byter mätare. Transportkravet är öppet för omprövning. Testerna skyddar att senaste färdiga mätning kan användas efter stopp. De visar inget behov av att utesluta medhörning.

Se verifieringsloggen vid rad 148, 150, 152, 156, 158, 160, 173, 174 och 231 samt [prestandaprovet](../tests/portable/performance.md).

## 5. Ytterligare fynd från min genomgång

De tre första skulle jag prioritera före en större ombyggnad av värdarna. De kan påverka nivå eller sparade värden även när pluginen har laddats utan problem.

### A. Kompensationen ger en nivåspik även utan byte mellan torrt och bearbetat ljud

[Målvärdena](../shared/meter-controls.js) stämmer i dB. [Gen-koden](../host/portable_audio.py) interpolerar däremot två förstärkningar oberoende och linjärt i amplitud under 5 ms. Halvvägs i steget 0 → +24 dB är faktorerna cirka 8,42 och 0,532. Produkten blir 4,48 i stället för 1. Det gamla exportprovet mätte stabila intervall.

| Steg på Pre | Beräknad topp vid 96 kHz, transparent kedja, noll latens, Post 0 och kompensation på |
|---|---:|
| 0 → +6 dB | +1,02 dB |
| 0 → +12 dB | +3,85 dB |
| 0 → +24 dB | +13,02 dB |
| −24 → +24 dB | +36,03 dB |

Detta är stora momentana steg i en modell. Utfallet vid vanligt rattdrag och genom en saturator varierar. Dessutom stannar Post-rampen under torr genomgång medan Pre fortsätter. Har Pre hunnit till +12 dB kan första bearbetade samplet få +11,99 dB i modellen. [Det nuvarande testet](../tests/portable/gain.py) förväntar sig pausen.

Pröva en gemensam kurva för Pre och använd inversen av samma kurva, fördröjd med pluginlatensen, som kompensation. Låt manuell Post vara oberoende. Låt båda nå rätt värde medan ljudet passerar torrt. Mät varje sampel vid 0, 60, 64 och 110 sampels latens med låg testnivå och mutad fysisk utgång. En övertoning vid Retry löser bara själva växlingen.

### B. En äldre editorhändelse kan försöka skriva över Live

Jag körde `edited(…, 0.25)`, lät en nyare ändring nå både det lokala reglaget och simulerade Live via `control()` och tömde därefter `pendingEditorValues`. Resultatet visar vad koden försökte skriva. Live kan neka en skrivning.

| Parameter | Nyare värde | Fördröjt skrivförsök |
|---|---:|---:|
| Oxford Effect | 75 % | 25 % |
| Spectre Band 1 Gain | +9 dB | +3 dB |
| Decapitator Drive | 7,5 | 2,5 |

Alla tre försökte även skriva när `is_enabled = 0` och `automation_state = 0`. [DeviceParameter](https://docs.cycling74.com/apiref/lom/deviceparameter/) skiljer på dessa tillstånd. Låt en nyare Live-ändring ogiltigförklara väntande värde för samma parameter. Kontrollera även det första lokala `set` som sker före dagens automationskontroll. Prova ett Rack Macro och ett väntande Redo. Behåll LiveAPI-reservvägen bara där No Device-provet visar att den behövs.

### C. Peak Match kan begära +24 dB för en ren fördröjning

Med ett tresekundersfönster vid 96 kHz lade jag en topp på −20 dBFS 55 sampel före slutet i en bakgrund på −60 dBFS. Utgången var samma signal 110 sampel senare. Toppen räknades bara på ingången. Med dessa beräknade toppar satte den paketerade Decapitator-koden Post till **+24 dB**. Med tidsjusterade fönster blev det 0 dB. Även Spectre har lägen med latens.

Fördröj mätarens kopia av råsignalen så att in och ut avser samma material. Kassera fönstret även vid en ren latensändring. Prova båda fönstergränserna samt stopp direkt efter mätningen. Se [mätarens anslutningar](../host/portable_audio.py) och [mätkoden](../host/meter.genexpr).

### D. Tre olika signaler kallas torra

- **Saknad plugin** går förbi både Pre och Post och ska återge rå stereo med oförändrad nivå.
- **Deltas referens** i `dryDelay` är tagen efter Pre. Din idé att återanvända den som torrsignal vid övertoning skulle ändra nivån när Pre står över eller under noll. Vid frekvensbyte kan dessutom Live få ny latens direkt medan Delta får den senare via `qelem` och JS. Prova Mix 0 %, Delta på och impuls vid sampel noll. Ta hänsyn till Deltas egen 5 ms-ramp.
- **Internt processfel i SDK-värden** kopierar ingången efter Pre. Post och Delta kan fortfarande vara aktiva. Vid Pre och Post +12 dB med kompensation och Delta av skulle det ge +24 dB. Jag har inte sett felet i Live. Injicera ett misslyckat block och ett kvarstående fel separat. Låt den yttre signalvägen få veta när resultatet är ogiltigt.

### E. Återställning och fönsterstatus

- [live.thisdevice](https://docs.cycling74.com/reference/live.thisdevice/) kan banga igen vid presetbyte. I läget `ready` gav en ny bank följd av `initialized()` noll bankladdningar i samtliga tre styrenheter. Oxford skickade 8 parametervärden, Spectre 39 och Decapitator 0 från just det anropet. Andra händelser kan nå värden. Prova A → B → A med identiska synliga värden och olika internt tillstånd. Logga om Live återanvänder instansen.
- Med en oförändrad giltig rektangel från `get -9` rapporterade Oxford och Spectre först öppet och sedan stängt medan det simulerade fönstret stod kvar. Följden går utöver fel panelvisning. `editorShowing` avgör om `edited()` uppdaterar Live-reglaget. En ny öppning kan då föra tillbaka gamla värden till pluginen. Låt geometrin styra visningen och skilj bekräftade editorändringar från ekon av egna skrivningar.
- [Varningskön](../shared/missing-plugin.js) använder numeriska Live-ID:n för både set och avsändare i en delad Dict. [Live API:s ID-garanti](https://docs.cycling74.com/userguide/m4l/live_api_overview/#object-ids) gäller inom en enhet. Tre instanser har fungerat. En kollision är en risk. Prova snabba setbyten, identiska spårnamn och flera instanser på samma spår. Behåll gemensam gruppering med egen identitet per avsändare.

### F. Konkreta avvikelser i de frysta enheterna

| Fynd | Vad jag skulle ändra eller prova |
|---|---|
| Oxford och Decapitator har alla tre Gain Match-träffytor 13,5 px för långt åt höger på en 54 px bred knapp. | Rikta in träffytorna och prova vänster fjärdedel. Ett klick där kan hamna på mätarens återställning. Spectre ligger rätt. |
| Decapitators Drive är ritad 68 px bred. Dess `live.dial` täcker 32 × 28 px i mitten. Kanten har en egen JS-gest. | Ge hela ratten samma Live-kontroll. Prova Shift, dubbelklick, mappning och Undo i mitten och vid kanten. Behåll Spectres genuina XY-gest. |
| Spectres Input Compensation, `param33`, har en Live-parameter men dess meny saknar presentationsyta över kedjesymbolen. | Prova direkt klickmappning där. Återanvänd parametern om man ska kunna mappa från panelen. |
| Aktiv Delta kan vara osynlig i kompakt Decapitator och Spectre efter återöppning eller makroändring. | Visa att användaren lyssnar på differensen även i kompakt vy. Bestäm separat om Oxford ska återställa Delta. |
| Varningslagret har olika bredd i Patching och Presentation. Oxford 630/656, Spectre 922/948 och Decapitator 818/844 px. Kompaktläget ändrar bara Presentation till 224. | Matcha storlekarna enligt [v8ui](https://docs.cycling74.com/reference/v8ui/) och [jsui](https://docs.cycling74.com/reference/jsui/). Prova Expand och Retry med olika zoom. |
| Decapitators Mac-arkiv anger `platform_compatibility = 0` (All). Portabla Spectre anger 1 (Mac Only). | Sätt flaggan per verifierad byggvariant. Windows-stöd behöver provas. Ett saknat Max-external kan slå ut Retry för saknad VST3. |

## 6. Det jag gärna ser att du förenklar

Jag hittar inget dokumenterat misslyckat alternativ som motiverar Spectres dubbla parameterlistor, byggstegets omskrivning av globala variabler eller att fönsterkoordinater får avgöra vad Live sparar. Behåll meddelandenamnet `openPlugin` om du ändrar hur koden sätts ihop. `v8.codebox` hanterar själv `open`. Egen paketering ger reproducerbara byggen, men formatrisken kvarstår. Jämför mot [Max Freeze](https://docs.cycling74.com/userguide/m4l/live_freezing/) och öppna slutfilen utan projektmappar i sökvägen.

Jag har heller inget starkt försvar för tomma minimiversioner, hårdkodade färger, olika Delta-beteenden eller otydligt stöd för Push. För Clip Modulation hittade jag 29 parametrar med uttryckligt 0 och 39 utan explicit värde. Bedöm latenspåverkande Quality och lyssningsläget Delta separat. Bevara befintliga Long Names och kontrollera att de nya mappningarna överlever att ett helt rack sparas och öppnas igen i stabila Live 12. Det senaste mappningsprovet gjordes i Live 13 beta.

**Börja gärna med Oxford Effect.** Låt en vanlig gest gå genom ett enda befintligt Live-reglage till pluginen. Mät hur många bankexporter och LiveAPI-skrivningar som återstår. Prova sedan en riktig editorändring med ljudmotorn av, spara med fönstret öppet, öppna igen och kontrollera Undo och Redo separat. När det håller har vi ett konkret exempel att överföra till Spectre. Låt Soundtoys beroende trim vara ett avgränsat undantag medan du provar en enklare ersättning.

Om en enklare implementation klarar de set som tidigare gav fel, första samplet, Undo och Retry, skulle jag välja den.

De granskade filernas SHA-256 börjar med `8d8aeaf910f058d1` för Decapitator, `e148963e13c806b9` för Oxford och `ab1d8c3525c2b768` för Spectre.
