# Delta Listen i V2 – Live 12

21 december 2026 · Ableton Live 12 Suite · macOS · 512 sampels ljudbuffert · testunderlag för 2.0-b8

## Signalen som jämförs

För varje kanal är Delta den normala utgången efter Post Gain och Compensate minus den fördröjda ingången före Pre Gain. Om pluginen släpper igenom signalen, Pre är +6 dB, Post är −4 dB och Compensate är av, blir nettoförstärkningen +2 dB. Differensens amplitud är då cirka 25,9 % av ingångens. Med samma Pre, Compensate på och Post 0 dB ska det bli tyst.

I det första provet av koden från `4c9e999` fick även referensen +2 dB i alla fem wrappers. Före rättningen drogs pluginens ingång från dess utgång innan Post och kompensationen tillämpades. När Pre och kompensationen tog ut varandra och Post stod på noll kunde samma prov passera med båda beräkningarna. I vissa bypasslägen tvingades Delta dessutom till tystnad oavsett gain.

## Testmetod

- Fem separata tystade spår med en periodisk stereosignal, 15 toner per kanal och en impuls på olika ställen i vänster och höger kanal. Varje mätfönster omfattade 8 192 sampel per kanal efter stabilisering. Transporten var igång.
- I testkopior spelades rå ingång, signal efter Pre, VST3-utgång och wrapperutgång in vid samma ljudklocka. Referensen beräknades separat utifrån rå ingång och aktuellt antal sampel. Den förväntade Delta-signalen beräknades från VST3-utgången med Post Gain och eventuell invers Pre Gain. Vänster och höger kontrollerades var för sig med cirkulär korskorrelation. Som kontroll upprepades beräkningen med referensen ett sampel tidig respektive sen.
- Vid genomsläpp jämfördes även fördröjningen mellan den faktiska VST3-ingången och VST3-utgången. Ett konsekvent felaktigt rapporterat värde kan annars ge godkänt i ett test som enbart kontrollerar att subtraktionen följer värdens värde.
- Dessutom mättes de ordinarie byggda filerna separat vid 96 kHz utan mätkod i wrappern. Kedjan växlade mellan torr signal, vanlig utgång, Delta, vanlig utgång igen och i utvalda fall direkt VST3. För jämförelsen med direkt VST3 lades samma ingångsförstärkning före pluginen och motsvarande utgångsförstärkning efter. Lives fördröjning för avstängda enheter räknades med en gång. Vid byte av Quality fick direktinstansen först ställa in sitt eget läge.

## Resultat med verkliga plugins

Alla 120 fall hade samma tidsläge på båda kanalerna som den avsedda referensen. Tabellen visar största RMS-avvikelsen mellan uppmätt och separat beräknad Delta över båda samplingsfrekvenserna. Ett avsiktligt fel på ett sampel i den torra referensen gav cirka −38,6 dBFS i stället.

| Wrapper | Fall per frekvens | Latens vid 48 kHz, sampel | Latens vid 96 kHz, sampel | Största avvikelse, dBFS |
|---|---:|---:|---:|---:|
| Black Box HG-2 | 12 | 32 | 32 | −167,38 |
| Decapitator | 9 | 62 | 62 | −180,97 |
| Oxford Inflator | 9 | 0 | 0 | −169,98 |
| Spectre | 16 | 0 / 60 / 64 | 0 / 60 / 64 | −180,48 |
| Studer A800 | 14 | 86 | 118 | −174,99 |

[Samtliga mätningar](delta-live12.tsv) visar även nivåerna före, efter och under Delta. `ref_delay_l` och `ref_delay_r` är fördröjningen mellan rå ingång och rekonstruerad referens. `residual_dbfs` är felet i differensen. `-inf` anger digital tystnad. Ett starkt Delta kan vara korrekt om pluginen ändrar fas, nivå eller frekvensinnehåll. Se även [Studers fasprov](studer-delta.md).

