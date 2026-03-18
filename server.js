const express = require('express');
const path = require('path');
const QRCode = require('qrcode');
const os = require('os');

const app = express();
const PORT = process.env.PORT || 3000;

// Function to get local network IP address
function getLocalIPAddress() {
    const interfaces = os.networkInterfaces();
    for (const name of Object.keys(interfaces)) {
        for (const iface of interfaces[name]) {
            // Skip internal (loopback) and non-IPv4 addresses
            if (iface.family === 'IPv4' && !iface.internal) {
                return iface.address;
            }
        }
    }
    return 'localhost'; // Fallback if no network interface found
}

const LOCAL_IP = getLocalIPAddress();
const BASE_URL = `http://${LOCAL_IP}:${PORT}`;

// Serve static files
app.use(express.static(path.join(__dirname, 'public')));

// API endpoint to generate QR codes
app.get('/api/qrcode/:organ', async (req, res) => {
    const organ = req.params.organ;
    // Always use the local IP for QR codes so phones can access it
    const arUrl = `${BASE_URL}/ar-viewer.html?model=${organ}`;
    
    try {
        const qrDataUrl = await QRCode.toDataURL(arUrl, {
            width: 300,
            margin: 2,
            color: {
                dark: '#1a1a2e',
                light: '#ffffff'
            }
        });
        res.json({ qrCode: qrDataUrl, url: arUrl });
    } catch (err) {
        res.status(500).json({ error: 'Failed to generate QR code' });
    }
});

// API endpoint to get all available models
app.get('/api/models', (req, res) => {
    const models = [
        {
            id: 'heart',
            name: 'Human Heart',
            description: 'The heart is a muscular organ that pumps blood through the circulatory system.',
            clinicalRelevance: 'Essential for cardiac assessment, auscultation points, and understanding cardiovascular conditions.',
            keyStructures: ['Right Atrium', 'Left Atrium', 'Right Ventricle', 'Left Ventricle', 'Aorta', 'Pulmonary Artery']
        },
        {
            id: 'lungs',
            name: 'Human Lungs',
            description: 'The lungs are the primary organs of the respiratory system responsible for gas exchange.',
            clinicalRelevance: 'Critical for respiratory assessment, breath sounds auscultation, and understanding pulmonary conditions.',
            keyStructures: ['Trachea', 'Bronchi', 'Bronchioles', 'Alveoli', 'Pleura', 'Diaphragm']
        },
        {
            id: 'kidney',
            name: 'Human Kidney',
            description: 'The kidneys filter blood, remove waste products, and regulate fluid balance.',
            clinicalRelevance: 'Important for renal assessment, understanding urinary system disorders, and fluid management.',
            keyStructures: ['Renal Cortex', 'Renal Medulla', 'Nephrons', 'Renal Pelvis', 'Ureter', 'Renal Artery']
        },
        {
            id: 'brain',
            name: 'Human Brain',
            description: 'The brain is the central organ of the nervous system controlling all body functions.',
            clinicalRelevance: 'Essential for neurological assessment, understanding stroke symptoms, and cognitive function evaluation.',
            keyStructures: ['Cerebrum', 'Cerebellum', 'Brain Stem', 'Frontal Lobe', 'Temporal Lobe', 'Occipital Lobe']
        },
        {
            id: 'syringe',
            name: 'Medical Syringe',
            description: 'A medical device used to inject fluids or withdraw body fluids.',
            clinicalRelevance: 'Fundamental for medication administration, blood sampling, and injection techniques.',
            keyStructures: ['Barrel', 'Plunger', 'Needle Hub', 'Needle Shaft', 'Bevel', 'Graduation Marks']
        }
    ];
    res.json(models);
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`
╔═══════════════════════════════════════════════════════════════╗
║     AR Nursing Clinical Skills Learning Module                ║
║     Server running at http://localhost:${PORT}                   ║
║     Network access: http://${LOCAL_IP}:${PORT}                      ║
╠═══════════════════════════════════════════════════════════════╣
║  Pages:                                                       ║
║  • Home/Handbook:    http://localhost:${PORT}                    ║
║  • AR Viewer:        http://localhost:${PORT}/ar-viewer.html     ║
║  • Print Handbook:   http://localhost:${PORT}/handbook.html      ║
║                                                               ║
║  📱 For Mobile Devices (same WiFi):                          ║
║  • Home:             http://${LOCAL_IP}:${PORT}                      ║
║  • AR Viewer:        http://${LOCAL_IP}:${PORT}/ar-viewer.html     ║
╚═══════════════════════════════════════════════════════════════╝
    `);
});


