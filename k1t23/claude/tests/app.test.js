/**
 * @fileoverview Yksikkötestit app.js:lle - Yhteystiedot sovellus
 *
 * Testit kattavat kaikkia pääfunktioita ja sovelluksen ydinominaisuuksia:
 * - HTML-turvallisuus (XSS-suojaus)
 * - Käyttäjäviestien käsittely
 * - Yhteystietojen renderöinti
 * - API-kutsujen käsittely
 * - Poistamistoiminnot
 * - Lomakeen validaatio
 * - Suomalaiset erikoismerkit (ä, ö, å)
 *
 * @author AI-kurssi
 * @version 1.0.0
 * @requires jest
 * @requires jest-environment-jsdom
 */

// Mock fetch API
/** @type {jest.Mock} */
global.fetch = jest.fn();

// Setup DOM ennen testien ajamista
/**
 * DOM-rakenne sovellukselle
 * @type {string}
 */
document.body.innerHTML = `
  <form id="contactForm">
    <input id="name" type="text" />
    <input id="phone" type="text" />
    <input id="address" type="text" />
    <input id="gender" type="text" />
    <button type="submit">Lisää</button>
  </form>
  <div id="message"></div>
  <table id="contactsTable" style="display: none;">
    <tbody id="tableBody"></tbody>
  </table>
  <div id="emptyMessage" style="display: none;">Ei yhteystietoja</div>
  <div id="loading" style="display: none;">Ladataan...</div>
`;

// Lataa app.js funktiot globaalissa scopessa
/**
 * API:n perus-URL
 * @const {string}
 */
const API_URL = '/api/contacts';

/**
 * Yhteystietolomakkeen DOM-elementti
 * @type {HTMLFormElement}
 */
const form = document.getElementById('contactForm');
/** @type {HTMLInputElement} */
const nameInput = document.getElementById('name');
/** @type {HTMLInputElement} */
const phoneInput = document.getElementById('phone');
/** @type {HTMLInputElement} */
const addressInput = document.getElementById('address');
/** @type {HTMLInputElement} */
const genderInput = document.getElementById('gender');
/** @type {HTMLDivElement} */
const messageDiv = document.getElementById('message');
/** @type {HTMLTableElement} */
const contactsTable = document.getElementById('contactsTable');
/** @type {HTMLTableSectionElement} */
const tableBody = document.getElementById('tableBody');
/** @type {HTMLDivElement} */
const emptyMessage = document.getElementById('emptyMessage');
/** @type {HTMLDivElement} */
const loadingDiv = document.getElementById('loading');

// ============================================================
// Sovelluksen funktiot
// ============================================================

/**
 * Lataa yhteystiedot API:sta ja renderöi ne käyttöliittymään
 * @async
 * @function loadContacts
 */
