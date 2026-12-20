# Live-test av M4L Wrappers 2.0-b7

**Normala paneldrag, fria reglage i VST3-fönstren och sex automationskurvor klarade provet.** Det viktigaste undantaget för sparning är ett reglage som redan styrs av ett Rack Macro. En ändring i pluginfönstret kan då höras ända tills setet öppnas igen. Gör om efter en matchning via Macro har en begränsning. Spectres latens vid vanlig projektöppning är [åtgärdad och omprovad](#uppföljning-av-spectre-vid-projektöppning).

Provat på macOS med Live 12.4.17, ljudmotorn på, 96 kHz och 64 samplars MSP-vektor. Testkopiorna hade samma patchar och inbäddade resurser som de tre enheterna i `dist/v2/`. De tillfälliga seten låg i `build/State Lab Project/`. Live laddade om seten i samma körning. Det här provet omfattar varken omstart av programmet, Windows, fysisk MIDI eller Decapitators AutoGain. Rack Macro var det valda mappningsprovet.

## Återställning och Ångra i praktiken

En vanlig musgest i panelen gick att ångra och göra om i ett steg per riktning. I Oxford ändrades Effect från 6 till 45,39 %, i Decapitator Tone från 0 till +7,94 dB och i Spectre band 3 från 632,50 Hz och 0 dB till 972,91 Hz och +5,31 dB. Båda axlarna följde med i samma ångrasteg. De fyra värdena var de enda som ändrades bland 78 manuella parameterfält i det sparade setet.

| Ändring direkt i tillverkarens fönster, utan Macro på reglaget | Ångra och Gör om | Efter sparning och återöppning |
|---|---|---|
| Sonnox Effect 45,39 → 71,67 %, sedan Curve −21,68 | Effect återgick till 45,39 och sedan 71,67 % | Effect 71,67 % och Curve −21,68 |
| Soundtoys Style A → E och Mix 100 → 73 % | Varje ändring kunde ångras och göras om separat | E och 73 % i panelen, även visuellt bekräftat i pluginfönstret |
| Wavesfactory band 4 från 2 460 Hz och 0 dB till 2 438,84 Hz och +6,55 dB | Ett steg per riktning för hela draget | Båda värdena återkom. Band 3 var valt när panelen öppnades igen. |

I ett separat prov ändrades bara Sonnox Effect till 25,75 %. Setet sparades med fönstret öppet. Efter återöppning var Curve oförändrad och historiken tom. Med samma två toner (997 och 1 209 Hz, amplitud 0,025) var vänsterkanalens topp efter hela racket 0,0380381 före och 0,0380375 efter. Det är mindre än 0,001 dB skillnad. Detta kontrollerar de provade reglagen och nivån. Inställningar som aldrig rapporteras till Live omfattas inte.

## Automation och historik

I en testkopia förbereddes sex riktiga Arrangement-kurvor. De spelades upp i Live vid 120 BPM. Från slag 8 till 16 steg Oxford Effect 15 → 85 %, Decapitator Tone −6 → +6 dB och Spectre Band 3 Gain 1 → 10 dB. De återgick mellan slag 32 och 40. Curve låg kvar på 12, Mix på 57 % och Band 3 Frequency på 780 Hz. De manuella värdena skilde sig från kurvorna.

- Byt spårnamn och ångra före uppspelning. Under hela första körningen var Ångra tomt och Gör om tillgängligt. Gör om återställde spårnamnet. Alla sex parametrarna hade aktiv automation vid samtliga 94 avläsningar.
- Spara och öppna igen. Alla 78 manuella värden var oförändrade. Samtliga sex kurvor hade kvar sina mål, tidpunkter och värden. Alla sex följde automationen i ytterligare två körningar med 86 respektive 83 avläsningar. Historiken förblev tom. Kontroller i de öppna pluginfönstren följde uppspelningen.
- Dra Effect i Sonnox-fönstret när kurvan står på 85 %. Efter draget visades 44,69 %. Ångra gav det föregående manuella värdet 71,67 % och Gör om gav 44,69 %. Automation var fortfarande åsidosatt. Samma beteende syntes när vi ändrade den exponerade Live-parametern i direkt VST3. **Re-Enable Automation** aktiverade kurvan igen. Ett separat paneldrag gav samma beteende. När setet med åsidosatt automation öppnades igen styrde kurvan och 15 % visades. Endast det manuella Effect-värdet hade ändrats i filen.

[Avläsningar under uppspelning](b7-automation.tsv) kommer från Live API vid förändring, annars ungefär varje sekund. De visar förloppet och historiken vid avläsningarna. De mäter inte samplingsprecision eller inspelning av ny automation.

## Rack Macro och VST3-fönster

Sju mappningar skapades med Map i ett Audio Effect Rack. De fanns kvar efter återöppning, även efter att panelen i Spectre bytt band.

| Macro | Värde av 127 | Verkan efter återöppning |
|---|---:|---|
| 1 Oxford Effect | 98 | 77,17 % |
| 2 Decapitator Tone | 52 | −2,17 dB |
| 3 Spectre Band 3 Gain | 42 | +3,97 dB |
| 4 Oxford Band Split | 124 | På |
| 5–7 Oxford Match LUFS, RMS och Peak | 0, 0, 0 | Släppta, Post Gain kvar på −2,83 dB efter matchning |

Med band 4 valt ändrade Macro 3 fortfarande bara band 3. Ångra och Gör om fungerade både för reglaget och för Band Split.

**Så uppstår en osparad ändring.** Låt Macro 1 styra Effect. Dra sedan Effect i Sonnox-fönstret från 77,2 till 24,9 %. Ljudet ändras, men inget ångrasteg tillkommer och Macro 1 står kvar på 98. Spara och öppna igen. Effect är tillbaka på 77,2 %. Samma sak inträffade med Tone i Soundtoys. De 78 manuella värdena och de sju Macro-värdena var identiska i alla tre filerna. Vänster topp gick från 0,03409 till 0,02766 för Effect respektive 0,02703 för Tone och återkom till 0,03409 efter öppning.

I Spectres XY-drag var bara Gain mappad. Frekvensen 967,49 Hz sparades. Gain 8,28 dB återgick till Macro-värdet 3,97 dB. **Ett enda drag kan alltså återställas delvis.**

När pluginen redan har ändrat sitt ljud ser [writeEditorValue](../../shared/editor-state.js) att Live-parametern har `is_enabled = 0` och avstår från att skriva till den. Vid öppning styr Macro igen. Använd Macro för de tilldelade reglagen eller ta bort mappningen före redigering i pluginfönstret. [Avläsningarna vid sparproven](b7-recall.tsv) visar även de första tillfälliga värdena innan initialiseringen är klar.

## Gain Match och Gör om

Alla tre Oxford-knapparna fungerade var för sig med ett Macro från 0 till 127 och tillbaka till 0. Med Post återställt till 0 dB före varje prov gav samtliga −2,83 dB på testsignalen. Att släppa knappen behöll nivån.

1. Kör uppspelning, invänta giltig mätning och använd två separata Macro-rörelser för att trycka och släppa Match RMS.
2. Ångra tre gånger. Först ångras släppet, sedan Post Gain, sedan trycket. Macro och Post är nu båda på noll.
3. Låt uppspelningen fortsätta tills mätaren visar en matchningsbar skillnad. Gör om första rörelsen. Post ändras igen till −2,83 dB, Macro står på 127 och Live visar **Nothing to Redo**. Släppet kan inte längre göras om.

[gainmatch](../../shared/meter-controls.js) räknar på den senaste mätningen och skriver Post när knappen aktiveras. Gör om kan därför orsaka en ny ändring. När mätningen var spärrad gick alla tre stegen att göra om i ett LUFS-prov. Ett vanligt klick på Peak i en omappad panel gav −1,65 dB, ett ångrasteg tillbaka till 0 och fungerande Gör om även för en efterföljande spårnamnsändring. För ett förutsägbart ångrasteg är panelklick säkrast i de provade fallen.

## Ljud och rapporterad latens före rättningen

I fem upprepade öppningar av samma sparade rack med Spectre i Good visade Live i ordning **60, 0, 60, 60, 60** samplar vid sista avläsningen. Nollan kvarstod i 6,7 sekunder fram till setbytet. Även vid en tidigare öppning låg värdet kvar på 0 under 26,7 sekunder. Vid första automationsprovet ändrades 0 till 60 när bandet började röra sig. Samma Macro-värden, Post och stabila toppnivå återkom.

Ett separat ljudprov använde samma sparade rack mellan två mätpunkter med en periodisk stereosignal. Alla sex öppningarna gav 60 samplar för Spectre. Sista kompletta 8 192 stereosamplen i varje körning jämfördes med första körningen. Förskjutningen var noll och största absoluta skillnaden högst 0,000000030. De här sex proven fångade aldrig nollan. Därför gjordes även parallellprovet nedan.

### Jämförelse med direkt VST3

Live spelade samma signal genom direkt VST3 och wrapper i serie, med bara en aktiv åt gången. Ordningen växlade AB, BA, AB, BA. Tabellen visar medianen av fyra fönstermedianer per väg, 151–152 block per fönster, i mikrosekunder på ljudtråden per 64 samplar inklusive mätsträckan. Latens är Lives `latency_in_samples` för den aktiva enheten. [Enskilda mätpar](b7-timing.tsv) innehåller också RMS samt förskjutning vid cirkulär korskorrelation per kanal.

| Inställning | Direkt µs | Wrapper µs | Direkt samplar | Wrapper samplar |
|---|---:|---:|---:|---:|
| Oxford Split av | 26,17 | 79,98 | 0 | 0 |
| Oxford Split på | 26,23 | 78,94 | 0 | 0 |
| Spectre Good | 149,40 | 174,15 | 60 | 60 |
| Spectre Normal | 37,83 | 61,81 | 0 | 60 |
| Spectre Best | 280,56 | 306,38 | 64 | 0 |
| Decapitator grundläge | 188,56 | 281,38 | 110 | 62 |

**Separat belastningsprov av Spectre.** Vid växling Good → Normal → Best via Live API sattes Quality först med wrappern avstängd. I samtliga fyra mätpar per läge rapporterade wrappern föregående latens efter bytet. Normal kom 60 samplar tidigare och Best 64 senare än direktvägen i just den här seriekopplingen. Efter tidsjustering var största absoluta skillnaden under 0,000000060. Vid manuell ändring med aktiv enhet, Ångra och Gör om följde latensen läget. Även manuellt byte med avstängd enhet gav rätt värde efter aktivering. Att stänga av enheten räcker alltså inte ensamt för att återskapa felet. [Värden](../../host/adapter.js) läser om latensen vid parameterändringar och efter 50 ms. Provet fastställer inte var i kedjan det gamla värdet blir kvar. Detta var styrning via Live API under prestandamätning. Ingen automationskurva för Quality användes.

**Decapitator** låg cirka 0,11 dB lägre i RMS än direkt VST3. Skillnaden 62 mot 110 vid 96 kHz har [observerats tidigare](../../docs/pilot-decapitator.md). Den säger i sig inget om ett fel på 48 samplar efter Lives kompensation. Vågformerna skiljer sig även efter förskjutning. Detta var inget nytt impulstest av export.

Samtliga sex kontroller i [bygginstruktionen](../../README.md#build-from-source) kördes med godkänt resultat. Resultaten ovan avser den ursprungliga b7 före följande rättning.

## Uppföljning av Spectre vid projektöppning

**Felet gick att mäta i ljudet vid vanlig öppning, utan automation, Macro eller byte av Quality.** Med sex Spectre-instanser i Good kunde alla sex ligga 60 samplar (0,625 ms vid 96 kHz) efter samma VST3 direkt i Live. Vid nästa kontrollöppning med samma gamla bygge låg alla rätt. Även fem öppningar med ett ensamt par låg rätt. Det är ett sporadiskt fel.

### Så upprepas parallellprovet i Live

1. Skicka samma korta puls till båda kanalerna var 4 096:e sampel. Lägg ett Audio Effect Rack på spåret med två parallella kedjor. Panorera direkt VST3 helt vänster och wrappern helt höger. Använd Good, De-Emphasis på, Mix 50 % och bandförstärkning 0 dB på båda.
2. Mät efter racket före den tystade utgången. Duplicera till sex spår med separata mätare, spara och öppna igen. Rör inga reglage. Jämför vänster och höger topposition i samma period och läs båda enheternas `latency_in_samples` före och under uppspelning. Positiv skillnad betyder att wrappern ligger efter.
3. [Mätparen före och efter ändringen](b7-spectre-recall.tsv) visar sista avläsningen före Play och spannet under uppspelning. Båda kontrollöppningarna av originalet och alla tre slutprov av `dist/v2` ingår. Tillfälliga försöksvarianter ingår inte.

**Orsak och ändring.** Under laddningen kunde `vst~` fortfarande svara 0 vid kontrollen efter 50 ms, trots att ljudet sedan fördröjdes 60 samplar. Utan nya redigeringar kunde 0 stå kvar. En extra läsning vid första ljudblocket räckte inte och togs bort. [Spectre](../../devices/spectre/device.json) använder nu [värdens befintliga kontroll](../../host/adapter.js) efter 250 ms vid initialisering och läser också om latensen när uppspelningen börjar. Den omedelbara avläsningen finns kvar. Inga nya klockor eller fördröjningar av ljudet tillkom. Vanliga ändringar efter initialiseringen behåller 50 ms. Oxford och Decapitator behåller tidigare beteende.

**Resultat.** Vid samtliga 18 jämförelser (tre öppningar × sex par) rapporterade båda vägarna 60 samplar vid sista mätningen före Play och under uppspelning. Skillnaden i ljud var noll samplar. Även ett ensamt par låg rätt. Enstaka tidiga mätningar under laddning visade fortfarande en övergående skillnad. Provet omfattar inte export eller uppspelning från första möjliga ljudblock. Det verifierar inte byte av Quality via Live API med avstängd enhet.

De sex vanliga automationskurvorna var aktiva vid samtliga 83 avläsningar i omprovet. De rörliga reglagen nådde sina respektive ändlägen och återvände. Undo och Redo var tomma och Spectre rapporterade 60 samplar hela körningen. De sju Macro-värdena och Post Gain −2,83 dB återkom i det sparade racket.
