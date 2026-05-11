const mongoose = require('mongoose');

const poojaSchema = new mongoose.Schema({
    name: { type: String, required: true },
    temple: { type: String, required: true },
    price: { type: Number, required: true },
    description: String,
    image: String, // Photo ka URL
    category: { type: String, default: 'Pooja' }
});

module.exports = mongoose.model('Pooja', poojaSchema);
