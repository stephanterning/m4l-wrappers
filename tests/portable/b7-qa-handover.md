# Överlämning till QA · M4L Wrappers 2.0-b7

**Granska kodändringarna och testa Oxford Inflator, Spectre och Decapitator i Ableton Live. Gör både regressionstester och nya tester som du själv utformar.** Du väljer själv risker, scenarier, metod, ordning och omfattning. Utmana gärna antagandena bakom ändringarna. Vi vill särskilt fånga sådant som utvecklarens egna tester kan ha missat.

Kandidaten är den lokala commiten `e125e4d` på `main`. Jämför med föregående revision `595f316` (b6). Kandidaten har inte pushats. Granska den faktiska diffen med `git diff 595f316 e125e4d`. Uppdraget är att lämna en självständig bedömning och rekommendation inför nästa steg. Låt produktkoden vara oförändrad under granskningen.

## Ambitionsnivå och gräns för åtgärder

**En användare ska kunna lita på ljudet vid vanligt musikarbete. För pluginens egna funktioner är samma VST3 direkt i Live måttstocken.** För funktioner som wrappern själv tillför ansvarar vi för hela beteendet.

| Fråga | Hur vi bedömer utfallet |
|---|---|
| Uppstår problemet med samma VST3 direkt i Live? | Om förlopp och konsekvens är likvärdiga accepterar vi normalt Lives eller pluginens begränsning. Om wrappern gör problemet vanligare, allvarligare eller svårare att upptäcka vill vi veta det. Saknas en direkt jämförelse, ange vad som är osäkert. |
| Fungerade samma arbetsflöde i b6? | En försämring i b7 är en möjlig regression. Skilj den från de avsiktliga förändringarna nedan. Ett äldre fel som wrappern själv orsakar är fortfarande relevant. |
| Gäller det en wrapperfunktion? | Bedöm den mot dess avsedda användning. Till exempel ska Peak Gain Match mäta samma ljudavsnitt före och efter pluginen, och Compensate ska lämna användarens Post Gain orörd. |
| Krävs en osannolik sekvens för att utlösa felet? | Beskriv sannolikhet och konsekvens var för sig. Vi accepterar små begränsningar om en lösning skulle göra normalt arbete mer oförutsägbart. Ett sporadiskt ljudfel vid en helt vanlig projektöppning är däremot viktigt. |

Vid misstänkt avvikelse, håll så långt det går pluginversion, inställningar, signal, samplingsfrekvens och mappning lika. Kontrollera vad som faktiskt hörs eller kan mätas när panel, pluginfönster och Live visar olika saker. En skillnad i rapporterad latens räcker exempelvis inte för att avgöra om ljudet hamnar fel efter Lives kompensation.

