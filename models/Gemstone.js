const mongoose = require('mongoose');

const gemstoneSchema = new mongoose.Schema({
    name: { type: String, required: true },
    rulingPlanet: String,
    price: { type: Number, required: true },
    weight: String, // Jaise '5.25 Ratti'
    benefit: String,
    image: String,
    category: { type: String, default: 'Gemstone' },
    pdfFile: String // 🚀 Naya field PDF file ke naam ke liye
});

module.exports = mongoose.model('Gemstone', gemstoneSchema);
