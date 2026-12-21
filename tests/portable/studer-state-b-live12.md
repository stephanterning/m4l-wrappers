# Studer A800 i Live 12 – alternativ B

21 december 2026 · Live 12.4.17 Suite · Max 9.1.5 · macOS 27.3 · UADx Studer A800 1.5.21 · 96 kHz

[Uppföljningen med direkt VST3](studer-undo-comparison.md) räknar ångrasteg och jämför reglage och ljud efter varje steg.

**Pluginen kunde återställa alla sex omappade trim.** Vid öppning gick det också att låta en aktiv automationskurva styra enbart den berörda parametern. Ångrahistoriken påverkades både vid synk och under uppspelning. Försöket gäller separata testkopior. [Ordinarie Studer](../../docs/studer.md) och de publicerade enheterna är oförändrade.

## Vad sparades?

Testkopian hade en ljudinstans och elva mappade pluginreglage. HF Record, Bias och de fyra Sync- och Repro-trimmen saknade egna Live-parametrar, panelreglage och återställningskod. Ingen läsinstans eller Auto Cal-timer fanns. Max fick spara hela ljudinstansens tillstånd genom att sätta `vst~` till **Stored Only**. Kontrollen använde V2:s vanliga **Hidden**. Båda hade `@autosave 0`.

Fem spår sparades i samma set. Live avslutades helt och setet öppnades på nytt. A hade GP9, 30 IPS, Repro, Input +4 dB och Auto Cal på. B hade 250, 15 IPS, Sync, Input −3 dB och Auto Cal av. Testverktyget ställde in sex manuella trim direkt på pluginen. På StoredA ändrades sedan Repro HF från 6,25 till 5,45 i UADx-fönstret.

| Instanser | Återställning av elva reglage | Resultat efter omstart |
|---|---|---|
| StoredA, StoredB | Skicka alla elva från Live | Sex trim och samma toppnivå per instans |
| EqualA, EqualB | Hoppa över lika värden inom 0,000001 normaliserat | Sex trim och samma toppnivå per instans. Endast Input på A skrevs |
| HiddenA | Skicka alla elva från Live | Manuella trim förlorades. Toppnivån gick från 0,043250 till 0,040691 |

Alla fyra Stored Only-instanser hade egna inbäddade `C74Snapshot` i setet. Vid första avläsningen före wrapperns skrivningar fanns trimmen redan där. Alla 24 värden stämde inom 0,000025 normaliserat efter återställning. Hidden-kontrollen saknade sparat plugintillstånd.

## Kan pluginen styra när automation saknas?

I separata kopior lästes [DeviceParameter.automation_state](https://docs.cycling74.com/apiref/lom/deviceparameter/) när pluginen var identifierad, före första synk. Bara värdet 1 gav tillstånd att skriva från Live till pluginen vid öppning. Ingen väntetid användes för beslutet.

| Test vid öppning | Observation |
|---|---|
| GP9 i både plugin och Live, ingen automation | Noll parameterskrivningar till UADx. GP9 och manuell kalibrering kvar. Tom historik. |
| GP9 i pluginen och avsiktligt 456 i Live, ingen automation | UADx behöll GP9. Utan synk visade Live fortfarande 456. I ett isolerat prov med `set` på reglaget visade båda GP9. Ångra blev då tillgängligt direkt vid öppning och bytte till 456. |
| GP9 i pluginen och konstant aktiv kurva på 900 | Bara Tape Type skrevs. Både Live och UADx visade 900 redan med stoppad transport. Ångra var tillgängligt vid öppning. |

Live skiljer även ut manuellt åsidosatt automation med värdet 2. Makrostyrning kan begränsa skrivbarheten separat. Dessa fall, äldre set utan sparat plugintillstånd och bortfall av pluginen ingick inte i försöket.

## Vad gick att ångra?

- **Enbart originaleditorn.** Med Auto Cal av ändrades omappad Bias i UADx från 7,75 till 8,912 V. Ångra gav 7,75 V och Gör om 8,912 V. Toppnivån följde med i båda riktningarna.
- **Bandbyte med Auto Cal.** I provet med noll skrivningar vid öppning ändrades GP9 till 900 på Live-reglaget. Ett Ångra gav GP9. Toppnivån blev 0,040691 mot ursprungliga 0,043182. Gör om var inte tillgängligt. Samma avvikelse sågs i provet som skickade alla elva värden. Där visade en kontroll i UADx-fönstret automatisk kalibrering trots att `get` fortfarande rapporterade tidigare trim.
- **Ren uppspelning.** Ett spår per set med GP9 → 900 → 456 → 250 → GP9 vid slag 0, 4, 8, 12 och 16. Båda började med tom historik. Med Stored Only och bara Tape Type skickad vid öppning blev Ångra tillgängligt under uppspelning. Med Hidden och vanlig återställning förblev historiken tom. Hidden saknade de manuella trimmen vid start. Provet räknar inte antalet ångrasteg.

Enligt [Cycling ’74 om Parameter Mode](https://docs.cycling74.com/userguide/parameter_mode/) ingår även Stored Only i Lives historik. Testet av återställningsordningen löser därför bara en del av [problemet från 4C](../../docs/experiment-4c.md). Den exakta interna orsaken till varje ångrasteg är okänd. Ingen jämförelse med direkt VST3 gjordes i dessa Undo-prov.

## Mätning

[Mätpunkter](studer-state-b.tsv) visar värden från Live och `vst~ get` samt vänster topp efter UADx med `peakamp~ 125`. Testsignalen var stereo, 997 och 1 209 Hz, amplitud 0,025. Utgången tystades efter mätningen. Diagnostiken frågade efter värden ungefär var 240 ms och skickade aldrig mätsvaren vidare till reglagen. Toppnivån är en separat kontroll av en testton. Den bevisar inte att två ljud är identiska. Efter Auto Cal kan kolumnerna med `_get` visa gamla värden.
