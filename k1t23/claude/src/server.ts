import express, { Request, Response } from 'express';
import cors from 'cors';
import path from 'path';
import { getAllContacts, addContact, deleteContact } from './store';

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

// GET all contacts
app.get('/api/contacts', (req: Request, res: Response) => {
    try {
        const contacts = getAllContacts();
        res.json(contacts);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch contacts' });
    }
});

// POST new contact
app.post('/api/contacts', (req: Request, res: Response) => {
    try {
        const { name, phone, address, gender } = req.body;

        if (!name || !phone || !address || !gender) {
            res.status(400).json({ error: 'Name, phone, address, and gender are required' });
            return;
        }

        const newContact = addContact(name, phone, address, gender);
        res.status(201).json(newContact);
    } catch (error) {
        res.status(500).json({ error: 'Failed to add contact' });
    }
});

// DELETE a contact
app.delete('/api/contacts/:id', (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const success = deleteContact(id);

        if (!success) {
            res.status(404).json({ error: 'Contact not found' });
            return;
        }

        res.json({ message: 'Contact deleted' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to delete contact' });
    }
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
