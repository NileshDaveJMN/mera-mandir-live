const express = require('express');
const mongoose = require('mongoose');
const Pooja = require('./models/Pooja');
const Gemstone = require('./models/Gemstone');
const Temple = require('./models/Temple'); 

const app = express();
app.set('view engine', 'ejs');

// ☁️ MongoDB Atlas Connection 
const dbURL = "mongodb+srv://nilesh:vedic123@cluster0.xinsafe.mongodb.net/vedic_store_db?appName=Cluster0";
const Booking = require('./models/Booking'); // 👈 यह नई लाइन जोड़ें

mongoose.connect(dbURL)
    .then(() => console.log("☁️ MongoDB Atlas se Jud gaye!"))
    .catch(err => console.error("❌ Connection Error:", err));

// Middleware: Form data ko samajhne ke liye
app.use(express.urlencoded({ extended: true }));

// Home Page: Database se data lakar dikhana
// ==========================================
// 🚀 नया बुकिंग सिस्टम
// ==========================================

// 1. बुकिंग फॉर्म दिखाना (GET)
app.get('/book-direct', (req, res) => {
    // URL से सर्विस का नाम और प्राइस निकालें
    const serviceName = req.query.service || "विशेष सेवा";
    const price = req.query.price || 0;
    const itemType = req.query.type; // 'Pooja' या 'Gemstone'
    
    // एक डमी (Dummy) मन्दिर ऑब्जेक्ट बनाएं ताकि हमारा पुराना फॉर्म बिना एरर के चल जाए
    const temple = { 
        name: itemType === 'Gemstone' ? "💎 वैदिक स्टोर (रत्न विभाग)" : "🕉️ वैदिक स्टोर (विशेष पूजा)",
        slug: "direct-booking" 
    };
    
    // वही पुराना फॉर्म दिखाएं
    res.render('booking_form', { temple, serviceName, price });
});

// 4. Direct Booking को डेटाबेस में सेव करना (POST)
app.post('/book/direct-booking', async (req, res) => {
    try {
        const { userName, phone, gotra, bookingDate, serviceName, price } = req.body;
        
        // डेटाबेस में सेव करें
        await Booking.create({
            userName,
            phone,
            gotra,
            bookingDate,
            templeName: "वैदिक स्टोर (Direct Booking)", // ताकि एडमिन को पता चले कि ये बुकिंग त्रिकाल दर्शन से आई है
            serviceName,
            price: Number(price)
        });

        // सफलता का मैसेज
        res.send(`
            <div style="text-align:center; padding:50px; font-family:sans-serif;">
                <h1 style="color:#27ae60;">✅ बुकिंग सफलतापूर्वक दर्ज हो गई!</h1>
                <p>आपकी <b>${serviceName}</b> की रिक्वेस्ट सेव कर ली गई है। हमारी टीम जल्द ही आपसे संपर्क करेगी।</p>
                <a href="/" style="background:#3498db; color:white; padding:10px 20px; text-decoration:none; border-radius:5px; display:inline-block; margin-top:20px;">वापस होम पेज पर जाएँ</a>
            </div>
        `);
    } catch (err) {
        res.send("❌ बुकिंग सेव करने में एरर: " + err.message);
    }
});
// 2. बुकिंग का डेटा डेटाबेस में सेव करना (POST)
app.post('/book/:templeSlug', async (req, res) => {
    try {
        const { userName, phone, gotra, bookingDate, serviceName, price } = req.body;
        const temple = await Temple.findOne({ slug: req.params.templeSlug });

        // डेटाबेस में नया रिकॉर्ड बनाएँ
        await Booking.create({
            userName,
            phone,
            gotra,
            bookingDate,
            templeName: temple.name,
            serviceName,
            price: Number(price)
        });

        // सफलता का मैसेज (बाद में इसे एक सुंदर Success Page से बदल देंगे)
        res.send(`
            <div style="text-align:center; padding:50px; font-family:sans-serif;">
                <h1 style="color:#27ae60;">✅ बुकिंग सफलतापूर्वक दर्ज हो गई!</h1>
                <p>आपकी <b>${serviceName}</b> की रिक्वेस्ट सेव कर ली गई है।</p>
                <p>मन्दिर: ${temple.name}</p>
                <a href="/mandir/${req.params.templeSlug}" style="background:#3498db; color:white; padding:10px 20px; text-decoration:none; border-radius:5px; display:inline-block; margin-top:20px;">वापस मन्दिर पेज पर जाएँ</a>
            </div>
        `);
    } catch (err) {
        res.send("❌ बुकिंग सेव करने में एरर: " + err.message);
    }
});

