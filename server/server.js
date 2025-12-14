const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const { mongoUri } = require('./mongoKey');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// MongoDB connection
mongoose.connect(mongoUri)
.then(() => console.log('MongoDB Atlas connected'))
.catch(err => console.error('MongoDB connection error:', err));

// Test route
app.get('/', (req, res) => {
  res.send('Plants API is running');
});

// Schema
const plantSchema = new mongoose.Schema({
  name: String,
  type: String,
  obtained: String,
  price: Number,
  water: String,
  waterL: String,
  waterN: String,
  notes: String,
});

const Plant = mongoose.model('Plant', plantSchema);

// CRUD routes
app.get('/plants', async (req, res) => {
  res.json(await Plant.find());
});

app.post('/plants', async (req, res) => {
  res.json(await new Plant(req.body).save());
});

app.put('/plants/:id', async (req, res) => {
  res.json(await Plant.findByIdAndUpdate(req.params.id, req.body, { new: true }));
});

app.delete('/plants/:id', async (req, res) => {
  res.json(await Plant.findByIdAndDelete(req.params.id));
});

app.listen(PORT, () =>
  console.log(`Server running on http://localhost:${PORT}`)
);
