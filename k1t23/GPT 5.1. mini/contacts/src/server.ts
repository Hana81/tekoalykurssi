import express, { Request, Response } from 'express';
import path from 'path';
import fs from 'fs/promises';
import { existsSync, mkdirSync } from 'fs';

type Contact = { id: number; name: string; phone: string; address: string };

const app = express();
app.use(express.json());

const dataPath = path.join(__dirname, '..', 'data', 'contacts.json');
const publicPath = path.join(__dirname, '..', 'public');

async function ensureDataFile() {
    const dataDir = path.dirname(dataPath);
    if (!existsSync(dataDir)) mkdirSync(dataDir, { recursive: true });
    if (!existsSync(dataPath)) await fs.writeFile(dataPath, '[]', 'utf8');
}

async function readContacts(): Promise<Contact[]> {
    try {
        const txt = await fs.readFile(dataPath, 'utf8');
        return JSON.parse(txt) as Contact[];
    } catch (e) {
        return [];
    }
}

async function writeContacts(contacts: Contact[]) {
    await fs.writeFile(dataPath, JSON.stringify(contacts, null, 2), 'utf8');
}

app.get('/api/contacts', async (req: Request, res: Response) => {
    await ensureDataFile();
    const contacts = await readContacts();
    res.json(contacts);
});

app.post('/api/contacts', async (req: Request, res: Response) => {
    const { name, phone, address } = req.body;
    if (!name || !phone || !address) return res.status(400).json({ error: 'Missing fields' });
    await ensureDataFile();
    const contacts = await readContacts();
    const id = contacts.length ? Math.max(...contacts.map(c => c.id)) + 1 : 1;
    const contact: Contact = { id, name, phone, address };
    contacts.push(contact);
    await writeContacts(contacts);
    res.status(201).json(contact);
});

app.delete('/api/contacts/:id', async (req: Request, res: Response) => {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) return res.status(400).json({ error: 'Invalid id' });
    await ensureDataFile();
    let contacts = await readContacts();
    const before = contacts.length;
    contacts = contacts.filter(c => c.id !== id);
    if (contacts.length === before) return res.status(404).json({ error: 'Not found' });
    await writeContacts(contacts);
    res.json({ ok: true });
});

app.use(express.static(publicPath));

const port = Number(process.env.PORT) || 3000;
app.listen(port, () => {
    console.log(`Server listening on http://localhost:${port}`);
});
