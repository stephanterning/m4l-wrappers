# Fem V2-wrappers jämförda med direkt VST3 i Live 12

22 december 2026 · källkod `0eab896` efter publicerad 2.0-b8 · macOS 27.3 · Live 12.4.17 Suite · Max 9.1.5 · 2 048 sampels ljudbuffert i Live om inget annat anges · 64 sampels signalvektor i Max

**Beslut inför 2.0.** Behåll samma ljudväg och latenshantering i alla fem wrappers. Decapitator behöver ett nytt jämförelseprov vid 48 och 96 kHz innan vi kan ange att den låter som direkt VST3 vid dessa frekvenser. Det finns inget stöd för att ändra ljudet i de fyra andra produkterna. Lägg ingen särskild fördröjning eller omprioritering av automation vid 48 kHz i V2.

| VST3 | Latens direkt / V2 vid 44,1 · 48 · 96 kHz, sampel | Aktiv bearbetning | Två samtidiga kurvor |
|---|---|---|---|
| Black Box HG-2 1.10.2 | 32/32 · 32/32 · 32/32 | Inom uppmätt egenvariation | Godkänt |
| Decapitator 5.5.5.19885 | 62/62 · 62/62 · 110/62 | Godkänt vid 44,1. Avvikelse vid 48 och 96 | AutoGain påverkas av ordningen mellan parametrarna |
| Oxford Inflator 4.04.0 [14181] | 0/0 · 0/0 · 0/0 | Godkänt även med Band Split | Godkänt |
| Spectre 1.5.6 | 0/0, 60/60 och 64/64 vid varje frekvens | Godkänt i Normal, Good och Best. Se Bypass nedan | Godkänt |
| UADx Studer A800 1.5.21 [1913] | 86/86 · 86/86 · 118/118 | Inom uppmätt egenvariation | Godkänt |

## Gemensamt prov för varje ny wrapper

