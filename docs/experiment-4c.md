# 4C – Kan pluginen själv bära ljudet i ett Live-set?

**Ja för vanlig återöppning i de provade instanserna.** När Max fick spara `vst~` som ett enda instansbundet tillstånd kunde panelen läsa inställningarna direkt från pluginen. Det fungerade för Oxford Inflator och Spectre i Live 12. För ett reglage som också ska kunna automatiseras sparar Live däremot ett eget värde. Och en ny laddning av en plugin efter ett uppslagsfel kan ge fabriksinställningar trots att rätt ljud ligger kvar i setet.

Provet gäller v2. Ingen kompatibilitet med äldre v2-betor behövs. Produktionsenheterna och v1 har inte ändrats. [Även Decapitator använder `vst~` i b6](../devices/decapitator/device.maxpat#L1739). Decapitator och dess AutoGain ingick inte i provet.

**Beslut efter provet.** I [2.0-b7](atgardsplan-v2.md) valdes alternativ 2 med Live-parametrar för MIDI och automation. Retry och läsningen av äldre betabanker togs bort. Nedan beskrivs försöken före ändringen.

## Varför det fungerar

En VST3-instans överlever inte att Live avslutas. Någon måste hämta dess tillstånd, spara det per instans och lämna tillbaka det när en ny instans skapas. Det kunde Max och Live göra tillsammans i det här provet.

1. Vi lät `vst~` vara en Max-parameter av typen Blob med `@parameter_enable 1` och synligheten **Stored Only**. Live sparade ett inbäddat `C74Snapshot` under värdens namn i varje enhets egen `.als`-post. Oxford A och B innehöll olika data. Ingen av de två hade en separat Live-parameter för Effect, Curve, Output eller Band Split. Fältet var tomt med **Hidden** på värden.
2. Vid `live.thisdevice` fanns redan rätt plugin och värden i alla sju sparade instanser. Det gällde även den som byggts med tom `vst~` och dynamiskt uppslag. Den behövde inget nytt `plug_vst3` vid återöppning. Observatören gjorde inga parameterskrivningar från start till sista avläsning.
3. Provet läste namn med `params` och värden med `get` och ritade panelen från svaren. Ett osparat reglage började på **11 %**. Första avläsningen ändrade det till **51,346 %**. Ljudet stämde med 51,346 %. Att spara panelens eget startvärde var alltså överflödigt i det fallet.

Detta är en enda sparad kopia av pluginens tillstånd ur wrapperns perspektiv. Hur pluginen kodar sina parametrar internt bestämmer tillverkaren. `@autosave` avser snapshots när patchern sparas. Även med `@autosave 0` sparades instansens Blob i Live. Se [Cycling ’74 om vst~](https://docs.cycling74.com/reference/vst~/), [Parameter Mode](https://docs.cycling74.com/userguide/parameter_mode/) och [live.thisdevice](https://docs.cycling74.com/reference/live.thisdevice/).

### Skillnaden mot b6

I [Oxford-patchen](../devices/oxford-inflator/device.maxpat#L1723) är värdens Blob Hidden. [Oxford ready och synced](../devices/oxford-inflator/controller.js#L33) går igenom åtta Live-värden. [Spectre syncPlugin](../devices/spectre/controller.js#L70) gör motsvarande för 39. Att bara ändra Blob till Stored Only lämnar alltså en andra väg som kan skriva över ljudet efter laddning. [Uppslaget i adapter.js](../host/adapter.js#L129) tar redan hänsyn till att Max kan ha laddat rätt plugin. Bevara den kontrollen och kontrollen av pluginens identitet.

## Kallstart med åtta instanser

Live 12.4.17, Max 9.1.5, macOS 27.3, 96 kHz. Oxford Inflator 4.04.0 och Spectre 1.5.6. Ett separat set med åtta testdevices i samma ljudkedja. Varje device genererade sin egen stereoton på 997 Hz, amplitud 0,05. Utgången efter pluginen mättes på vänster kanal med `peakamp~ 250` och tystades före `plugout~`. Ljudmotorn var på. Transporten var stoppad. Setet sparades, Live avslutades helt och samma set öppnades i en ny process.

| Instans | Före sparning | Efter omstart | Topp före → efter, dBFS |
|---|---:|---:|---:|
| Oxford A | 23 % | 23 % | −28,3832 → −28,3832 |
| Oxford B, samma amxd | 74 % | 74 % | −31,3834 → −31,3834 |
| Oxford med Hidden **värd** | 23 % | **0 %** | −28,3832 → −26,0206 |
| Oxford med autosave 1 | 74 % | 74 % | −31,3834 → −31,3834 |
| Oxford med dynamiskt uppslag | 23 % | 23 % | −28,3832 → −28,3832 |
| Spectre, Dry Wet | 88 % | 88 % | −44,4240 → −44,4240 |
| Oxford med Hidden **panel** | 51,346 % | 51,346 % | −27,6569 → −27,6569 |
| Oxford med automatiserbar panel | 74 % | 74 % | −31,3834 → −31,3834 |

[Kontrollsummor och mätvärden](../tests/state-lab/cold.csv) täcker hela listan av avlästa värden per instans. Alla åtta Oxford-värden respektive 39 Spectre-värden jämfördes. Vi ändrade en delmängd. Oxford A/B använde normaliserad Curve 0,32/0,72, Output Gain 0,75/0,25 och Band Split av/på. Spectre fick även Output 0,25 och Quality 1. Efter en separat sparning där bara första Oxford fick nya inställningar ändrades just dess tillstånd i filen. Nivåmätningen är ett oberoende stöd för återställningen, begränsat till en ton och ett mätfönster. Vi gjorde inget sample-för-sample-test.

**Tidpunkt.** Parametrarna var desamma vid första och alla senare avläsningar, även i den återställda kontrollens grundläge. Spectre rapporterade samtidigt först 0 samples, sedan 64 samples i stabil drift, samma som före sparning. Den första toppmätningen omfattade ännu tidigare ljud. Använd inte panelens beredskap som bevis för korrekt latens eller första ljudblock. De schemalagda mätningarna är endast diagnostik. Exempelvis utfördes den begärda 150 ms-avläsningen efter ungefär en sekund i kallstarten. [Abletons produktionsriktlinjer](https://github.com/Ableton/maxdevtools/blob/main/m4l-production-guidelines/m4l-production-guidelines.md) rekommenderar tydlig initieringsordning och varnar för tidsbaserade lösningar och extra Undo-steg.

## Vad kostar ett Live-reglage?

Samma Oxford-värd med Stored Only testades med ett `live.numbox` för Effect. Övre texten i enheten visar pluginens värde och den nedre rutan visar panelens. Varianterna isolerar vad som händer när ett svar från pluginen skickas till ett Live-reglage.

| Variant | Observation vid manuellt drag, Ångra, Gör om |
|---|---|
| Lab Panel, Hidden | 23 → 51,346 → 23 → 51,346 %. Både ljud och panel följde med. |
| Lab Visible, Visible (Not Stored), egen Undo av | 23 → 60,008 → 23 → 60,008 %. Återöppning gav 60,008 %. Inget separat Effect-värde i filen. |
| Lab Mapped, Automated and Stored, alltid `set` tillbaka | 74 → 50,378 → 74 → **74** %. Ett andra drag till 36,205 gav samma misslyckade Gör om. |
| Lab Guard, samma men hoppar över nästan lika värden | 23 → 48,984 → 23 → **23** %. Filtreringen räckte inte. |
| Lab Split, ingen återkoppling till reglaget | Pluginen gick 23 → 45,646 → 23 → 45,646 %. Panelen stod kvar på 45,646 även under Ångra. |

Det viktiga är vad som händer **under Ångra**. Max återställde pluginens tidigare ljud och den rapporterade ett nytt värde. Då skilde det sig faktiskt från reglaget. Ett filter för lika värden släppte därför igenom uppdateringen. Med återkoppling försvann möjligheten att göra om draget. Utan den fungerade Gör om men rutan visade fel. Det pekar på en konflikt mellan två lagrade redigeringar. Interna detaljer om hur Live bygger sin historik är inte verifierade.

[`set` på live.numbox](https://docs.cycling74.com/reference/live.numbox/) hindrar utdata ur objektets utlopp. Det är ingen garanti mot en ändring i Live. [Parameterlägena](https://docs.cycling74.com/userguide/parameter_mode/) ger heller ingen kombination av vanlig Live-automation och osparat värde. Visible (Not Stored) kan visas för kontrollytor. I Lives vanliga MIDI Map-läge markerades de tre automatiserbara rutorna som mappningsbara. Hidden och Visible (Not Stored) fick ingen sådan markering. Inget fysiskt MIDI-meddelande provades.

### Konkret konflikt med automation

- Vi ritade en konstant kurva på 34,355 % i Lab Mapped. När pluginens värde skickades tillbaka med `set` blev kurvan inaktiv och Re-Enable Automation tändes. Det hände också vid återöppning. Lab Guard behöll sin aktiva kurva på 62,053 % när värdet redan stämde.
- I Lab Split satte vi en aktiv konstant kurva på **93,575 %** och ändrade bara pluginen till **23 %**. Vi skapade skillnaden medvetet. På disk var manuellt Live-värde **45,646 %**, kurvan ett eget värde och pluginens tillstånd samma som Oxford A. Vid öppning skickade Live 93,575 % **före** `live.thisdevice`. Provet ignorerade alla tidiga reglagehändelser för att skydda pluginen. Fem sekunder senare och även efter Play visade Live 93,575 % men pluginen låg kvar på 23 % och −28,3832 dBFS.
- Med en ramp följde pluginen förändringarna. Efter stopp visade ett enda Ångra att pluginen gick från 41,550 till 41,522 % medan reglaget stod kvar och kurvan låg kvar. Gör om återställde ljudet. Det är en indikation på att även pluginens Blob kan skapa oönskad historik under automation. Vi har inte räknat hur många steg som skapas.

Att vänta på nästa automationsvärde är därmed otillräckligt. Att skriva tillbaka alla panelvärden vid start är också riskabelt. Några av dem kan vara gamla manuella värden. Se [Live-parametrar](https://docs.cycling74.com/userguide/m4l/live_parameters/) och [Ableton om Undo History](https://github.com/Ableton/maxdevtools/blob/main/m4l-production-guidelines/m4l-production-guidelines.md#undo-history).

## Vad händer när pluginen saknas?

För att testa ett verkligt bortfall byggde vi [StateLabGain](../tests/state-lab/gain.cpp), en lokal VST3 med en gainparameter, ett eget sparat tillstånd och startvärde 50 %. Den exponerades tillfälligt via en länk i användarens VST3-mapp. Inga installerade pluginer flyttades. Länken är borttagen.

| Händelse | Värden och filinnehåll |
|---|---|
| Vanlig sparning och återöppning, Gain Lab | 23 och 74 %. Två olika lagrade tillstånd. Topp −38,7860 och −28,6360 dBFS. |
| Avsluta Live, flytta testfilen, starta Live och öppna igen | Båda värdarna tomma. Max rapporterade misslyckat uppslag två gånger vid återställning och två gånger vid nytt uppslag. Tonen gick igenom med −26,0206 dBFS. |
| Spara som Absent Lab medan pluginen saknas | De två sparade pluginpaketen var byte för byte oförändrade i jämförelsen av snapshotfältet `blob`. |
| Lägg tillbaka filen och tryck på testets Retry | Båda uppslagen misslyckades fortfarande. Efter `scan 0` och nytt `plug_vst3` laddades två instanser med **50 och 50 %**, båda −32,0412 dBFS. |
| Spara efter Retry som Retry Lab | Båda tidigare tillstånden ersattes av samma fabriksinställning i den nya kopian. |
| Öppna Absent Lab på nytt | **23 och 74 %** kom tillbaka med rätt nivåer. |

Det här skiljer **att hitta pluginen** från **att återställa rätt ljud**. Provet använde ett enkelt nytt namnuppslag utan extra tillstånd. Det visar en risk med den föreslagna förenklingen. Det säger inte att b6:s befintliga Retry har samma fel. Vi testade en egen VST3 och ett verkligt filbortfall, inte avinstallation av Oxford eller Spectre.

**Beslut om saknad plugin.** Det är accepterat att behöva öppna setet igen när Max kan hitta pluginen. Vid fel ska enheten släppa igenom torr stereo, visa den samlade engelska varningen med spårnamn och bevara inställningarna även om användaren sparar. Föreslagen text för detta fall är “Plug-in unavailable. Install the VST3 and reopen this Live Set to restore your settings.” Prova återöppning även med den valda lagringsformen i den färdiga wrappern. Befintlig Retry i b6 har inte ändrats. [Ableton beskriver felsökning av saknade pluginer](https://help.ableton.com/hc/en-us/articles/115000349184-VST-AU-plug-in-doesn-t-appear-in-Live-s-Browser). Vi har inte jämfört exakt samma bortfall med VST3 direkt i Live.

## Rekommendation för v2 med MIDI och automation

**Behåll Lives vanliga MIDI Map och automation.** För Oxford och Spectre skulle jag fortsätta med b6:s lagring. Då är värdens Blob Hidden och Live sparar varje ljudparameter en gång. Felet i Lab Mapped uppstod när vi också lät Max lagra hela pluginen. Det visar en risk med den kombinationen. Det är inget generellt förbud mot MIDI-mappning eller automation.

| Typ av inställning | Föreslagen hantering |
|---|---|
| Vanliga panelreglage | Automated and Stored med en valbar yta för MIDI Map. Samma parameter används för panel, MIDI, automation och återställning. |
| Inställningar som bara syns i VST3-fönstret | Om pluginen rapporterar dem kan de sparas i Live utan att ritas på panelen. Behåll befintlig automation där den finns. Stored Only passar nya värden som bara behöver återställning. |
| Internt tillstånd utan läsbar och skrivbar parameter | Undersök plugin för plugin. Krävs detta för rätt ljud räcker inte en lista med Live-värden. Ett helt pluginpaket som Stored Only är lämpligt för en ren öppningsknapp. Kombinationen med mappade reglage kräver ytterligare prov. |

**Exempel med Oxford Effect.** Vid start skickas det värde som Live har för reglaget när värden är klar. Finns en aktiv kurva används dess aktuella värde även om kurvan är konstant. Ett MIDI-drag eller en ändring på panelen går genom samma Live-parameter till Oxford. Vid svar från Oxford ska [ekoskyddet](../shared/editor-state.js#L1) kunna skilja ett redan skickat värde från en faktisk ändring i Sonnox-fönstret. Bara den nya ändringen ska föras tillbaka till ett redigerbart Live-reglage. En Rack Macro kan styra reglaget och göra det otillgängligt för skrivning. Se [känd avgränsning](../README.md#known-limitations-in-20-b7).

**Vad den vägen kostar.** Ljudet bygger på att alla viktiga förändringar går att läsa, följa och återställa via parametrar. [Oxfords inaktiva A/B-läge och presetnamn](pilot-oxford.md#L112) är redan accepterade undantag. För en framtida plugin med exempelvis en användarladdad impulsrespons behöver vi testa om själva filvalet finns kvar efter återöppning. Ett synligt reglage för mixprocent säger inget om det.

**Vad som kan förenklas.** Det finns inget krav på att läsa äldre v2-betor. Därför är läsning av gamla banker i [Oxford](../devices/oxford-inflator/controller.js#L13) och [Spectre](../devices/spectre/controller.js#L38) samt den äldre importvägen i [adaptern](../host/adapter.js#L129) kandidater för borttagning. Bevara kontrollen av VST3-klass och parameternamn. Återanvänd samma återställning vid start oavsett om användaren sist ändrade värdet med MIDI, i panelen eller i editorn.

**Underlag.** I de frysta b6-filerna har Oxford sju panelparametrar med standardläget Automated and Stored samt hostBypass som Stored Only. Spectre har 39 Live-parametrar för pluginen, varav 36 har en yta i Presentation. Tillgängligheten för mappning beror på aktuell sida. Tidigare prov omfattar [MIDI CC via virtuell CoreMIDI-källa](../tests/portable/verification.md#L175), [Sonnox-editor och automation i Oxford-piloten](../tests/portable/oxford-pilot-second-retest.md#L24) och [XY-drag i Spectre-kandidaten](../tests/portable/spectre-transfer-independent-qa.md#L9). Dessa är separata körningar. Vid denna uppföljning verifierades arkiv och automatiska tester för adapter, editor, Oxford och Spectre. Ingen ny fysisk MIDI- eller Live-körning gjordes.

### Kvar att verifiera i tillverkarens eget fönster

Vi kunde skicka öppna/stäng-kommandon men gränssnittet för provet visade bara Lives huvudfönster. Vi såg ingen verifierad musändring i Sonnox- eller Wavesfactory-fönstret. Testknapparna skriver direkt till pluginens parametrar via `vst~`. Det bevisar att instansen kan sparas utan separata reglage. Det bevisar inte att enbart en editorgest gör setet ändrat, att båda fönsterlägena fungerar eller att tillverkaren sparar interna inställningar utanför parameterlistan.

Nästa kontroll kan göras i **State Lab** utan att bygga om något. Öppna första Lab Oxford och ändra enbart Effect och Curve i Sonnox-fönstret. Stäng fönstret. Kontrollera att Live märkt ändringen innan någon annan åtgärd görs. Spara, öppna om och jämför fönster, panel och nivå. Upprepa med andra instansen och lämna dess fönster öppet vid sparning. Prova även en plugin där en ljudpåverkande inställning bara finns i editorn. Använd en separat kopia av setet för att bevara mätserien.

## Reproducera

- Kör `python3 tests/state-lab/generate.py` från projektroten. Detta bygger fristående testfiler under `build/State Lab Project`. De genererar intern ton och ger tyst utgång. Använd ett tomt separat ljudspår. Inga produktionsfiler behöver bytas.
- Ladda Lab Oxford två gånger, därefter Hidden, Snapshot, Dynamic, Spectre, Panel och Mapped. Använd testA respektive testB för värdena i tabellen. Lab Panel fick först testA och därefter ett manuellt drag. Vänta in stabil nivå och tryck check för en färsk mätning. Spara, avsluta Live, starta om, öppna och läs loggen. Guard, Split och Visible är extra kontroller för återkoppling.
- [Observatören](../tests/state-lab/observe.js) loggar tidsstämpel, testnamn, instansnyckel, händelse och data. Kör `python3 tests/state-lab/readout.py "build/State Lab Project/State Lab.als" "build/State Lab Project/events.jsonl"`. Lägg till `--detail` för pluginrapporter och toppändringar. Kontrollsummorna är de första tolv hextecknen av SHA-256 över JSON med sorterade nycklar. Jämför parameterlistor med varandra och snapshotfält med varandra. Läsningen av Lives interna filformat är en observation i den här versionen och används aldrig i enheten.
- Vid den här körningen finns kallstartens loggutdrag lokalt i `build/cold.jsonl`. De tre extra kontrollerna skrevs först till en separat byggmapp och loggade därför i `build/state-controls/events.jsonl`. En ny gemensam körning loggar alla i samma mapp. Originalset, binärer och fullständiga loggar hör inte till Git.
- Bortfallsprovet kräver separat byggd StateLabGain med Steinbergs VST3 SDK på macOS. Kör [byggskriptet](../tests/state-lab/build-gain.sh) med `sh tests/state-lab/build-gain.sh` och bygg sedan testvärden med `python3 tests/state-lab/generate.py --fixture`. Skriptet använder Clang och de befintliga SDK-biblioteken från [MaxHostPrecision](../tests/max-host/README.md). Annan plats anges med `VST3_SDK` och `VST3_LIB`. Skriptet installerar ingenting. De tre seten för bortfallsprovet kräver att Max hittar just denna testplugin på namn.