// Home Page: Database se data lakar dikhana
app.get('/', async (req, res) => {
    try {
        const poojas = await Pooja.find();
        const stones = await Gemstone.find();
        
        // 🌟 नया: मन्दिरों का डेटा भी डेटाबेस से लाएं
        const temples = await Temple.find(); 
        
        res.render('index', { poojas, stones, temples }); // temples को index पेज पर भेजें
    } catch (err) {
        res.send("Data fetch karne mein error: " + err);
    }
});
app.get('/store', async (req, res) => {
    try {
        const poojas = await Pooja.find();
        const stones = await Gemstone.find();
        res.render('store', { poojas, stones }); 
    } catch (err) {
        res.send("Data fetch karne mein error: " + err);
    }
});
// मन्दिर का डिटेल पेज (Slug के आधार पर)
app.get('/mandir/:slug', async (req, res) => {
    try {
        const temple = await Temple.findOne({ slug: req.params.slug });
        if (!temple) return res.status(404).send("मन्दिर नहीं मिला।");

        let liveUrl = temple.liveVideoUrl;
        // ❌ यहाँ से मैंने search वाला लॉजिक हटा दिया है, ताकि जो एडमिन डाले वही चले

        const poojas = await Pooja.find({ temple: new RegExp(temple.name, 'i') });
        res.render('temple_detail', { temple, poojas, currentLiveUrl: liveUrl });
    } catch (err) {
        res.status(500).send("सर्वर एरर");
    }
});



// Admin Dashboard (Mobile Responsive)
app.get('/admin', (req, res) => {
    res.send(`
        <!DOCTYPE html>
        <html lang="hi">
        <head>
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <meta charset="UTF-8">
            <title>Admin Dashboard</title>
            <style>
                body { 
                    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
                    background: #f4f7f6; 
                    margin: 0; 
                    padding: 20px; 
                    text-align: center; 
                }
                .dashboard-container { 
                    background: white; 
                    padding: 30px 20px; 
                    border-radius: 12px; 
                    box-shadow: 0 4px 10px rgba(0,0,0,0.1); 
                    max-width: 400px; 
                    margin: auto; 
                    margin-top: 20px;
                }
                h1 { color: #2c3e50; font-size: 24px; margin-bottom: 25px; margin-top: 0; }
                .admin-btn { 
                    display: block; 
                    padding: 15px; 
                    margin: 15px 0; 
                    border-radius: 8px; 
                    text-decoration: none; 
                    font-weight: bold; 
                    font-size: 16px; 
                    color: white; 
                    box-shadow: 0 2px 4px rgba(0,0,0,0.2); 
                }
                .btn-bookings { background: #e74c3c; } /* Red */
                .btn-temple { background: #3498db; }  /* Blue */
                .btn-pooja { background: #27ae60; }   /* Green */
                .btn-home { background: #7f8c8d; margin-top: 30px; } /* Grey */
            </style>
        </head>
        <body>
            <div class="dashboard-container">
                <h1>🛠️ एडमिन पैनल</h1>
                
                <a href="/admin/bookings" class="admin-btn btn-bookings">📋 सभी बुकिंग्स देखें</a>
                
                <a href="/admin/add-temple" class="admin-btn btn-temple">➕ नया मन्दिर जोड़ें</a>
              // डैशबोर्ड के अंदर ये लाइन जोड़ें
<a href="/admin/manage-temples" class="admin-btn btn-temple" style="background: #8e44ad;">🏛️ मन्दिर मैनेज / एडिट / डिलीट</a>

                <a href="/admin/add-pooja" class="admin-btn btn-pooja">➕ नयी पूजा जोड़ें</a>
                
                <a href="/" class="admin-btn btn-home">🏠 होम पेज पर जाएं</a>
            </div>
        </body>
        </html>
    `);
});

