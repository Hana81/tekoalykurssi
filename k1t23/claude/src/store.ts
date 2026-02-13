import fs from 'fs';
import path from 'path';
import { randomUUID } from 'crypto';
import { Contact } from './types';

const DATA_FILE = path.join(__dirname, '../data/contacts.json');

// Ensure data directory exists
const dataDir = path.dirname(DATA_FILE);
if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
}

function readContacts(): Contact[] {
    try {
        if (!fs.existsSync(DATA_FILE)) {
            return [];
        }
        const data = fs.readFileSync(DATA_FILE, 'utf-8');
        return JSON.parse(data);
    } catch {
        return [];
    }
}

function writeContacts(contacts: Contact[]): void {
    fs.writeFileSync(DATA_FILE, JSON.stringify(contacts, null, 2));
}

export function getAllContacts(): Contact[] {
    return readContacts();
}

export function addContact(name: string, phone: string, address: string, gender: string): Contact {
    const contacts = readContacts();
    const newContact: Contact = {
        id: randomUUID(),
        name,
        phone,
        address,
        gender
    };
    contacts.push(newContact);
    writeContacts(contacts);
    return newContact;
}

export function deleteContact(id: string): boolean {
    const contacts = readContacts();
    const filtered = contacts.filter(c => c.id !== id);

    if (filtered.length === contacts.length) {
        return false; // ID not found
    }

    writeContacts(filtered);
    return true;
}
