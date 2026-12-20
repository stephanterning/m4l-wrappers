# Black Box HG-2 Wrapper V2 i Live 12

20 december 2026 · 2.0-b7 · kod från `3dfe50f` · Live 12.4.17 Suite · Max 9.1.5 · macOS 27.3 · HG-2 VST3 1.10.2.0

> **Efter provet.** [Black Box HG-2 Wrapper V2 publicerades som beta v2.0-b7 på Gumroad](https://stephanterning.gumroad.com/l/m4l-black-box-hg-2-wrapper). Den nedladdade ZIP-filen innehöll en enda enhet, identisk med den som testades här.

## Ljud och belastning

Jag byggde alla fyra enheter i ett separat Live-projekt. Första öppningen saknade projektreferenser och gav inga mätdata. Efter att projektmappen fått Abletons projektinformation laddade mätarna och enheterna korrekt.

Samma spår växlade mellan direkt VST3 och wrapper. Pentode 68 %, Triode 54 %, Saturation In, Saturation 36 %, Mix 100 % och båda gainreglagen på 0 dB. Vid 96 kHz vände jag ordningen mellan varje mätpar. MSP-vektorn var 64 sampel. Tiden gäller ljudtråden mellan mätpunkterna, inklusive signalvägen. [Mätpar och regressioner vid 96 kHz](hg2-live12.tsv).

| Samplingsfrekvens | Par | Direkt µs/block | Wrapper µs/block | Latens direkt / wrapper | Förskjutning vänster / höger | Största absoluta differens |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 96 kHz | 4 | 129,25 | 161,35 | 32 / 32 | 0 / 0 | 0,00001914 |
| 48 kHz | 1 | 240,88 | 265,79 | 32 / 32 | 0 / 0 | 0,00000382 |
| 44,1 kHz | 1 | 238,17 | 261,83 | 32 / 32 | 0 / 0 | 0,00000371 |

Vid 96 kHz var skillnaden mellan medianerna **32,10 µs per block**, cirka 25 % av direktvägens tid. Det är en lokal mätning. Jämför inom samma frekvens. De två kortare proven ger ingen stabil uppskattning av CPU-kostnaden.

För varje par jämförde jag 8 192 stereosampel med cirkulär korskorrelation per kanal. Alla sex par hade maximal korrelation vid noll sampels förskjutning. Signalerna var inte bitidentiska.

**Offlineexport.** En separat puls gick till två parallella rackkedjor med grundinställningar, direkt HG-2 till vänster och wrappern till höger. Lives WAV-export vid 96 kHz, 24 bitar med triangulärt dither, innehöll 204 000 stereosampel. Båda kanalerna hade signal. Förskjutningen var noll, största absoluta differens 0,00004864 och differensens RMS 0,00003433. Kanaljämförelsen inkluderar eventuell skillnad mellan pluginens vänster och höger kanal. Resterna kan inte tillskrivas wrappern ensam.

## Sparning och styrning

- **Två instanser.** Jag sparade olika inställningar, bytte till de tre andra testseten och öppnade HG-2 igen utan att skriva om värdena. Alla avlästa Live-parametrar stämde, inklusive Pentode 72/23 %, Triode 33/81 %, Mix 76/57 % och Power On/Off. Första instansens Pre och Post var +3 och −2 dB. Undo-historiken var tom vid öppning.
- **Automation.** Med transporten igång följde första instansens Pentode 20 → 80 % och andra instansens Mix 90 → 10 %. Båda vände tillbaka på returrampen. Vid taktslag 10,82 var värdena 67,5 och 26,4 %. Ingen ny Undo-post observerades. Andra instansen hade Power Off, så dess Mix verifierades som parametervärde.
- **Rack Macro.** Jag använde en sparad mappning från QA-mallen med intervallet 0–100 %. Macro 1 gick från 91 till 92 och Pentode från 71,65 till 72,44 %. Undo och Redo återgav båda lägena. Efter sparning, avslut och kallstart av Live låg Macro kvar på 92, Pentode på 72,44 % och andra instansen på 23 %. Provet täcker användning av en befintlig mappning. Att skapa den med musen i Map Mode kunde jag inte bekräfta.
- **Originaleditorn.** Efter kallstart visade originalet de återställda inställningarna. Med transporten stoppad ändrade jag Alt Tube från på till av och drog Triode från 33 till 46,5 %. Live följde båda. Bank B gav Triode 50 %, Mix 100 % och Saturation Out. Tillbaka i A återkom 46,5 %, 76 % och In.
- **Power och Bypass.** Med Power Off såg jag släckta rör och BYPASSED. Originalets Bypass tände sin egen lampa medan HG-2 Power i Live låg kvar på On. Även då släcktes wrapperns rör, BYPASSED visades i expanderad vy och Delta blev tyst. När Bypass släpptes kom Delta tillbaka. Den separata Saturation In-knappen ändrade bearbetningen utan att stänga av hela pluginen.

### Bankbyte och Rack Macro

Bankbytet i HG-2 är ytterligare ett exempel på den kända begränsningen i V2 när en parameter som styrs av ett Rack Macro ändras i VST3-fönstret. I bank B visade originaleditorn Pentode på 50 % medan Live behöll makrots 72,44 %. Provet fastställde inte vilket Pentode-värde som styrde ljudet i bank B.

Samma beteende har [observerats med Decapitator som direkt VST3 i Ableton Live](../../docs/pilot-decapitator.md#L161-L165), utan wrapper. V2 följer Lives beteende och skickar inte automatiskt tillbaka makrots värde efter en ändring i pluginfönstret. Jämförelsen med direkt VST3 gäller Decapitator. Bankbytet i HG-2 provades bara i wrappern.

## Gemensamma funktioner

Jag mätte vänster kanal med en 997 Hz-ton. Vid Mix 0 % gick toppvärdet från 0,025000 till 0,049882 med Pre +6 dB. Compensate återställde 0,025000 och Post −3 dB gav 0,017699. Delta gav noll med Power Off och även vid torr mix med neutrala gainreglage. Vid 100 % Mix gav Delta cirka 0,00945. Med Delta av ändrade Saturation In toppvärdet från cirka 0,03151 till 0,03280. RMS Match satte Post till −2,46 dB när knappen släpptes och toppen blev cirka 0,02471.

**Saknad plugin.** Jag ändrade pluginens namn och klass-ID endast i en lokal testkopia. Två instanser på samma spår gav en engelsk varning med spårnamnet Final12 och instruktion om att öppna setet igen. Tonens toppvärde var 0,025000 trots sparad gain. Efter att jag återställt testkopian och öppnat samma set igen stämde alla avlästa värden och toppen återgick till cirka 0,03462. Den installerade VST3-filen var orörd. Det byggda V2-flödet använder återöppning. Någon Retry-knapp finns inte i detta bygge.

## Kort regression vid 96 kHz

Ett mätpar per läge. I [tabellen](hg2-live12.tsv) anger negativ förskjutning att wrappern ligger tidigare. Oxford 0/1 betyder Band Split av/på. Spectre 0/1/2 betyder Normal/Good/Best.

| Wrapper | Resultat |
| --- | --- |
| Oxford Inflator | Identiska ljuddata och 0 sampels latens med Band Split både av och på. |
| Spectre | Good gav 60/60 sampel och noll förskjutning. Vid byte av Quality med wrappern avstängd låg föregående latens kvar. Normal gav 0/60 och ljudet kom 60 sampel tidigt. Best gav 64/0 och ljudet kom 64 sampel sent. |
| Decapitator | Grundläget gav 110/62 sampel rapporterad latens. Ljudet kom ett sampel tidigare i wrappern och RMS var cirka 0,11 dB lägre. Vågformerna skiljde sig även efter tidsjustering. |

Spectre och Decapitator upprepar [tidigare observationer](b7-live-qa.md). I ett extra parallellprov med båda Spectre-instanserna aktiva stämde rapporterad latens genom Good → Normal → Best → Good, 60 → 0 → 64 → 60. Pulserna sammanföll i Good och Best. I Normal visade nivåmätaren signal men fångstbufferten var tom på ljud, så där är endast latensvärdet verifierat. Försök utan användbar pulssignal ingår inte i ljudbedömningen.

## Bedömning inför beta

**Jag rekommenderar en macOS-beta.** Inget nytt blockerande HG-2-fel framkom i proven. Bankbytet omfattas av det tidigare beslutet om Rack Macro i V2 och utgör inget separat hinder för betasläppet.

Alla tester i README kördes på nybygget och passerade, inklusive paketering, klickytor, gemensamma sidopaneler, värdadapter, editorsynk och enhetstester. Båda Bypass-signalerna och kompaktvyn täcks automatiskt. I Live provade jag originalets synliga Bypass och den expanderade panelen. Separata prov av båda interna Bypass-parametrarna i Live, flera olika spårnamn vid fel, fysisk MIDI, Windows och offlineexport vid 44,1/48 kHz ingick inte. Jag återställde Live till 96 kHz och öppnade ett nytt set.
