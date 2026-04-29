// ============================================================
// Practical 10 — PS3: Advanced Express.js Deployment App
// Features:
//   • GET /          → Deployment confirmation
//   • GET /status    → JSON status + environment
//   • GET /info      → App metadata (name, version, author)
//   • Logging middleware (request logger)
//   • 404 error handler for invalid routes
//   • Environment-specific configuration (dev vs production)
//   • Port via env variable
// ============================================================

const express = require('express');
const app = express();

// ─────────────────────────────────────────────
// ENVIRONMENT CONFIGURATION
// ─────────────────────────────────────────────
const PORT     = process.env.PORT     || 3021;
const NODE_ENV = process.env.NODE_ENV || 'production';
const APP_NAME = process.env.APP_NAME || 'Practical 10 — Advanced Deploy App';

// ─────────────────────────────────────────────
// LOGGING MIDDLEWARE
// Tracks: timestamp | method | path | status | response time
// ─────────────────────────────────────────────
app.use((req, res, next) => {
    const start = Date.now();

    // Hook into response finish to log status after it's sent
    res.on('finish', () => {
        const duration = Date.now() - start;
        const timestamp = new Date().toISOString();

        // In production log JSON; in development log colored text
        if (NODE_ENV === 'production') {
            console.log(JSON.stringify({
                timestamp,
                method:   req.method,
                url:      req.originalUrl,
                status:   res.statusCode,
                duration: `${duration}ms`,
                ip:       req.ip
            }));
        } else {
            console.log(`[${timestamp}] ${req.method} ${req.originalUrl} → ${res.statusCode} (${duration}ms)`);
        }
    });

    next();
});

// Parse JSON bodies (useful if extended to accept POST data)
app.use(express.json());

// ─────────────────────────────────────────────
// ENVIRONMENT-SPECIFIC CONFIG (dev vs prod)
// ─────────────────────────────────────────────
const config = {
    development: {
        debug:    true,
        dbHost:   'localhost',
        logLevel: 'verbose'
    },
    production: {
        debug:    false,
        dbHost:   process.env.DB_HOST || 'prod-db-server',
        logLevel: 'error'
    }
};

const currentConfig = config[NODE_ENV] || config.production;

// ─────────────────────────────────────────────
// ROUTE 1: GET /
// ─────────────────────────────────────────────
app.get('/', (req, res) => {
    res.send('Application Deployed Successfully');
});

// ─────────────────────────────────────────────
// ROUTE 2: GET /status
// ─────────────────────────────────────────────
app.get('/status', (req, res) => {
    res.json({
        status:      'running',
        environment: NODE_ENV
    });
});

// ─────────────────────────────────────────────
// ROUTE 3: GET /info  (PS3 addition)
// Returns application details
// ─────────────────────────────────────────────
app.get('/info', (req, res) => {
    res.json({
        name:        APP_NAME,
        version:     '1.0.0',
        author:      'WDD Student — Practical 10',
        environment: NODE_ENV,
        port:        PORT,
        uptime:      `${Math.floor(process.uptime())}s`,
        nodeVersion: process.version,
        platform:    process.platform
    });
});

// ─────────────────────────────────────────────
// ROUTE 4: GET /config  (debug — dev only)
// Shows active environment configuration
// ─────────────────────────────────────────────
app.get('/config', (req, res) => {
    if (!currentConfig.debug) {
        return res.status(403).json({ error: 'Config endpoint disabled in production.' });
    }
    res.json({ environment: NODE_ENV, config: currentConfig });
});

// ─────────────────────────────────────────────
// 404 HANDLER — must be after all valid routes
// ─────────────────────────────────────────────
app.use((req, res) => {
    res.status(404).json({
        error:   'Route not found',
        message: `The path '${req.originalUrl}' does not exist on this server.`,
        status:  404
    });
});

// ─────────────────────────────────────────────
// GLOBAL ERROR HANDLER
// ─────────────────────────────────────────────
app.use((err, req, res, next) => {
    console.error('❌ Unhandled error:', err.message);
    res.status(500).json({
        error:   'Internal server error',
        message: NODE_ENV === 'development' ? err.message : 'Something went wrong.'
    });
});

// ─────────────────────────────────────────────
// START SERVER
// ─────────────────────────────────────────────
app.listen(PORT, () => {
    console.log('='.repeat(50));
    console.log(`✅  PS3 Advanced App running`);
    console.log(`    URL:  http://localhost:${PORT}`);
    console.log(`    Env:  ${NODE_ENV}`);
    console.log(`    Debug: ${currentConfig.debug}`);
    console.log('='.repeat(50));
});
