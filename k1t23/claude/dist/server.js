"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const path_1 = __importDefault(require("path"));
const store_1 = require("./store");
const app = (0, express_1.default)();
const PORT = 3000;
app.use((0, cors_1.default)());
app.use(express_1.default.json());
app.use(express_1.default.static(path_1.default.join(__dirname, '../public')));
// GET all contacts
app.get('/api/contacts', (req, res) => {
    try {
        const contacts = (0, store_1.getAllContacts)();
        res.json(contacts);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to fetch contacts' });
    }
});
// POST new contact
app.post('/api/contacts', (req, res) => {
    try {
        const { name, phone, address, gender } = req.body;
        if (!name || !phone || !address || !gender) {
            res.status(400).json({ error: 'Name, phone, address, and gender are required' });
            return;
        }
        const newContact = (0, store_1.addContact)(name, phone, address, gender);
        res.status(201).json(newContact);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to add contact' });
    }
});
// DELETE a contact
app.delete('/api/contacts/:id', (req, res) => {
    try {
        const { id } = req.params;
        const success = (0, store_1.deleteContact)(id);
        if (!success) {
            res.status(404).json({ error: 'Contact not found' });
            return;
        }
        res.json({ message: 'Contact deleted' });
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to delete contact' });
    }
});
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