- **Spectre** hade 0, 60 och 64 sampel i Normal, Good och Best. I Bypass gick signalen igenom direkt i samtliga tre lägen. Före rättningen låg värdet för Quality kvar i Good och Best. Vid byte Normal → Best med enheten avstängd kunde 0 stå kvar efter återaktivering trots 64 sampels ljudfördröjning. Efter rättningen stämde både återaktivering och återgång ur Bypass vid båda samplingsfrekvenserna. Värden hämtar aktuell latens när [Live aktiverar enheten](https://docs.cycling74.com/reference/live.thisdevice/).
- **HG-2** behöll 32 sampels fördröjning med Power av och med vart och ett av de två Bypass-indexen aktivt. **Decapitator** behöll 62 vid Bypass och Mix 0 %. **Oxford** gav noll med och utan Band Split och med Sonnox Bypass.
- **Studer** behöll sin fördröjning i Thru, IPS Off, Power Off och Master Bypass. Även Input, Sync och Repro ingick med Noise av. Vid byte av samplingsfrekvens testades nya instanser i separata set.

## Färdiga filer och direkt VST3 vid 96 kHz

I [alla 63 externa prov](delta-live12-external.tsv) låg referensen i rätt tidsläge i båda kanalerna. Den rekonstruerades som vanlig utgång minus uppmätt Delta och jämfördes med den separata torra signalen. HG-2 och Studer varierade något även mellan två inspelningar med samma inställningar. Största restnivå var −66,14 respektive −101,57 dBFS. Motsvarande skillnad mellan upprepade vanliga uppspelningar var −63,64 respektive −101,00 dBFS. Det är därför de samtidiga mätpunkterna behövs för att kontrollera själva subtraktionen.

25 av fallen jämfördes även med direkt VST3. `native_lag_l` och `native_lag_r` anger hur många sampel senare den direkta signalen kom jämfört med wrappern. `NA` betyder att direktjämförelse saknas.

- **Decapitator** rapporterade 62 sampel i Max och 110 direkt i Live. Vid Mix 0 % var ljudsignalerna identiska efter Lives kompensation och Delta var digitalt tyst. Vid aktiv bearbetning kom wrapperns signal ett sampel tidigare än direkt VST3. [Samma skillnad mättes tidigare](hg2-live12-qa.md). En generell korrigering med ett sampel skulle förstöra nollprovet vid Mix 0 %.
- **Spectre** med Mix 0 % gav digital tystnad i Delta i Normal. I Good och Best gav testljudet −44,25 respektive −50,17 dBFS i Delta. Vid samma inställningar var utgången identisk med direkt VST3 i alla tre fallen. Egen Bypass vid neutrala gainvärden gav tyst Delta i alla tre lägen.
- **HG-2, Oxford och Studer** hade noll sampels förskjutning mot direkt VST3 i de jämförda lägena.

Proven gäller de installerade pluginversionerna vid stabila inställningar och efter lägesbyten. En ny plugin som rapporterar fel latens måste provas med en separat referens. Ramverket kan inte avgöra från valfritt processat ljud hur mycket av en fasändring som är avsiktlig. Vid utökad buffert krävs tillräcklig ljudhistorik innan Delta och kompensation kan återges. Ingen ny offlineexport eller Windows-körning ingick.

## Latens och kompensation utan VST3

De [två tysta proven](gain.md#silent-tests-in-live) använder produktionskoden för Pre, Post och mätning. **Lab Ramp** kontrollerade varje sampel i 13 steg vid 96 kHz. De 480 sampel långa ramperna, ändrad kompensation, Post under aktiv Delta och rå stereo vid bortfall passerade.

**Lab Alignment** använde en separat Gen-fördröjning för den simulerade pluginen och en för den förväntade signalen. V2:s tre [MSP-fördröjningar](https://docs.cycling74.com/reference/delay~/) växte när det behövdes. Sekvensen i sampel var 0 → 1 → 64 → 110 → 4 095 → 4 096 → 4 097 → 16 384 → 65 536 → 262 144 → 118 → 0. Den största fördröjningen motsvarar cirka 2,73 sekunder vid 96 kHz.

- Med korrekt latens var högsta absoluta felet vid kompenserade Pre-ramper mellan +24 och −24 dB cirka 6,94 × 10⁻¹⁸. Delta höll sig under 9 × 10⁻¹⁸ under en egen −18 dB-ramp. Största avvikelsen i LUFS, RMS och Peak var mindre än 1,1 × 10⁻¹⁴.
- Med 64 sampels verklig fördröjning och avsiktligt rapporterade 63 blev Delta-toppen 0,00333 respektive 0,00409. Toppmätningen avvek då 3,38 dB under de extrema gainändringarna. Testet upptäcker därmed en förskjutning på ett sampel.
- När alla fem pluginproven och Lab Alignment körde samtidigt gav en tidig toppavläsning i första nollfallet 0,0318. I det separata provet ökades väntan efter växlingen från 150 till 350 ms för att undvika att mätfönstret innehåller övergången. Alla fall passerade utan ändring i ljudkoden. Exakt orsak till den enskilda avläsningen är inte fastställd. Lab Ramp kontrollerade själva övergången separat, sampel för sampel.

## Distributionsfiler för 2.0-b8

De fem ordinarie enheterna i Live-provet hade fortfarande paneltexten v2.0-b7. En jämförelse av samtliga inbäddade filer i varje paketerad enhet mot motsvarande testbygge visade att endast versionsetiketten ändrats till v2.0-b8.

| ZIP-fil | SHA-256 |
|---|---|
| Black Box HG-2 Wrapper v2.0-b8.zip | `800cf87d88502489b16af033613c7b35ec5c4401a88e9d6a22c5e4434a44ce3a` |
| Decapitator Wrapper v2.0-b8.zip | `08fab43cd7940853ae7306387cb84155733a3027ec1c85ef4196b9c426eaed1d` |
| Oxford Inflator Wrapper v2.0-b8.zip | `76c6ac20bacd420d54156469f5eacdb513e58c2c1005955eb5daa334401f4ef0` |
| Spectre Wrapper v2.0-b8.zip | `87f72e541f1115373909123ccb70f31fffd7334e4158087eca344080d190cea8` |
| Studer A800 Wrapper v2.0-b8.zip | `e6f3379b6fa877552617b7dd62aa11167ef6649ec193eec9623bf5d5a1d0115c` |
