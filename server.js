const http = require('http');

const PORT = process.env.PORT || 10000; // Render assigns a random port dynamically
let usersDatabase = []; 

const server = http.createServer((req, res) => {
    // Allows your frontend HTML file to connect safely over the internet
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
        res.writeHead(200);
        res.end();
        return;
    }

    // 1. Route: User Registration
    if (req.url === '/api/auth/register' && req.method === 'POST') {
        let body = '';
        req.on('data', chunk => { body += chunk.toString(); });
        req.on('end', () => {
            const data = JSON.parse(body);
            const userExists = usersDatabase.find(u => u.username === data.username);
            
            if (userExists) {
                res.writeHead(400, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ status: 'fail', message: 'Username taken' }));
            } else {
                usersDatabase.push({ username: data.username, password: data.password, walletBalance: 100 });
                res.writeHead(201, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ status: 'success', message: 'Account registered!' }));
            }
        });
    }

    // 2. Route: User Login
    else if (req.url === '/api/auth/login' && req.method === 'POST') {
        let body = '';
        req.on('data', chunk => { body += chunk.toString(); });
        req.on('end', () => {
            const data = JSON.parse(body);
            const user = usersDatabase.find(u => u.username === data.username && u.password === data.password);
            
            if (user) {
                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ status: 'success', user: { username: user.username, walletBalance: user.walletBalance } }));
            } else {
                res.writeHead(400, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ status: 'fail', message: 'Invalid credentials' }));
            }
        });
    }

    // 3. Route: Place a Game Bet
    else if (req.url === '/api/game/place-bet' && req.method === 'POST') {
        let body = '';
        req.on('data', chunk => { body += chunk.toString(); });
        req.on('end', () => {
            const data = JSON.parse(body); 
            const user = usersDatabase.find(u => u.username === data.username);

            if (!user || user.walletBalance < data.betAmount) {
                res.writeHead(400, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ status: 'fail', message: 'Insufficient balance' }));
                return;
            }

            user.walletBalance -= data.betAmount;
            const options = ['Red', 'Green', 'Big', 'Small'];
            const systemResult = options[Math.floor(Math.random() * options.length)];
            const isWin = data.selectedChoice.toLowerCase() === systemResult.toLowerCase();

            if (isWin) {
                user.walletBalance += (data.betAmount * 2);
            }

            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({
                status: 'success',
                result: isWin ? 'Win' : 'Lose',
                systemResult,
                newBalance: user.walletBalance
            }));
        });
    } else {
        res.writeHead(404);
        res.end();
    }
});

server.listen(PORT, () => {
    console.log(`🚀 JET WIN Server active on port ${PORT}`);
});
