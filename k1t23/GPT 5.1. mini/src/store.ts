import fs from 'fs/promises';
import path from 'path';
import { Contact } from './types';

const dataFile = path.join(__dirname, '..', 'data', 'contacts.json');

export async function readContacts(): Promise<Contact[]> {
    try {
        const raw = await fs.readFile(dataFile, 'utf8');
        return JSON.parse(raw) as Contact[];
    } catch (e) {
        if ((e as any).code === 'ENOENT') {
            await fs.mkdir(path.dirname(dataFile), { recursive: true });
            await fs.writeFile(dataFile, '[]', 'utf8');
            return [];
        }
        throw e;
    }
}

export async function writeContacts(contacts: Contact[]): Promise<void> {
    await fs.mkdir(path.dirname(dataFile), { recursive: true });
    await fs.writeFile(dataFile, JSON.stringify(contacts, null, 2), 'utf8');
}
