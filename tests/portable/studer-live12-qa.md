# Studer A800 Wrapper V2 i Live 12

21 december 2026 · utvecklingsbygge v2.0-b7 · Live 12.4.17 Suite · Max 9.1.5 · macOS 27.3 · UADx Studer A800 Tape Recorder 1.5.21

**Historiskt prov av bygget med 17 mappade reglage.** Ett bandbyte med Auto Cal kunde skapa flera steg i ångrahistoriken. Läs [uppföljningen med separat lagring av manuella trim](studer-trim-release-live12.md) för aktuella resultat.

## Uppföljning med dold läsare

I bygget med SHA-256 `fb617277c2642270ce00b2b18d6df62e24e57d62a44d71775a96cf99395f483c` har läsaren samma dolda parameterläge som ljudinstansen. Ingen ny synlig parameter eller presetbank tillkom. Alla fem enheterna byggdes och hela README-sviten gick igenom. Live återläste båda tidigare sparade instanserna med 50 av 50 värden och tom historik. [64 av 64 uppdateringar på 16 spår](studer-hidden-batches.tsv) stämde efter ombyggnaden. En läsare laddades åt gången och båda urladdningarna bekräftades. [Minnesjämförelsen för samtliga fem wrappers](v2-memory-live12.md) omfattar även den nya varianten.

**Delvis åtgärdat.** I [det nya manuella provet](studer-reader-undo.tsv) behövdes två ångringar för att gå från 900 tillbaka till GP9. Den första återställde enbart trimmarna. Efter den andra visades 6,25 i Repro HF under ett kort ögonblick. Vid nästa mätpunkt, 141 ms senare, stod det åter 3,4998. Redo försvann. Dold läsare räcker därför inte för beta.

### Behövs 100 ms?

[Automationsprovet](studer-timing-live12.tsv) spelade 900 → 456 → 250 → GP9 sex gånger vid 30 IPS, ett bandbyte per taktslag vid 120 BPM. För varje band jämfördes sista avläsningen före nästa slag med alla sex referenstrim, tolerans 0,00001. Andra instansen hade Auto Cal av och behöll 7,75 V i samtliga fall. Varje variant fick en egen uppspelning i Live 12.

| Variant | När avläsningen begärdes | Rätt trim i Live | Undo efter uppspelning |
| --- | --- | ---: | --- |
| Clock | 100 ms efter senaste ändringen | 24/24 | Ja |
| Queue | Nästa vända via `deferlow`, även vid omförsök | 8/24 | Ja |
| Pulse | Ljudpuls via `click~`, `edge~` och `deferlow`, även vid omförsök | 15/24 | Ja |
| Observe | Som Clock, med återföring till Live avsiktligt bortkopplad | Tidigare värden kvar | Nej |

Med stoppad transport klarade Queue även en separat serie med samtliga 24 kombinationer av hastighet, band och EQ. Uppspelning med automation visade att det provet ensamt inte räcker. Clock har kvar två möjliga omförsök efter 150 ms vid ofullständigt eller avvikande svar. Mätningen avser hela förfarandet. Den visar varken att just 100 ms är nödvändigt eller att en viss tid garanterar färdig kalibrering.

**Oberoende kontroll.** En testkopia som vid varje bandbyte enbart skickade `set` med ett testvärde till Bias i samma anrop fick också Undo-historik. Den begärde ingen avläsning och startade ingen kalibreringstimer. Observe lämnade historiken tom även efter att läsaren laddats ur. Problemet kvarstår alltså när wrappern själv ändrar ett automatiserbart trim.

