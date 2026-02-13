async function load() {
    const res = await fetch('/api/contacts');
    const contacts = await res.json();
    renderTable(contacts);
}

function renderTable(contacts) {
    const container = document.getElementById('table-container');
    if (!container) return;
    if (!contacts.length) {
        container.innerHTML = '<p>Ei yhteystietoja.</p>';
        return;
    }
    let html = '<table><thead><tr><th>Nimi</th><th>Puhelin</th><th>Osoite</th><th>Toiminnot</th></tr></thead><tbody>';
    for (const c of contacts) {
        html += `<tr data-id="${c.id}"><td>${escape(c.name)}</td><td>${escape(c.phone)}</td><td>${escape(c.address)}</td><td><button data-id="${c.id}" class="del">Poista</button></td></tr>`;
    }
    html += '</tbody></table>';
    container.innerHTML = html;
    container.querySelectorAll('.del').forEach(b => {
        b.addEventListener('click', async (e) => {
            const id = b.getAttribute('data-id');
            if (!id) return;
            await fetch('/api/contacts/' + id, { method: 'DELETE' });
            await load();
        });
    });
}

function escape(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

document.getElementById('contact-form').addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const name = document.getElementById('name').value.trim();
    const phone = document.getElementById('phone').value.trim();
    const address = document.getElementById('address').value.trim();
    if (!name || !phone || !address) return;
    await fetch('/api/contacts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, phone, address })
    });
    (document.getElementById('contact-form')).reset();
    await load();
});

load();
