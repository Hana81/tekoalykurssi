import express from 'express';
import cors from 'cors';
import path from 'path';
import { readContacts, writeContacts } from './store';
import { Contact } from './types';

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'public')));

app.get('/api/contacts', async (req, res) => {
    const contacts = await readContacts();
    res.json(contacts);
});

function makeId() {
    return Date.now().toString(36) + '-' + Math.floor(Math.random() * 10000).toString(36);
}

app.post('/api/contacts', async (req, res) => {
    const { name, phone, address, gender } = req.body;
    if (!name || !phone || !address || !gender) {
        res.status(400).json({ error: 'Missing fields' });
        return;
    }
    const contacts = await readContacts();
    const newContact: Contact = { id: makeId(), name, phone, address, gender };
    contacts.push(newContact);
    await writeContacts(contacts);
    res.status(201).json(newContact);
});

app.delete('/api/contacts/:id', async (req, res) => {
    const id = req.params.id;
    let contacts = await readContacts();
    const before = contacts.length;
    contacts = contacts.filter(c => c.id !== id);
    if (contacts.length === before) {
        res.status(404).json({ error: 'Not found' });
        return;
    }
    await writeContacts(contacts);
    res.status(204).end();
});

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
});

app.listen(port, () => {
    console.log(`Server listening on http://localhost:${port}`);
});