1. Bygg med `python3 build.py`. Ange versioner, ljudbuffert och signalvektor. Välj frekvens **innan** du laddar nya instanser. Prova frekvensbyte med befintliga instanser separat om du vill utreda omställning under drift.
2. Skicka samma periodiska stereosignal genom den installerade VST3-pluginen direkt och genom den frysta wrappern. Använd [signalen med 15 toner och en impuls per kanal](decapitator-b8-live12.md#oberoende-kontroll-av-ljudet). Räkna exakt 8 192 sampel per period även vid 44,1 kHz. Mät före mixern och tysta utgången efter mätpunkten. Kontrollera Pre och Post 0 dB, Compensate och Delta av samt motsvarande inställningar i pluginen.
3. I [48 parvisa prov](v2-parity-rates.tsv) växlade vi mellan enheterna på samma spår. Kontrollera först råsignalen med båda enheterna av. Live lägger fortfarande till den rapporterade fördröjningen för en avstängd enhet. Låt båda ställa in ny Quality före växlingen. Vänta 930 ms, läs en period, vänta ytterligare 420 ms och läs igen. Logga båda enheternas latens vid varje läsning.
4. Jämför de två sista tagningarna, en per ljudväg, utan att flytta vågformerna. Mät RMS för differensen och skillnaden i RMS-nivå. Positiv `direct_lag` betyder att direkt VST3 kommer senare enligt cirkulär korskorrelation. Kontrollera differensen mot de två egna upprepningarna. `-inf` anger digital tystnad. Mät en genomsläppande inställning separat. En tidsförskjutning i färgat ljud räcker inte för att avgöra latens.
5. Om rapporterad och uppmätt latens skiljer sig, upprepa med **ett separat spår per ljudväg**. Mät från råsignal till utgång före mixern. Prova också en minimal Max-enhet med `plugin~` → `vst~ 2 2` → `plugout~` och samma plugin. Särskilj fel i V2 från beteenden som går att återskapa utan V2.
6. Automatisera två parametrar på separata spår enligt nedan. Mät ljudet och kontrollera att Live visar aktiv automation. Om nivåerna skiljer sig, ändra tidsposition, buffert och inbördes slutpunkt var för sig. Upprepa med direkt VST3 i ett set som saknar wrappers.

### Inställningar i ljudprovet

- **HG-2** hade Saturation In på, Saturation 36 %, Pentode 68 %, Triode 54 % och Mix 100 %. Därefter Air på med 85 % och till sist Mix 0 %.
- **Decapitator** hade Drive 0, AutoGain på och Mix 100 %. Sedan Drive 8 och till sist Drive 0 med Mix 0 %.
- **Oxford** hade Input +3 dB, Effect 65 %, Curve +8, Output 0 dB och Clip på. Därefter Band Split på. Sista provet hade Effect In av, Band Split av och Input 0 dB.
- **Spectre** hade Band 3 Gain +6 dB, Mix 50 % och De-Emphasis på. Quality gick från Good till Normal till Best och därefter intern Bypass i Best.
- **Studer** hade 456, 15 IPS, +6, NAB, Auto Cal på, Noise av och båda nivåerna på 0 dB. Prova Repro, Input och Thru.

## Decapitator och samplingsfrekvens

| Live | Skillnad i RMS-nivå, V2 minus direkt, Drive 0 | RMS för differensen | Direkt senare, vänster / höger | Mix 0 % |
|---|---:|---:|---:|---|
| 44,1 kHz | 0,000 dB | −154,78 dBFS | 0 / 0 | Digital tystnad |
| 48 kHz | −0,106 dB | −54,16 dBFS | 0 / 0 | Digital tystnad |
| 96 kHz | −0,770 dB | −36,27 dBFS | 1 / 1 | Digital tystnad |

Nivåskillnaden gäller testsignalen. Vid 96 kHz och Drive 8 blev den −0,504 dB. Att flytta torrsignalen ett sampel skulle förstöra kontrollen med Mix 0 %. Skillnaden mellan 110 och 62 rapporterade sampel anger inte hur mycket man ska flytta ljudet.

På [separata spår vid 48 och 96 kHz](v2-parity-isolated.tsv) laddade vi Decapitator direkt i Live (DecN), i V2 (DecW), i en minimal Max for Live-enhet med `plug_vst3` (Name) och via fullständig sökväg (Path). Vid analysen räknades bara varje enhets egen latens bort. För de minimala enheterna användes svaret på [`get -10`](https://docs.cycling74.com/reference/vst~/). Alla tre Max-vägar motsvarade SDK-referensen vid 44,1 kHz med samma sampelsekvens. Direkt VST3 följde Lives frekvens.

Två testpluginer, en med enbart float32 och en med stöd för float64, fick rätt slutlig frekvens i Max. En separat spårning vid 48 och 96 kHz visade två konfigurationer före aktivering. Först kom 44 100 Hz med högst 1 024 sampel per block och därefter vald frekvens med högst 64 sampel. En egen SDK-värd som gav Decapitator dessa två konfigurationer fick rätt ljud. Den exakta orsaken i kombinationen av Max och Decapitator är därmed öppen. Se [felunderlaget till Cycling ’74 och Soundtoys](../../docs/decapitator-max-rate-report.md).

## Samtidig automation

I [99 spårmätningar](v2-parity-automation.tsv) användes sinus på 997 Hz till vänster och 1 209 Hz till höger med amplitud 0,025. Vid 120 BPM gick båda kurvorna från startvärde till slutvärde mellan slag 4 och 8, sedan tillbaka mellan slag 16 och 20 räknat från noll. Siffrorna är medianer av vänster toppnivå i dBFS med 100 ms mätfönster mellan slag 1–3, 10–15 och 22–24. De två parametervärdena i filen använder respektive Live-enhets skala. Jämförelsen gäller stabila nivåer, inte varje sampel längs ramperna.

| Produkt | Första kurvan | Andra kurvan |
|---|---|---|
| HG-2 | Pentode 35 → 74 % | Triode 51 → 64 % |
| Decapitator | Drive 2 → 8 | OutputTrim −3 → −9 dB |
| Oxford | Effect 15 → 85 % | Curve −23 → +16 |
| Spectre | Band 3 Gain +1,5 → +9 dB | Mix 20 → 80 % |
| Studer | Input 0 → +6 dB | Output 0 → −6 dB |

För de fyra andra pluginerna låg wrapper och direkt VST3 inom 0,001 dB från varandra på samtliga tre platåer vid alla tre frekvenserna. För Decapitator jämförde vi även effekten av att lägga till trimkurvan relativt samma ljudväg med enbart Drive.

| Decapitator vid Drive 8, AutoGain på | Direkt VST3 | V2 efter b8 |
|---|---:|---:|
| 44,1 kHz, 2 048 sampel | +3,70 dB | +3,70 dB |
| 48 kHz, 2 048 sampel | 0,00 dB | +3,70 dB |
| 48 kHz, 2 048 sampel, båda kurvorna 20 ms senare | +3,70 dB | +3,70 dB |
| 48 kHz, 512 sampel | +3,70 dB | +3,70 dB |
| 96 kHz, 2 048 sampel | +3,70 dB | +3,70 dB |

I testfilen står Drive för endast Drive och Both för ordinarie kurvor. Shift flyttar båda kurvorna 20 ms senare. Reverse vänder ordningen på automationskurvorna i setet. Early och Late flyttar enbart trimkurvans båda slutpunkter 250 ms tidigare respektive senare. Minus och Plus gör samma sak med 20 ms. Off stänger av AutoGain. `direct_only` upprepar provet vid 48 kHz och 2 048 sampel utan V2 i setet. Där upprepades skillnaden på 3,70 dB. Resultatet med 512 sampel gäller det testade arrangemanget.

### Oberoende kontroll av parameterordning

I [30 SDK-prov](v2-parity-queues.tsv) skickades Drive (D) och OutputTrim (T) vid samma sampel i samma block. Vi varierade ordningen i processorns parameterköer och i editorns styranrop oberoende av varandra. Med AutoGain på gav DT i processorn −9 dB trim och TD −12,7 dB vid alla tre frekvenserna. Med AutoGain av gav båda −9 dB. Att enbart ändra ordningen för editorn påverkade inte resultatet. Vi har inte loggat vilken köordning Live använde internt. Se [Soundtoys-rapporten](../../docs/soundtoys-decapitator-bug-report.md#8-simultaneous-drive-and-output-trim-automation).

Den publicerade b8 har dessutom ett [eget fel vid samtidig automation](decapitator-b8-live12.md#två-samtidiga-automationskurvor) som är rättat i källkoden efter b8. Det ska hållas isär från ordningsberoendet i den direkta pluginen.

## Spectre och intern Bypass

I Best med intern Bypass kom direktljudet 64 sampel tidigare i seriekedjan. Där bidrog den avstängda direkta enheten med 64 sampels fördröjning när wrappern spelade. I [24 mätningar på separata spår](v2-parity-spectre.tsv) vid 48 och 96 kHz gick båda signalerna igenom utan fördröjning när Bypass var aktiv. Direkt VST3 rapporterade samtidigt 60 i Good och 64 i Best. V2:s befintliga nollvärde följer uppmätt ljudväg och behövs för Delta. Se [felunderlaget till Wavesfactory](../../docs/spectre-bypass-report.md).

## Omfattning

[Adaptertestet](../max-host/adapter.cjs) kör värdkoden i varje byggd wrapper med simulerade svar på latensfrågan. Det kontrollerar gemensamt beteende vid omedelbart, fördröjt och oförändrat svar. Endast ljudproven ovan mäter vad de installerade pluginerna faktiskt gör. Resultaten gäller realtidsuppspelning i den angivna macOS-miljön. Windows, offlineexport och andra pluginversioner ingick inte.
