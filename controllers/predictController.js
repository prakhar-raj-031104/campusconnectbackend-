// server/controllers/predictController.js
const { spawn } = require('child_process');
const path = require('path');

exports.predictPrice = async (req, res) => {
  const { itemName, probableLocation, quantity } = req.body;

  const scriptPath = path.join(__dirname, '../ml_model/model_predictor.py');

  const python = spawn('python', [scriptPath, itemName, probableLocation, quantity]);

  let output = '';
  python.stdout.on('data', (data) => output += data.toString());
  python.stderr.on('data', (data) => console.error('stderr:', data.toString()));

  python.on('close', (code) => {
    if (code === 0) {
      res.json({ predictedPrice: parseFloat(output) });
    } else {
      res.status(500).json({ error: 'Prediction failed' });
    }
  });
};
