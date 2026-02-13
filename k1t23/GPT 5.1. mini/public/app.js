async function loadContacts() {
    const res = await fetch('/api/contacts');
    const contacts = await res.json();
    const tbody = document.querySelector('#contactsTable tbody');
    tbody.innerHTML = '';
    for (const c of contacts) {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${escapeHtml(c.name)}</td>
            <td>${escapeHtml(c.gender || '')}</td>
            <td>${escapeHtml(c.phone)}</td>
            <td>${escapeHtml(c.address)}</td>
            <td><button class="action-btn delete" data-id="${c.id}">Poista</button></td>
        `;
        tbody.appendChild(tr);
    }
    document.querySelectorAll('#contactsTable .action-btn').forEach(btn => {
        btn.addEventListener('click', async (e) => {
            const id = e.currentTarget.getAttribute('data-id');
            if (!id) return;
            if (!confirm('Haluatko varmasti poistaa yhteystiedon?')) return;
            const r = await fetch('/api/contacts/' + id, { method: 'DELETE' });
            if (r.ok) showToast('Yhteystieto poistettu');
            await loadContacts();
        });
    });
    const count = document.getElementById('count');
    if (count) count.textContent = String(contacts.length);
}

function escapeHtml(s) {
    return String(s)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

document.addEventListener('DOMContentLoaded', () => {
    loadContacts();
    const form = document.getElementById('contactForm');
    form.addEventListener('submit', async (ev) => {
        ev.preventDefault();
        const name = document.getElementById('name').value.trim();
        const phone = document.getElementById('phone').value.trim();
        const address = document.getElementById('address').value.trim();
        const genderEl = document.getElementById('gender');
        const gender = genderEl ? genderEl.value : '';
        if (!name || !phone || !address || !gender) return;
        await fetch('/api/contacts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, phone, address, gender })
        });
        form.reset();
        showToast('Yhteystieto lisätty');
        loadContacts();
    });
});

function showToast(msg) {
    const t = document.getElementById('toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    setTimeout(() => t.classList.remove('show'), 2500);
}
