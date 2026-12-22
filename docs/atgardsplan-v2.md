# Åtgärdsplan för M4L Wrappers v2

## 22 december 2026 · Version 2.0 och Decapitator 2.0-b9

Spectre, Oxford Inflator, Black Box HG-2 och Studer A800 släpps som 2.0. Decapitator ligger kvar i beta på 2.0-b9 via `VERSION_OVERRIDES`. Behåll gemensam ljudväg och samma filnamn. [Slutprovet](../tests/portable/v2-rc-live12.md) omfattar uppgradering från b8. För Studer accepterar vi den [dokumenterade exportbegränsningen](technical-notes.md#sample-rate-and-export). Upprepa [frekvensprovet](../tests/portable/v2-rate-export-live12.md) efter uppdateringar av Live eller Max.

## Underlag för 2.0 · Jämförelse med direkt VST3 efter b8

[Jämförelsen i Live 12](../tests/portable/v2-parity-live12.md) visar överensstämmelse för de aktiva lägena i HG-2, Oxford, Spectre och Studer vid 44,1, 48 och 96 kHz. Behåll den gemensamma värden och låt den läsa latens i sampel. [Kontrollen av varje byggd adapter](../tests/max-host/adapter.cjs) ska verifiera både oförändrad och ändrad latens utan omladdning eller parameterskrivningar.

- Decapitator i Max motsvarar fortfarande 44,1 kHz vid 48 och 96 kHz. Samma avvikelse finns i ett minimalt `vst~`. [Felunderlaget till Cycling ’74 och Soundtoys](decapitator-max-rate-report.md) gäller ljudbearbetningen. Upprepa jämförelsen efter uppdatering innan vi anger att Decapitator motsvarar direkt VST3 vid dessa frekvenser.
- Även direkt Decapitator i Live ger olika trim vid samma slutvärden beroende på kurvornas tidsposition och ljudbufferten. [SDK-provet till Soundtoys](soundtoys-decapitator-bug-report.md#8-simultaneous-drive-and-output-trim-automation) visar att ordningen mellan parameterköer räcker för att ändra ljudet. Behåll V2:s hantering av aktiva kurvor. Inför ingen frekvensstyrd prioritering.
- [Spectres interna Bypass](spectre-bypass-report.md) har noll faktisk latens. Behåll dess befintliga inställning för att hålla Delta i fas. Prova på nytt om leverantören ändrar beteendet.

I Decapitator 2.0-b9 gäller [skrivskydd för Output](../tests/portable/decapitator-output-lock-live12.md) när AutoGain har beräknat trimmet (A) eller senaste värdet är obekräftat efter avstängning (—). En bekräftad trimändring från Soundtoys gör ratten redigerbar igen. AutoGain och Post Gain är fortsatt tillgängliga. Befintliga Rack Macros och aktiv OutputTrim-automation kan styra även vid samtidig ändring av Drive eller Punish. Behåll de elva parameteridentiteterna och `trimOrigin`. Studers läsare gav ibland fel trim efter växling av AutoGain och används inte här.

## Beta 2.0-b8 · Delta Listen och latens

Alla fem enheter delar versionsnumret i `build.py`. Filnamn och parameteridentiteter är oförändrade. [Ändringsloggen](changelog.md#20-b8) beskriver skillnaderna mot b7.

Alla wrappers använder samma differens i [ljudvägen](../host/portable_audio.py). Från utgången efter Post Gain och Compensate dras den tidsjusterade ingången före Pre Gain. Tre fördröjningar växer tillsammans när det behövs. Delta och ingångsmätaren delar rå stereo. Den tredje fördröjningen håller Pre-faktorn i fas med pluginutgången. När en giltig referens saknas väntar mätningen och Delta.

[Värden](../host/adapter.js) skickar samma effektiva latens till ljudvägen och Live. Den kontrollerar latensen vid laddning, omstart av ljudet, återaktivering, uppspelningsstart, parameterändringar och när Delta aktiveras. Spectres interna Bypass har uppmätt nollfördröjning. Det anges i enhetens konfiguration. Alla produkter använder samma subtraktion i alla lägen. Se [Live 12-provet](../tests/portable/delta-live12.md).

## Studer A800 Wrapper V2 · publicerad beta 2.0-b7

Den femte V2-betan är publicerad på [Gumroad](https://stephanterning.gumroad.com/l/m4l-studer-a800-wrapper) och [maxforlive.com](https://maxforlive.com/library/device.php?id=18047). Den kräver [UADx Studer A800 Tape Recorder från Universal Audio](https://www.uaudio.com/products/studer-a800-tape-recorder). [Slutprovet i Live 12](../tests/portable/studer-final-live12.md) bekräftade ett ångrasteg per trimdrag och rätt kalibrering på åtta spår efter omstart och snabbsparning.

[Studer A800](studer.md) har primärvy, utfällbar Secondary och kompaktvy. Rullen följer Lives transport. Vid Auto Cal delar spåren en tillfällig läsare som låter UADx läsa sin egen export. Läsaren är dold i Live. De fyra tidigare publicerade paketen är oförändrade.

Studer sparar nu manuella avvikelser från UADx-kalibreringen. Ett `mousefilter` per instans samlar lagringen vid mussläpp. De sex trimreglagen finns kvar i Secondary utan egen automation eller makromappning. I [provet av det byggda paketet i Live 12](../tests/portable/studer-trim-release-live12.md) gav varken band- eller nivåautomation nya ångrasteg. Ångra efter bandbyte med Auto Cal ger föregående band med ny kalibrering, samma beteende som för direkt VST3 i jämförelsen.

Vid Studers betasläpp återanvände Delta mätarnas två fördröjda ingångar och den fördröjda Pre-faktorn i tre Gen-buffertar. Den särskilda startsignalen för AutoGain byggs bara in där den används. Dolda sidomätare får inga löpande uppdateringar av visningen. Mätvärden och Gain Match fortsätter att fungera. Se [ljudprovet](../tests/portable/gain.md) och [CPU-jämförelsen](studer.md#stereo-audio-and-processing-time).

## Publicerad beta 2.0-b7

[Black Box HG-2 Wrapper V2 är publicerad på Gumroad](https://stephanterning.gumroad.com/l/m4l-black-box-hg-2-wrapper) som den fjärde V2-betan tillsammans med Oxford Inflator, Spectre och Decapitator. Se [HG-2-dokumentationen](hg2.md) och [slutprovet i Live 12](../tests/portable/hg2-live12-qa.md).

Alla fem använder samma [sidopaneler](../shared/wrapper.maxpat) med in- och utmätare och Gain Match samt samma [gainvisning i kompaktvyn](../shared/compact.js). HG-2:s mittpanel utelämnar VU/PPM-mätarna och separata Power- och Bypass-knappar. När Power är av eller någon av de två Bypass-parametrarna är aktiv släcks rören och panelen visar **BYPASSED**. In/Out styr enbart den parallella saturationskretsen.

## Genomfört i 2.0-b7 efter granskningen av b6

Detta avsnitt gäller Oxford Inflator, Spectre och Decapitator. Äldre mål och prov längre ned är historik. Vi prioriterar normalt arbete framför extra skydd för exempelvis sparning inom 10 ms efter ett drag. Ingen migrering krävs mellan v2-betorna. v1 är orörd.

| Punkt | Beslut och implementation |
|---|---|
| 1A. Compensate output | [Pre-steget](../host/portable_audio.py) skickar ut exakt den faktor som multiplicerade ljudet under 5 ms-rampen. Post delar med den faktorn när motsvarande ljud når pluginutgången. Post har fortfarande en egen ramp och automation. Kompensationen skriver aldrig över Post. |
| 1B. Mätning | Samma latens i samplar styr mätarens råa stereoreferens, Delta och Pre-faktorn. De fem Gen-buffertarna rymmer 4096 samplar vardera. Intern fördröjning begränsas till 4095 för att undvika nivåspiken vid full buffert. Live får hela latensen. [Vid ändrad latens](../shared/device-latency.js) töms mätfönstret. Äldre svar avvisas även om de kommer efter ändringen. LUFS, RMS och Peak Gain Match är kvar. |
| 1C. Torrsignal | Felvägen släpper omedelbart igenom rå stereo utan gain eller extra fördröjning. Ett klick vid omkoppling accepteras. |
| 2. Decapitator | [AutoGain behandlas senare](pilot-decapitator.md#autogain-i-b6-och-vad-som-återstår-att-besluta). Befintlig trimOrigin och dess återställning är kvar. |
| 3. Laddning | Retry är borttagen. [Värden](../host/adapter.js) kontrollerar VST3-klass och entydiga parameternamn innan ljudvägen aktiveras. Vid fel visas [en samlad engelsk varning](../shared/missing-plugin.js) med spårnamn. Åtgärda installationen och öppna setet igen. |
| 4A. Returer | [Ekoskyddet](../shared/editor-state.js) är kvar för ändringar mellan Live och pluginfönstret. |
| 4B. Avstängd motor | Den särskilda efterskrivningen för paneldrag är borttagen. Ha ljudmotorn på när värden ska sparas. Transporten kan stå still. Endast Decapitator behåller den befintliga klockan för trimOrigin. |
| 4C. Alternativ 2 | Live sparar de mappade värdena. Aktiv automation styr där den finns. Panel, MIDI och VST3-editor använder samma parametrar. Äldre betabanker och deras importkod är borttagna. |
| 5. Gain Match | Alla tre knapparna kan MIDI-mappas. Vi rekommenderar momentana tryck. Avsiktlig automation kan ändra Post upprepade gånger. |

### Hur sparas en plugin med enbart en öppningsknapp?

[I 4C-provet](experiment-4c.md) fick sju av sju instanser med `vst~` som **Stored Only** tillbaka sina avlästa värden och sin stabila utgångsnivå efter full omstart. Panelen kunde läsa pluginen vid `live.thisdevice`. Kontrollen med **Hidden** förlorade inställningarna. Max-inställningen `@autosave` rör snapshots när patchern sparas. Se [Parameter Mode](https://docs.cycling74.com/userguide/parameter_mode/), [vst~](https://docs.cycling74.com/reference/vst~/) och [Live-parametrar](https://docs.cycling74.com/userguide/m4l/live_parameters/).

**Valet för b7.** Vanlig MIDI-mappning och automation prioriterades. Därför är `vst~` fortsatt Hidden och Lives värden skickas till pluginen när den är identifierad. Den tillfälliga presetexporten används enbart för att läsa klass-ID. Ljudet återställs från parametrarna. Inställningar som pluginen aldrig rapporterar kan gå förlorade, även om de går att ändra i editorn. En framtida plugin med t.ex. en egen impulssvarsfil behöver ett eget återställningsprov.

### Kontroller i b7

- Live 12.4.17 på macOS laddade alla tre enheterna. I ett separat set återkom Oxford Effect 6 %, Pre +1 dB, aktiv kompensation −1 dB och Post 0 dB. Ångra återförde ett Effect-drag från 15 till 0 %. MIDI-läget visade Oxford-reglagen och alla tre matchknapparna.
- Två Oxford-testkopior sökte efter ett avsiktligt felaktigt pluginnamn. En dialog listade QA A och QA B. Efter sparning med saknad plugin, korrigerat uppslagsnamn i testkopian och återöppning visade panelerna åter 2 respektive 7 % Effect. Ingen installation ändrades. Det var ett prov av Live-värden och paneler, utan mätning av Oxford-ljudet.
- [Tysta ljudprov vid 96 kHz](../tests/portable/gain.md) kontrollerade ramper, torrsignal, kompensation och mätning med kända fördröjningar. Arkiv- och styrtester kontrollerade även parameteridentiteter, editorreturer, bortfall och spärr mot gamla mätvärden.
- [Fördjupat Live-prov av b7](../tests/portable/b7-live-qa.md) omfattade sex automationskurvor, sju Rack Macros, Ångra/Gör om, redigering i alla tre VST3-fönstren, återöppning samt CPU och latens mot direkt VST3. Rack Macro räcker som mappningsprov enligt beslut. Ingen fysisk MIDI-testning krävs.
- [Spectres latens vid projektöppning](../tests/portable/b7-live-qa.md#uppföljning-av-spectre-vid-projektöppning) är rättad i b7. Utan ändring av Quality kunde ljudet hamna 60 samplar efter direkt VST3. Efter ändringen låg 18 av 18 par rätt under uppspelning vid 96 kHz.
- Utgå från samma VST3 direkt i Live vid bedömning av pluginreglage. Åtgärda försämringar som wrappern orsakar i vanligt arbete. Undvik speciallogik för beteenden som också uppstår direkt i Live. Avstå från extra skydd för ovanlig automation av Quality, Gain Match och Compensate. Behåll mappningarna. Gör om efter ett manuellt Macro-tryck på Gain Match är en separat dokumenterad begränsning. Inga nya Windowsprov eller prov av Decapitators AutoGain.

### Tidigare plan och resultat

Bygg v2 som en separat generation av Oxford Inflator, Spectre och Decapitator. Använd friheten att välja ett nytt lagringsformat och nya interna parameter-ID:n där det förenklar lösningen. Låt v1 ligga kvar på sin befintliga sökväg för äldre set. Nya Spectre-instanser ska starta med **Quality = Good** och **De-Emphasis = på**, enligt produktbeslut.

**Arbetsordning.** Börja med två parallella arbeten. Lös sparning och Undo tillsammans eftersom båda berör skrivningar till Live. Utred samtidigt Decapitators exportlatens, eftersom resultatet kan avgöra vilken VST3-värd v2 behöver. Gör dessa försök med en liten prototyp innan alla tre enheter byggs om. Därefter följer Gain Match, Gain Link och slutprov.

## Implementationsbeslut, 25 november 2026

macOS prioriteras för Decapitator. Oxford och Spectre använder fortsatt Max för både uppslag och ljud. Decapitators macOS-enhet låter Max slå upp pluginen på namn och använder Steinbergs SDK för att bearbeta ljudet i det paket som Max hittade. Gain, mätare och enhetspaneler ligger kvar i Max. Windows för den nya värdkomponenten har ett separat verifieringssteg.

På macOS stöder v2 installation i standardmappen för VST3. Spectre i enbart Lives anpassade mapp gav torrsignal även efter Retry. En manuell filväljare är uppskjuten.

Enhetsbyggena finns i `dist/v2/`. Där finns också Spectres avsedda startvärden Good och De-Emphasis på. Resultaten för ljud, nivåmätning, sparning och Undo samt kvarvarande releaseprov finns i [verifieringen för v2](../tests/portable/verification.md#v2-development-on-macos).

**Det första anslaget i Decapitator.** Två direktinstanser i Live gav identiska 24-bitarsfiler i alla fem stilar när de fick samma insignal från start. När den ena fick digital tystnad och den andra en ton på −120 dBFS före samma anslag återskapade direktinstanserna den uppmätta skillnaden mot wrappern i Style A. Skillnaden var som störst 0,58 ms in i anslaget. Vid fortsatta ändringar ska både verklig tystnad och svagt ljud före anslaget ingå i jämförelsen.

**Latens vid export.** Wrappern ska rapportera sin faktiska fördröjning så att Live kan kompensera övriga spår och hantera medhörningen. Decapitator på macOS lämnar nu värdet när Live bygger ljudkedjan. I stabila Live 12.4.16 på macOS ändrades värdet från 62 till 110 samples vid export från 44,1 till 96 kHz och tillbaka till 62 efter exporten. Alla 95 impulser träffade torrkanalen på samma sample, inklusive impulsen på sample noll. Lösningen lägger ingen extra fördröjning i ljudvägen. Den tidigare prototypens fasta 205 samples behövs inte för detta fall.

Oxford och Spectre rapporterar ett ändrat latensvärde direkt när de får det från Max. De läser om värdet vid ljudomstart, när ett känt latenspåverkande reglage ändras och efter andra parameterändringar. Båda Oxford-lägena och alla tre provade Spectre-lägena låg på samma sample som direktpluginen vid sex exportfrekvenser. Vid 176,4 och 192 kHz låg Decapitator-wrappern i tid med torrspåret medan direktpluginen låg 95 samples efter i det provade setet.

**Sparning och Undo.** Tre Spectre-instanser återfick sina egna inställningar och sitt ljud efter sparning och återöppning med simulerat uppslagsfel och därefter Retry. Ett XY-drag gick att ångra och göra om på båda axlarna. Ett separat prov i Oxford visade att Gain Link skapar en extra Post-redigering vid ett manuellt Pre-drag och kan få Redo att försvinna. I v2 beräknas kompensationen separat i ljudvägen och Post Gain är fortsatt automatiserbar.

**Decapitators egen OutputTrim.** När AutoGain är på vid öppning låter v2 Soundtoys återställa utgångsnivån från pluginbanken och reagera på sparad Drive och Punish. Det löste fallet där en snabb sparning efter en Drive-ändring tidigare gav +3,50 dB. En separat begränsning gäller en uttrycklig manuell OutputTrim-ändring med AutoGain på. Vid sparning cirka 20 ms efter den sista ändringen återkom en 6,80 dB lägre nivå. Efter fullbordad lagring av pluginbanken återkom det exakta ljudet. Ett försök att läsa banken direkt vid rattändringen gav fortfarande fel nivå. Beslut för v2: detta specifika fall är en accepterad begränsning. De cirka 20 ms anger tidpunkten i provet. Wrappern schemalägger lagringen 150 ms efter sista trimändringen.

**Uppföljning i stabila Live 12.4.16.** Upprepade setbyten och tre samtidiga Spectre-Retry slutfördes. Manuell Undo/Redo för ett Drive-drag och automationsuppspelning med ett väntande Redo-steg är verifierade. Ett verkligt MIDI-CC styrde ett reglage per wrapper. Gain Match använde färska nivåer efter redigering i alla tre tillverkarnas pluginfönster. Oxford visar Off/On för sina tre brytare via Lives parameter-API. Decapitators inaktiva uppslagsinstans kostade cirka 21 MiB per ytterligare instans i separat Max efter första laddningen. Kvar inför utökat plattformsstöd är Windows x64. Det separata installationsprovet och fysisk visning av värdetexter på en kontrollenhet återstår. Oxfords CPU-kostnad är uppmätt och högre än för direkt VST3. [Mätvärden och provomfattning](../tests/portable/verification.md#follow-up-in-stable-live-12416-on-macos)

## 1. Tillförlitlig sparning och Undo

**Målet är att ett sparat set öppnas med det ljud som användaren valde och att en reglagegest kan ångras och göras om.**

- Prova instansbunden lagring genom det dokumenterade parameterläget i Max `vst~`. Verifiera att Live kan fånga hela plugintillståndet direkt vid sparning under pågående parameterändring. Kontrollera även att lagringen bevarar Redo. Detta är ett teknikval först när båda proven fungerar. [Cycling ’74 om vst~](https://docs.cycling74.com/reference/vst~/)
- Utse en ägare för varje uppgift. Pluginens fullständiga tillstånd ska bära dess interna inställningar, inklusive Soundtoys beräknade AutoGain-trim. Live ska bära automationskurvor och wrapperns egna reglage. Vid öppning återställs banken, reglagen synkroniseras och Live-automation får styra vid aktuell tidsposition. Vid pluginfel behålls instansens senast giltiga bank för Retry.
- Skilj mellan en ny ändring i pluginfönstret och pluginens svar på en ändring som Live just skickat. Ett sådant svar får uppdatera visningen utan att skapa ett nytt redigeringssteg. Tillämpa samma regel vid initiering, automation, Undo och Redo. Gruppera ett helt musdrag till en gest, även när Spectres XY-reglage ändrar två parametrar.
- Om Max-prototypen missar senaste ändringen eller bryter Redo, gå vidare till ett begränsat försök med en egen tillståndsbärare eller en VST3 SDK-värd för den produkt som behöver den. Utvärdera det tillsammans med latensprovet i steg 2. En kortare snapshot-timer lämnar kvar risken vid omedelbar sparning. Om ett ändrat tillstånd inte kan fångas ska användaren se en engelsk felstatus.

**Godkänt när** Drive 8,1 och Tone +2,5 återkommer efter sparning under täta ändringar och omstart av Live. Kör även omedelbar sparning efter redigering, två olika instanser, AutoGain av/på, manuellt OutputTrim och redigering från pluginfönstret. Jämför reglage, automationskurvor och ljud vid samma tidsposition. För varje wrapper ska en panelgest kunna ångras och göras om även efter att alla fördröjda svar hunnit fram. En tidigare separat redigering av spåret ska fortfarande gå att nå i båda riktningarna. Kontrollera MIDI-mappning och att ren uppspelning med automation lämnar historiken orörd. Prova även misslyckad lagring och en bank över v1.5:s gräns på 256 KiB.

## 2. Decapitator ska hamna rätt vid export

**Målet är noll samples relativ förskjutning mot samma VST3 direkt i Live med matchade inställningar.** V1.5 klarade 44,1 kHz men kom 48 samples tidigare vid export från 44,1 till 96 kHz. Realtid vid 96 kHz och export vid 96 kHz måste därför provas var för sig.

1. Behåll impulstestet och kontrollkedjan med 137 samples känd fördröjning. Utöka projektets diagnostiska VST3 så att den visar vilken samplingsfrekvens, blockstorlek och bearbetningsläge själva pluginen får direkt i Live respektive genom Max. Läs samtidigt vad enheten rapporterar till Live och mät var impulsen faktiskt hamnar. [Befintlig testplugin](../tests/max-host/precision/precision.cpp) · [Steinbergs ProcessSetup](https://steinbergmedia.github.io/vst3_doc/vstinterfaces/structSteinberg_1_1Vst_1_1ProcessSetup.html)
2. Kör kallstart i 96 kHz, uppspelning i 44,1 kHz, export till 96 kHz och återgång till uppspelning. Om felet gäller wrapperns rapportering, uppdatera den vid den faktiska DSP-omställningen i tid för första ljudblocket. Om `vst~` ger processorn fel inställningar, pröva en dokumenterad korrigering eller en avgränsad SDK-värd för Decapitator. Om Live kompenserar fel trots korrekta värden, isolera ett minimalt reproduktionsset för Ableton. En fast korrigering på 48 samples skulle också påverka lägen som redan ligger rätt.

**Godkänt när** första och följande impulser ligger på samma sample i direkt- och wrapperkanalen vid uppspelning, export och återgång. Kontrollera både Mix 0 % och bearbetad signal med matchade nivåer. Utöka till 44,1, 48, 88,2, 96, 176,4 och 192 kHz där de stöds. Kör även Oxford i båda Band Split-lägena och Spectre i Normal, Good och Best. Mät fysisk fördröjning och rapporterad latens för varje läge.

## 3. Gain Match ska bygga på det aktuella ljudet

Spärra knappen omedelbart när en faktisk ändring kan påverka ljudet, även från pluginfönstret, automation, presetbyte, Retry eller en DSP-omställning. Märk mätningarna så att sena svar från ett äldre fönster kan kastas. Låt nivåvisningen fortsätta arbeta. Aktivera Gain Match först när ramperna är klara och ett nytt tresekundersfönster med giltig ljudsignal har passerat. Återkoppling med samma värde ska inte starta om väntan.

**Godkänt när** ett klick direkt efter att pluginens utgång sänkts 6 dB lämnar Post Gain orört. När signalen redan är nivåmatchad ska den inte få ytterligare 6 dB dämpning. Upprepa för LUFS, RMS och peak, från både panelen och pluginfönstret. Kontrollera även att varje mått ger rätt korrigering när en verklig nivåskillnad finns kvar. [Gemensam mätarstyrning](../shared/meter-controls.js)

**Mappningsbara knappar, 12 december.** Ägaren vill kunna styra Gain Match från en MIDI-kontroller. De tre knapparna är därför Live-parametrar, "Gain Match LUFS", "Gain Match RMS" och "Gain Match Peak". De går att mappa till MIDI och Macro och syns i automationsväljaren. Ägaren ville att bara ändringen av Post Gain skulle bli ett Undo-steg. Läget Visible utan Undo, som Decapitators `trimOrigin` har, provades först, men Live mappar bara parametrar som går att automatisera, och Visible stänger av automation. Knapparna har därför vanligt läge, och ett tryck kan ge en egen Undo-post utöver "Change "Post Gain"". Ett tryck medan Gain Match är spärrad gör ingenting, oavsett om det kommer från musen, MIDI eller en Macro. Knapparna fick först grön markering i mappningslägena men gick inte att välja. Orsaken var ordningen i patchen: i Lives mappningslägen tar den box som ligger senare i patchens lista klicket, även om den ligger i bakgrundslagret. Mätarens `jsui` låg efter knapparna. Knapparna ligger nu före mätarna, och `tests/package.py` kontrollerar ordningen. Det verifierades i Live med tangentmappning i Oxford och Decapitator.

## 4. Separera Post Gain och kompensation för Pre Gain

I v2 sitter **Compensate output** under Pre Gain. När kryssrutan är på visar **Output compensation** under Post Gain det omvända värdet av Pre Gain i dB. När rutan är av visar den 0 dB. Post Gain är ett separat manuellt och automatiserbart reglage. Utgångssteget summerar Post Gain och kompensationen. Gain Match justerar användarens Post Gain med den uppmätta nivåskillnaden. Decapitators egen AutoGain fungerar oberoende av wrapperns kompensation.

**Godkänt när** Pre +6 dB och Post +2 dB ger −4 dB förstärkning efter pluginen med länken på och +2 dB med den av. Prova båda ordningarna för automation, manuell Undo/Redo, återöppning, Gain Match och ett kombinerat utgångsvärde på ±48 dB vid reglagens ytterlägen. Ett klick på rutan ska omedelbart lägga till eller ta bort hela det visade värdet med den vanliga korta gainrampen.

## 5. Startvärden, pluginfel och leverans

- **Spectre.** Ny instans ska ge Good och De-Emphasis på. Spara därefter Normal/av och Best/på i två instanser och kontrollera att varje instans återfår sitt eget val även efter Retry. Matcha uttryckligen läget vid jämförelse med direkt VST3.
- **Saknad plugin.** Ge en samlad engelsk varning med plugin- och spårnamn. Båda kanalerna ska passera torrt med oförändrad nivå även vid inställd Pre/Post Gain. Prova att spara och öppna setet medan pluginen är otillgänglig och återställ därefter installationen. Retry ska göra ett nytt uppslag och återställa rätt bank på varje spår. Testa även en verklig återinstallation och anpassad pluginsökväg. Beskriv Retry i användarinstruktionen.
- **Parameterkoppling och läsbarhet.** Verifiera pluginens klass och entydiga parameterkopplingar i stödda versioner. Visa en begriplig engelsk status vid saknad eller tvetydig parameter. Byt Oxfords `val1/val2` mot meningsfulla värdetexter och kontrollera att de visas rätt i Live och på kontrollenheter.
- **Äldre set.** Ge v2 en separat installationsplats och tydlig identitet i Live. Kontrollera med båda generationerna installerade att ett äldre set hittar v1 och ett nytt set hittar v2. Den första v2-leveransen kan avstå från automatisk migrering av banker och automation. Beskriv hur användaren behåller v1 för gamla projekt.
- **Slutprov.** Lägg de reproducerbara felfallen i projektets testsamling. Kör ljud-, latens-, CPU- och sparproven på stabil Live för macOS och på Windows x64 inför stöd för den plattformen. Mät CPU mot direkt VST3 och v1.5 vid samma signal, läge, blockstorlek och samplingsfrekvens. Utred märkbara regressioner i synnerhet för Oxford. Bygg `<pluginnamn> Wrapper V2.amxd` i en separat v2-katalog under utveckling. V2 anger ramverkets generation och filnamnet är stabilt mellan releaser. Skapa versionsmärkta zippar först vid releaseförberedelsen.

Utgå från de dokumenterade referensmätningarna och behåll det gamla jämförelseutfallet bredvid resultatet för v2. [Tidigare ljud- och CPU-prov](../tests/portable/verification.md)
