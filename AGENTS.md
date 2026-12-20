# VST3-wrappers för Ableton Live

Utgå från aktuell V2-kod i det här projektet. Alla wrappers utgår från samma kod i `shared/` och `host/`. Använd befintliga mittpaneler som referens för pluginspecifika reglage. Bygg med `build.py`. Äldre frysta enheter, QA-loggar och pilotplaner är historik. Se README och senaste avsnittet i docs/atgardsplan-v2.md för nuvarande beteende.

## Gemensam implementation för alla wrappers

Återanvänd så mycket kod som möjligt. Alla befintliga och nya wrappers ska se ut och fungera likadant utanför mittpanelen. Endast reglagen för den aktuella VST3-pluginen, deras utseende, parametermappning och nödvändiga pluginspecifika beteenden får skilja sig. Flytta gemensam funktionalitet till en delad implementation. Kopiera aldrig en annan wrappers skal eller inför lokala varianter av gemensamma funktioner.

- Ändra båda sidopanelerna på ett enda ställe i `shared/wrapper.maxpat`. Alla enheter ska ha samma in- och utmätare, Pre Gain, Post Gain, Compensate, Compensation, Delta Listen, Gain Match och Collapse med samma placering, utseende och beteende.
- `shared/wrapper.py` placerar mittpanelen mellan sidorna vid bygget. `devices/<namn>/device.maxpat` innehåller bara mittpanelen med lokala koordinater från (0, 0), tillhörande reglage och deras kopplingar. Mittpanelens bredd bestämmer var högerpanelen börjar.
- Återanvänd vyhanteringen i `shared/wrapper.js`, raden med Expand och effektiva gainvärden i `shared/compact.js` samt mätning, ljudväg, laddning, felhantering och synk i `shared/` och `host/`. Gör gemensamma förbättringar en gång för alla enheter.
- Bevara parameter-ID:n, sparade namn och ordning för befintliga Live-set. Bygg alla enheter och kör hela testsviten i README efter ändringar i delad kod. `node tests/side-panels.cjs` ska kontrollera varje färdig wrapper mot samma mall utan undantag för enskilda paneler.

## Beteende och verifiering

- Använd dokumenterade gränssnitt för Live, Max for Live och VST3. Ladda med Max `vst~`, verifiera klass-ID och entydiga parameternamn och mappa reglagen direkt mot pluginens egna parametrar.
- Låt Live återställa mappade värden och automation. Synka editorändringar i båda riktningarna med gemensam ekohantering. Håll vyläge utanför Undo. Använd ingen separat presetbank för återställning.
- Vid laddningsfel ska rå stereo passera med oförändrad nivå. Visa engelsk felstatus och en samlad engelsk varning med berörda spårnamn. Användaren åtgärdar installationen och öppnar Live-setet igen. Ingen Retry-knapp eller global omskanning.
- För HG-2 utelämnas bara originalets VU/PPM-mätare i mittpanelen. Behåll de gemensamma sidomätarna. Följ originalets färger och reglageplacering. Behåll Saturation In/Out. Läs Power och båda Bypass-värdena utan egna knappar. Släck rören och visa BYPASSED när Power är av eller någon Bypass är aktiv.
- Verifiera varje ny wrappers CPU-tid och rapporterade latens mot samma VST3 direkt i Live.
- Namnge alla enheter som bygger på V2-ramverket `<pluginnamn> Wrapper V2.amxd`, även vid lokal utveckling och test. V2 anger ramverkets generation och är en fast del av namnet. Håll filnamnet oförändrat mellan releaser och betabyggen. Skapa separata versionsmärkta zip-filer först när en uppladdning till Gumroad ska förberedas eller genomföras.
