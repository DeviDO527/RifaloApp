const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

exports.createRaffle = async (req, res) => {
    try {
        const { name, prize, ticket_price, draw_date, draw_method } = req.body;
        
        // Use a transaction since we are creating a raffle and 100 tickets
        const result = await prisma.$transaction(async (tx) => {
            const raffle = await tx.raffle.create({
                data: {
                    user_id: req.userId,
                    name,
                    prize,
                    ticket_price: ticket_price.toString(),
                    draw_date: new Date(draw_date),
                    draw_method
                }
            });

            // Prepare 100 tickets (00 to 99)
            const ticketsData = Array.from({ length: 100 }, (_, i) => ({
                raffle_id: raffle.id,
                number: i
            }));

            await tx.ticket.createMany({
                data: ticketsData
            });

            return raffle;
        });

        res.json({ success: true, raffle: result });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error creating raffle' });
    }
};

exports.getRaffles = async (req, res) => {
    try {
        const raffles = await prisma.raffle.findMany({
            where: { user_id: req.userId },
            orderBy: { created_at: 'desc' }
        });
        res.json(raffles);
    } catch (error) {
        res.status(500).json({ error: 'Error fetching raffles' });
    }
};

exports.getRaffleById = async (req, res) => {
    try {
        const raffle = await prisma.raffle.findUnique({
            where: { id: parseInt(req.params.id) },
            include: { tickets: { orderBy: { number: 'asc' } } }
        });
        if (!raffle || raffle.user_id !== req.userId) {
            return res.status(404).json({ error: 'Not found' });
        }
        res.json(raffle);
    } catch (error) {
        res.status(500).json({ error: 'Error fetching raffle' });
    }
};

exports.deleteRaffle = async (req, res) => {
    try {
        const raffleId = parseInt(req.params.id);
        const raffle = await prisma.raffle.findUnique({ where: { id: raffleId } });
        
        if (!raffle || raffle.user_id !== req.userId) {
            return res.status(404).json({ error: 'Not found' });
        }

        // Delete tickets first then raffle
        await prisma.$transaction([
            prisma.ticket.deleteMany({ where: { raffle_id: raffleId } }),
            prisma.raffle.delete({ where: { id: raffleId } })
        ]);

        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: 'Error deleting raffle' });
    }
};
