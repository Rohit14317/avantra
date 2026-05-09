import express from 'express';
import cors from 'cors';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;
const DB_FILE = path.join(__dirname, 'reservations.json');

app.use(cors());
app.use(express.json());

// Initialize the database file if it doesn't exist
async function initDB() {
    try {
        await fs.access(DB_FILE);
    } catch {
        await fs.writeFile(DB_FILE, JSON.stringify([]));
    }
}

app.post('/api/reserve', async (req, res) => {
    try {
        const { guests, date, time, occasion } = req.body;
        
        if (!guests || !date || !time) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        const newReservation = {
            id: Date.now(),
            guests,
            date,
            time,
            occasion,
            createdAt: new Date().toISOString()
        };

        const data = await fs.readFile(DB_FILE, 'utf-8');
        const reservations = JSON.parse(data);
        reservations.push(newReservation);
        
        await fs.writeFile(DB_FILE, JSON.stringify(reservations, null, 2));

        // Trigger WhatsApp Notification
        await notifyOwnerViaWhatsApp(newReservation);

        console.log('New Reservation Received:', newReservation);
        res.status(201).json({ message: 'Reservation confirmed', reservation: newReservation });
    } catch (error) {
        console.error('Error saving reservation:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

async function notifyOwnerViaWhatsApp(res) {
    const OWNER_NUMBER = '919994914317';
    const message = `🌟 *New Avartana Reservation* 🌟\n\n📅 Date: ${res.date}\n⏰ Time: ${res.time}\n👥 Guests: ${res.guests}\n✨ Occasion: ${res.occasion}\n\n_Check the ledger: http://localhost:5173/admin.html_`;
    
    console.log(`[WhatsApp Alert] Sending to ${OWNER_NUMBER}:\n${message}`);
    
    // INTEGRATION POINT: 
    // To make this send automatically to your phone, you would use a service like Twilio or UltraMsg here.
    // Example for UltraMsg:
    /*
    await fetch(`https://api.ultramsg.com/INSTANCE_ID/messages/chat`, {
        method: 'POST',
        body: new URLSearchParams({
            'token': 'YOUR_TOKEN',
            'to': OWNER_NUMBER,
            'body': message
        })
    });
    */
}

// GET endpoint to view reservations (for internal use)
app.get('/api/reservations', async (req, res) => {
    try {
        const data = await fs.readFile(DB_FILE, 'utf-8');
        res.json(JSON.parse(data));
    } catch (error) {
        res.status(500).json({ error: 'Error reading database' });
    }
});

app.listen(PORT, async () => {
    await initDB();
    console.log(`Backend server running at http://localhost:${PORT}`);
});
