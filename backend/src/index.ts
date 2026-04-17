import 'dotenv/config';
import http from 'http';
import app from './app';
import { initSocket } from './socket';
import { ensureAchievementsSeeded } from './lib/gamificationService';

const PORT = process.env.PORT || 5000;

const server = http.createServer(app);

// Initialize Socket.io
initSocket(server);

server.listen(PORT, async () => {
  console.log(`
  🚀 Server and Socket.IO are running!
  📡 Port: ${PORT}
  🌍 Mode: ${process.env.NODE_ENV || 'development'}
  🔗 URL: http://localhost:${PORT}
  `);

  try {
    await ensureAchievementsSeeded();
    console.log('  🏆 Achievements seeded successfully');
  } catch (error) {
    console.error('  ❌ Achievement seeding failed:', error);
  }
});
