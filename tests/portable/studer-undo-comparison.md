# Studer A800 i Live 12 – vad händer vid varje Ångra?

21 december 2026 · Live 12.4.17 Suite · Max 9.1.5 · UADx Studer A800 Tape Recorder 1.5.21 · macOS · 96 kHz

**Behåll nuvarande lagringsmodell i det gemensamma V2-ramverket.** I [försöket med hela plugintillståndet](studer-state-b-live12.md) klarade Studer återöppning. I de nya proven skapade samma lagringsläge fler än 20 ångrasteg under fyra sekunders nivåautomation. Det ordinarie Studer-bygget har ett separat problem vid Auto Cal. Ingen av testkopiorna är en betakandidat.

## Resultat

Antalet steg för en manuell ändring avser hur många Cmd-Z som krävdes innan nästa Cmd-Z ångrade en tidigare spårnamnsändring. Under uppspelning räknades nya steg efter att spårnamnsändringen redan hade ångrats. Varje kolumn avser ett eget prov.

| Variant | Ett steg på Input | GP9 → 900 | Åtta automatiska bandbyten | Input-kurva +4 → +16 → +4 dB |
|---|---:|---:|---:|---:|
| Direct · VST3 direkt i Live | 1 | 1 | 0 | 0 |
| Full · ordinarie Studer med 17 reglage | 1 | 3 | 1 | 0 |
| Stored · hela pluginen, 11 reglage | 3 | 3 | 8 | >20 |
| Flag · som Stored med Undo When Visible av | – | – | 8 | – |
| Six · som Full med sex trim undantagna från Undo | 1 | 1 | 0 | 0 |

Vid samtliga nollresultat för automation gick det också att göra om den tidigare spårnamnsändringen. Varje prov med nya steg förlorade det väntande Gör om. I separata kontroller av Direct, Full och Stored gav tio sekunder med stoppad transport följt av drygt fem sekunder utan automation inga nya steg. Gör om fungerade efteråt.

## Vilket ljud fick man tillbaka?

Utgångsläget var GP9 med manuell kalibrering. På samma testton gav det toppnivå 0,043182. Efter byte till 900 gav Auto Cal 0,040220. GP9 med automatisk kalibrering gav 0,040691.

| Variant | Första Ångra efter byte till 900 | Andra Ångra | Tredje Ångra |
|---|---|---|---|
| Direct | GP9, automatisk nivå 0,040691 | Spårnamnet återställdes | – |
| Full | 900 med gamla manuella trim från GP9, 0,041055 | GP9 med automatisk nivå, 0,040691 | Ursprunglig nivå 0,043182 |
| Stored | GP9 med automatisk nivå, 0,040691 | Live visade GP9 medan nivån motsvarade 900, 0,040220 | Ursprunglig nivå 0,043182 |
| Six | GP9, automatisk nivå 0,040691 | Spårnamnet återställdes | – |

Direkt VST3 och Six följde samma nivåer även vid Gör om och nytt Ångra. Direktpluginens konfigurerade Live-reglage för Repro HF och Bias visade de gamla värdena trots den ändrade signalen. Six visade den automatiska kalibreringen efter återgång till GP9. Ingen av dem återställde det manuellt kalibrerade ljudet genom bandvalets Ångra.

**Stored påverkade även en vanlig nivåändring.** Efter +4 → +5 dB visade Live +4 vid alla tre ångringarna. Uppmätt nivå gick från 0,043182 till 0,048541 och tillbaka till 0,043182. Det andra steget motsvarade +5 dB medan panelen visade +4. Vid den separata automationskurvan stod reglaget på +4 efter 20 ångringar, med toppnivå 0,067454. Ångra var fortfarande tillgängligt. Provet avbröts där.

## Kan vi undanta lagringen från Undo?

Max sparar hela `vst~` som **Blob**. [Cycling ’74 om vst~](https://docs.cycling74.com/reference/vst~/) beskriver Stored Only och Hidden för Blob. Undo When Visible gäller bara synliga lägen för separata tal och val. [Parameter Mode](https://docs.cycling74.com/userguide/parameter_mode/) beskriver kopplingen mellan lagring och Undo. Att i ett kontrollbygge även sätta `parameter_visible_undoable=0` på Stored Only gav fortfarande åtta steg. Vi hittade inget dokumenterat sätt att undanta hela paketet från historiken med bibehållen lagring i setet.

**Six fungerade för historiken men kunde tappa en redigering.** Denna lokala kopia behöll läsaren och ändrade bara de sex trimmen till Visible med Undo av. Återrapportering uppdaterade reglaget med `set`. Efter åtta bandbyten stämde alla sex mot [referensen för GP9](studer-autocal.tsv). Vid en ensam höjning av Repro HF från 5,45 till 6,45 ändrades ljudet från 0,043182 till 0,043265. Cmd-S följt av återöppning gav ändå 5,45 och 0,043182. Vid upprepning var **Save Live Set** inaktiverat. Efter en separat spårnamnsändring blev kommandot aktivt och både 6,45 och 0,043265 återkom efter sparning och återöppning. De sex trimmen saknade dessutom egna automationskurvor och Undo.

## Så genomfördes proven

- Ett separat testset per variant och automationskurva. En enda Studer i signalvägen. Repro, 30 IPS, GP9, +6 dB Cal, Auto Cal på, Noise av och Input +4 dB. Samma startnivå i samtliga redovisade jämförelser. Stored skickade bara aktiv automation till UADx vid öppning. Den saknade läsare, trimreglage och kalibreringstimer.
- Live-reglagen ändrades med tillgänglighetskommandona Increment och Decrement. Input ökade ett reglagesteg, till cirka +4,4 dB direkt respektive +5 dB i wrappern. Bandbytet var detsamma. Spårnamn och Cmd-Z hanterades i Lives gränssnitt. En tidig provserie som ändrade både namn och reglage via LiveAPI kunde gruppera dem och ingår därför inte i stegräkningen.
- Vid automation ändrade testverktyget spårnamnet, ångrade ändringen och verifierade tom Undo och väntande Redo. Sedan spelades arrangemanget vid 120 BPM. Bandkurvan körde 900, 456, 250, GP9 två gånger, ett byte per slag. Input-kurvan gick mellan slag 1, 5 och 9. Efter stopp och stabilisering kontrollerades [Song.can_undo och can_redo](https://docs.cycling74.com/apiref/lom/song/). Vid nya poster kördes Song.undo upp till 20 gånger. Annars verifierades spårnamnet med Song.redo och Song.undo.
- [Mätpunkter i TSV](studer-undo-comparison.tsv) visar valda tillstånd per prov. Tiderna räknas från respektive provstart. Live-parametrarna lästes ungefär var 95 ms. Ett streck betyder att värdet saknades i LiveAPI. Ljudet mättes på vänster kanal med `peakamp~ 125` efter en stereoton på 997 och 1 209 Hz, amplitud 0,025. Testsignalen tystades efter mätning. Vid själva bandbytet kan det föregående mätfönstret fortfarande synas. Jämförelsen använder stabiliserade nivåer. En nivå på en ton kan påvisa avvikelser men bevisar inte exakt ljudlikhet.

Stegräkningen avser dessa körningar. Värdena kan påverkas av hur Live grupperar redigeringar. Proven gäller en ändring på Lives reglage och uppspelning av automation. De räknar inte steg för ett långt musdrag inne i UADx-fönstret.
