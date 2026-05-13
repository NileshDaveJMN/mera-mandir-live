const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
    name: { type: String, required: true },
    category: { type: String, required: true }, // Jaise: 'Gemstone', 'Rudraksha', 'Yantra'
    rulingPlanet: { type: String }, // Graho ke naam ke liye
    price: { type: Number, required: true },
    image: { type: String }, // Product ki photo ka link
    buyLink: { type: String }, // 🚀 YAHI HAI THIRD PARTY LINK! (Agar khali hoga, to WhatsApp par order aayega)
    description: { type: String },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Product', productSchema);
