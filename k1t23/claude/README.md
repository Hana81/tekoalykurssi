# Yhteystietojen hallintasovellus

Yksinkertainen web-sovellus yhteystietojen hallintaan, rakennettu TypeScriptillä ja Node.js:llä.

## Ominaisuudet

- ✅ Lisää yhteystietoja (nimi, puhelinnumero, osoite)
- ✅ Näytä kaikki yhteystiedot taulukossa
- ✅ Poista yhteystiedot yksitellen
- ✅ Tiedot tallennetaan JSON-tiedostoon
- ✅ Moderni ja käyttäjäystävällinen käyttöliittymä

## Asennusohje

### Edellytykset

- Node.js (16.x tai uudempi)
- npm tai yarn

### Asennus

```bash
# 1. Asenna riippuvuudet
npm install

# 2. Käännä TypeScript-koodi
npm run build
```

## Käyttöohje

### Kehitystilassa (Development)

```bash
npm run dev
```

Sovellus käynnistyy osoitteeseen `http://localhost:3000`

### Tuotantotilassa (Production)

```bash
npm start
```

## Projektin rakenne

```
project/
├── src/
│   ├── server.ts       # Express-palvelin ja API-reitit
│   ├── store.ts        # JSON-tiedostojen hallinta
│   └── types.ts        # TypeScript-tyypit
├── public/
│   ├── index.html      # Käyttöliittymä (HTML)
│   └── app.js          # Asiakaspuolen JavaScript
├── data/
│   └── contacts.json   # Yhteystiedot (JSON-varmuuskopio)
├── dist/               # Käännetty JavaScript (tuotetaan npm run build)
├── package.json        # Projektikonfiguraatio
├── tsconfig.json       # TypeScript-konfiguraatio
└── README.md           # Tämä tiedosto
```

## API-liittymä

### Hae kaikki yhteystiedot
```
GET /api/contacts
```

Vastaus:
```json
[
  {
    "id": "uuid",
    "name": "Nimi",
    "phone": "Puhelinnumero",
    "address": "Osoite"
  }
]
```

### Lisää uusi yhteystieto
```
POST /api/contacts
Content-Type: application/json

{
  "name": "Nimi",
  "phone": "Puhelinnumero",
  "address": "Osoite"
}
```

### Poista yhteystieto
```
DELETE /api/contacts/:id
```

## Teknologiat

- **Backend:** Express.js, TypeScript, Node.js
- **Frontend:** HTML5, CSS3, Vanilla JavaScript
- **Tietovarasto:** JSON-tiedosto
- **Muut:** UUID (identifikaattorit), CORS

## Lisenssit

MIT
