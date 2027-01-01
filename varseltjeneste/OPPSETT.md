# Varsler fra Stødig med Cloudflare

Tar rundt 20 minutter og er gratis. Du trenger ikke installere noe.

## A. Lag tjenesten

1. Lag en gratis konto på https://dash.cloudflare.com/sign-up og bekreft e-posten.
2. Gå til **Workers & Pages** → **Create application** → **Start with Hello World!** → **Get started**.
3. Kall den `stodig-varsler` og trykk **Deploy**.

## B. Lag lagringsplassen

1. Gå til **Workers KV** i menyen (ligger under **Storage & databases**) → **Create instance**.
2. Kall den `stodig` og trykk **Create**.
3. Gå tilbake til **Workers & Pages** → `stodig-varsler` → fanen **Bindings** → **Add binding** → **KV namespace** → **Add binding**.
4. **Variable name** må være nøyaktig `LAGER`, med store bokstaver. Velg `stodig` i listen, og trykk **Add binding**.

## C. Lim inn koden

1. Åpne `stodig-varsler` og trykk **Edit code**.
2. Slett alt i filen, lim inn hele innholdet fra `worker.js`, og trykk **Deploy**.

## D. Slå på klokken

1. Gå til `stodig-varsler` → **Settings** → **Triggers** → **Cron Triggers**, og legg til en ny.
2. Velg å skrive inn uttrykket selv, og lim inn: `0 7,8,16,17 * * *`

Cloudflare bruker UTC. Tjenesten våkner fire ganger om dagen, men sender bare når klokken er 9 eller 18 i Norge, både sommer og vinter. Det kan ta et kvarter før klokken virker.

## E. Koble til appen

1. Åpne adressen til tjenesten i nettleseren. Den ligner `https://stodig-varsler.DITTNAVN.workers.dev`. Det skal stå «Varseltjenesten for Stødig er klar.» Dette må gjøres én gang, for da lages nøklene.
2. Åpne `varsler.js` på GitHub, trykk på blyanten og lim inn adressen:

   ```
   const VARSEL_URL = 'https://stodig-varsler.DITTNAVN.workers.dev';
   ```

3. Trykk **Commit changes** og vent et par minutter.

## F. På telefonen

1. Lukk appen helt, og åpne den fra ikonet på Hjem-skjermen.
2. Trykk **Slå på varsler** på forsiden eller under **Hjelp**, og trykk **Tillat**.
3. Gå til **Hjelp** og trykk **Send et testvarsel**. Lås telefonen, så ser du hvordan det ser ut.
4. Slå av de gamle automatiseringene i Snarveier, ellers kommer det to varsler.

## Hvis noe ikke virker

| Det du ser | Løsning |
| --- | --- |
| «KV-bindingen LAGER mangler» | Gjør steg B3–B4 på nytt, og sjekk store bokstaver |
| Ingen knapp for varsler, bare oppskriften for Snarveier | Adressen mangler i `varsler.js`, eller den nye filen er ikke lastet inn ennå |
| «Det gikk ikke å slå på varsler» | Åpne tjenestens adresse i nettleseren, vent et minutt og prøv igjen |
| «Varsler er sperret» | Innstillinger → Varslinger → Stødig → Tillat varslinger |
| Testen virker, men ikke klokken 9 og 18 | Sjekk uttrykket i steg D |

Står appen på en annen adresse enn `https://thomasrisvik.github.io`, må `APP` øverst i `worker.js` endres til den (bare domenet, uten skråstrek til slutt).

## Hva som lagres

Telefonens varslingsadresse, og om dagens morgen- og kveldsøkt er gjort. Ikke navn, testresultater eller helsesvar. Trykker man **Slå av varsler**, slettes det.
