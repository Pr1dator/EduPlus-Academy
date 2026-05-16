import { Request, Response } from 'express';
import prisma from '../lib/prisma';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { sendVerificationEmail } from '../lib/emailService';

interface AuthRequest extends Request {
    user?: { userId: number; email: string; role: string };
}

const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
    throw new Error('JWT_SECRET environment variable is required');
}

export const register = async (req: Request, res: Response) => {
    try {
        const { email, password, fullName, role, levelId, selectedPacks, phone, address, studentGoal } = req.body;

        // Check user exists
        const existingUser = await prisma.user.findUnique({
            where: { email },
        });

        if (existingUser) {
            return res.status(400).json({ status: 'error', message: 'L\'utilisateur existe déjà' });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Process Subscriptions
        const subscriptionData = (selectedPacks || []).map((selection: any) => {
            const basePrice = 150;
            const price = selection.type === 'INDIVIDUAL' ? basePrice * 4 : basePrice;
            return {
                packId: parseInt(selection.packId),
                type: (selection.type || 'GROUP') as any, // Cast to any to satisfy Prisma enum
                price,
                status: 'PENDING'
            };
        });

        // Create user with subscriptions and assigned group
        const newUser = await prisma.user.create({
            data: {
                email,
                password: hashedPassword,
                fullName,
                phone,
                address: address || null,
                role: (role || 'STUDENT') as any,
                studentGoal: studentGoal || 'ACADEMIC',
                selectedLevelId: (role === 'STUDENT' && levelId) ? parseInt(levelId) : null,
                subscriptions: role === 'STUDENT' && subscriptionData.length > 0 ? {
                    create: subscriptionData
                } : undefined
            } as any,
            include: {
                subscriptions: {
                    include: {
                        pack: true
                    }
                },
                testResults: true,
                groups: {
                    include: { level: true, pack: true }
                }
            }
        });

        // Generate JWT
        const token = jwt.sign(
            { userId: newUser.id, email: newUser.email, role: newUser.role },
            JWT_SECRET,
            { expiresIn: '24h' }
        );

        // Strip password from response
        const { password: _pw, ...userWithoutPassword } = newUser as Record<string, unknown>;

        // Map level data for student response
        const userJson = userWithoutPassword as any;
        if (newUser.role === 'STUDENT' && newUser.groups && newUser.groups.length > 0) {
            const primaryGroup = newUser.groups[0];
            userJson.levelId = primaryGroup.levelId;
            userJson.level = primaryGroup.level;
        }

        res.status(201).json({
            status: 'success',
            message: 'User created successfully',
            data: {
                user: userJson,
                token,
            },
        });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ status: 'error', message: 'Registration failed' });
    }
};

export const login = async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body;

        // Find user
        const user = await prisma.user.findUnique({
            where: { email },
            include: {
                subscriptions: {
                    include: {
                        pack: true
                    }
                },
                testResults: true,
                groups: {
                    include: { level: true, pack: true }
                },
                specializations: {
                    include: { groups: { include: { pack: true } } }
                }
            }
        });

        if (!user) {
            return res.status(401).json({ status: 'error', message: 'Invalid credentials' });
        }

        if (user.isSuspended) {
            return res.status(403).json({ status: 'error', message: 'Compte suspendu. Veuillez contacter l\'administration.' });
        }

        // Check password
        const isPasswordValid = await bcrypt.compare(password, user.password);

        if (!isPasswordValid) {
            return res.status(401).json({ status: 'error', message: 'Incorrect password' });
        }

        // Generate JWT
        const token = jwt.sign(
            { userId: user.id, email: user.email, role: user.role },
            JWT_SECRET,
            { expiresIn: '24h' }
        );

        // Strip password from response
        const { password: _pw, ...userWithoutPassword } = user as Record<string, unknown>;

        // Map level data for student response
        const userJson = userWithoutPassword as any;
        if (user.role === 'STUDENT' && user.groups && user.groups.length > 0) {
            const primaryGroup = user.groups[0];
            userJson.levelId = primaryGroup.levelId;
            userJson.level = primaryGroup.level;
        }

        res.status(200).json({
            status: 'success',
            message: 'Login successful',
            data: {
                user: userJson,
                token,
            },
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ status: 'error', message: 'Login failed' });
    }
};

// ── Send OTP verification code via Gmail ──────────────────────────
export const sendCode = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user?.userId;
        if (!userId) return res.status(401).json({ status: 'error', message: 'Non authentifié' });

        const user = await prisma.user.findUnique({ where: { id: userId } });
        if (!user) return res.status(404).json({ status: 'error', message: 'Utilisateur introuvable' });
        if (user.isVerified) return res.status(400).json({ status: 'error', message: 'Email déjà vérifié' });

        // Cooldown: don't allow resend if code was sent less than 60s ago
        if (user.codeExpiresAt) {
            const codeCreatedAt = new Date(user.codeExpiresAt.getTime() - 10 * 60 * 1000); // code was created 10min before expiry
            const secondsSinceLastSend = (Date.now() - codeCreatedAt.getTime()) / 1000;
            if (secondsSinceLastSend < 60) {
                return res.status(429).json({ status: 'error', message: 'Veuillez patienter avant de renvoyer un code' });
            }
        }

        // Generate 6-digit OTP
        const code = Math.floor(100000 + Math.random() * 900000).toString();
        const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

        // Store in DB
        await prisma.user.update({
            where: { id: userId },
            data: { verificationCode: code, codeExpiresAt: expiresAt },
        });

        // Send email
        await sendVerificationEmail(user.email, code);

        res.status(200).json({ status: 'success', message: 'Code envoyé à votre email' });
    } catch (error) {
        console.error('Send code error:', error);
        res.status(500).json({ status: 'error', message: 'Erreur lors de l\'envoi du code' });
    }
};

// ── Verify OTP code ──────────────────────────────────────────────
export const verifyCode = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user?.userId;
        const { code } = req.body;

        if (!userId) return res.status(401).json({ status: 'error', message: 'Non authentifié' });
        if (!code) return res.status(400).json({ status: 'error', message: 'Code requis' });

        const user = await prisma.user.findUnique({ where: { id: userId } });
        if (!user) return res.status(404).json({ status: 'error', message: 'Utilisateur introuvable' });
        if (user.isVerified) return res.status(400).json({ status: 'error', message: 'Email déjà vérifié' });

        // Check code validity
        if (!user.verificationCode || !user.codeExpiresAt) {
            return res.status(400).json({ status: 'error', message: 'Aucun code en attente. Demandez un nouveau code.' });
        }

        if (new Date() > user.codeExpiresAt) {
            return res.status(400).json({ status: 'error', message: 'Code expiré. Demandez un nouveau code.' });
        }

        if (user.verificationCode !== code) {
            return res.status(400).json({ status: 'error', message: 'Code incorrect' });
        }

        // Mark as verified and clear code
        await prisma.user.update({
            where: { id: userId },
            data: { isVerified: true, verificationCode: null, codeExpiresAt: null },
        });

        res.status(200).json({ status: 'success', message: 'Email vérifié avec succès' });
    } catch (error) {
        console.error('Verify code error:', error);
        res.status(500).json({ status: 'error', message: 'Erreur lors de la vérification' });
    }
};
