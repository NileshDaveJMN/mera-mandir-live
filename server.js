const express = require('express');
// ==========================================
// 🕵️ ADVANCED LOGGER (Live User Activity Tracker)
// ==========================================
app.use((req, res, next) => {
    // 1. Indian Time nikalna
    const time = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
    
    // 2. User ka IP Address nikalna (Render par asli IP 'x-forwarded-for' me aata hai)
    const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'Unknown IP';
    
    // 3. User ka Device/Browser nikalna
    const userAgent = req.headers['user-agent'] || 'Unknown Device';
    
    // 4. Sirf zaruri pejon ko log karna (CSS/Images ko ignore karna)
    if (!req.originalUrl.includes('.') && !req.originalUrl.startsWith('/admin')) {
        console.log(`[🕒 ${time}] 👤 IP: ${ip.split(',')[0]} | 🎯 Action: ${req.method} ${req.originalUrl} | 📱 Device: ${userAgent.substring(0, 30)}...`);
    }
    
    next(); // Code ko aage badhne do
});
// ==========================================

const mongoose = require('mongoose');
const Pooja = require('./models/Pooja');
const Gemstone = require('./models/Gemstone');
const Temple = require('./models/Temple'); 
const Booking = require('./models/Booking');
const Product = require('./models/Product'); // 🚀 नया मॉडल जोड़ा

const app = express();
app.set('view engine', 'ejs');
app.use(express.urlencoded({ extended: true }));
// ==========================================
// 👁️ VISITOR COUNTER (भक्तों की गिनती)
// ==========================================
const counterSchema = new mongoose.Schema({ views: { type: Number, default: 1101 } });
const Counter = mongoose.model('Counter', counterSchema);

app.use(async (req, res, next) => {
    // हम एडमिन पैनल की गिनती नहीं करेंगे, सिर्फ पब्लिक पेजों की करेंगे
    if (req.originalUrl === '/' || req.originalUrl.startsWith('/mandir') || req.originalUrl.startsWith('/store')) {
        try {
            let tracker = await Counter.findOne();
            if (!tracker) {
                // अगर डेटाबेस में काउंटर नहीं है, तो 1101 से शुरू करो
                tracker = await Counter.create({ views: 1101 }); 
            } else {
                tracker.views += 1; // हर बार पेज खुलने पर 1 बढ़ा दो
                await tracker.save();
            }
            // इस गिनती को सभी EJS पेजों पर भेजने के लिए
            res.locals.totalViews = tracker.views; 
        } catch (err) {
            console.log("Counter Error:", err);
            res.locals.totalViews = 1101;
        }
    }
    next();
});
// ==========================================

// ==========================================
// 🔒 SECURE ADMIN AUTH (Environment Variables se)
// ==========================================
const adminAuth = (req, res, next) => {
    const authHeader = req.headers.authorization || '';
    const match = authHeader.match(/^Basic (.*)$/);
    
    if (!match) {
        res.set('WWW-Authenticate', 'Basic realm="Admin Area"');
        return res.status(401).send('🔒 Admin Login Required');
    }
    
    const credentials = Buffer.from(match[1], 'base64').toString('utf-8').split(':');
    const username = credentials[0];
    const password = credentials[1];

    // 🚀 Ab ye values Render ke Environment Variables se aayengi
    const validUser = process.env.ADMIN_USERNAME; 
    const validPass = process.env.ADMIN_PASSWORD;

    if (username === validUser && password === validPass) {
        return next();
    } else {
        res.set('WWW-Authenticate', 'Basic realm="Admin Area"');
        return res.status(401).send('❌ Invalid ID or Password!');
    }
};

app.use('/admin', adminAuth);

// ☁️ MongoDB Atlas Connection 
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log("☁️ MongoDB Atlas se Jud gaye!"))
    .catch(err => console.error("❌ Connection Error:", err));

// ==========================================
// 🏠 PUBLIC ROUTES (होम और दर्शन)
// ==========================================
app.get('/', async (req, res) => {
    try {
        const poojas = await Pooja.find();
        const stones = await Gemstone.find();
        const temples = await Temple.find(); 
        res.render('index', { poojas, stones, temples }); 
    } catch (err) { res.send("Error: " + err.message); }
});

