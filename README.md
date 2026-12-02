# Annes sakslukkerkalender 2026

En statisk GitHub-drevet adventskalender. Kalenderen viser bare tilgjengelige luker frem til dagens dato i norsk tid. GitHub-prosjektet styrer tilgjengelighet, og lukkede issues gir bildebiter.

For lokal testing må `kalenderstatus.json` lages med prosjekt-tilgang, og siden serveres over HTTP. Publiseringsworkflowen lager den automatisk.

```sh
python3 -m http.server 8080
```

Status publiseres på nytt når en issue lukkes eller åpnes igjen, etter aktiveringsworkflowen og minst hvert kvarter i desember. Statusfilen kan derfor ligge litt etter GitHub. Når luke 24 er lukket, samles bildet også om tidligere luker ikke er lukket. Ved redusert bevegelse vises bildet uten animasjon. Siden og bildefilene er offentlige.
