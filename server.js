const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

// ── DATABASE (REPLACE WITH REAL DB LATER) ──
const VALID_KEYS = ["ADMIN-DISK-2026", "PREMIUM-USER-1"];
let activeSessions = {}; // Stores { "token": "expiry_time" }

// ── 1. GENERATE MAGIC LINK ──
// Endpoint: https://your-app.onrender.com/generate-link/YOUR_KEY
app.get('/generate-link/:licenseKey', (req, res) => {
    const { licenseKey } = req.params;

    if (VALID_KEYS.includes(licenseKey)) {
        const token = "live_" + Math.random().toString(36).substring(2, 15);
        
        // Save session (valid for 24 hours)
        activeSessions[token] = Date.now() + (24 * 60 * 60 * 1000);

        // This is the link the user clicks to sync their extension
        const magicLink = `https://www.google.com/?token=${token}`;

        // Return a simple HTML page so the user can click the link
        res.send(`
            <div style="font-family: sans-serif; text-align: center; padding: 50px;">
                <h1 style="color: #25F4EE;">Login Link Generated</h1>
                <p>Click the button below, then open your extension to sync.</p>
                <a href="${magicLink}" style="display: inline-block; padding: 15px 30px; background: #25F4EE; color: #000; text-decoration: none; border-radius: 5px; font-weight: bold;">SYNC EXTENSION</a>
            </div>
        `);
    } else {
        res.status(403).send("<h1>Invalid License Key</h1>");
    }
});

// ── 2. LOGIN ENDPOINT (FOR MANUAL LOGIN IN POPUP) ──
app.post('/verify', (req, res) => {
    const { key } = req.body;
    if (VALID_KEYS.includes(key)) {
        const token = "live_" + Math.random().toString(36).substring(2, 15);
        activeSessions[token] = Date.now() + (24 * 60 * 60 * 1000);
        res.json({ success: true, token: token });
    } else {
        res.status(403).json({ success: false, error: "Invalid Key" });
    }
});

// ── 3. SESSION CHECK (FOR CLOUDFLARE WORKER) ──
app.get('/check-session/:token', (req, res) => {
    const { token } = req.params;
    const expiry = activeSessions[token];

    if (expiry && Date.now() < expiry) {
        res.json({ valid: true });
    } else {
        // Clean up expired session
        delete activeSessions[token];
        res.json({ valid: false });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