app.get('/mandir/:slug', async (req, res) => {
    try {
        const temple = await Temple.findOne({ slug: req.params.slug });
        if (!temple) return res.status(404).send("मन्दिर नहीं मिला।");

        // 🚀 BUG FIXED: अब RegExp से नहीं, सीधे ID से पूजा ढूंढेगा!
        const poojas = await Pooja.find({ temple: temple._id });
        
        res.render('temple_detail', { temple, poojas, currentLiveUrl: temple.liveVideoUrl });
    } catch (err) {
        console.error(err);
        res.status(500).send("सर्वर एरर: " + err.message); // अब एरर का असली कारण स्क्रीन पर दिखेगा
    }
});

// ==========================================
// 🎟️ BOOKING ROUTES
// ==========================================
app.get('/book-direct', (req, res) => {
    const serviceName = req.query.service || "विशेष सेवा";
    const price = req.query.price || 0;
    const itemType = req.query.type;
    const temple = { name: itemType === 'Gemstone' ? "💎 वैदिक स्टोर" : "🕉️ वैदिक स्टोर", slug: "direct-booking" };
    res.render('booking_form', { temple, serviceName, price });
});
// 🚀 नया कोड: मन्दिर की बुकिंग का फॉर्म दिखाने के लिए
app.get('/book/:templeSlug', async (req, res) => {
    try {
        const temple = await Temple.findOne({ slug: req.params.templeSlug });
        if (!temple) return res.status(404).send("मन्दिर नहीं मिला।");
        
        const serviceName = req.query.service || "विशेष सेवा";
        const price = req.query.price || 0;
        
        res.render('booking_form', { temple, serviceName, price });
    } catch (err) {
        res.status(500).send("Error: " + err.message);
    }
});

app.post('/book/direct-booking', async (req, res) => {
    try {
        const { userName, phone, gotra, bookingDate, serviceName, price } = req.body;
        await Booking.create({ userName, phone, gotra, bookingDate, templeName: "वैदिक स्टोर", serviceName, price: Number(price) });
        res.render('success', { redirectUrl: '/' }); // 🚀 यहाँ बदलाव हुआ है
    } catch (err) { res.send("Error: " + err.message); }
});

app.post('/book/:templeSlug', async (req, res) => {
    try {
        const { userName, phone, gotra, bookingDate, serviceName, price } = req.body;
        const temple = await Temple.findOne({ slug: req.params.templeSlug });
        await Booking.create({ userName, phone, gotra, bookingDate, templeName: temple.name, serviceName, price: Number(price) });
        res.render('success', { redirectUrl: '/mandir/' + req.params.templeSlug }); // 🚀 यहाँ बदलाव हुआ है
    } catch (err) { res.send("Error: " + err.message); }
});

// --- प्रोडक्ट मैनेजमेंट (Vedic Store) ---
app.get('/admin/add-product', (req, res) => {
    res.render('admin_add_product');
});

app.post('/admin/add-product', async (req, res) => {
    try {
        const productData = req.body;
        // 🚀 नाम से Slug बनाना
        productData.slug = req.body.name.toLowerCase().split(' ').join('-');
        await Product.create(productData);
        res.redirect('/store');
    } catch (err) { res.status(500).send("Error: " + err.message); }
});
app.get('/product/:slug', async (req, res) => {
    try {
        const product = await Product.findOne({ slug: req.params.slug });
        if (!product) return res.status(404).send("Product nahi mila");
        res.render('product_detail', { product });
    } catch (err) { res.status(500).send("Error: " + err.message); }
});

// --- प्रोडक्ट डिलीट करने का पेज दिखाना ---
app.get('/admin/manage-products', async (req, res) => {
    try {
        const products = await Product.find().sort({ createdAt: -1 });
        res.render('admin_manage_products', { products });
    } catch (err) { res.status(500).send("Error: " + err.message); }
});

