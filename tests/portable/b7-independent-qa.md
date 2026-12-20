# Oberoende slutprov av 2.0-b7

> **Uppföljning efter provet.** Rapporten gäller `e125e4d` och skrevs innan HG-2 tillkom. I `fc51bff` begränsades den interna fördröjningen till 4 095 samplar. [Omprovet i Live](gain.md#boundary-tests) bekräftade att nivåspiken på +48 dB i avsnitt 1 försvann. Vid 4 096 samplars faktisk latens kommer kompensationen fortfarande en sampel för tidigt. Live får hela latensvärdet.

**Gå vidare till intern beta med de tre testade pluginerna. Rätta gränsen 4 096 före release med utlovat stöd för hela intervallet.** Inget testat pluginläge kom i närheten av gränsen.

Jag jämförde `595f316` med `e125e4dccc6f2058067f2764159940ed49bb2277`, byggde med `python3 build.py` och körde alla sex kontroller i README utan fel. Miljön var macOS 27.3, Live 12.4.17 Suite, 96 kHz. Jag använde egna kopior av lokala QA-set med nya loggar i `build/Independent Project`. Kopiorna av de tre enheterna hade identiska kontrollsummor med dist/v2. Jag uteslöt en första öppning av fel set och en körning utan egna mätdata. Produktkoden är oförändrad.

## 1. Compensate ger en kraftig nivåspik vid exakt 4 096 samplar

**Bekräftat i den gemensamma ljudvägen, 2 av 2 prov.** Risken uppstår om en processor med denna latens används med Compensate medan Pre ändras. Den praktiska sannolikheten är låg för dagens tre produkter. Konsekvensen kan bli stor. Med en simulerad neutral processor ska toppamplituden vara 0,05. Jag fick 12,55943 på båda kanalerna, **48 dB för högt**, och Peak visade motsvarande skillnad. Vid 1 och 4 095 var största absoluta felet 6,94 × 10⁻¹⁸. Torrsignalens fel var noll.

Reproducera med den [tysta proben](alignment.js) och [byggaren](alignment.py) i en separat testkopia. Byt listorna 0, 64, 110 till 1, 4095, 4096 i båda filerna. Kör i Live med tyst utgång. Låt Pre växla mellan +24 och −24 dB enligt proben. Behåll 4 096 som styrvärde i följande kontroller.

| Maxkapacitet i delay~ | Argument till fem Gen-delay | Topp vid 4 096 | Peak in minus ut |
|---:|---:|---:|---:|
| 4096 | 4096 | 12,55943 | −48 dB |
| 8192 | 4096 | 12,55943 | −48 dB |
| 8192 | 4097 | 0,05000 | 0 dB |

Den sista raden ändrade enbart en fristående testpatch. [Gen-dokumentationen](https://docs.cycling74.com/reference/gen_dsp_delay/) beskriver argumentet som maxfördröjning. Mätningen visar att det behövs marginal i denna konfiguration. Rekommendationen är att prova 4 097 i [de fem delay-objekten](../../host/portable_audio.py#L85), behålla parametergränsen 4 096 och lägga till ett permanent gränsprov. Kontrollera minne och CPU eftersom större buffertar kan kosta mer per instans. B6 använde samma storlek för Delta. Fördröjningen av Pre-faktorn är ny i b7. Jag har inte mätt Delta separat vid gränsen.

## 2. Spectre efter omstart

Jag avslutade Live och öppnade sex parallella par i Good som första testset efter den tomma startmallen. Samma impuls matade direkt VST3 och wrapper i separata rackkedjor. Jag läste av toppositionen i 4 096 samplar per kanal ungefär var 250 ms. Alla sex visade övergående 60 samplars skillnad under laddningen. I två par låg ljudet fortfarande 60 samplar efter vid en avläsning där båda redan rapporterade 60. De sista tolv avläsningarna före Play och alla 64 under Play per par visade noll samplars skillnad. En kallstart räcker inte för att utesluta sporadiska fel. Första möjliga ljudblock och offlineexport återstår.

Behåll tills vidare den omedelbara läsningen, kontrollen efter 250 ms och kontrollen vid Play i [värden](../../host/adapter.js#L101). [Abletons riktlinjer](https://github.com/Ableton/maxdevtools/blob/main/m4l-production-guidelines/m4l-production-guidelines.md#initialization) prioriterar bestämd initieringsordning och signal om att en asynkron operation är klar. Här läser värden om [vst~ get −10](https://docs.cycling74.com/reference/vst~/) efter att bearbetningen kunnat starta. Att ta bort kontrollen kan lämna kvar en tidig nolla. En längre fast väntan kan förlänga tiden med fel kompensation. Jag ser inget belägg för ytterligare väntetid.

[Mätdata från gränsproven](b7-independent-dsp.tsv) och [samtliga avläsningar vid kallstart](b7-independent-cold.tsv). Quality 0,5 direkt och 1 i wrappern motsvarar Good på respektive skala. Index anger avläsningsordning inom paret. Tidiga avläsningar under laddning kan innehålla föregående ljudblock.

## 3. Spectre kan behålla föregående latens

Jag upprepade [det tidigare belastningsprovet](b7-live-qa.md) med två mätpar per läge. Under pågående uppspelning i serie, växla Device On via Live API så att bara den direkta vägen är aktiv. Sätt Quality på båda till nästa läge, vänta drygt tre sekunder och aktivera wrappern medan direktvägen stängs av. Sätt samma Quality igen. Mät sedan med omvänd ordning. Gå från Good via Normal till Best.

I Normal var wrappern 60 samplar tidig i 2/2 par och i Best 64 sen i 2/2, i båda kanalerna. Quality var rätt vid avläsning. I Good låg ljudet rätt i 2/2. Resultatet visar en verklig förskjutning i denna signalkedja. Jag har inte visat att en ensam wrapper får samma fel eller att felet är nytt sedan b6. Direktvägen var aktiv vid första bytet av läge, så detta är inte ett symmetriskt prov av ändring i avstängt läge.

Det kan påverka fasen vid parallell bearbetning efter styrning från en annan enhet. I [mitt omprov med omvänd aktiveringsordning](b7-independent-reverse.tsv) var wrappern aktiv vid första bytet. Båda vägar rapporterade nu rätt latens i alla sex par. Ändå låg wrappern relativt direktvägen +60 i första Normal-paret och −64 i första Best-paret. Andra paret i varje läge var rätt. Resultatet visar att även ordningen påverkar ljudjämförelsen. Det går inte att tillskriva wrappern hela förskjutningen från ett serietest. Däremot kvarstod fel rapport på wrappern i originalordningen längre än i direktprovet. Dokumentera och isolera respektive väg mot en tredje, oförändrad referens före kodändring. Pröva avläsning vid återaktivering om felet följer wrappern. Ytterligare en timer efter parametervärdet kan löpa ut medan enheten fortfarande är avstängd. Det tidigare manuella provet med fungerande byte ingår inte i mina mätningar.

## 4. Ljud och CPU mot direkt VST3

[Mätpar och korskorrelation per kanal](b7-independent-timing.tsv). Varje cell för CPU visar medelvärdet av två blockmedianer, AB och BA, i µs per 64 samplar inklusive mätsträckan. Varje fönster omfattade 151–152 block. CPU-tiderna beskriver denna dator och körning.

| Läge | Direkt µs | Wrapper µs | Rapporterat direkt / wrapper | Uppmätt förskjutning i samplar |
|---|---:|---:|---:|---:|
| Oxford Split av | 26,6 | 72,4 | 0 / 0 | 0 |
| Oxford Split på | 26,4 | 77,0 | 0 / 0 | 0 |
| Decapitator grundläge | 187,0 | 274,5 | 110 / 62 | −1 |
| Spectre Good | 139,3 | 164,9 | 60 / 60 | 0 |
| Spectre Normal | 27,8 | 50,4 | 0 / 60 | −60 |
| Spectre Best | 268,1 | 290,6 | 64 / 0 | +64 |

Oxford gav identiska 8 192-samplars stereofönster i 4/4 par. Decapitator gav RMS 0,041472 mot 0,042013 direkt i 2/2 par (−0,11 dB). Efter bästa cirkulära förskjutning var största kvarvarande amplitudskillnad 0,038. Olika vågformer gör −1 osäkert som fördröjningsmått. Skillnaden i rapporter bevisar inte ett placeringsfel på 48 samplar. Nivå och rapporter stämmer med [tidigare prov](b7-live-qa.md). Följ upp separat om målet är identiska vågformer. Ingen utredning av AutoGain eller trimOrigin ingår.

## 5. Två varningar vid blandade laddningsfel

**Mindre avvikelse, 1/1 öppning.** I tre tillfälliga testkopior ersatte jag förväntat klass-ID för Oxford med 32 nollor och angav obefintliga pluginnamn för de andra två. Öppna alla tre på samma spår i ett rack. Jag väntade mig en samlad engelsk varning. Först kom klassfelet för Oxford, sedan en gemensam dialog för Decapitator och Spectre. Båda angav rätt spår, QA Mixed Faults, och instruerade om återöppning på engelska. Vänster kanal visade 0,02500000037 mot insignalens 0,025. Jag mätte inte höger kanal i detta felprov.

[Den gemensamma kön](../../shared/missing-plugin.js#L53) töms efter ungefär 650 ms utan nya fel. [Ett saknat namn](../../host/adapter.js#L65) kan kräva tolv kontroller med 250 ms mellanrum. Det räcker för två omgångar. Acceptera för intern beta. Om en dialog per öppning är ett absolut krav, samordna pågående uppslag med en tidsgräns. En längre generell väntan fördröjer även ensamma fel och en räknare utan tidsgräns kan fastna vid borttagning. Retry är avsiktligt borttagen enligt överlämningen.

## 6. Automation, sparning och Ångra

[Live-avläsningar](b7-independent-watch.tsv) har körningsnummer 1 och 7 för automation, 3 för felprovet samt 5 och 9 för Macro. De första raderna efter laddning kan visa tillfälliga värden. Toppvärdet gäller vänster kanal efter racket.

- Spela sex Arrangement-kurvor, stoppa, spara, byt set och öppna igen. Alla 78 manuella värden och de sex kurvornas tidpunkter och värden var identiska i filerna. Under uppspelning var sex kurvor aktiva vid 78/78 respektive 83/83 avläsningar, utan poster i Ångra eller Gör om. Oxford Effect gick 15 → 85 → 15, Tone −6 → 6 → −6 och Band 3 Gain 1 → 10 → 1. Spectre rapporterade 60 hela tiden. Detta provar uppspelning, inte inspelning av automation.
- Med transporten stoppad återkom sju Macro-värden på 98, 52, 42, 124, 0, 0, 0. Höj Macro 2 till 53. Tone gick från −2,173228 till −1,984251 dB. Ångra och Gör om följde båda värdena. Efter sparning och återöppning stod Macro kvar på 53, Tone på −1,984251 och Oxford Post på −2,83 dB. Sluttoppen var 0,0339557454 både före och efter. Clip 0 dB via Lives tillgänglighetskontroll följde 1 → 0 → 1 → 0 → 1 vid ändring, Ångra, Gör om och Ångra.
- Jag kunde inte verifiera Sonnox originalfönster eller ett vanligt musdrag i panelen. Automatiserade koordinatklick gav ingen säker ändring även på en kontroll som fungerade via tillgänglighetsgränssnittet. Räkna dessa som öppna manuella prov. Jag har inte upprepat tidigare manuella Gain Match-tryck, andra editorer eller b6 i Live. Jämförelsen med b6 gäller kod. Jag ser inget i de egna sparproven som motiverar att återinföra bank eller en andra Live-skrivning som kan konkurrera med automation.
