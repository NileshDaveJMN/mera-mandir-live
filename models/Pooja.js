const mongoose = require('mongoose');

const poojaSchema = new mongoose.Schema({
    name: { type: String, required: true },
    
    // 🚀 यहाँ String हटाकर ObjectId किया गया है
    temple: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'Temple', 
        required: true 
    },
    
    price: { type: Number, required: true },
    description: String,
    image: String,
    category: { type: String, default: 'Pooja' }
});

module.exports = mongoose.model('Pooja', poojaSchema);