// ==========================================
// 📡 API ROUTES (Trikal Darshan ke communication ke liye)
// ==========================================
app.get('/api/available-services', async (req, res) => {
    try {
        // डेटाबेस से सारी स्टैंडअलोन पूजाएं और रत्न निकालें
        const poojas = await Pooja.find(); 
        const stones = await Gemstone.find();
        
        // इसे JSON फॉर्मेट में त्रिकाल दर्शन को भेज दें
        res.json({
            success: true,
            availablePoojas: poojas,
            availableGemstones: stones
        });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// 1. Mandir jodne ka FORM dikhana
// ==========================================
// 🏛️ मन्दिर जोड़ने का लॉजिक (Add Temple)
// ==========================================

// 1. मन्दिर जोड़ने का फॉर्म दिखाना (GET)
app.get('/admin/add-temple', (req, res) => {
    res.render('admin_add_temple');
});

// 2. मन्दिर का नया डेटा सेव करना (POST)
app.post('/admin/add-temple', async (req, res) => {
    try {
        const { name, location, history, timings, slug, images, liveVideoUrl, phone, vipDarshan, prasadDelivery, onlineDonation } = req.body;
        
        const formattedSlug = slug.toLowerCase().replace(/ /g, '-').trim();
        const imageList = images ? images.split(',').map(i => i.trim()) : [];

        await Temple.create({
            name, location, history, timings,
            slug: formattedSlug,
            images: imageList,
            liveVideoUrl: liveVideoUrl ? liveVideoUrl.trim() : "",
            contact: { phone: phone },
            servicesOptions: {
                vipDarshan: vipDarshan === 'true',
                prasadDelivery: prasadDelivery === 'true',
                onlineDonation: onlineDonation === 'true'
            }
        });

        res.send("✅ मन्दिर जुड़ गया! <a href='/admin/manage-temples'>मैनेज करें</a>");
    } catch (err) {
        res.send("❌ Error: " + err.message);
    }
});

// ==========================================
// 🕉️ Standalone पूजा जोड़ने का लॉजिक (Home Page वाली)
// ==========================================

// 1. नयी पूजा का फॉर्म दिखाना (GET)
app.get('/admin/add-pooja', (req, res) => {
    res.render('admin_add_pooja');
});

// 2. नयी पूजा का डेटा सेव करना (POST)
app.post('/admin/add-pooja', async (req, res) => {
    try {
        const { name, price, description, temple } = req.body;
        await Pooja.create({ name, price, description, temple });
        res.send("✅ पूजा सफलतापूर्वक जुड़ गई! <a href='/admin'>डैशबोर्ड पर जाएँ</a>");
    } catch (err) {
        res.send("❌ Error: " + err.message);
    }
});

// 1. मन्दिर सुधारने का FORM दिखाना (GET)
app.get('/admin/edit-temple/:slug', async (req, res) => {
    try {
        const temple = await Temple.findOne({ slug: req.params.slug });
        if (!temple) return res.status(404).send("मन्दिर नहीं मिला।");
        res.render('admin_edit_temple', { temple });
    } catch (err) {
        res.status(500).send("सर्वर एरर");
    }
});

// 2. सुधारी हुई जानकारी को SAVE करना (POST)
// सुधारी हुई जानकारी को SAVE करना (POST)
// सुधारी हुई जानकारी को SAVE करना (POST)
app.post('/admin/edit-temple/:slug', async (req, res) => {
    try {
        const { name, location, history, timings, images, hotels, phone, vipDarshan, prasadDelivery, onlineDonation, liveVideoUrl, poojasData } = req.body;
        
        const hotelList = hotels ? hotels.split(',').map(h => h.trim()) : [];
        const imageList = images ? images.split(',').map(i => i.trim()).filter(i => i !== "") : [];

        // 🌟 नया लॉजिक: पूजा टेक्स्ट को डेटाबेस लिस्ट में बदलना
        let poojaList = [];
        if (poojasData) {
            const lines = poojasData.split('\n'); // हर लाइन को अलग करें
            lines.forEach(line => {
                const parts = line.split('|'); // '|' के आधार पर नाम, विवरण और रेट अलग करें
                if (parts.length === 3) {
                    poojaList.push({
                        name: parts[0].trim(),
                        description: parts[1].trim(),
                        price: Number(parts[2].trim())
                    });
                }
            });
        }

        // डेटाबेस में अपडेट करें
        await Temple.findOneAndUpdate({ slug: req.params.slug }, {
            name, location, history, timings, 
            images: imageList,
            liveVideoUrl: liveVideoUrl ? liveVideoUrl.trim() : "",
            contact: { phone: phone },
            servicesOptions: {
                vipDarshan: vipDarshan === 'true',
                prasadDelivery: prasadDelivery === 'true',
                onlineDonation: onlineDonation === 'true'
            },
            facilities: { hotels: hotelList },
            poojas: poojaList // 🌟 पूजा लिस्ट सेव करें
        });

        res.send("✅ मन्दिर की जानकारी अपडेट हो गई! <a href='/mandir/" + req.params.slug + "'>पेज देखें</a>");
    } catch (err) {
        res.send("❌ Error: " + err.message);
    }
});


// Test Data dalne ke liye ek temporary route
app.get('/setup-test-data', async (req, res) => {
    try {
        await Pooja.create({
            name: "Mangal Bhat Pooja",
            temple: "Mangalnath Mandir, Ujjain",
            price: 2100,
            description: "Mangal dosh nivaran ke liye vishesh pooja."
        });

        await Gemstone.create({
            name: "Pukhraj (Yellow Sapphire)",
            rulingPlanet: "Guru (Jupiter)",
            price: 15000,
            weight: "5.5 Ratti",
            benefit: "Sukh aur samriddhi ke liye."
        });

        res.send("✅ Test data saved! <a href='/'>Home par dekhein</a>");
    } catch (err) {
        res.send("Error saving data: " + err);
    }
});
// मन्दिर पेज पर यूज़र का कमेंट (Community Post) सेव करने का रूट
app.post('/mandir/:slug/comment', async (req, res) => {
    try {
        const { userName, message } = req.body;
        
        // $push का इस्तेमाल करके नया कमेंट reviews लिस्ट में जोड़ें
        await Temple.findOneAndUpdate(
            { slug: req.params.slug },
            { $push: { reviews: { userName, message } } }
        );
        
        // कमेंट सेव होने के बाद यूज़र को वापस उसी मन्दिर के पेज पर भेज दें
        res.redirect('/mandir/' + req.params.slug); 
    } catch (err) {
        res.send("कमेंट सेव करने में एरर: " + err.message);
    }
});
// एडमिन पैनल में सभी बुकिंग्स दिखाना (GET)
app.get('/admin/bookings', async (req, res) => {
    try {
        // सारी बुकिंग्स डेटाबेस से लाएं, और सबसे नई बुकिंग सबसे ऊपर दिखाएं
        const bookings = await Booking.find().sort({ createdAt: -1 });
        res.render('admin_bookings', { bookings });
    } catch (err) {
        res.send("❌ Error fetching bookings: " + err.message);
    }
});
// 1. सभी मन्दिरों की लिस्ट दिखाना (Admin Manage Page)
app.get('/admin/manage-temples', async (req, res) => {
    try {
        const temples = await Temple.find().sort({ name: 1 });
        res.render('admin_manage_temples', { temples });
    } catch (err) {
        res.send("Error: " + err.message);
    }
});

// 2. मन्दिर डिलीट करने का रूट (POST)
app.post('/admin/delete-temple/:id', async (req, res) => {
    try {
        await Temple.findByIdAndDelete(req.params.id);
        res.redirect('/admin/manage-temples'); // डिलीट के बाद वापस लिस्ट पर
    } catch (err) {
        res.send("Delete Error: " + err.message);
    }
});

// 3. होम पेज को अपडेट करें (ताकि सोमनाथ दिखने लगे)
app.get('/', async (req, res) => {
    try {
        const poojas = await Pooja.find();
        const stones = await Gemstone.find();
        const temples = await Temple.find(); // 🌟 मन्दिरों को भी लाएं
        res.render('index', { poojas, stones, temples }); 
    } catch (err) {
        res.send("Error: " + err);
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🚀 Server is running on port ${PORT}`));

