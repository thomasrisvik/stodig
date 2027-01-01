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
2. Åpne `https://BRUKERNAVN.github.io/stodig/paaminnelser.ics` og legg til begge hendelsene. Da kommer det varsel klokken 09.00 og 18.00 hver dag.
3. Gå tilbake til appen. Trykk på **Del**, velg **Legg til på Hjem-skjerm**, og la valget om å åpne som nettapp stå på.
4. Åpne appen fra **ikonet** før du skriver inn navn og begynner. Safari og ikonet har hver sin lagring.

Kommer det ikke opp noe når du åpner kalenderfilen, sender du `paaminnelser.ics` på e-post og åpner vedlegget i Mail. Sjekk at Kalender har lov til å varsle under **Innstillinger → Varslinger → Kalender**.

Vil dere slutte med påminnelsene, sletter dere hendelsen i Kalender og velger å slette alle framtidige.

## 3. Endre noe

| Fil | Innhold |
| --- | --- |
| `ovelser.js` | Øvelser, doser på de fire trinnene, ukeplan og tegninger |
| `app.js` | Sidene, avkryssing, nedtelling, tester og framgang |
| `stil.css` | Farger og størrelser |
| `sw.js` | Gjør at appen virker uten nett |
| `paaminnelser.ics` | Påminnelsene klokken 09.00 og 18.00 |

Push endringene, så får telefonen den nye versjonen neste gang appen åpnes med nett. Framgangen blir liggende.

## Oppsettet

- Mandag, onsdag og fredag: styrke og balanse.
- Tirsdag, torsdag og lørdag: gåtur og balanse.
- Søndag: bare en rolig tur.
- Hver kveld: et par minutter balanse.
- Fire trinn, omtrent tre uker på hvert. Trinntesten åpner neste trinn og kan tas når som helst. Appen foreslår den etter åtte styrkeøkter, hvis de to siste ikke kjentes tunge. Kravene ligger i `KRAV` i `app.js`.

De fleste øvelsene og doseringen bygger på Otago-programmet. Kildene ligger under **Hjelp** i appen. Appen erstatter ikke råd fra lege eller fysioterapeut.
