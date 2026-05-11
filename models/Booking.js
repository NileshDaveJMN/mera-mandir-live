// models/Booking.js
const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
    userName: { type: String, required: true },
    phone: { type: String, required: true },
    gotra: String, // पूजा के संकल्प के लिए गोत्र
    bookingDate: { type: Date, required: true }, // किस दिन दर्शन/पूजा करनी है
    
    // मन्दिर और पूजा की जानकारी
    templeName: String,
    serviceName: String, // जैसे: "रुद्राभिषेक" या "VIP Pass"
    price: Number,
    
    // बुकिंग का स्टेटस (बाद में जब API जुड़ेगी तब इसे 'Confirmed' करेंगे)
    status: { type: String, default: "Pending" }, 
    
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Booking', bookingSchema);
