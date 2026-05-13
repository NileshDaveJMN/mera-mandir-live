const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
    name: { type: String, required: true },
    slug: { type: String, unique: true }, // 🚀 नया फील्ड
    category: { type: String, required: true },
    rulingPlanet: { type: String },
    price: { type: Number, required: true },
    image: { type: String },
    buyLink: { type: String },
    description: { type: String },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Product', productSchema);