// --- प्रोडक्ट को डेटाबेस से डिलीट करना ---
app.post('/admin/delete-product/:id', async (req, res) => {
    try {
        await Product.findByIdAndDelete(req.params.id);
        res.redirect('/admin/manage-products');
    } catch (err) { res.status(500).send("Error: " + err.message); }
});

// --- प्रोडक्ट एडिट करने का पेज दिखाना ---
app.get('/admin/edit-product/:id', async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product) return res.status(404).send("Product nahi mila");
        res.render('admin_edit_product', { product });
    } catch (err) { res.status(500).send("Error: " + err.message); }
});

// --- प्रोडक्ट को डेटाबेस में अपडेट करना ---
app.post('/admin/edit-product/:id', async (req, res) => {
    try {
        const productData = req.body;
        // अगर नाम बदला है तो नया Slug भी बना देते हैं
        productData.slug = req.body.name.toLowerCase().split(' ').join('-');
        await Product.findByIdAndUpdate(req.params.id, productData);
        res.redirect('/admin/manage-products');
    } catch (err) { res.status(500).send("Error: " + err.message); }
});

// --- वैदिक स्टोर का पेज दिखाने के लिए ---
app.get('/store', async (req, res) => {
    try {
        const products = await Product.find().sort({ createdAt: -1 });
        res.render('store', { stones: products });
    } catch (err) {
        res.status(500).send("Error: " + err.message);
    }
});

// ==========================================
// 🛠️ ADMIN ROUTES (एडमिन पैनल)
// ==========================================
app.get('/admin', (req, res) => {
    res.render('admin_dashboard'); // 🚀 HTML हटाकर EJS फाइल लिंक कर दी
});

app.get('/admin/bookings', async (req, res) => {
    try {
        const bookings = await Booking.find().sort({ createdAt: -1 });
        res.render('admin_bookings', { bookings });
    } catch (err) { res.send("Error: " + err.message); }
});

// --- मन्दिर मैनेजमेंट ---
app.get('/admin/add-temple', (req, res) => res.render('admin_add_temple'));

app.post('/admin/add-temple', async (req, res) => {
    try {
        const { name, location, history, timings, slug, images, liveVideoUrl, phone, vipDarshan, prasadDelivery, onlineDonation } = req.body;
        const formattedSlug = slug.toLowerCase().replace(/ /g, '-').trim();
        const imageList = images ? images.split(',').map(i => i.trim()) : [];
        await Temple.create({ name, location, history, timings, slug: formattedSlug, images: imageList, liveVideoUrl: liveVideoUrl ? liveVideoUrl.trim() : "", contact: { phone }, servicesOptions: { vipDarshan: vipDarshan === 'true', prasadDelivery: prasadDelivery === 'true', onlineDonation: onlineDonation === 'true' } });
        res.send("✅ मन्दिर जुड़ गया! <a href='/admin/manage-temples'>मैनेज करें</a>");
    } catch (err) { res.send("Error: " + err.message); }
});

app.get('/admin/manage-temples', async (req, res) => {
    try {
        const temples = await Temple.find().sort({ name: 1 });
        res.render('admin_manage_temples', { temples });
    } catch (err) { res.send("Error: " + err.message); }
});

app.post('/admin/delete-temple/:id', async (req, res) => {
    try {
        await Temple.findByIdAndDelete(req.params.id);
        res.redirect('/admin/manage-temples');
    } catch (err) { res.send("Delete Error: " + err.message); }
});

app.get('/admin/edit-temple/:slug', async (req, res) => {
    try {
        const temple = await Temple.findOne({ slug: req.params.slug });
        if (!temple) return res.status(404).send("मन्दिर नहीं मिला।");
        res.render('admin_edit_temple', { temple });
    } catch (err) { res.status(500).send("सर्वर एरर"); }
});

