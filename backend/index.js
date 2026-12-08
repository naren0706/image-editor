const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DEFAULT_PRESETS_FILE = path.join(__dirname, 'presets.json');
const PRESETS_FILE = process.env.VERCEL ? path.join('/tmp', 'presets.json') : DEFAULT_PRESETS_FILE;

if (process.env.VERCEL && !fs.existsSync(PRESETS_FILE) && fs.existsSync(DEFAULT_PRESETS_FILE)) {
  fs.copyFileSync(DEFAULT_PRESETS_FILE, PRESETS_FILE);
}

app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Helper to read presets
const readPresets = () => {
  if (!fs.existsSync(PRESETS_FILE)) {
    const defaultPresets = [
      {
        id: 'minimal-shadow',
        name: 'Minimal Shadow',
        borderWidthTop: 40,
        borderWidthRight: 40,
        borderWidthBottom: 40,
        borderWidthLeft: 40,
        borderRadiusImage: 12,
        borderRadiusOuter: 12,
        borderType: 'solid',
        borderColor: '#ffffff',
        shadowBlur: 30,
        shadowSpread: -5,
        shadowColor: '#000000',
        shadowOpacity: 0.15,
        shadowOffsetX: 0,
        shadowOffsetY: 15,
        aspectRatio: 'free',
        isDefault: true
      },
      {
        id: 'polaroid',
        name: 'Classic Polaroid',
        borderWidthTop: 24,
        borderWidthRight: 24,
        borderWidthBottom: 80,
        borderWidthLeft: 24,
        borderRadiusImage: 2,
        borderRadiusOuter: 4,
        borderType: 'solid',
        borderColor: '#fcfbf9',
        shadowBlur: 15,
        shadowSpread: 0,
        shadowColor: '#000000',
        shadowOpacity: 0.1,
        shadowOffsetX: 0,
        shadowOffsetY: 8,
        aspectRatio: 'free',
        captionText: 'Summer 2026',
        captionFont: 'Outfit',
        captionSize: 18,
        captionColor: '#333333',
        isDefault: true
      },
      {
        id: 'blueprint',
        name: 'Architect Blueprint',
        borderWidthTop: 60,
        borderWidthRight: 60,
        borderWidthBottom: 60,
        borderWidthLeft: 60,
        borderRadiusImage: 0,
        borderRadiusOuter: 0,
        borderType: 'grid',
        borderColor: '#0A3A60',
        shadowBlur: 0,
        shadowSpread: 0,
        shadowColor: '#000000',
        shadowOpacity: 0,
        shadowOffsetX: 0,
        shadowOffsetY: 0,
        gridType: 'square',
        gridSize: 20,
        gridThickness: 1,
        gridColor: 'rgba(255, 255, 255, 0.25)',
        aspectRatio: 'free',
        isDefault: true
      },
      {
        id: 'neon-glow',
        name: 'Cyber Neon',
        borderWidthTop: 30,
        borderWidthRight: 30,
        borderWidthBottom: 30,
        borderWidthLeft: 30,
        borderRadiusImage: 8,
        borderRadiusOuter: 8,
        borderType: 'gradient',
        borderGradientAngle: 45,
        borderGradientStops: ['#ff007f', '#7f00ff'],
        shadowBlur: 25,
        shadowSpread: 2,
        shadowColor: '#7f00ff',
        shadowOpacity: 0.5,
        shadowOffsetX: 0,
        shadowOffsetY: 0,
        aspectRatio: 'free',
        isDefault: true
      }
    ];
    fs.writeFileSync(PRESETS_FILE, JSON.stringify(defaultPresets, null, 2));
    return defaultPresets;
  }
  try {
    const data = fs.readFileSync(PRESETS_FILE, 'utf8');
    return JSON.parse(data);
  } catch (err) {
    console.error('Error reading presets file:', err);
    return [];
  }
};

// Helper to write presets
const writePresets = (presets) => {
  try {
    fs.writeFileSync(PRESETS_FILE, JSON.stringify(presets, null, 2));
  } catch (err) {
    console.error('Error writing presets file:', err);
  }
};

// Endpoints
app.get('/api/presets', (req, res) => {
  res.json(readPresets());
});

app.post('/api/presets', (req, res) => {
  const newPreset = req.body;
  if (!newPreset.name) {
    return res.status(400).json({ error: 'Preset name is required' });
  }
  
  const presets = readPresets();
  newPreset.id = Date.now().toString();
  newPreset.isDefault = false;
  
  presets.push(newPreset);
  writePresets(presets);
  
  res.status(201).json(newPreset);
});

app.delete('/api/presets/:id', (req, res) => {
  const { id } = req.params;
  const presets = readPresets();
  const index = presets.findIndex(p => p.id === id);
  
  if (index === -1) {
    return res.status(404).json({ error: 'Preset not found' });
  }
  
  if (presets[index].isDefault) {
    return res.status(400).json({ error: 'Cannot delete default presets' });
  }
  
  presets.splice(index, 1);
  writePresets(presets);
  
  res.json({ message: 'Preset deleted successfully' });
});

app.get('/health', (req, res) => {
  res.json({ status: 'healthy', time: new Date() });
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Graphify Backend running on http://localhost:${PORT}`);
  });
}

module.exports = app;