[Abletons Production Guidelines](https://github.com/Ableton/maxdevtools/blob/main/m4l-production-guidelines/m4l-production-guidelines.md#initialization) avråder från att lösa initieringsordning med tidsfördröjningar och tar upp att sådana operationer kan utebli utan ljudmotor. [Avsnittet om Undo](https://github.com/Ableton/maxdevtools/blob/main/m4l-production-guidelines/m4l-production-guidelines.md#undo-history) varnar för att ändra lagrade parametrar inifrån enheten. Enligt [Cycling ’74 om live.slider](https://docs.cycling74.com/reference/live.slider) kan Visible undantas från Undo men saknar automation. I en separat kopia med detta läge försvann trimmarna från listan som läses via LiveAPI. Det förändrar hur användaren styr och återställer dem.

## Ursprungligt prov före ändringen

Testad fil `dist/v2/Studer A800 Wrapper V2.amxd` med SHA-256 `7abb08c7c0ea0208d2c0d2514f9edbdd23409c09c3dcb6cfab749543f8b3f652`. Mätningarna använder den byggda filen om inget annat anges. En separat ombyggnad av samtliga fem enheter gav identiskt innehåll i respektive arkiv. Alla automatiska tester i README gick igenom. Felet nedan framträdde i Live.

### Återskapa felet i ursprungsbygget

[Avlästa värden och Undo-status i Live](studer-undo.tsv) visar varje observerad ändring. Tape Type 0, 1, 2 och 3 motsvarar 250, 456, 900 och GP9. Tiden räknas från första mätpunkten i respektive set.

1. Spara GP9, 30 IPS, Auto Cal på och manuellt Repro HF EQ 6,25. Öppna setet och kontrollera att Undo är tomt. Bias var 12,7238 V.
2. Ändra Tape Type ett steg till 900 via Live. Vänta in kalibreringen. Bias blev 13,1406 V och Repro HF EQ 3,4998.
3. Ångra. Efter första steget var bandet fortfarande 900. Efter det andra stod 900 kvar med de tidigare trimmarna. I provet återkom GP9 vid femte steget. Tiden mellan stegen omfattade även automatisk urladdning av läsaren. Antalet steg kan därför variera.
4. Vid återgången till GP9 syntes först de sparade värdena. Cirka 0,44 s senare visade Live åter 3,4998 i stället för manuella 6,25. Redo var då inte längre tillgängligt.

**Automation.** Med bandbyten vid taktslag 4, 8, 12 och 16 följde Bias vid 30 IPS sekvensen 900 → 456 → 250 → GP9 med 13,1406 → 10,2622 → 12,7437 → 12,7238 V. Den andra instansen med Auto Cal av behöll 7,75 V. Uppspelningen skapade ångrahistorik. Två ångringar efter stopp lämnade GP9 valt men gav 250:s värden för Bias, HF Record EQ, Sync LF EQ och Repro LF EQ.

**Isolering i lokala testkopior.** Utan avläsning förblev Undo tomt men trimmarna blev inaktuella. Med läsning och utan återföring till Live uppstod ändå historik. Att också registrera läsarens `vst~` som dold parameter höll då historiken tom. När trimmarna återfördes via `set` eller `assign` fick båda varianterna nya Undo-poster. De här kopiorna ingår inte i bygget. Provet skiljer på läsarens sidoeffekter och trimmarnas väg till Live. Ingen av de provade kombinationerna löste båda.

## Minne med 16 instanser

[Sex separata starter av Live](studer-memory.tsv) i ordningen kontroll, direkt, wrapper, wrapper, direkt, kontroll. Varje set hade 16 stereospår med samma testsignal och gemensam mätning med tyst utgång. Kontrollen saknade Studer. Alla 16 effekter var aktiva och rapporterade 118 sampel vardera i båda jämförelseseten. Summans topp var 0,396329 i båda, kontrollen 0,400000. Repro, 456, 15 IPS, +6 dB, NAB, Auto Cal på, Noise av. Stängda editorer, 96 kHz, buffert 512 sampel och Max-vektor 64. Inga bandbyten under mätningen.

| Live-processen i MiB | Kontroll | Direkt VST3 | Wrapper | Skillnad |
| --- | ---: | ---: | ---: | ---: |
| Fysiskt minnesavtryck, stopp | 1 173,87 | 1 468,39 | 1 875,21 | +406,82 |
| Fysiskt minnesavtryck, uppspelning | 1 173,64 | 1 468,21 | 1 867,34 | +399,13 |
| Resident minne (RSS), stopp | 907,99 | 1 220,10 | 1 682,30 | +462,20 |
| Resident minne (RSS), uppspelning | 907,96 | 1 220,05 | 1 675,59 | +455,54 |

macOS `proc_pid_rusage` för Lives huvudprocess, cirka tio prov per sekund. Varje start gav medianen av 3,9 s med stoppad transport och 4,1 s under uppspelning. Tabellen visar medelvärdet av två startmedianer per variant. `ri_phys_footprint` och `ri_resident_size` är olika mått och ska inte summeras. Andra processer ingår inte.

Uppspelning gav 390,86 respektive 407,40 MiB extra i de två jämförelserna. Över kontrollen tillkom 294,57 MiB för direkt VST3 och 693,70 MiB för wrappern. Delat på 16 blir det 18,41 respektive 43,36 MiB, en skillnad på **24,95 MiB per spår**. Gemensamma kostnader ingår i snittet. Det mäter inte kostnaden för att lägga till ett sjuttonde spår.

## Delad läsare med 16 spår

I en separat testkopia med tidsloggning ändrades Tape Type, IPS och Emphasis EQ samtidigt på 16 spår under uppspelning. Varje spår fick sin egen kombination enligt ett roterande mönster. Vi jämförde sex Live-trim per spår med [referensvärdena för 24 kombinationer](studer-autocal.tsv). Det här testar fördelningen mellan spår och återrapporteringen. Referensen är från tidigare körningar, med vissa värden även bekräftade i originaleditorn.

- [Fyra omgångar](studer-batches.tsv) gav rätt slutvärden för 64 av 64 uppdateringar. Största avvikelsen vid slutkontrollerna var 0,00000024. Första omgången hade 14 av 16 svar efter 658 ms. Sista svaret kom efter 681 ms och samtliga värden stämde vid kontrollen efter 1 963 ms. Med redan laddad läsare kom sista svaret efter 197 och 205 ms. Efter urladdning och ny laddning tog det 334 ms. Svarstider räknas från omgångens start och inkluderar väntan på 100 ms. De mäter inte ljudlatens.
- [Tre ytterligare omgångar med minnesmätning](studer-reader-memory.tsv) gav 48 av 48 korrekta slutvärden. Varje omgång laddade en enda extra UADx och loggade att den laddades ur efter cirka tio sekunders inaktivitet. Själva urladdningen tog 47–54 ms.
- I det senare setet, med en redan startad Live-process, steg det fysiska minnesavtrycket som mest 4,03, 0,31 och 0,41 MiB över nivån före respektive omgång. Vi jämförde medianen 3,0–0,1 s före starten med högsta uppmätta värde fram till urladdningen. Filen innehåller också medianer 3,5–0,5 s före och 0,5–3,5 s efter urladdningen. Avtrycket gick inte tillbaka direkt. Live kan återanvända redan allokerat minne. Provet inkluderar alla ändringar och loggning i processen, och kortare toppar mellan mätpunkterna kan saknas. Läsarens exakta allokering går inte att isolera ur dessa siffror.

## Ljud och styrning

| Samplingsfrekvens | Par | Latens direkt / wrapper i sampel | Förskjutning vänster / höger | Största absoluta differens |
| --- | ---: | ---: | ---: | ---: |
| 44,1 kHz | 2 | 86 / 86 | 0 / 0 | 0,00000410 |
| 48 kHz | 2 | 86 / 86 | 0 / 0 | 0,00000408 |
| 96 kHz | 2 | 118 / 118 | 0 / 0 | 0,00000436 |

[Sex jämförelsepar](studer-rates.tsv) med omvänd ordning i andra paret och korskorrelation över 8 192 sampel per kanal. Korrelationen var högst vid noll sampels förskjutning i båda kanalerna för samtliga par. Ljudet var inte bitidentiskt. Vid 96 kHz tog kedjan med wrappern 168–171 µs mot 100–103 µs direkt i detta korta prov. De två paren gav en större relativ skillnad än [tidigare tolv mätningar per variant](../../docs/studer.md#stereo-audio-and-processing-time). Belastningen varierar mellan körningar. Tiderna mäter en kedja på ljudtråden och säger inget direkt om total CPU för 16 spår.

- **Offlineexport.** En puls genom parallella rackkedjor med direkt VST3 till vänster och wrapper till höger. Vid 96 kHz och 24 bitar med triangulärt dither gav 204 000 stereosampel noll förskjutning, största absoluta differens 0,00000238 och differensens RMS 0,000000224. Testet inkluderar eventuella kanalskillnader.
- **Sparning.** Efter avslut och omstart av Live stämde 25 av 25 avlästa värden på vardera instansen, med tom Undo-historik. Den första hade GP9, 30 IPS, Auto Cal på, manuellt Repro HF 6,25, Pre +3 och Post −2 dB. Den andra hade 250, 15 IPS, Sync, Auto Cal av och manuella värden för Bias 7,75 V, Sync HF 4,25 och Repro LF 3,50. Sparning skedde efter avslutad kalibrering.
- **Kontinuerlig automation.** Input Level −6 → +12 → −6 dB och dold Sync HF EQ 8 → 2 → 8 på andra instansen följde ramperna utan ny Undo-post.
- **Rack Macro.** En sparad mappning gav Input Level 13,795 → 14,079 dB när Macro 1 gick från 91 till 92. Ångra, gör om och återöppning fungerade.
- **Gain och Delta.** I Thru gick toppnivån från 0,02500 till 0,04988 vid Pre +6 dB. Compensate återgav 0,02500 och Post −3 dB gav 0,01770. Delta gav noll vid Thru och IPS Off och signal vid Repro. Match RMS satte Post till −9,02 dB och toppen gick från 0,07110 till 0,02517.
- **Saknad plugin.** Två testkopior med ogiltigt pluginnamn och klass-ID på samma spår gav en gemensam engelsk varning med spårnamnet. Testtonen passerade med topp 0,025 trots gaininställningarna. Efter att rätt enhet återställts och setet öppnats igen stämde alla 50 värden. Den installerade UADx-pluginen låg kvar på datorn under provet.

## Före beta

Uppföljningen av punkterna nedan finns i [slutprovet av Studer A800 Wrapper V2 i Live 12](studer-final-live12.md).

1. Kontrollera att Ångra och Gör om efter bandbyte ger samma band och kalibrering som [direkt VST3 i Live 12](studer-undo-comparison.md). Med Auto Cal på kalibrerar UADx om bandet. [Det uppdaterade bygget klarade bandbytesprovet](studer-trim-release-live12.md). Kontrollera att automation lämnar historiken orörd även efter läsarens urladdning. Testa också IPS, Emphasis EQ och Auto Cal samt ändringar från originaleditorn.
2. Spara direkt efter ett byte och medan flera spår väntar på svar. Öppna på nytt och kontrollera att rätt kalibrering och manuella trim följt med. Upprepa automatiska tester, ljudjämförelse, automation och flerinstansprov på slutbygget. Testa övriga wrappers igen om gemensam kod ändras.
3. Kontrollera den paketerade enheten i ett rent projekt inför publicering. Windows, fysisk MIDI-kontroller och offlineexport vid 44,1 och 48 kHz ingick inte i detta prov. Begränsa kompatibilitetsuppgifterna till det som verifierats.
