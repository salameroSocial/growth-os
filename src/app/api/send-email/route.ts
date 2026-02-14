import { NextResponse } from 'next/server';
import db from '@/lib/db';
import nodemailer from 'nodemailer';

export async function POST(request: Request) {
    try {
        const { email, subject, body } = await request.json();

        const transporter = nodemailer.createTransport({
            host: 'smtp.gmail.com',
            port: 587,
            secure: false, // true for 465, false for other ports
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS
            },
            tls: {
                rejectUnauthorized: false // Helps in some restricted environments
            },
            connectionTimeout: 15000,
            greetingTimeout: 15000,
            socketTimeout: 15000
        });

        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: email,
            subject: subject,
            text: body,
            html: `
                <div style="font-family: sans-serif; max-width: 600px; margin: auto; border: 1px solid #eee; padding: 20px;">
                    <h2 style="color: #e11d48;">Tu Menú Semanal de Rendimiento</h2>
                    <p>Hola, aquí tienes tu plan nutricional generado por tu Growth OS.</p>
                    <pre style="background: #f4f4f4; padding: 15px; border-radius: 5px; white-space: pre-wrap;">${body}</pre>
                    <hr />
                    <p style="font-size: 12px; color: #888;">Growth OS v1.1 - Secure & High Performance</p>
                </div>
            `
        };

        await transporter.sendMail(mailOptions);

        // SPEC-LOG-01: Log action in Audit Trail
        const insertLog = db.prepare(`
            INSERT INTO audit_logs (user_id, action, target, status, details)
            VALUES (?, ?, ?, ?, ?)
        `);
        insertLog.run('admin-id', 'EMAIL_SENT_REAL', email, 'SUCCESS', JSON.stringify({ subject }));

        return NextResponse.json({ success: true, message: 'Email sent successfully via Gmail' });
    } catch (error: any) {
        console.error('Email Error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