app.post('/admin/edit-temple/:slug', async (req, res) => {
    try {
        const { name, location, history, timings, images, hotels, phone, vipDarshan, prasadDelivery, onlineDonation, liveVideoUrl, poojasData } = req.body;
        const hotelList = hotels ? hotels.split(',').map(h => h.trim()) : [];
        const imageList = images ? images.split(',').map(i => i.trim()).filter(i => i !== "") : [];
        let poojaList = [];
        if (poojasData) {
            const lines = poojasData.split('\n');
            lines.forEach(line => {
                const parts = line.split('|');
                if (parts.length === 3) poojaList.push({ name: parts[0].trim(), description: parts[1].trim(), price: Number(parts[2].trim()) });
            });
        }
        await Temple.findOneAndUpdate({ slug: req.params.slug }, { name, location, history, timings, images: imageList, liveVideoUrl: liveVideoUrl ? liveVideoUrl.trim() : "", contact: { phone }, servicesOptions: { vipDarshan: vipDarshan === 'true', prasadDelivery: prasadDelivery === 'true', onlineDonation: onlineDonation === 'true' }, facilities: { hotels: hotelList }, poojas: poojaList });
        res.send(`✅ मन्दिर अपडेट हो गया! <a href='/mandir/${req.params.slug}'>पेज देखें</a>`);
    } catch (err) { res.send("Error: " + err.message); }
});

// --- पूजा मैनेजमेंट ---

app.get('/admin/add-pooja', async (req, res) => {
    try {
        const temples = await Temple.find().sort({ name: 1 }); // मन्दिरों की लिस्ट निकाली
        res.render('admin_add_pooja', { temples }); // लिस्ट को पेज पर भेज दिया
    } catch (err) { res.send("Error: " + err.message); }
});

app.post('/admin/add-pooja', async (req, res) => {
    try {
        const { name, price, description, temple } = req.body;
        await Pooja.create({ name, price, description, temple });
        res.send("✅ पूजा जुड़ गई! <a href='/admin'>डैशबोर्ड पर जाएँ</a>");
    } catch (err) { res.send("Error: " + err.message); }
});

app.get('/admin/manage-poojas', async (req, res) => {
    try {
        const poojas = await Pooja.find();
        res.render('admin_manage_poojas', { poojas });
    } catch (err) { res.send("Error: " + err.message); }
});

app.post('/admin/delete-pooja/:id', async (req, res) => {
    try {
        await Pooja.findByIdAndDelete(req.params.id);
        res.redirect('/admin/manage-poojas');
    } catch (err) { res.send("Error: " + err.message); }
});

// ==========================================
// 🗺️ AUTOMATIC SITEMAP (Google SEO के लिए)
// ==========================================
app.get('/sitemap.xml', async (req, res) => {
    try {
        const temples = await Temple.find();
        
        let xml = `<?xml version="1.0" encoding="UTF-8"?>\n`;
        xml += `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;
        
        // 1. होम पेज और स्टोर का लिंक
        xml += `  <url>\n    <loc>https://mera-mandir-live.onrender.com/</loc>\n    <priority>1.0</priority>\n  </url>\n`;
        xml += `  <url>\n    <loc>https://mera-mandir-live.onrender.com/store</loc>\n    <priority>0.9</priority>\n  </url>\n`;
        
        // 2. सभी मन्दिरों के डायनामिक लिंक
        temples.forEach(t => {
            xml += `  <url>\n    <loc>https://mera-mandir-live.onrender.com/mandir/${t.slug}</loc>\n    <priority>0.8</priority>\n  </url>\n`;
        });
        
        xml += `</urlset>`;
        
        res.header('Content-Type', 'text/xml');
        res.send(xml);
    } catch (err) {
        res.status(500).send("Sitemap Error");
    }
});

// --- प्रोडक्ट मैनेजमेंट (Vedic Store) ---


// --- अन्य ---
app.post('/mandir/:slug/comment', async (req, res) => {
    try {
        const { userName, message } = req.body;
        await Temple.findOneAndUpdate({ slug: req.params.slug }, { $push: { reviews: { userName, message } } });
        res.redirect('/mandir/' + req.params.slug);
    } catch (err) { res.send("Error: " + err.message); }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🚀 Server is running on port ${PORT}`));
