const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

// IN REALITY: Use a database like MongoDB. 
// FOR TESTING: We use a simple list.
const VALID_KEYS = ["ADMIN-DISK-2026", "USER-99-TEST"];
let activeSessions = new Set();

// The Login Endpoint
app.post('/verify', (req, res) => {
    const { key } = req.body;

    if (VALID_KEYS.includes(key)) {
        // Create a secure token (no 'br_' prefix!)
        const token = "auth_" + Math.random().toString(36).substring(2, 15);
        activeSessions.add(token);
        
        console.log(`New session created: ${token}`);
        res.json({ success: true, token: token });
    } else {
        res.status(403).json({ success: false, error: "Invalid License Key" });
    }
});

// Endpoint for your Cloudflare Worker to check if a token is real
app.get('/check-session/:token', (req, res) => {
    if (activeSessions.has(req.params.token)) {
        res.json({ valid: true });
    } else {
        res.json({ valid: false });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));