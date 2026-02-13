# app.js Yksikkötestit

Tämä kansio sisältää kattavat yksikkötestit frontend-sovellukselle (`public/app.js`).

## Testien kattavuus

Testit peittävät seuraavat funktiot ja ominaisuudet:

### 1. **escapeHtml()** - 5 testiä
- HTML-erikoismerkkien pakoittaminen (XSS-suojaus)
- & -merkin pakoittaminen
- Normaalien merkkien säilyttäminen
- Useiden merkintöjen pakoittaminen samanaikaisesti
- < ja > -merkkien pakoittaminen

### 2. **showMessage()** - 5 testiä
- Viestin näyttäminen oikealla tyyppillä
- Virheviestit
- Automaattinen viestin tyhjentäminen 4 sekunnin jälkeen
- Tyhjien viestien käsittely
- Eri viestin tyyppien tuki

### 3. **renderContacts()** - 7 testiä
- Yhteystietojen renderöinti taulukkoon
- Oikeiden tietojen näyttäminen riveillä
- HTML-merkkien pakoittaminen yhteystiedoissa
- Poista-painikkeiden luominen
- Taulukon tyhjentäminen ennen uusien rivien lisäämistä
- Tyhjien listojen käsittely
- Useiden yhteystietojen renderöinti

### 4. **loadContacts()** - 8 testiä
- Lataus-indikaattorin näyttäminen
- Yhteystietojen lataaminen API:sta
- Tyhjä-viestin näyttäminen kun ei ole yhteystietoja
- Taulukon näyttäminen kun on yhteystietoja
- Lataus-indikaattorin piilottaminen
- Virheiden käsittely API:sta
- Verkkohäiriöiden käsittely
- Lataus-indikaattorin piilottaminen virheen sattuessa

### 5. **deleteContact()** - 7 testiä
- Käyttäjän vahvistuksen vaatiminen
- API:n kutsuminen oikealla ID:llä
- Onnistumisviestien näyttäminen
- loadContacts() kutsuminen poistamisen jälkeen
- Virheiden käsittely poistamisessa
- Verkkohäiriöiden käsittely
- Peruuttaminen jos käyttäjä peruuttaa vahvistuksen

### 6. **Lomakeen validaatio** - 8 testiä
- Nimen pakollisuus
- Puhelinnumeron pakollisuus
- Osoitteen pakollisuus
- Sukupuolen pakollisuus
- Kaikkien kenttien täyttämisen hyväksyminen
- Välilyöntien trimaaminen
- Lähettämisen estäminen ilman kaikkia kenttiä

## Yhteensä: 39 testiä

## Ajaminen

Testien ajaminen:
```bash
npm test
```

Testien ajaminen watch-tilassa:
```bash
npm run test:watch
```

Kattavuusraportin luominen:
```bash
npm run test:coverage
```

## Testausympäristö

- **Jest**: Testausrunko
- **jsdom**: DOM-simulaatio selainympäristölle
- **Mock fetch API**: API-kutsujen mockaus
- **Mock confirm dialog**: Käyttäjän vahvistus-dialogi

## Tiedostorakenne

```
tests/
├── app.test.js       # Kaikki testit app.js:lle
└── README.md         # Tämä dokumentaatio
```

## Huomiotavaa

- Testit sisältävät kaikki app.js:n funktiot kopioituna, koska app.js on vanillaa JavaScriptiä ilman moduuli-järjestelmää
- Mock-funktioita käytetään fetch-API:n ja confirm-dialogi simuloimiselle
- Jest fake timerseja käytetään asyncroonisten operaatioiden ja timeout-funktioiden testaamiseen
- Jokaisen testin jälkeen DOM nollataan puhtaaksi
