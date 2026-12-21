# Studer A800 Wrapper V2 – Delta Listen

21 december 2026 · Live 13.0b30 · UADx Studer A800 1.5.21 · macOS · 96 kHz

> Historiskt prov av b7. Jämförelsen använde pluginens in- och utgång. När Pre och kompensationen tar ut varandra och Post är 0 dB ger det samma resultat som i den [nya jämförelsen av hela kedjan](delta-live12.md). Provet med separat Post Gain utgick från b7:s definition.

**Godkänt mot direkt VST3.** Med en syntetisk kick i Sync var Delta bara 0,24 dB svagare än den processade signalen. Samma differens uppstod när vi körde UADx direkt i Live och subtraherade den torra signalen i efterhand. Det går alltså att få nästan samma nivå på båda signalerna även när subtraktionen är korrekt.

## Nivå och fas

Band 900, 15 IPS, Cal +6 dB, NAB, Auto Cal på, Noise av, Input och Output 0 dB. Pre Gain +3,78 dB, Compensate på och Post Gain 0 dB. Tabellen visar RMS i dBFS. Sista kolumnen visar nivån på skillnaden mellan wrapperns Delta och den separat beräknade differensen från direkt VST3.

| Testsignal | Läge | Processat | Delta | Delta relativt processat | Avvikelse mot direktprovet |
|---|---|---:|---:|---:|---:|
| Syntetisk kick | Sync | −21,67 | −21,91 | −0,24 dB | −138,38 |
| Syntetisk kick | Repro | −21,67 | −21,91 | −0,24 dB | −137,62 |
| Syntetisk kick | Input | −22,20 | −41,85 | −19,65 dB | −154,15 |
| 46,875 Hz | Sync | −20,68 | −18,36 | +2,32 dB | −133,66 |
| Flerton, stereo | Sync | −23,26 | −21,46 | +1,80 dB | −128,43 |

Vid 46,875 Hz var fasförskjutningen mot den torra referensen +94,59° i både wrappern och direkt VST3. I flertonstestets vänsterkanal var fasförskjutningen +2,4° vid 503,9 Hz och −96,0° vid 8 003,9 Hz. Där låg Delta 26,1 dB under respektive 3,9 dB över den processade tonen. Delta återger även ändringar i fas och nivå. Hur mycket som släcks ut beror därför på ljudets frekvensinnehåll.

## Metod

- En separat, tyst testkedja innehöll signalgenerator, direkt VST3, den byggda wrappern och inspelning före tystning. Både spår och huvudutgång var neddragna. Studer-filen var identisk med [den som testades i Live 12](studer-trim-release-live12.md). Ljudprovet kördes i Live 13 Beta för att lämna det öppna Live 12-setet orört.
- Första provet använde en periodisk flerton med 15 frekvenser per kanal och 8 192 sampel per period. Andra provet använde 32 768 sampel med en syntetisk kick i vänster kanal och en sinus på 46,875 Hz i höger. Kicken hade fallande tonhöjd från 229 till 49 Hz. Mätningarna avser en hel period efter stabilisering.
- För den torra referensen var båda enheterna avstängda i Live. Referensen blev identisk i början och slutet av varje körning. Därefter kördes en enhet i taget. Båda rapporterade 118 sampels latens. För direktprovet lades samma Pre Gain före UADx och motsvarande kompensation efteråt. Den torra referensen låg redan i fas med den fördröjda ingången i Live-kedjan. Ingen ytterligare fördröjning lades till.
- Med aktiv bearbetning jämfördes Delta med processat minus torr referens, med samma nivåjusteringar. I flertonstestet i Sync blev restnivån −135,41 dBFS. Att avsiktligt förskjuta referensen ett sampel åt något håll höjde den till −33,35 dBFS. Mätningen hade alltså upptäckt ett fel på ett sampel. Thru och IPS Off gav exakt tyst Delta via wrapperns särskilda bypasshantering.
- [Samtliga mätningar](studer-delta.tsv) omfattar även 7,5 och 30 IPS, band 456 och ett prov med Compensate av och separat Post Gain. Tomma fält betyder att ingen direktjämförelse gjordes för raden. `-inf` anger digital tystnad. `lag_samples` avser förskjutningen mellan torr referens och processat minus Delta.
