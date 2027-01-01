# Stødig

En enkel nettapp med øvelser for balanse og styrke. Den legges på Hjem-skjermen på iPhone og åpnes som en vanlig app. Den virker også uten nett etter første gang.

## 1. Legg appen på nett (GitHub Pages, gratis)

Filene inneholder ingen personlige opplysninger. Navn og framgang lagres bare på telefonen.

1. Lag et nytt, offentlig repo på GitHub, for eksempel `stodig`.
2. Åpne denne mappen i VS Code og kjør dette i terminalen (bytt ut `BRUKERNAVN`):

   ```
   git init -b main
   git add .
   git commit -m "Første versjon"
   git remote add origin https://github.com/BRUKERNAVN/stodig.git
   git push -u origin main
   ```

3. Gå til **Settings → Pages** i repoet. Velg **Deploy from a branch**, **main** og **/ (root)**, og trykk **Save**.
4. Etter et par minutter ligger appen på `https://BRUKERNAVN.github.io/stodig/`.

Vil du bare prøve den på egen maskin, kjører du `python3 -m http.server` i mappen og åpner `http://localhost:8000`.

## 2. Legg inn på iPhone

1. Åpne adressen i **Safari**.
2. Trykk på **Del**, velg **Legg til på Hjem-skjerm**, og la valget om å åpne som nettapp stå på.
3. Åpne appen fra **ikonet** før du skriver inn navn og begynner. Safari og ikonet har hver sin lagring.

### Varsler klokken 09.00 og 18.00

1. Åpne **Snarveier** på telefonen, og velg **Automatisering**.
2. Trykk **+ → Tidspunkt**. Sett 09.00, **Daglig** og **Kjør umiddelbart**, og trykk **Neste**.
3. Velg en ny, tom automatisering, og legg til handlingen **Vis varsling** med teksten «Tid for morgenøkten».
4. Gjør det samme for 18.00 med «Tid for kveldsøkten».

Varslene vises ikke i kalenderen. De slås av samme sted.

**Bedre: varsler fra appen selv.** Følg `varseltjeneste/OPPSETT.md`. Da kommer varselet fra Stødig, åpner appen når man trykker på det, og uteblir når dagens økter er gjort.

### Musikk

**På GitHub:** lag en mappe som heter `musikk`, og kall filene `1.mp3`, `2.mp3`, `3.mp3`, `4.mp3` og `5.mp3`. Last opp hele mappen. Navnene som vises i appen, endres i `NETTSANGER` i `motivasjon.js`. Repoet er offentlig, så bruk bare musikk som er fri å dele. Sangene trenger nett.

**Bare på telefonen (for kjøpt musikk):** send MP3-filene til telefonen og lagre dem i **Filer**. Åpne appen fra ikonet, gå til **Umotivert**, og trykk **Legg til sanger**. De lagres bare på den telefonen og virker uten nett.

## 3. Endre noe

| Fil | Innhold |
| --- | --- |
| `ovelser.js` | Øvelser, doser på de fire trinnene, ukeplan og tegninger |
| `app.js` | Sidene, avkryssing, nedtelling, tester og framgang |
| `motivasjon.js` | Siden Umotivert: fakta, reisedato og musikk |
| `varsler.js` | Varsler fra appen. Her limes adressen til Cloudflare inn |
| `varseltjeneste/` | Koden og oppskriften til Cloudflare |
| `oppdatering.js` | Boksen «Ny versjon er klar» |
| `stil.css` | Farger og størrelser |
| `sw.js` | Gjør at appen virker uten nett |

**Øk `VERSJON` øverst i `app.js`** med én hver gang, og skriv i `NYTT` hva som er nytt (uten enkle fnutter i teksten). Da får alle telefoner boksen «Ny versjon er klar».

Push endringene, så får telefonen den nye versjonen neste gang appen åpnes med nett. Framgangen blir liggende.

## Oppsettet

- Mandag, onsdag og fredag: styrke og balanse.
- Tirsdag, torsdag og lørdag: gåtur og balanse.
- Søndag: bare en rolig tur.
- Hver kveld: et par minutter balanse.
- Fire trinn, omtrent tre uker på hvert. Trinntesten åpner neste trinn og kan tas når som helst. Appen foreslår den etter åtte styrkeøkter, hvis de to siste ikke kjentes tunge. Kravene ligger i `KRAV` i `app.js`.

De fleste øvelsene og doseringen bygger på Otago-programmet. Kildene ligger under **Info** i appen. Appen erstatter ikke råd fra lege eller fysioterapeut.
