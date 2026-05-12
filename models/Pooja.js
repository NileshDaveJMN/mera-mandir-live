const mongoose = require('mongoose');

const poojaSchema = new mongoose.Schema({
    name: { type: String, required: true },
    
    // 🚀 यहाँ बदलाव किया गया है: String हटाकर मन्दिर का असली ID लिंक कर दिया है
    temple: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'Temple', 
        required: true 
    },
    
    price: { type: Number, required: true },
    description: String,
    image: String, // Photo ka URL
    category: { type: String, default: 'Pooja' }
});

module.exports = mongoose.model('Pooja', poojaSchema);
