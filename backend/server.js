// ============================================================
// server.js: entry point of the Lost & Found backend
// ============================================================

// 1. Load the variables from the .env file (PORT, MONGO_URI, ...).
//    This must run FIRST, before any code reads process.env.
require('dotenv').config();
const dns = require('dns');
dns.setServers(['8.8.8.8', '1.1.1.1']); // use Google and Cloudflare DNS

// 2. Import the packages we installed with npm.
const express = require('express');   // web server framework
const cors = require('cors');         // lets the React app call this API
const mongoose = require('mongoose'); // talks to MongoDB Atlas

const authRoutes = require('./routes/authRoutes');
const errorHandler = require('./middleware/errorHandler');
const categoryRoutes = require('./routes/categoryRoutes');

const itemRoutes = require('./routes/itemRoutes');
const claimRoutes = require('./routes/claimRoutes');
const statsRoutes = require('./routes/statsRoutes');
// 3. Create the Express app. All routes and middleware attach to it.
const app = express();

// Port the server listens on: from .env, or 5000 if it is missing.
const PORT = process.env.PORT || 5000;

// ------------------------------------------------------------
// 4. Middleware: runs on every request, before the routes
// ------------------------------------------------------------

// Allow requests only from our React app (set in .env as CLIENT_URL).

app.use(cors({ origin: (process.env.CLIENT_URL || '').split(',') }));
// Turn the JSON the frontend sends into a JavaScript object (req.body).
// Without this line, req.body is undefined and register/login fail.
app.use(express.json());

// ------------------------------------------------------------
// 5. Routes
// ------------------------------------------------------------

// Health check: opens in the browser to prove the server is running.
// Render (our host) can also use it to check that the app is alive.
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' });
});

// Auth routes: /api/auth/register and /api/auth/login
app.use('/api/auth', authRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/items', itemRoutes);
app.use('/api/claims', claimRoutes);
app.use('/api/stats', statsRoutes);

// The error handler must come AFTER all routes.
app.use(errorHandler);

// ------------------------------------------------------------
// 6. Connect to MongoDB, THEN start the server
// ------------------------------------------------------------

// mongoose.connect() returns a promise.
mongoose
    .connect(process.env.MONGO_URI)
    .then(() => {
        // Runs only if the database connection worked.
        console.log('MongoDB connected');

        // Start listening for requests only now, so no request
        // arrives while the database is still unavailable.
        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    })
    .catch((err) => {
        // Runs if the connection failed (wrong password, wrong URI...).
        console.log('MongoDB connection error:', err.message);
    });