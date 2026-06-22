const express = require('express');
const app = express();
const http = require('http').createServer(app);
// CORS liberado para aceitar a conexão vinda da Locaweb
const io = require('socket.io')(http, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});
const path = require('path');

app.use(express.static(path.join(__dirname, 'public')));

io.on('connection', (socket) => {
    console.log('Novo dispositivo ligado:', socket.id);

    socket.on('join-room', (nomeDaSala) => {
        Array.from(socket.rooms).forEach(room => {
            if (room !== socket.id) socket.leave(room);
        });
        socket.join(nomeDaSala);
        console.log(`Usuário ${socket.id} entrou na sala: ${nomeDaSala}`);
        socket.to(nomeDaSala).emit('user-connected', socket.id);
    });

    socket.on('offer', (offer, nomeDaSala) => {
        socket.to(nomeDaSala).emit('offer', offer);
    });

    socket.on('answer', (answer, nomeDaSala) => {
        socket.to(nomeDaSala).emit('answer', answer);
    });

    socket.on('ice-candidate', (candidate, nomeDaSala) => {
        socket.to(nomeDaSala).emit('ice-candidate', candidate);
    });

    socket.on('send-message', (msg, nomeDaSala) => {
        socket.to(nomeDaSala).emit('new-message', msg);
    });

    socket.on('disconnect', () => {
        console.log('Dispositivo desligado:', socket.id);
    });
});

const PORT = process.env.PORT || 3000;
http.listen(PORT, () => {
    console.log(`🚀 Central de Transmissão Online na porta ${PORT}!`);
});