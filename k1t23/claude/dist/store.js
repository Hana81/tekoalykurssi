"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getAllContacts = getAllContacts;
exports.addContact = addContact;
exports.deleteContact = deleteContact;
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const crypto_1 = require("crypto");
const DATA_FILE = path_1.default.join(__dirname, '../data/contacts.json');
// Ensure data directory exists
const dataDir = path_1.default.dirname(DATA_FILE);
if (!fs_1.default.existsSync(dataDir)) {
    fs_1.default.mkdirSync(dataDir, { recursive: true });
}
function readContacts() {
    try {
        if (!fs_1.default.existsSync(DATA_FILE)) {
            return [];
        }
        const data = fs_1.default.readFileSync(DATA_FILE, 'utf-8');
        return JSON.parse(data);
    }
    catch {
        return [];
    }
}
function writeContacts(contacts) {
    fs_1.default.writeFileSync(DATA_FILE, JSON.stringify(contacts, null, 2));
}
function getAllContacts() {
    return readContacts();
}
function addContact(name, phone, address, gender) {
    const contacts = readContacts();
    const newContact = {
        id: (0, crypto_1.randomUUID)(),
        name,
        phone,
        address,
        gender
    };
    contacts.push(newContact);
    writeContacts(contacts);
    return newContact;
}
function deleteContact(id) {
    const contacts = readContacts();
    const filtered = contacts.filter(c => c.id !== id);
    if (filtered.length === contacts.length) {
        return false; // ID not found
    }
    writeContacts(filtered);
    return true;
}