Förankra kodkritiken i hur Max for Live fungerar. Använd i första hand [Abletons Max for Live Production Guidelines](https://github.com/Ableton/maxdevtools/blob/main/m4l-production-guidelines/m4l-production-guidelines.md) och vid behov Cycling ’74:s dokumentation om [automation](https://docs.cycling74.com/userguide/m4l/live_automation/), [Live Object Model](https://docs.cycling74.com/apiref/lom/) och [vst~](https://docs.cycling74.com/reference/vst~/). Peka gärna ut specialfall, väntetider eller dubbla skrivningar som kan tas bort. Förklara vilket konkret fel i Live en föreslagen förändring förebygger och vilken ny risk den kan medföra.

## Vad som ändrats sedan b6 och varför

| Område | Ändring och avsikt |
|---|---|
| Sparning och återställning | Live återställer de exponerade parametrarna. Aktiv automation styr där den finns. Import av äldre betabanker har tagits bort. Vi prioriterar vanlig automation och MIDI-mappning och vill undvika två konkurrerande sparade värden. Den tillfälliga presetfilen används bara för att identifiera pluginen. [Beslutsunderlag för 4C](../../docs/experiment-4c.md) |
| Panel och VST3-fönster | Panelen ger överblick och snabb åtkomst. Originalfönstret behövs för detaljer. Skyddet mot att pluginens egna svar blir nya redigeringar finns kvar. Den extra skrivningen till Live med avstängd ljudmotor är borttagen för att förenkla ordningen mellan ändringar. [Synkronisering](../../shared/editor-state.js) |
| Laddning och pluginfel | Wrappern kontrollerar VST3-klass och entydiga parameternamn innan det bearbetade ljudet släpps fram. Vid fel ska rå stereo passera med oförändrad nivå och en samlad engelsk varning ange berörda spår. Installationen rättas och setet öppnas igen. Retry är avsiktligt borttagen för att slippa en separat återställningsväg i en redan laddad instans. Det beslutet ersätter äldre instruktioner om Retry. [Värdkod](../../host/adapter.js) · [Varningar](../../shared/missing-plugin.js) |
| Pre Gain, Post Gain och Compensate | Två separata ramper kunde ge en oavsiktlig nivåförändring. Kompensationen använder nu inversen av den faktiska Pre-faktorn under 5 ms-rampen, fördröjd med pluginens latens. Post har kvar sin egen nivå och automation. [Ljudväg](../../host/portable_audio.py) |
| Mätning, Delta och Gain Match | Ingångsreferensen, Delta och Pre-faktorn följer samma latens inom 0–4 096 samplar. Vid latensbyte töms mätfönstret så att äldre mätningar inte kan styra nästa matchning. LUFS, RMS och Peak finns kvar. Knapparna ska kunna användas från en kontroller. [Latens](../../shared/device-latency.js) · [Mätarstyrning](../../shared/meter-controls.js) |
| Spectre vid öppning | Med flera instanser kunde ljudet hamna 60 samplar sent vid 96 kHz i Good, utan att någon rörde Quality. Den omedelbara avläsningen finns kvar. Spectre gör den senare kontrollen efter 250 ms vid laddning och läser också om latensen vid uppspelningsstart. Vanliga ändringar efter initialisering behåller 50 ms. Detta är en kontroll av rapporterad latens, ingen extra ljudfördröjning. [Inställningar](../../devices/spectre/device.json) |

## Produktbeslut och kända begränsningar

- **Decapitators AutoGain är uppskjutet.** Lämna utredning och ändring av AutoGain, `trimOrigin` och dess särskilda återställningslogik till ett separat uppdrag. Decapitator ingår i granskningen av de gemensamma funktionerna.
- **Ingen migrering krävs mellan v2-betorna.** Jämför gärna samma arbetsflöde i separata set skapade med respektive version. Ett set som sparas och öppnas med b7 ska återställa de värden Live ansvarar för. Inställningar som pluginen aldrig rapporterar kan gå förlorade. Rapportera konkret påverkan på vanligt arbete om du hittar en sådan inställning.
- **Ljudmotorn ska vara på vid redigering.** Stoppad transport med aktiv ljudmotor är normal användning. Vi lovar varken sparning med avstängd motor eller särskilt skydd för exempelvis sparning inom 10 ms efter ett drag.
- **Rack Macro räcker som mappningsprov.** Fysisk MIDI-testning behövs inte. En ändring i pluginfönstret av ett Macro-styrt reglage kan höras utan att Live sparar den. Liknande beteende har observerats med direkt VST3. Anta inte att varje enskilt fall är likvärdigt.
- **Gain Match är avsett för momentana tryck.** Avancerad automation av Gain Match, Compensate och Quality har låg prioritet. En separat känd begränsning är att Gör om efter ett manuellt Macro-tryck kan utlösa ny matchning och tömma återstående Gör om-historik. Vanliga panelklick och vanlig parameterautomation ska fortfarande fungera förutsägbart.
- **Korta klick kan accepteras** vid nivåändring och omkoppling till torrsignal. Kvarstående nivåfel, felaktig tidsplacering eller förlorat ljud har en annan konsekvens och ska bedömas separat.

## Välj själv hur du testar

Gör en egen riskbedömning utifrån diffen. **Välj både vad som behöver regressionstestas och vilka helt nya prov som bäst kan avslöja brister.** Tidigare godkända resultat får ifrågasättas. Om du vill undvika att styras av dem kan du formulera dina egna testidéer innan du läser rapporten.

För användaren är automation, Ångra/Gör om, mappning, ändringar i originalfönstret och ljudet efter återöppning särskilt viktiga. Ett exempel på en öppen fråga är om ett set låter rätt direkt efter en full omstart av Live. De tidigare b7-proven med flera Spectre-instanser gjordes i samma Live-session. Detta är bakgrund för din prioritering, ingen föreskriven testlista.

Bygg från den revision du granskar med `python3 build.py`. De tre fristående enheterna hamnar i `dist/v2/`. Använd egna testset och säkerställ att Live laddar rätt fil när flera kopior har samma namn. Skriv inte över användarens projekt eller installationer. Ingen publicering, push eller releasepackning ingår.

Tillgängligt underlag är [bygginstruktioner och automatiska kontroller](../../README.md#development-and-verification), [tysta ljudprov](gain.md), [tidigare b7-prov med mätdata](b7-live-qa.md) och [aktuella beslut överst i åtgärdsplanen](../../docs/atgardsplan-v2.md). Längre ned i planen finns äldre förslag som har ersatts.

## Vad vi vill få tillbaka

Lämna en kort rekommendation om b7 är redo att gå vidare och vilka eventuella fynd som bör åtgärdas först. Redovisa miljö, testad revision, vad du provade och vad som förblir osäkert. Skilj egna observationer från tidigare rapporter och hypoteser.

För varje väsentligt fynd, ange hur det kan uppstå i verkligt arbete, minsta reproduktionssteg, förväntat och faktiskt resultat samt hur ofta det inträffade. Ta med relevant jämförelse med b6 eller direkt VST3, mätning eller annat belägg och gärna berörd kod. Motivera om du rekommenderar att rätta, förenkla, dokumentera eller acceptera beteendet. Det är också ett värdefullt resultat om du bedömer att ytterligare kod skulle göra mer skada än nytta.
