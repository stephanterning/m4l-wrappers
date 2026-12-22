# Decapitator V2 i Live 12 – Output och AutoGain efter b8

Uppföljning finns i [jämförelsen av alla fem wrappers](v2-parity-live12.md). Där prövas även direkt VST3 med flyttade kurvor och en annan ljudbuffert samt omvänd ordning på VST3-parametrarna i en separat SDK-värd.

22 december 2026 · macOS 27.3 · Live 12.4.17 Suite · Max 9.1.5 · Soundtoys Decapitator VST3 5.5.5.19885 · Lives ljudbuffert 2 048 sampel · Max signalvektor 64 sampel

**Resultat.** Med Output i läge **A** eller **—** låg ljudnivån kvar genom ändring, Undo och Redo vid 48 och 96 kHz. Med bekräftat trim fungerade manuell ändring och Undo. Även Rack Macro och aktiv automation kunde styra OutputTrim. Vid 48 kHz skilde sig resultatet med två samtidiga automationskurvor från direkt VST3. Den skillnaden och [samplingsfrekvensfrågan](decapitator-b8-live12.md#samplingsfrekvens) är öppna inför 2.0.

Det lokala bygget har kvar etiketten 2.0-b8. SHA-256 för testad `Decapitator Wrapper V2.amxd` är `c5635e2702fae9151c242457a033792133effca86bef40be33616791f94763db`. För den publicerade b8 och den tidigare kandidaten med enbart automationsändringen, se [föregående prov](decapitator-b8-live12.md).

## Nivå och Undo

Använd ett separat set per samplingsfrekvens med nya instanser. Mata vänster kanal med 997 Hz och höger med 1 209 Hz, båda med amplitud 0,025. Låt wrapperns yttre gainsteg stå på 0 dB. Mät vänster kanal med `peakamp~ 100` och tysta utgången efter mätpunkten. Värdena nedan är medianer av toppnivåer i dBFS under stabila perioder.

1. Slå på AutoGain. Ställ Drive på 7,8 och sedan Output på −10,5 dB. Kontrollera att Output visar ett tal.
2. Höj Drive till 8,8. Soundtoys använder nu −14 dB medan Live fortfarande visar −10,5 dB. Ratten visar **A**.
3. Använd Lives tillgänglighetskommando Decrement på det tidigare synliga reglaget. Kör Undo, Redo och Undo. Kontrollera både ljudet och Lives värde.
4. Stäng av AutoGain. Ratten visar **—**. Upprepa Decrement, ångra steget och ångra avstängningen.

| Prov | Före | Decrement | Undo | Redo | Undo igen |
|---|---:|---:|---:|---:|---:|
| Publicerad b8, 96 kHz, A efter återöppning | −19,307 | −16,807 | −15,807 | ej mätt | ej mätt |
| Lokalt bygge, 96 kHz, A | −19,307 | −19,307 | −19,307 | −19,307 | −19,307 |
| Lokalt bygge, 48 kHz, A | −19,287 | −19,287 | −19,287 | −19,287 | −19,287 |
| Lokalt bygge, 48 kHz, bekräftat trim vid Drive 7,8 | −18,55 | −19,55 | −18,55 | −19,55 | −18,55 |

Vid **—** låg nivån också kvar på −19,307 respektive −19,287 dBFS genom steg 4. Med bekräftat trim ändrades Output från −10,5 till −11,5 dB. Ett Undo återställde både värde och ljud.

Att enbart inaktivera eller dölja [live.slider](https://docs.cycling74.com/reference/live.slider/) räckte inte i förproven. Live kunde behålla en referens till reglaget fram till ett spårbyte. Även med slutkoden kunde ett kommando via den referensen ändra siffran i Live och ge ett Undo-steg. [Styrenheten](../../devices/decapitator/controller.js) hindrade det gamla värdet från att nå Soundtoys. Efter spårbyte saknades reglaget i tillgänglighetsträdet i låst läge.

## Spara och öppna igen vid 48 kHz

Spara setet, växla till ett tomt set och öppna det sparade setet i samma Live-process. Jämför de tio sista avläsningarna före sparning med perioden 3–9 sekunder efter öppning. Varje spår återkom inom 0,001 dB från sin egen tidigare nivå. Vid 96 kHz provades laddning av ett separat set utan en ny sparomgång.

| Fall | Wrapper före | Wrapper efter | Direkt VST3 före | Direkt VST3 efter |
|---|---:|---:|---:|---:|
| Manuellt trim enligt steg 1 | −18,5473 | −18,5473 | −18,5439 | −18,5439 |
| Automatiskt trim enligt steg 2 | −19,2869 | −19,2869 | −19,2822 | −19,2822 |
| Efter steg 2, AutoGain av, Drive 4 | −34,7500 | −34,7500 | −34,7491 | −34,7491 |
| Fortsätt med trim 0, AutoGain på och av, Drive 2 | −33,8191 | −33,8191 | −33,8181 | −33,8181 |
| Rack Macro 76 vid Drive 8,8 | −14,8868 | −14,8869 | ej mätt | ej mätt |
| Separat testkopia med bekräftat trim −9 dB | −14,2868 | −14,2868 | ej mätt | ej mätt |

## Rack Macro och automation

Mappa OutputTrim i ett Audio Effect Rack från −24 till 0 dB. Ändra Drive så att AutoGain räknar om. Med Drive 8,8 vid 48 kHz gav Macro 76 → 45 → 76 de uppmätta nivåerna −19,287 → −20,787 → −14,887 dBFS. Det fungerade både med AutoGain av efter omräkningen (**—**) och med AutoGain på (**A**). De två sista trimvärdena i Live blev −15,4961 och −9,6378 dB. Makrot fungerade också vid 96 kHz med Drive 6.

Spela två par spår med AutoGain på vid 120 BPM. Automatisera Drive 2 → 8 → 2 på alla spår och OutputTrim −3 → −9 → −3 dB på ett spår per par. Använd ramper mellan slag 4 och 8 samt 16 och 20. Jämför medianerna mellan slag 1–3, 10–15 och 22–24. Tabellen gäller den mittersta platån vid Drive 8.

| Ljudväg | Enbart Drive, dBFS | Båda kurvorna, dBFS | Trimkurvans effekt |
|---|---:|---:|---:|
| Wrapper 48 kHz | −20,2065 | −16,5066 | +3,70 dB |
| Direkt VST3 48 kHz | −20,2028 | −20,2029 | 0,00 dB |
| Wrapper 96 kHz | −20,2248 | −16,5247 | +3,70 dB |
| Direkt VST3 96 kHz | −20,1023 | −16,4022 | +3,70 dB |

Vid 48 kHz visade Live aktiv automation och −9 dB för båda spåren med trimkurva. Skillnaden i ljud återkom efter återöppning. Orsaken är okänd. Vid Drive 2 gav trimkurvan +0,20 dB i alla fyra fallen. Uppspelningen skapade inga observerade Undo-steg. Provet gäller platåerna och säger inget om enskilda sampel på ramperna.

## Vad som provades i gränssnittet

I Live användes tillgänglighetskommandon för reglage och AutoGain samt tangentbordet för Undo och Redo. Verktyget för musdrag kunde inte nå Live-fönstret. [Paneltestet](../decapitator.cjs) körde klick, drag, avbrutet drag, dubbelklick och vybyte på koden i den byggda enheten. Fysiska musdrag i panelen och Soundtoys-fönstret återstår att verifiera.

En separat testkopia skickade ändringar direkt till `vst~` för att prova återrapporteringen från Soundtoys. Vid 48 kHz gav −12 dB ett bekräftat värde. Punish på och av gav **A**. Därefter bekräftades −6 dB. AutoGain av, på och av gav till sist **—**. Vid rapporterat −9 dB blev reglaget redigerbart igen. Decrement, Undo, Redo och Undo gav −10, −9, −10 och −9 dB. Testkopians extra koppling ingår inte i wrappern.

Skyddet släpper igenom aktiv automation och extern styrning enligt [DeviceParameter](https://docs.cycling74.com/apiref/lom/deviceparameter/). Direkta MIDI- eller API-ändringar kan därför blockeras i låst läge om Live fortfarande anger att parametern är redigerbar och saknar aktiv automation. Fysisk MIDI-utrustning ingick inte i provet. Live återställdes till 48 kHz och 2 048 sampel.
