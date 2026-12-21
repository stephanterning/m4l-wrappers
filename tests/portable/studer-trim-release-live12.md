# Studer A800 Wrapper V2 – manuella trim i Live 12

21 december 2026 · Live 12.4.17 Suite · Max 9.1.5 · UADx Studer A800 1.5.21 · macOS · 96 kHz

**Resultat.** Alla sex reglage gick att ångra var för sig i den byggda enheten. Uppspelning av band- och nivåautomation gav inga nya ångrasteg. Sparade manuella trim återkom med Auto Cal både på och av. [Slutprovet i samma bygge](studer-final-live12.md) bekräftade ett ångrasteg per musdrag på alla sex reglage.

## Resultat i det byggda paketet

| Prov | Observation |
|---|---|
| Parametrar | LiveAPI listade elva pluginparametrar. De sex trimmen gick att ändra i Secondary och saknade egna automationsparametrar. |
| HF Record, Bias, Sync HF/LF och Repro HF/LF | Ett reglagesteg följt av ett Cmd-Z återställde alla sex värden. Undo var tomt och Gör om tillgängligt efter varje prov. |
| Två steg på Repro HF | 4,50 → 5,50 → 6,50. Två Ångra gav 5,50 och 4,50. Två Gör om gav 5,50 och 6,50. |
| Automatisk kalibrering | Alla 144 värden för fyra band, tre hastigheter och två EQ-lägen stämde inom 0,00001. Största avvikelsen var 0,00000397 eller mindre. |
| Bandbyte GP9 → 900 med Auto Cal på | Ett Ångra återställde GP9 med ny kalibrering. Gör om gav 900. Nästa manuella steg gick från 3,50 till 4,50 och Ångra gav 3,50. |
| Åtta bandbyten vid 120 BPM | 900 → 456 → 250 → GP9 två gånger. Inga nya ångrasteg. Väntande Gör om av spårnamnet fungerade efteråt. |
| Automation av Input | +4 → +16 → +4 dB. Inga nya ångrasteg. Väntande Gör om fungerade efteråt. |

**Godkänt jämförelseprov mot [direkt VST3 i Live 12](studer-undo-comparison.md).** I båda fallen återställde ett enda Ångra GP9 och UADx kalibrerade om bandet med Auto Cal. I wrappern gav det Repro HF 3,50 efter den tidigare manuella inställningen 6,50. Det extra ångrasteget med fel kombination av band och trim från det äldre bygget uteblev.

## Spara och öppna igen

| Sparat set | Före stängning | Efter öppning |
|---|---:|---:|
| GP9, 30 IPS, Auto Cal på, enbart Repro HF ändrat till 4,50 | 0,040788 | 0,040788 |
| Auto Cal av vid GP9, därefter 900, Repro HF 4,50 och Bias 13,72 V | 0,040373 | 0,040373 |

Det första setet sparades direkt efter en trimändring. I det andra setet låg GP9, 30 IPS och NAB kvar som kalibreringskälla trots att valt band var 900. Setens sparade listor innehöll ett respektive två manuella värden. Övriga platser var tommarkerade. Efter återöppning var Undo tomt i båda fallen. Vid byte till 456 med Auto Cal av låg de manuella värdena kvar. När Auto Cal slogs på återgick Bias till 10,26 V och Repro HF till 3,50.

## Metod och avgränsning

Provet använde en oförändrad kopia av `Studer A800 Wrapper V2.amxd` från `python3 build.py`. SHA-256 för den testade filen var `3aa18c635c5cf43eb3c5e978f90f92640e01d0df8c95691b5a18e43302ea7515`. Testkällan och mätaren satt i separata enheter. GP9, Repro, 30 IPS, Input +4 dB, Cal +6 dB och Noise av var utgångsläget. Toppnivåerna gäller vänster kanal med samma [tystade testton och mätmetod](studer-undo-comparison.md) som i direktjämförelsen. De kan avslöja skillnader men bevisar inte fullständig ljudlikhet.

- [Mätpunkter för Ångra, ljudnivå och automation](studer-trim-release-live12.tsv) visar tid från första observation per prov, inklusive återöppningar. Ångrahistoriken följdes med `can_undo` och `can_redo`. Vid automation användes en ångrad namnändring som kontroll.
- [Avlästa värden från Secondary](studer-trim-release-calibration.tsv) jämfördes med [referensen för Live 12](studer-autocal.tsv). Vid 30 IPS anger NAB och CCIR omkopplarens läge. UADx använder AES.
- Lives tillgänglighetskommandon Increment och Decrement användes på reglagen. Musverktyget fick felet `noWindowsAvailable` i Lives huvudfönster. [Musdrag på alla sex trim och provet med 24 mellanvärden](studer-manual-trims.md#ett-ångrasteg-per-musdrag) gjordes på prototypen. I `node tests/studer.cjs` simuleras filtrets utgång för att kontrollera paketerad kod. Ändringar från UADx-fönstret testades med inspelade parametervärden i kodtestet.
- [Slutprovet](studer-final-live12.md) följde upp musdrag, Ångra, Gör om, bandbyte och synk med det öppna UADx-fönstret. Mellanvärden och paus före mussläpp kontrollerades i en separat mätkopia.
