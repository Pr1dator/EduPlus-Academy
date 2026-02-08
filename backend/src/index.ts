import 'dotenv/config';
import app from './app';

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`
  🚀 Server is running!
  📡 Port: ${PORT}
  🌍 Mode: ${process.env.NODE_ENV || 'development'}
  🔗 URL: http://localhost:${PORT}
  `);
});
