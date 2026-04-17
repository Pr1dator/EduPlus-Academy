import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 465,
    secure: true, // use TLS
    auth: {
        user: process.env.GMAIL_USER,
        pass: process.env.GMAIL_APP_PASSWORD,
    },
});

// Verify connection configuration
transporter.verify((error, success) => {
    if (error) {
        console.error('❌ Email Service Error:', error.message);
    } else {
        console.log('✅ Email Service is ready to send messages');
    }
});

export const sendVerificationEmail = async (to: string, code: string): Promise<void> => {
    const mailOptions = {
        from: `"EduPlus Academy" <${process.env.GMAIL_USER}>`,
        to,
        subject: 'Vérification de votre compte EduPlus',
        html: `
            <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 480px; margin: 0 auto; background: #0d0f14; border-radius: 24px; overflow: hidden; border: 1px solid #1e2433;">
                <div style="background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%); padding: 32px; text-align: center;">
                    <h1 style="color: white; margin: 0; font-size: 28px; font-weight: 900; letter-spacing: -0.5px;">EduPlus Academy</h1>
                    <p style="color: rgba(255,255,255,0.8); margin: 8px 0 0; font-size: 14px;">Vérification de votre adresse email</p>
                </div>
                <div style="padding: 40px 32px; text-align: center;">
                    <p style="color: #94a3b8; font-size: 15px; margin: 0 0 24px; line-height: 1.6;">
                        Utilisez le code ci-dessous pour vérifier votre compte. Ce code expire dans <strong style="color: #f8fafc;">10 minutes</strong>.
                    </p>
                    <div style="background: #1e2433; border-radius: 16px; padding: 24px; margin: 0 auto; display: inline-block; border: 1px solid #2d3548;">
                        <span style="font-size: 36px; font-weight: 900; letter-spacing: 12px; color: #3b82f6; font-family: 'Courier New', monospace;">${code}</span>
                    </div>
                    <p style="color: #64748b; font-size: 12px; margin: 24px 0 0;">
                        Si vous n'avez pas demandé ce code, ignorez cet email.
                    </p>
                </div>
                <div style="background: #0a0c10; padding: 16px 32px; text-align: center; border-top: 1px solid #1e2433;">
                    <p style="color: #475569; font-size: 11px; margin: 0;">© ${new Date().getFullYear()} EduPlus Academy — Tous droits réservés</p>
                </div>
            </div>
        `,
    };

    await transporter.sendMail(mailOptions);
};
