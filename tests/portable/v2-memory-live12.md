# Minnesjämförelse för fem V2-wrappers

21 december 2026 · Live 12.4.17 Suite · macOS 27.3 · Max 9.1.5 · 96 kHz · ljudbuffert 512 sampel · Max-vektor 64 sampel

[Alla 19 starter och mätvärden](v2-memory-live12.tsv) omfattar två kontrollset, fem par och sju separata Studer-prov. Varje mätning gjordes i en ny Live-process. Samma 16 stereospår spelade syntetiska testtoner på 997 och 1 209 Hz med topp 0,025 per kanal och gemensam tyst utgång. Inga editorer var öppna. Testet kontrollerade aktiv status på alla 16 enheter, rapporterad latens före uppspelning och signalnivå på summan. De fyra publicerade produkterna mättes med den lokala V2-koden.

## Resultat

Tabellen visar Lives totala fysiska minnesavtryck under uppspelning i MiB. Skillnaden per spår är skillnaden mellan två processer delad med 16. Den inkluderar gemensamma kostnader. Sista kolumnen visar samma jämförelse med resident minne (RSS), ett separat mått.

| Produkt | Direkt VST3 | Wrapper | Extra för 16 | Extra per spår | Extra RSS per spår |
| --- | ---: | ---: | ---: | ---: | ---: |
| Oxford Inflator | 1 044,38 | 1 198,72 | 154,34 | 9,65 | 14,34 |
| Black Box HG-2 | 959,55 | 1 132,33 | 172,78 | 10,80 | 14,83 |
| Decapitator | 1 257,40 | 1 461,13 | 203,73 | 12,73 | 16,22 |
| Studer A800 | 1 108,83 | 1 470,11 | 361,28 | 22,58 | 28,17 |
| Spectre | 952,85 | 1 337,70 | 384,85 | 24,05 | 26,17 |

- För varje par gjordes en start per variant. Ordningen växlade mellan produkterna. Två mätningar med enbart källor och mätutrustning gav 812,71 och 778,49 MiB, en skillnad på 34,22 MiB. Den är större än avståndet mellan Studers och Spectres merkostnad. Det går därför inte att rangordna de två säkert. Deras RSS-skillnader ger också omvänd ordning.
- I [den tidigare Studer-serien](studer-memory.tsv) med två starter per variant var skillnaden 24,95 MiB per spår och 28,47 MiB i RSS. Kontrollsetet hade då ett annat grundavtryck. Jämför inom respektive serie.
- macOS `proc_pid_rusage` lästes ungefär var 100:e ms för Lives huvudprocess. Medianer för de sista 3,9 s med stoppad transport respektive 4,1 s under uppspelning, med 100 ms marginal vid övergångarna. `ri_phys_footprint` och `ri_resident_size` ska inte summeras. Värden med stoppad transport finns i tabellfilen.
- Studer körde Repro, 456, 15 IPS, +6 dB, NAB, Auto Cal på och Noise av utan kalibreringsbyten. Spectre körde Good, De-Emphasis på, tredje bandets gain halvvägs och Mix 50 %. Oxford körde Effect 65 %, Curve +8, Input +3 dB, Output 0 dB och Band Split av. HG-2 och Decapitator körde grundlägena.
- I Decapitator rapporterades 110 respektive 62 sampel och summans topp var 0,32109 respektive 0,31713. Detta överensstämmer med en [tidigare observerad skillnad](b7-live-qa.md). Minnestestet bevisar ingen ljudmässig likhet. I övriga par stämde latensen och topparna överens inom 0,000001.

## Var uppstår kostnaden för Studer?

Varje rad jämför ett separat testset med den första fullständiga Studer-wrappern i samma serie. Tabellen visar skillnaden per spår vid uppspelning. Negativa tal betyder lägre förbrukning. Diagnoskopiorna ändrar funktionaliteten och används bara för mätning. De olika besparingarna överlappar.

| Variant i mätfilen | Ändring | Avtryck per spår | RSS per spår |
| --- | --- | ---: | ---: |
| StuderSingle | Tog bort den tomma läsarplatsen | +0,67 | +0,67 |
| StuderHidden | Dold läsare enligt den nya koden | +0,97 | +1,00 |
| StuderNoPaint | Tog bort reglagens transparenta ritskript | +1,03 | +1,06 |
| StuderNoFace | Ersatte mittpanelens och varningens grafikobjekt | −3,59 | −3,55 |
| StuderNoMeter | Tog bort den inbäddade mätningen i ljudvägen | −8,04 | −7,95 |
| StuderNoDSP | Tog bort mätning och gemensamma gainsteg | −9,26 | −10,75 |
| StuderBare | Minimal Max-enhet med UADx och ljudanslutningar | −18,65 | −20,25 |

Den minimala enheten saknade bland annat latensrapportering, laddningsskydd och parameterhantering. Den gav ungefär samma topp som den fullständiga wrappern. Att ta bort läsarplatsen eller ritskripten gav ingen tydlig vinst. Den största avgränsade effekten var att utelämna mätningen. Det avlägsnar även underlaget för Gain Match. Resultatet visar var fortsatta försök är mest motiverade, men isolerar inte en viss buffert eller en exakt kostnad per objekt. Ingen funktion togs bort ur produkten.
