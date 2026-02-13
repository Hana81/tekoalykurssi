/**
 * @fileoverview Yhteystiedot-hallintasovellus - Frontend-logiikka
 *
 * Tämä moduuli sisältää kaikki yhteystiedon hallintosovelluksen
 * frontend-logiikan, mukaan lukien API-integraation, DOM-manipulaation
 * ja käyttäjäinteraktioiden käsittelyn.
 *
 * @author AI-kurssi
 * @version 1.0.0
 * @requires DOM API
 * @requires Fetch API
 */

/**
 * REST API:n perus-URL yhteystietojen hallinnalle
 *
 * @const {string}
 * @default '/api/contacts'
 */
const API_URL = '/api/contacts';

/**
 * Yhteystietolomakkeen DOM-elementti
 *
 * @type {HTMLFormElement}
 * @description Lomake, jota käytetään uusien yhteystietojen lisäämiseen
 */
const form = document.getElementById('contactForm');
/**
 * Nimen syöttekenttä
 * @type {HTMLInputElement}
 */
const nameInput = document.getElementById('name');
/**
 * Puhelinnumeron syöttekenttä
 * @type {HTMLInputElement}
 */
const phoneInput = document.getElementById('phone');
/**
 * Osoitteen syöttekenttä
 * @type {HTMLInputElement}
 */
const addressInput = document.getElementById('address');
/**
 * Sukupuolen syöttekenttä
 * @type {HTMLInputElement}
 */
const genderInput = document.getElementById('gender');
/**
 * Viestien näyttöalue
 * @type {HTMLDivElement}
 * @description Näyttää onnistumis-, virhe- ja info-viestejä käyttäjälle
 */
const messageDiv = document.getElementById('message');
/**
 * Yhteystietojen taulukko
 * @type {HTMLTableElement}
 * @description Näyttää kaikki ladatut yhteystiedot taulukkomuodossa
 */
const contactsTable = document.getElementById('contactsTable');
/**
 * Taulukon runko (tbody)
 * @type {HTMLTableSectionElement}
 * @description Sisältää taulukon rivit (tr-elementit)
 */
const tableBody = document.getElementById('tableBody');
/**
 * "Ei yhteystietoja" -viesti
 * @type {HTMLDivElement}
 * @description Näytetään kun yhteystietoja ei ole saatavilla
 */
const emptyMessage = document.getElementById('emptyMessage');
/**
 * Lataus-indikaattori
 * @type {HTMLDivElement}
 * @description Näytetään kun data ladataan API:sta
 */
const loadingDiv = document.getElementById('loading');

// ============================================================
// SOVELLUKSEN LOGIIKKA
// ============================================================

/**
 * Kuormittaa yhteystiedot sivun latautuessa
 *
 * @event DOMContentLoaded
 * @description Kutsutaan kun DOM on täysin latautunut
 */
document.addEventListener('DOMContentLoaded', loadContacts);

/**
 * Käsittelee lomakkeen lähetyksen
 *
 * @event submit
 * @description Lähetys-tapahtumakäsittelijä, joka:
 * - Validoi kaikki pakolliset kentät
 * - Lähettää POST-pyynnön API:lle
 * - Näyttää onnistumis- tai virheviestit
 * - Nollaa lomakkeen onnistuneen lähetyksen jälkeen
 *
 * @throws {Error} Jos API-kutsu epäonnistuu
 */
// Form submission
form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const name = nameInput.value.trim();
    const phone = phoneInput.value.trim();
    const address = addressInput.value.trim();
    const gender = genderInput.value.trim();

    if (!name || !phone || !address || !gender) {
        showMessage('Kaikki kentät ovat pakollisia', 'error');
        return;
    }

    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ name, phone, address, gender })
        });

        if (!response.ok) {
            throw new Error('Yhteystiedon lisääminen epäonnistui');
        }

        showMessage('Yhteystieto lisätty onnistuneesti!', 'success');
        form.reset();
        loadContacts();
    } catch (error) {
        showMessage(error.message || 'Virhe yhteystiedon lisäämisessä', 'error');
    }
});

/**
 * Lataa yhteystiedot API:sta ja renderöi ne käyttöliittymään
 *
 * @async
 * @function loadContacts
 * @description Hakee yhteystiedot palvelimelta ja näyttää ne
 * taulukkomuodossa. Näyttää lataus-indikaattorin hakemisen aikana
 * ja "ei tietoja" -viestin, jos listaa ei ole.
 *
 * @returns {Promise<void>}
 *
 * @throws {Error} Jos API-kutsu epäonnistuu
 *
 * @example
 * // Lataa yhteystiedot sivun latautuessa
 * await loadContacts();
 *
 * @see {@link renderContacts}
 * @see {@link showMessage}
 */
