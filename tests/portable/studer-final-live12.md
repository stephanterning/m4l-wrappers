# Studer A800 Wrapper V2 – slutprov inför beta i Live 12

21 december 2026 · v2.0-b7 · Live 12.4.17 Suite · Max 9.1.5 · UADx Studer A800 Tape Recorder 1.5.21 · macOS 27.3 · 96 kHz · ljudbuffert 512 sampel · Max-vektor 64 sampel

**Rekommendation – släpp en macOS-beta.** Inget blockerande Studer-fel framkom. Alla sex trim gick att ångra med ett steg var. Två prov med åtta spår gav rätt kalibrering och ljudnivå efter återöppning, även när Spara följde direkt på bandbytet. Automation lämnade ångrahistoriken orörd.

Provet gäller `Studer A800 Wrapper V2.amxd` med SHA-256 `3aa18c635c5cf43eb3c5e978f90f92640e01d0df8c95691b5a18e43302ea7515`. Testkällor och mätare satt i separata enheter. Endast stresstestet med 24 mellanvärden använde en instrumenterad kopia av wrappern.

## Musdrag och Ångra i den byggda filen

Spår 8 hade 900, 15 IPS, CCIR, Auto Cal på och ett sparat manuellt Repro HF. Varje rad är ett separat drag med musverktyget i Secondary. Efter ett Cmd-Z stämde **alla sex** utgångsvärden, Ångra var tomt och Gör om tillgängligt.

| Reglage | Före | Efter drag | Efter ett Ångra |
|---|---:|---:|---:|
| HF Record | 2,30 | 0,00 | 2,30 |
| Bias | 10,41 V | 14,41 V | 10,41 V |
| Sync HF | 3,50 | 0,50 | 3,50 |
| Sync LF | 9,00 | 6,00 | 9,00 |
| Repro HF | 4,50 | 7,50 | 4,50 |
| Repro LF | 9,00 | 6,00 | 9,00 |

Gör om återställde 7,50 på Repro HF. Efter ett bandbyte fungerade även 3,50 → 10,00 → Ångra → Gör om. Ett stilla tryck i 1,2 s lämnade värdet och ett väntande Gör om intakta.

**Detalj i Live.** Efter ett musdrag på Tape visade menyn ibland `Undo Change "Trim revision"`. Ett enda Ångra återställde både band och kalibrering. Namnet på steget kan vara förvirrande.

### Separat stresstest med paus före släpp

Under de verktygsstyrda dragen på Repro HF syntes en nivåändring först i slutet. För att kontrollera flera värden under samma nedtryck fick en testkopia mata 24 steg från 3,625 till 6,50 till samma `live.slider` medan musknappen hölls nere. Kopian loggade värdena på väg till UADx, skrivningar till trimlistan och musknappens läge. Det ordinarie filtret för lagring var oförändrat.

| Band, 30 IPS | Värden till värdadaptern | Skrivningar | Topp före | Under rörelse | Under paus | Efter ett Ångra |
|---|---:|---:|---:|---:|---:|---:|
| 900 | 24 | 1 | 0,040220 | 0,040356 | 0,040480 | 0,040220 |
| GP9 efter bandbyte | 24 | 1 | 0,040691 | 0,040829 | 0,040955 | 0,040691 |

Sista värdet kom efter 1,06 s. Ljudet följde ändringarna och låg kvar på slutnivån under ytterligare cirka 1,4 s med knappen nere. En enda skrivning sparade 6,50 vid släpp. Ett Ångra gav 3,50. På GP9 återställde nästa Ångra bandet 900.

[Mätpunkterna](studer-final-hold-live12.tsv) visar millisekunder från nedtryck och medianen av vänsterkanalens toppar under föregående 90 ms. Mätaren använde 8 ms långa fönster. Kolumnen under rörelse avser steget till 5,25 efter 634 respektive 636 ms. Musstatus och lagring rapporterades separat med upp till 32 ms skillnad.

## UADx och panelens tre vyer

- **Originaleditorn till wrappern.** Öppnade UADx med Open plug-in. Ett drag från 900 till 456 vid 15 IPS och CCIR gav Bias 10,18 V och båda LF-värdena 7,40. Ett manuellt drag på Repro HF gav 5,95 i wrappern. Ett Ångra återställde 3,50. Nästa Ångra gav 900 och ny kalibrering med Bias 10,41 V. Omkalibreringen med Auto Cal följer [direkt VST3 i Live 12](studer-undo-comparison.md).
- **Wrappern till originaleditorn.** Efter återgång till 900 följde bandväljaren i UADx. När Repro HF drogs till 10 i wrappern gick motsvarande ratt till ändläget i den öppna editorn.
- **Dolda reglage.** Med Collapse aktivt gav ett byte till GP9 i UADx en röd GP9-rulle i miniatyren. En manuell Bias-ändring i UADx till 8,91 V följde med när miniatyrens Tape-ratt klickades. Klicket öppnade Primary med GP9 kvar. Studer-skylten öppnade Secondary där Bias visade 8,91 V.
- **Sparade vyer.** Efter återöppning visade spår 6 Secondary, spår 7 Primary och spår 8 Collapse. Expand på spår 8 återgick till Secondary med Bias 8,91 V. Historiken var tom. Rullen i den öppna panelen ändrade vinkel under uppspelning och stod stilla när transporten stannade.

