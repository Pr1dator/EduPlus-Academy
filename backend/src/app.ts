import express, { Application, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import path from 'path';
import authRoutes from './routes/auth.routes';
import userRoutes from './routes/user.routes';
import levelRoutes from './routes/level.routes';
import chatRoutes from './routes/chat.routes';
import courseRoutes from './routes/course.routes';
import uploadRoutes from './routes/upload.routes';
import packRoutes from './routes/pack.routes';
import adminRoutes from './routes/admin.routes';
import subscriptionRoutes from './routes/subscription.routes';
import placementTestRoutes from './routes/placementTest.routes';
import trainerRoutes from './routes/trainer.routes';
import liveRoutes from './routes/live.routes';
import notificationRoutes from './routes/notification.routes';
import paymentRoutes from './routes/payment.routes';
import quizRoutes from './routes/quiz.routes';
import aiChatRoutes from './routes/aiChat.routes';
import gamificationRoutes from './routes/gamification.routes';
import statsRoutes from './routes/stats.routes';


const app: Application = express();

// Middlewares
app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            ...helmet.contentSecurityPolicy.getDefaultDirectives(),
            "frame-ancestors": ["'self'", "http://localhost:5173"],
            "img-src": ["'self'", "data:", "http://localhost:3000", "https://res.cloudinary.com", "*.cloudinary.com", "*"],
            "media-src": ["'self'", "http://localhost:3000", "https://res.cloudinary.com", "*.cloudinary.com", "*"],
            "frame-src": ["'self'", "http://localhost:3000", "https://www.youtube.com", "https://*.youtube.com", "https://meet.jit.si", "https://8x8.vc", "*"]
        },
    },
    crossOriginResourcePolicy: { policy: "cross-origin" },
    crossOriginEmbedderPolicy: false,
    frameguard: false, // Allow framing to fix "Refused to connect" in PDF viewer
}));
app.use(cors({
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
    credentials: true
}));
app.use(morgan('dev'));

// STRIPE WEBHOOK NEEDS RAW BODY
app.use('/api/payments/webhook', express.raw({ type: 'application/json' }));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files from uploads directory
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/classes', levelRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/packs', packRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/subscriptions', subscriptionRoutes);
app.use('/api/tests', placementTestRoutes);
app.use('/api/trainer', trainerRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/live', liveRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/quizzes', quizRoutes);
app.use('/api/ai-chat', aiChatRoutes);
app.use('/api/gamification', gamificationRoutes);
app.use('/api/stats', statsRoutes);


app.get('/api/health', (req: Request, res: Response) => {
    res.status(200).json({
        status: 'success',
        message: 'Hello from EduPlus API',
        timestamp: new Date().toISOString()
    });
});

// Error handling middleware
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
    console.error(err.stack);
    res.status(500).json({
        status: 'error',
        message: 'Internal Server Error'
    });
});

export default app;