try {
    loadingDiv.style.display = 'block';
    contactsTable.style.display = 'none';
    emptyMessage.style.display = 'none';

    const response = await fetch(API_URL);
    if (!response.ok) {
        throw new Error('Yhteystietojen lataaminen epäonnistui');
    }

    const contacts = await response.json();
    loadingDiv.style.display = 'none';

    if (contacts.length === 0) {
        emptyMessage.style.display = 'block';
        contactsTable.style.display = 'none';
    } else {
        emptyMessage.style.display = 'none';
        contactsTable.style.display = 'table';
        renderContacts(contacts);
    }
} catch (error) {
    loadingDiv.style.display = 'none';
    showMessage(error.message || 'Virhe yhteystietojen lataamisessa', 'error');
}
}

/**
 * Renderöi yhteystiedot HTML-taulukkoon
 *
 * @function renderContacts
 * @description Tyhjentää taulukon ja lisää siihen rivit jokaista
 * yhteystietoa kohden. Pakoittaa HTML-merkit turvallisuuden vuoksi.
 *
 * @param {Array<Object>} contacts - Yhteystietojen taulukko
 * @param {string} contacts[].id - Yhteystiedon uniikki tunniste
 * @param {string} contacts[].name - Yhteystiedon nimi
 * @param {string} contacts[].phone - Puhelinnumero
 * @param {string} contacts[].address - Osoite
 * @param {string} contacts[].gender - Sukupuoli
 *
 * @returns {void}
 *
 * @example
 * const contacts = [
 *   {
 *     id: '1',
 *     name: 'Johanna Korhonen',
 *     phone: '0401234567',
 *     address: 'Hämeenlinna',
 *     gender: 'Nainen'
 *   }
 * ];
 * renderContacts(contacts);
 *
 * @see {@link escapeHtml}
 */
tableBody.innerHTML = '';

contacts.forEach(contact => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${escapeHtml(contact.name)}</td>
      <td>${escapeHtml(contact.phone)}</td>
      <td>${escapeHtml(contact.address)}</td>
      <td>${escapeHtml(contact.gender)}</td>
      <td>
        <button class="btn-delete" onclick="deleteContact('${contact.id}')">🗑️ Poista</button>
      </td>
    `;
    tableBody.appendChild(row);
});
}

/**
 * Poistaa yhteystiedon palvelimelta
 *
 * @async
 * @function deleteContact
 * @description Vaatii käyttäjän vahvistusta ennen poistamista.
 * Lähettää DELETE-pyynnön API:lle ja päivittää käyttöliittymää.
 *
 * @param {string} id - Poistettavan yhteystiedon uniikki tunniste
 *
 * @returns {Promise<void>}
 *
 * @throws {Error} Jos poistaminen epäonnistuu
 *
 * @example
 * // Käyttäjä painaa poista-painiketta
 * await deleteContact('123');
 *
 * @see {@link loadContacts}
 * @see {@link showMessage}
 */
async function deleteContact(id) {
    if (!confirm('Haluatko varmasti poistaa tämän yhteystiedon?')) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'DELETE'
        });

        if (!response.ok) {
            throw new Error('Yhteystiedon poistaminen epäonnistui');
        }

        showMessage('Yhteystieto poistettu onnistuneesti', 'success');
        loadContacts();
    } catch (error) {
        showMessage(error.message || 'Virhe yhteystiedon poistamisessa', 'error');
    }
}

/**
 * Näyttää käyttäjälle viestin
 *
 * @function showMessage
 * @description Näyttää viestin viesti-alueella ja tyhjentää sen
 * automaattisesti 4 sekunnin kuluttua.
 *
 * @param {string} text - Näytettävän viestin teksti
 * @param {string} type - Viestin tyyppi CSS-luokkaa varten
 *                        (esim. 'success', 'error', 'info', 'warning')
 *
 * @returns {void}
 *
 * @example
 * // Näytä onnistumisviesti
 * showMessage('Yhteystieto lisätty onnistuneesti!', 'success');
 *
 * @example
 * // Näytä virheviesti
 * showMessage('Virhe: yhteystiedon lataaminen epäonnistui', 'error');
 */
messageDiv.textContent = text;
messageDiv.className = `message ${type}`;

setTimeout(() => {
    messageDiv.className = 'message';
}, 4000);
}

/**
 * Pakoittaa HTML-erikoismerkit merkkijonosta
 *
 * @function escapeHtml
 * @description Suojaa sovelluksen XSS-hyökkäyksiltä pakoittamalla
 * HTML-erikoismerkit niiden entiteetti-vastaaviksi (&lt;, &gt;, &amp;, jne.).
 *
 * @param {string} text - Pakottava merkkijono
 *
 * @returns {string} Pakoitettu merkkijono, joka on turvallinen HTML:ssa
 *
 * @example
 * // Pakoita mahdollinen XSS-yritys
 * const safe = escapeHtml('<script>alert("xss")</script>');
 * // Palauttaa: '&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;'
 *
 * @example
 * // Käytä yhteystietojen renderöinnissä
 * const safeHtml = `<td>${escapeHtml(contact.name)}</td>`;
 */
const div = document.createElement('div');
div.textContent = text;
return div.innerHTML;
}