## Spara, stäng och öppna igen

| Prov | Resultat |
|---|---|
| En instans, GP9 → 900 vid 30 IPS | Gör om och Spara skickades inom 28 ms. Efter återöppning stämde alla sex trim, Bias var 13,14 V och vänster topp var 0,040220 både före och efter. |
| Åtta spår, full omstart av Live 12 | 48 av 48 trim och alla åtta toppnivåer stämde. Spår 1 och 2 behöll manuella ändringar med Auto Cal av och en annan kalibreringskälla än valt band. Spår 8 behöll manuellt Repro HF med Auto Cal på. |
| Åtta spår, Spara direkt efter gemensamt bandbyte | Gör om och Spara skickades inom 35 ms. Sex spår hade Auto Cal på. Vid återöppning stämde 48 av 48 trim och alla åtta toppnivåer. Ångra och Gör om var tomma. |

Testenheten ändrade alla åtta spår via LiveAPI i samma körning. För snabbsparningen ångrades gruppen först. Gör om följdes sedan direkt av Cmd-S, utan väntan på avläsaren. Tiderna avser tangentkommandona. Exakt när Live tog sin kopia av tillståndet i förhållande till läsarens svar gick inte att mäta.

[Resultat per spår](studer-final-recall-live12.tsv) visar de sex avlästa värden som var lika före stängning och efter återöppning. Vid snabbsparning lästes jämförelsevärdena av efter avslutad kalibrering i det öppna setet. Största avvikelse mot [Live 12-referensen](studer-autocal.tsv) med manuella justeringar inräknade var under 0,000004. Toppvärdena gäller vänster kanal med en tystad testton på 997 Hz, avrundade till sex decimaler. Samma toppnivå räcker inte för att fastställa identiska vågformer.

## Automation och Rack Macro

[Två uppspelningar i Arrangement](studer-final-automation-live12.tsv) vid 120 BPM gav vardera fyra bandbyten, tre IPS-byten, två EQ-byten och två växlingar av Auto Cal. Med Auto Cal av behöll 456 föregående kalibrering från GP9. När Auto Cal slogs på återgick Bias från 11,36 till 10,18 V och båda LF-värdena från 9,00 till 7,40.

Före varje körning ångrades en namnändring på spåret. Under uppspelning och efter stopp stod `can_undo` kvar på 0 och `can_redo` på 1. Gör om ändrade namnet som väntat även i andra körningen, 14,5 s efter stopp. Det täcker läsarens normala inaktivitetsperiod på 10 s. Tabellen visar ändrade tillstånd och första observerade position per ändring.

**Rack Macro 1** styrde Input Level från 14,079 till 3,024 dB när makrot drogs från 92 till 53. Ångra gav 92, Gör om gav 53 och setet öppnades på nytt med 53, 3,024 dB och tom historik. De sex manuella trimmen har ingen egen Live-automation eller makromappning.

## Ljud, latens och kort regression

Ett set per produkt med samma signal genom direkt VST3 och wrapper i tur och ordning. Studer kördes även i omvänd ordning. För Studer användes Repro, 456, 15 IPS, +6 dB, NAB, Auto Cal på, Noise av och neutrala gainreglage. [Ljudmätningarna](studer-final-audio-live12.tsv) omfattar 8 192 sampel per kanal och jämförelsepar. Negativ förskjutning betyder att wrappern ligger tidigare.

| Enhet | Latens direkt / wrapper i sampel | Förskjutning V / H | Resultat |
|---|---:|---:|---|
| Studer A800 | 118 / 118 | 0 / 0 | Största absoluta differens under 0,0000008 i båda paren. |
| Black Box HG-2 | 32 / 32 | 0 / 0 | Största absoluta differens 0,00000529. |
| Oxford Inflator, Band Split av | 0 / 0 | 0 / 0 | Identiska ljuddata. |
| Spectre, Good | 60 / 60 | 0 / 0 | Största absoluta differens under 0,00000003. |
| Decapitator | 110 / 62 | −1 / −1 | Cirka 0,113 dB lägre RMS i wrappern. Samma [tidigare dokumenterade avvikelse](hg2-live12-qa.md#kort-regression-vid-96-khz). |

För Studer tog testkedjan 100,3 respektive 99,2 µs med direkt VST3 och 166,2 respektive 178,3 µs med wrappern. Två par ger ett kort stickprov av ljudtrådens arbete. Se även [tidigare mätserier och minnesprov](../../docs/studer.md#memory-in-live-12).

## Paketering och omfattning

Ett separat projekt med enbart setet och den frysta Studer-filen öppnade i Primary. Secondary visade rätt kalibrering för 456 vid 15 IPS. Ett drag till GP9 ändrade Bias från 10,18 till 11,36 V. Ångra, Gör om och ett nytt Repro HF-drag fungerade. UADx var installerad på testdatorn.

Ett separat ombygge med `build.py` gav samma inbäddade innehåll som de fem testade enheterna. Alla tio tester i [README](../../README.md) passerade. Slutprovet omfattade macOS och Live 12 vid 96 kHz. Windows, fysisk MIDI, offlineexport, andra samplingsfrekvenser och fel vid saknad plugin ingick inte i denna körning. [Tidigare prov](studer-live12-qa.md#ljud-och-styrning) avser ett äldre bygge.
