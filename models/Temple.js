const mongoose = require('mongoose');

const templeSchema = new mongoose.Schema({
    // 1. बेसिक जानकारी
    name: { type: String, required: true },
    location: { type: String, required: true },
    history: String,
    timings: String,
    slug: { type: String, required: true, unique: true },
    
    // 2. 📸 नई इमेज गैलरी (Array of Strings) - अब एक से ज़्यादा फोटो सेव होंगी
    images: [String], 
    // models/Temple.js mein images ke niche ye jodein
liveVideoUrl: String, 

    
    // 3. 📞 नया संपर्क सेक्शन (पंडित जी या ट्रस्ट का नंबर)
    contact: {
        phone: String,
        website: String
    },

    // 4. 🙏 नई सेवाएं (True/False - उपलब्ध है या नहीं)
    servicesOptions: {
        vipDarshan: { type: Boolean, default: false },
        prasadDelivery: { type: Boolean, default: false },
        onlineDonation: { type: Boolean, default: false }
    },
// models/Temple.js में facilities या reviews के ऊपर इसे जोड़ दें:
    poojas: [{
        name: String,
        description: String,
        price: Number
    }],

    // 5. 🚗 यात्रा और होटल्स
    facilities: {
        hotels: [String],
        restaurants: [String]
    },

    // 6. 💬 कम्युनिटी / अनुभव
    reviews: [{
        userName: String,
        message: String,
        date: { type: Date, default: Date.now }
    }]
});

module.exports = mongoose.model('Temple', templeSchema);
