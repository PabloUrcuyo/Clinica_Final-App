// Simple server test
import express from 'express';

const app = express();
const PORT = 3000;

app.use(express.json());

app.get('/', (req, res) => {
  res.json({ message: 'Simple server is working!' });
});

app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`✅ Simple server running on port ${PORT}`);
});

// Keep alive
setInterval(() => {
  console.log('Server heartbeat:', new Date().toISOString());
}, 30000);