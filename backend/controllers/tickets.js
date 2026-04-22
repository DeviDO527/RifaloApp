const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const { createCanvas, loadImage } = require('@napi-rs/canvas'); // We use napi-rs/canvas for memory drawing

exports.assignTicket = async (req, res) => {
    try {
        const ticketId = parseInt(req.params.id);
        const { buyer_name, buyer_phone } = req.body;

        const ticket = await prisma.ticket.findUnique({ where: { id: ticketId }, include: { raffle: true }});
        if (!ticket) return res.status(404).json({ error: 'Ticket not found' });
        
        // Ensure user owns the raffle
        if (ticket.raffle.user_id !== req.userId) {
            return res.status(403).json({ error: 'Unauthorized' });
        }

        if (ticket.status === 'sold') {
            return res.status(400).json({ error: 'Ticket already sold' });
        }

        const updated = await prisma.ticket.update({
            where: { id: ticketId },
            data: {
                status: 'sold',
                buyer_name,
                buyer_phone,
                assigned_at: new Date()
            }
        });

        res.json({ success: true, ticket: updated });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error assigning ticket' });
    }
};

exports.generateTicketImage = async (req, res) => {
    try {
        const ticketId = parseInt(req.params.id);
        const ticket = await prisma.ticket.findUnique({ where: { id: ticketId }, include: { raffle: true } });
        
        if (!ticket || ticket.status !== 'sold') {
            return res.status(404).json({ error: 'Sold ticket not found' });
        }

        // Generate the ticket image using canvas
        res.setHeader('Content-Type', 'image/png');
        
        // Let's create a stub drawing logic
        // Ideally we would load the 'ticket_bg.png' from assets
        const width = 800;
        const height = 1200;
        const canvas = createCanvas(width, height);
        const ctx = canvas.getContext('2d');

        // Draw background (green with gold trim)
        ctx.fillStyle = '#143d22'; // Dark Forest Green
        ctx.fillRect(0, 0, width, height);

        // Gold border
        ctx.strokeStyle = '#d4af37'; // Metallic Gold
        ctx.lineWidth = 20;
        ctx.strokeRect(10, 10, width - 20, height - 20);

        // Text Styles
        ctx.textAlign = 'center';
        
        ctx.fillStyle = '#d4af37';
        ctx.font = 'bold 80px sans-serif';
        ctx.fillText(ticket.raffle.name, width/2, 200);

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 250px sans-serif';
        const formattedNum = ticket.number.toString().padStart(2, '0');
        ctx.fillText(formattedNum, width/2, 500);

        ctx.fillStyle = '#d4af37';
        ctx.font = '40px sans-serif';
        ctx.fillText(`PREMIO: ${ticket.raffle.prize}`, width/2, 650);

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 50px sans-serif';
        ctx.fillText(`COMPRADOR:`, width/2, 800);
        
        ctx.fillStyle = '#d4af37';
        ctx.font = '50px sans-serif';
        ctx.fillText(`${ticket.buyer_name}`, width/2, 880);

        ctx.fillStyle = '#ffffff';
        ctx.font = '40px sans-serif';
        ctx.fillText(`TEL: ${ticket.buyer_phone}`, width/2, 980);

        // Draw date
        ctx.fillStyle = '#a0a0a0';
        ctx.font = '30px sans-serif';
        const drawDate = new Date(ticket.raffle.draw_date).toLocaleDateString('es-ES');
        ctx.fillText(`SORTEO: ${drawDate}`, width/2, 1100);

        // Stream png buffer directly
        const buffer = canvas.toBuffer('image/png');
        res.send(buffer);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error generating image' });
    }
};

exports.generateDashboardImage = async (req, res) => {
    try {
        const raffleId = parseInt(req.params.id);
        const raffle = await prisma.raffle.findUnique({
            where: { id: raffleId },
            include: { tickets: { orderBy: { number: 'asc' } } }
        });

        if (!raffle) {
            return res.status(404).json({ error: 'Raffle not found' });
        }

        const width = 1080;
        const height = 1200;
        const canvas = createCanvas(width, height);
        const ctx = canvas.getContext('2d');

        // Background
        ctx.fillStyle = '#143d22';
        ctx.fillRect(0, 0, width, height);

        // Title
        ctx.fillStyle = '#d4af37';
        ctx.font = 'bold 60px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`Tablero: ${raffle.name}`, width/2, 80);

        // Subtitle
        ctx.fillStyle = '#ffffff';
        ctx.font = '30px sans-serif';
        ctx.fillText(`Premio: ${raffle.prize} | Valor: $${raffle.ticket_price}`, width/2, 130);

        // Draw 10x10 Grid
        const startX = 40;
        const startY = 180;
        const cellSize = 95;
        const padding = 5;

        raffle.tickets.forEach((ticket, i) => {
            const row = Math.floor(i / 10);
            const col = i % 10;
            
            const x = startX + col * (cellSize + padding);
            const y = startY + row * (cellSize + padding);

            // Fill color
            if (ticket.status === 'sold') {
                ctx.fillStyle = '#a83232'; // Reddish for sold
            } else {
                ctx.fillStyle = '#2db84d'; // Greenish for available
            }
            ctx.fillRect(x, y, cellSize, cellSize);

            // Number
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 40px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            const numStr = ticket.number.toString().padStart(2, '0');
            ctx.fillText(numStr, x + cellSize/2, y + cellSize/2);
        });

        res.setHeader('Content-Type', 'image/png');
        res.send(canvas.toBuffer('image/png'));
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error generating dashboard' });
    }
};