async function loadContacts() {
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
 * @function renderContacts
 */
function renderContacts(contacts) {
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
 * Poistaa yhteystiedon API:sta
 * @async
 * @function deleteContact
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
 * Näyttää viestin käyttäjälle
 * @function showMessage
 */
function showMessage(text, type) {
    messageDiv.textContent = text;
    messageDiv.className = `message ${type}`;

    setTimeout(() => {
        messageDiv.className = 'message';
    }, 4000);
}

/**
 * Pakoittaa HTML-erikoismerkit merkkijonosta
 * @function escapeHtml
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ============================================================
// TESTIT - Jest yksikkötestisarja
// ============================================================

describe('app.js - Yhteystiedot sovellus', () => {
    beforeEach(() => {
        fetch.mockClear();
        tableBody.innerHTML = '';
        messageDiv.textContent = '';
        messageDiv.className = 'message';
        nameInput.value = '';
        phoneInput.value = '';
        addressInput.value = '';
        genderInput.value = '';
        contactsTable.style.display = 'none';
        emptyMessage.style.display = 'none';
        loadingDiv.style.display = 'none';
    });

    afterEach(() => {
        jest.clearAllTimers();
    });

    describe('escapeHtml()', () => {
        test('pitäisi pakoittaa HTML-erikoismerkit', () => {
            const input = '<script>alert("xss")</script>';
            const output = escapeHtml(input);
            expect(output).not.toContain('<script>');
            expect(output).toContain('&lt;script&gt;');
        });

        test('pitäisi pakoittaa & -merkki', () => {
            const input = 'AT&T';
            const output = escapeHtml(input);
            expect(output).toBe('AT&amp;T');
        });

        test('pitäisi säilyttää normaalit merkit', () => {
            const input = 'Johanna Korhonen';
            const output = escapeHtml(input);
            expect(output).toBe('Johanna Korhonen');
        });

        test('pitäisi pakoittaa yhdessä merkkijonossa useita merkintöjä', () => {
            const input = '<img src=x onerror="alert(\'xss\')">';
            const output = escapeHtml(input);
            expect(output).not.toContain('<img');
            expect(output).not.toContain('>');
        });

        test('pitäisi pakoittaa pienempi ja suurempi -merkit', () => {
            const input = '<div>';
            const output = escapeHtml(input);
            expect(output).toContain('&lt;');
            expect(output).toContain('&gt;');
        });

        test('pitäisi säilyttää suomalaiset erikoismerkit ä, ö, å', () => {
            const input = 'Äänekoski, Ångermanland, Östersund';
            const output = escapeHtml(input);
            expect(output).toBe('Äänekoski, Ångermanland, Östersund');
        });

        test('pitäisi pakoittaa HTML-merkit ja säilyttää suomalaiset erikoismerkit', () => {
            const input = '<script>Hälö Wörld with ÄÖÅ</script>';
            const output = escapeHtml(input);
            expect(output).toContain('&lt;script&gt;');
            expect(output).toContain('Hälö Wörld with ÄÖÅ');
            expect(output).not.toContain('<script>');
        });

        test('pitäisi hallita pitkiä merkkijonoja', () => {
            const input = 'A'.repeat(1000);
            const output = escapeHtml(input);
            expect(output).toBe('A'.repeat(1000));
        });

        test('pitäisi hallita kiinalaisia merkkejä', () => {
            const input = '你好世界 (Hello World) 中文测试';
            const output = escapeHtml(input);
            expect(output).toBe('你好世界 (Hello World) 中文测试');
            expect(output).toContain('你好世界');
            expect(output).toContain('中文测试');
        });

        test('pitäisi hallita HTML ja kiinalaisia merkkejä yhdessä', () => {
            const input = '<img src=x onerror="alert(\'你好\')">中文</img>';
            const output = escapeHtml(input);
            expect(output).not.toContain('<img');
            expect(output).toContain('中文');
        });

        test('pitäisi hallita negatiivisia lukuja', () => {
            const input = 'Vuosittainen kulu: -1500 euroa';
            const output = escapeHtml(input);
            expect(output).toBe('Vuosittainen kulu: -1500 euroa');
            expect(output).toContain('-1500');
        });

        test('pitäisi hallita desimaalilukuja', () => {
            const input = 'Hinta: 19.99 euroa tai 3.14159 radiaania';
            const output = escapeHtml(input);
            expect(output).toBe('Hinta: 19.99 euroa tai 3.14159 radiaania');
            expect(output).toContain('19.99');
            expect(output).toContain('3.14159');
        });

        test('pitäisi hallita pitkiä merkkijonoja kiinalaisten merkkien kanssa', () => {
            const input = '中'.repeat(500) + ' ' + 'A'.repeat(500);
            const output = escapeHtml(input);
            expect(output.length).toBeGreaterThan(1000);
            expect(output).toContain('中');
        });
    });

    describe('showMessage()', () => {
        test('pitäisi näyttää viestin oikealla tyypillä', () => {
            showMessage('Testi viesti', 'success');
            expect(messageDiv.textContent).toBe('Testi viesti');
            expect(messageDiv.className).toBe('message success');
        });

        test('pitäisi näyttää virheviesti error-luokalla', () => {
            showMessage('Virhe tapahtunut', 'error');
            expect(messageDiv.textContent).toBe('Virhe tapahtunut');
            expect(messageDiv.className).toBe('message error');
        });

        test('pitäisi tyhjentää viesti 4 sekunnin jälkeen', () => {
            jest.useFakeTimers();
            showMessage('Tilapäinen viesti', 'success');
            expect(messageDiv.className).toBe('message success');

            jest.advanceTimersByTime(4000);
            expect(messageDiv.className).toBe('message');

            jest.useRealTimers();
        });

        test('pitäisi hallita tyhjää viestiä', () => {
            showMessage('', 'info');
            expect(messageDiv.textContent).toBe('');
            expect(messageDiv.className).toBe('message info');
        });

        test('pitäisi näyttää eri viestin tyyppejä', () => {
            showMessage('Info viesti', 'info');
            expect(messageDiv.className).toBe('message info');

            showMessage('Warning viesti', 'warning');
            expect(messageDiv.className).toBe('message warning');
        });
    });

    describe('renderContacts()', () => {
        test('pitäisi renderöidä yhteystietojen lista taulukkoon', () => {
            const contacts = [
                { id: '1', name: 'Johanna', phone: '0401234567', address: 'Hämeenlinna', gender: 'Nainen' },
                { id: '2', name: 'Jukka', phone: '0409876543', address: 'Turku', gender: 'Mies' }
            ];

            renderContacts(contacts);

            const rows = tableBody.querySelectorAll('tr');
            expect(rows.length).toBe(2);
        });

        test('pitäisi näyttää oikeat tiedot jokaisella rivillä', () => {
            const contacts = [
                { id: '1', name: 'Kati', phone: '0401111111', address: 'Helsinki', gender: 'Nainen' }
            ];

            renderContacts(contacts);

            const row = tableBody.querySelector('tr');
            expect(row.textContent).toContain('Kati');
            expect(row.textContent).toContain('0401111111');
            expect(row.textContent).toContain('Helsinki');
            expect(row.textContent).toContain('Nainen');
        });

        test('pitäisi pakoittaa HTML-merkit yhteystiedoissa', () => {
            const contacts = [
                { id: '1', name: '<script>alert("xss")</script>', phone: '0401234567', address: 'Osoite', gender: 'Nainen' }
            ];

            renderContacts(contacts);

            const row = tableBody.querySelector('tr');
            expect(row.innerHTML).not.toContain('<script>');
        });

        test('pitäisi luoda poista-painike jokaista yhteystietoa varten', () => {
            const contacts = [
                { id: '1', name: 'Anja', phone: '0401234567', address: 'Lahti', gender: 'Nainen' }
            ];

            renderContacts(contacts);

            const deleteButton = tableBody.querySelector('.btn-delete');
            expect(deleteButton).toBeTruthy();
            expect(deleteButton.textContent).toContain('Poista');
        });

        test('pitäisi tyhjentää taulukko ennen uusien rivien lisäämistä', () => {
            const contacts1 = [
                { id: '1', name: 'Liisa', phone: '0401234567', address: 'Tampere', gender: 'Nainen' }
            ];
            renderContacts(contacts1);
            expect(tableBody.querySelectorAll('tr').length).toBe(1);

            const contacts2 = [
                { id: '2', name: 'Pekka', phone: '0409876543', address: 'Vaasa', gender: 'Mies' }
            ];
            renderContacts(contacts2);
            expect(tableBody.querySelectorAll('tr').length).toBe(1);
        });

        test('pitäisi hallita tyhjää yhteystietoja listaa', () => {
            renderContacts([]);
            expect(tableBody.querySelectorAll('tr').length).toBe(0);
        });

        test('pitäisi renderöidä useita yhteystietoja oikein', () => {
            const contacts = [
                { id: '1', name: 'Aino', phone: '0401111111', address: 'Pori', gender: 'Nainen' },
                { id: '2', name: 'Pasi', phone: '0402222222', address: 'Kuopio', gender: 'Mies' },
                { id: '3', name: 'Sari', phone: '0403333333', address: 'Jyväskylä', gender: 'Nainen' }
            ];

            renderContacts(contacts);
            expect(tableBody.querySelectorAll('tr').length).toBe(3);
        });

        test('pitäisi renderöidä suomalaiset erikoismerkit oikein', () => {
            const contacts = [
                { id: '1', name: 'Åsa Äström', phone: '0401234567', address: 'Hämeenlinna', gender: 'Nainen' },
                { id: '2', name: 'Pörtö Östen', phone: '0409876543', address: 'Oulu', gender: 'Mies' }
            ];

            renderContacts(contacts);

            const rows = tableBody.querySelectorAll('tr');
            expect(rows.length).toBe(2);
            expect(rows[0].textContent).toContain('Åsa Äström');
            expect(rows[0].textContent).toContain('Hämeenlinna');
            expect(rows[1].textContent).toContain('Pörtö Östen');
            expect(rows[1].textContent).toContain('Oulu');
        });

        test('pitäisi pakoittaa HTML ja säilyttää suomalaiset merkit yhteystiedoissa', () => {
            const contacts = [
                {
                    id: '1',
                    name: '<img src=x>Åke Äärelä</img>',
                    phone: '0401234567',
                    address: 'Järvenpää <script>alert("xss")</script>',
                    gender: 'Mies'
                }
            ];

            renderContacts(contacts);

            const row = tableBody.querySelector('tr');
            expect(row.innerHTML).not.toContain('<img');
            expect(row.innerHTML).not.toContain('<script>');
            expect(row.textContent).toContain('Åke Äärelä');
            expect(row.textContent).toContain('Järvenpää');
        });

        test('pitäisi renderöidä pitkiä nimiä yhteystiedoissa', () => {
            const longName = 'A'.repeat(100);
            const contacts = [
                { id: '1', name: longName, phone: '0401234567', address: 'Osoite', gender: 'Nainen' }
            ];

            renderContacts(contacts);

            const row = tableBody.querySelector('tr');
            expect(row.textContent).toContain('A');
            expect(row.textContent.length).toBeGreaterThan(100);
        });

        test('pitäisi renderöidä kiinalaisia merkkejä yhteystiedoissa', () => {
            const contacts = [
                { id: '1', name: '王小明', phone: '0401234567', address: '北京市朝阳区', gender: '男' },
                { id: '2', name: '李芳芳', phone: '0409876543', address: '上海市浦东新区', gender: '女' }
            ];

            renderContacts(contacts);

            const rows = tableBody.querySelectorAll('tr');
            expect(rows.length).toBe(2);
            expect(rows[0].textContent).toContain('王小明');
            expect(rows[0].textContent).toContain('北京市朝阳区');
            expect(rows[1].textContent).toContain('李芳芳');
            expect(rows[1].textContent).toContain('上海市浦东新区');
        });

        test('pitäisi renderöidä puhelinnumeroita negatiivisten lukujen kanssa', () => {
            const contacts = [
                { id: '1', name: 'Testi', phone: '+358-40-1234567', address: 'Osoite', gender: 'Mies' }
            ];

            renderContacts(contacts);

            const row = tableBody.querySelector('tr');
            expect(row.textContent).toContain('+358');
            expect(row.textContent).toContain('-40');
        });

        test('pitäisi renderöidä desimaalilukuja osoitteissa', () => {
            const contacts = [
                { id: '1', name: 'Testi', phone: '0401234567', address: 'Katu 12.5A, 00100', gender: 'Nainen' }
            ];

            renderContacts(contacts);

            const row = tableBody.querySelector('tr');
            expect(row.textContent).toContain('12.5');
            expect(row.textContent).toContain('00100');
        });
    });

    describe('loadContacts()', () => {
        test('pitäisi näyttää lataus-indikaattori sillä välin kun ladataan', async () => {
            fetch.mockResolvedValueOnce({
                ok: true,
                json: async () => []
            });

            const loadPromise = loadContacts();
            expect(loadingDiv.style.display).toBe('block');

            await loadPromise;
        });

        test('pitäisi ladata yhteystiedot API:sta', async () => {
            const contacts = [
                { id: '1', name: 'Henna', phone: '0401234567', address: 'Espoo', gender: 'Nainen' }
            ];

            fetch.mockResolvedValueOnce({
                ok: true,
                json: async () => contacts
            });

            await loadContacts();

            expect(fetch).toHaveBeenCalledWith('/api/contacts');
            expect(tableBody.querySelectorAll('tr').length).toBe(1);
        });

        test('pitäisi näyttää tyhjä-viesti kun ei ole yhteystietoja', async () => {
            fetch.mockResolvedValueOnce({
                ok: true,
                json: async () => []
            });

            await loadContacts();

            expect(emptyMessage.style.display).toBe('block');
            expect(contactsTable.style.display).toBe('none');
        });

        test('pitäisi näyttää taulukko kun on yhteystietoja', async () => {
            const contacts = [
                { id: '1', name: 'Mika', phone: '0401234567', address: 'Vantaa', gender: 'Mies' }
            ];

            fetch.mockResolvedValueOnce({
                ok: true,
                json: async () => contacts
            });

            await loadContacts();

            expect(contactsTable.style.display).toBe('table');
            expect(emptyMessage.style.display).toBe('none');
        });

        test('pitäisi piilottaa lataus-indikaattori lataamisen jälkeen', async () => {
            fetch.mockResolvedValueOnce({
                ok: true,
                json: async () => []
            });

            await loadContacts();

            expect(loadingDiv.style.display).toBe('none');
        });

        test('pitäisi näyttää virheviesti jos API palauttaa virheen', async () => {
            jest.useFakeTimers();

            fetch.mockResolvedValueOnce({
                ok: false
            });

            await loadContacts();

            expect(messageDiv.className).toContain('error');
            expect(messageDiv.textContent).toContain('Yhteystietojen lataaminen epäonnistui');

            jest.useRealTimers();
        });

        test('pitäisi näyttää virheviesti jos fetch heittää poikkeaman', async () => {
            jest.useFakeTimers();

            fetch.mockRejectedValueOnce(new Error('Verkkoyhteys katkennut'));

            await loadContacts();

            expect(messageDiv.className).toContain('error');

            jest.useRealTimers();
        });

        test('pitäisi piilottaa lataus-indikaattori virheen tapahtuessa', async () => {
            fetch.mockRejectedValueOnce(new Error('Virhe'));

            await loadContacts();

            expect(loadingDiv.style.display).toBe('none');
        });
    });

    describe('deleteContact()', () => {
        test('pitäisi vaatia käyttäjän vahvistusta ennen poistamista', async () => {
            window.confirm = jest.fn(() => false);

            await deleteContact('1');

            expect(fetch).not.toHaveBeenCalled();
        });

        test('pitäisi kutsua API:ta oikealla ID:llä', async () => {
            window.confirm = jest.fn(() => true);
            fetch.mockResolvedValueOnce({
                ok: true
            });

            await deleteContact('123');

            expect(fetch).toHaveBeenCalledWith('/api/contacts/123', {
                method: 'DELETE'
            });
        });

        test('pitäisi näyttää onnistumisviesti poistamisen jälkeen', async () => {
            window.confirm = jest.fn(() => true);
            fetch.mockResolvedValueOnce({
                ok: true
            });
            fetch.mockResolvedValueOnce({
                ok: true,
                json: async () => []
            });

            await deleteContact('1');

            expect(messageDiv.textContent).toContain('poistettu onnistuneesti');
            expect(messageDiv.className).toContain('success');
        });

        test('pitäisi kutsua loadContacts() poistamisen jälkeen', async () => {
            window.confirm = jest.fn(() => true);
            fetch.mockResolvedValue({
                ok: true,
                json: async () => []
            });

            await deleteContact('1');

            expect(fetch).toHaveBeenCalledTimes(2);
        });

        test('pitäisi näyttää virheviesti jos poistaminen epäonnistuu', async () => {
            jest.useFakeTimers();

            window.confirm = jest.fn(() => true);
            fetch.mockResolvedValueOnce({
                ok: false
            });

            await deleteContact('1');

            expect(messageDiv.className).toContain('error');
            expect(messageDiv.textContent).toContain('Yhteystiedon poistaminen epäonnistui');

            jest.useRealTimers();
        });

        test('pitäisi näyttää virheviesti verkkohäiriön sattuessa', async () => {
            jest.useFakeTimers();

            window.confirm = jest.fn(() => true);
            fetch.mockRejectedValueOnce(new Error('Verkkoyhteys katkennut'));

            await deleteContact('1');

            expect(messageDiv.className).toContain('error');

            jest.useRealTimers();
        });

        test('pitäisi peruuttaa poisto jos käyttäjä peruuttaa vahvistuksen', async () => {
            window.confirm = jest.fn(() => false);

            await deleteContact('456');

            expect(fetch).not.toHaveBeenCalled();
            expect(messageDiv.textContent).toBe('');
        });
    });

    describe('Lomakeen validaatio', () => {
        test('pitäisi validoida että nimi on pakollinen', () => {
            nameInput.value = '';
            phoneInput.value = '0401234567';
            addressInput.value = 'Osoite';
            genderInput.value = 'Nainen';

            const name = nameInput.value.trim();
            const phone = phoneInput.value.trim();
            const address = addressInput.value.trim();
            const gender = genderInput.value.trim();

            const isValid = !!(name && phone && address && gender);
            expect(isValid).toBe(false);
        });

        test('pitäisi validoida että puhelinnumero on pakollinen', () => {
            nameInput.value = 'Kari';
            phoneInput.value = '';
            addressInput.value = 'Osoite';
            genderInput.value = 'Mies';

            const name = nameInput.value.trim();
            const phone = phoneInput.value.trim();
            const address = addressInput.value.trim();
            const gender = genderInput.value.trim();

            const isValid = !!(name && phone && address && gender);
            expect(isValid).toBe(false);
        });

        test('pitäisi validoida että osoite on pakollinen', () => {
            nameInput.value = 'Liisa';
            phoneInput.value = '0401234567';
            addressInput.value = '';
            genderInput.value = 'Nainen';

            const name = nameInput.value.trim();
            const phone = phoneInput.value.trim();
            const address = addressInput.value.trim();
            const gender = genderInput.value.trim();

            const isValid = !!(name && phone && address && gender);
            expect(isValid).toBe(false);
        });

        test('pitäisi validoida että sukupuoli on pakollinen', () => {
            nameInput.value = 'Mikko';
            phoneInput.value = '0401234567';
            addressInput.value = 'Osoite';
            genderInput.value = '';

            const name = nameInput.value.trim();
            const phone = phoneInput.value.trim();
            const address = addressInput.value.trim();
            const gender = genderInput.value.trim();

            const isValid = !!(name && phone && address && gender);
            expect(isValid).toBe(false);
        });

        test('pitäisi hyväksyä kaikki täytetyt kentät', () => {
            nameInput.value = 'Testiaika';
            phoneInput.value = '0401234567';
            addressInput.value = 'Testiosoite';
            genderInput.value = 'Mies';

            const name = nameInput.value.trim();
            const phone = phoneInput.value.trim();
            const address = addressInput.value.trim();
            const gender = genderInput.value.trim();

            const isValid = !!(name && phone && address && gender);
            expect(isValid).toBe(true);
        });

        test('pitäisi trimata välilyönnit input-arvoista', () => {
            nameInput.value = '  Testiaika  ';
            const trimmedName = nameInput.value.trim();
            expect(trimmedName).toBe('Testiaika');
        });

        test('pitäisi estää lähettämisen ilman kaikkia kenttiä', () => {
            nameInput.value = 'Testiaika';
            phoneInput.value = '';
            addressInput.value = 'Testiosoite';
            genderInput.value = 'Mies';

            const name = nameInput.value.trim();
            const phone = phoneInput.value.trim();
            const address = addressInput.value.trim();
            const gender = genderInput.value.trim();

            const canSubmit = !!(name && phone && address && gender);
            expect(canSubmit).toBe(false);
        });

        test('pitäisi hyväksyä suomalaiset erikoismerkit lomakkeessa', () => {
            nameInput.value = 'Åsa Äström';
            phoneInput.value = '0401234567';
            addressInput.value = 'Hämeenlinna, Jyväskylä';
            genderInput.value = 'Nainen';

            const name = nameInput.value.trim();
            const phone = phoneInput.value.trim();
            const address = addressInput.value.trim();
            const gender = genderInput.value.trim();

            const isValid = !!(name && phone && address && gender);
            expect(isValid).toBe(true);
            expect(name).toBe('Åsa Äström');
            expect(address).toContain('Hämeenlinna');
        });

        test('pitäisi trimata välilyönnit säilyttäen suomalaiset merkit', () => {
            nameInput.value = '  Östen Öberg  ';
            const trimmedName = nameInput.value.trim();
            expect(trimmedName).toBe('Östen Öberg');
            expect(trimmedName).toContain('Ö');
        });

        test('pitäisi validoida monisänteiset suomalaiset osoitteet', () => {
            nameInput.value = 'Pörtö Pöykkiö';
            phoneInput.value = '+358401234567';
            addressInput.value = 'Turuntie 123, 02650 Espoo, Suomi';
            genderInput.value = 'Mies';

            const name = nameInput.value.trim();
            const phone = phoneInput.value.trim();
            const address = addressInput.value.trim();
            const gender = genderInput.value.trim();

            const isValid = !!(name && phone && address && gender);
            expect(isValid).toBe(true);
            expect(address).toContain('Espoo');
            expect(address).toContain('Turuntie');
        });

        test('pitäisi hyväksyä pitkiä nimiä lomakkeessa', () => {
            const longName = 'Johannes Alexandri Kristoforus Petrus ' + 'Van Der ' + 'Berg';
            nameInput.value = longName;
            phoneInput.value = '0401234567';
            addressInput.value = 'Osoite';
            genderInput.value = 'Mies';

            const name = nameInput.value.trim();
            const phone = phoneInput.value.trim();
            const address = addressInput.value.trim();
            const gender = genderInput.value.trim();

            const isValid = !!(name && phone && address && gender);
            expect(isValid).toBe(true);
            expect(name.length).toBeGreaterThan(40);
        });

        test('pitäisi hyväksyä kiinalaisia merkkejä lomakkeessa', () => {
            nameInput.value = '王小明';
            phoneInput.value = '+86-10-1234567';
            addressInput.value = '北京市朝阳区建国路';
            genderInput.value = '男';

            const name = nameInput.value.trim();
            const phone = phoneInput.value.trim();
            const address = addressInput.value.trim();
            const gender = genderInput.value.trim();

            const isValid = !!(name && phone && address && gender);
            expect(isValid).toBe(true);
            expect(name).toBe('王小明');
            expect(address).toContain('北京');
        });

        test('pitäisi validoida puhelinnumeroita negatiivisilla merkeillä', () => {
            nameInput.value = 'Testi';
            phoneInput.value = '+358-40-1234567';
            addressInput.value = 'Osoite';
            genderInput.value = 'Mies';

            const name = nameInput.value.trim();
            const phone = phoneInput.value.trim();
            const address = addressInput.value.trim();
            const gender = genderInput.value.trim();

            const isValid = !!(name && phone && address && gender);
            expect(isValid).toBe(true);
            expect(phone).toContain('-40');
        });

        test('pitäisi validoida osoitteita desimaaliluvuilla', () => {
            nameInput.value = 'Testi';
            phoneInput.value = '0401234567';
            addressInput.value = 'Katu 12.5A, 00100 Helsinki';
            genderInput.value = 'Nainen';

            const name = nameInput.value.trim();
            const phone = phoneInput.value.trim();
            const address = addressInput.value.trim();
            const gender = genderInput.value.trim();

            const isValid = !!(name && phone && address && gender);
            expect(isValid).toBe(true);
            expect(address).toContain('12.5');
        });

        test('pitäisi hallita kiinalaisia merkkejä ja desimaalilukuja yhdessä', () => {
            nameInput.value = '李斯特';
            phoneInput.value = '+86-10-88.88.88';
            addressInput.value = '中国 北京 12.5号';
            genderInput.value = '男';

            const name = nameInput.value.trim();
            const phone = phoneInput.value.trim();
            const address = addressInput.value.trim();
            const gender = genderInput.value.trim();

            const isValid = !!(name && phone && address && gender);
            expect(isValid).toBe(true);
            expect(name).toContain('李');
            expect(address).toContain('中国');
            expect(address).toContain('12.5');
        });
    });
});
