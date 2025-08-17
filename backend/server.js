import express from 'express';
import cors from 'cors';
import http from 'http';
import { WebSocketServer } from 'ws';

const app = express();
const port = 3001;

app.use(cors());
app.use(express.json());

// In-memory "database" for posts
let posts = [
  { id: 1, title: 'Welcome to the Clone!', content: 'This is the very first post. Feel free to create your own!', votes: 10 },
  { id: 2, title: 'What is Proxmox?', content: 'It is a powerful open-source server virtualization platform.', votes: 8 },
  { id: 3, title: 'Tailwind CSS is amazing', content: 'The utility-first approach makes styling so fast and intuitive.', votes: 15 },
];
let nextPostId = 4;

// --- HTTP API for posts ---
app.get('/api/posts', (req, res) => {
  res.json(posts.sort((a, b) => b.votes - a.votes));
});

app.post('/api/posts', (req, res) => {
  const { title, content } = req.body;
  if (!title || !content) {
    return res.status(400).json({ error: 'Title and content are required.' });
  }
  const newPost = { id: nextPostId++, title, content, votes: 1 };
  posts.push(newPost);
  broadcast({ type: 'NEW_POST', payload: newPost });
  res.status(201).json(newPost);
});

// Create an HTTP server
const server = http.createServer(app);

// --- WebSocket for real-time voting ---
const wss = new WebSocketServer({ server });

wss.on('connection', (ws) => {
  console.log('Client connected');
  ws.on('close', () => console.log('Client disconnected'));
  ws.on('message', (message) => {
    const data = JSON.parse(message);
    if (data.type === 'VOTE') {
      const { postId, voteType } = data.payload;
      const post = posts.find(p => p.id === postId);
      if (post) {
        if (voteType === 'UP') post.votes++;
        if (voteType === 'DOWN') post.votes--;
        broadcast({ type: 'VOTE_UPDATE', payload: post });
      }
    }
  });
});

function broadcast(data) {
  wss.clients.forEach((client) => {
    if (client.readyState === 1) { // 1 is WebSocket.OPEN
      client.send(JSON.stringify(data));
    }
  });
}

server.listen(port, () => {
  console.log(`Backend server listening on http://localhost:${port}`);
});
