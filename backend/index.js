const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

// Routes
const authController = require('./controllers/auth');
const rafflesController = require('./controllers/raffles');
const ticketsController = require('./controllers/tickets');

// Auth Routes
app.post('/api/auth/register', authController.register);
app.post('/api/auth/login', authController.login);

// Raffle Routes
app.post('/api/raffles', authController.authenticate, rafflesController.createRaffle);
app.get('/api/raffles', authController.authenticate, rafflesController.getRaffles);
app.get('/api/raffles/:id', authController.authenticate, rafflesController.getRaffleById);
app.delete('/api/raffles/:id', authController.authenticate, rafflesController.deleteRaffle);

// Ticket Routes
app.put('/api/tickets/:id/assign', authController.authenticate, ticketsController.assignTicket);

// Image Generation Routes (open or authenticated depending on use case, here open for easy sharing)
app.get('/api/tickets/:id/image', ticketsController.generateTicketImage);
app.get('/api/raffles/:id/dashboard-image', ticketsController.generateDashboardImage);

// Main Error Handler
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({
        success: false,
        error: 'Something went wrong!',
        details: err.message
    });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
});
