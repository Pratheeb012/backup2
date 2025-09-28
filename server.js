// server.js - AppCraft Backend with Express & Firebase Support

const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');
const archiver = require('archiver');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(bodyParser.json());

app.post('/api/export', (req, res) => {
    const { html, css, js } = req.body;
    const tempPath = path.join(__dirname, 'temp_' + Date.now());
    fs.mkdirSync(tempPath);

    fs.writeFileSync(path.join(tempPath, 'index.html'), html);
    fs.writeFileSync(path.join(tempPath, 'style.css'), css);
    fs.writeFileSync(path.join(tempPath, 'script.js'), js);

    const zipPath = path.join(__dirname, `AppCraft_Export_${Date.now()}.zip`);
    const output = fs.createWriteStream(zipPath);
    const archive = archiver('zip', { zlib: { level: 9 } });

    output.on('close', () => {
        res.download(zipPath, () => {
            fs.rmSync(tempPath, { recursive: true, force: true });
            fs.unlinkSync(zipPath);
        });
    });

    archive.pipe(output);
    archive.directory(tempPath, false);
    archive.finalize();
});

app.listen(PORT, () => {
    console.log(`AppCraft backend running at http://localhost:${PORT}`);
});
