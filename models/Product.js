const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
    name: { type: String, required: true },
    slug: { type: String, unique: true }, // 🚀 naya field
    category: { type: String, required: true },
    rulingPlanet: { type: String },
    price: { type: Number, required: true },
    image: { type: String },
    buyLink: { type: String },
    description: { type: String },
    pdfFile: { type: String }, // 🚀 Naya field PDF file ke naam ke liye
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Product', productSchema);
