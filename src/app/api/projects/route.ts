import { NextResponse } from 'next/server';
import db from '@/lib/db';
import { v4 as uuidv4 } from 'uuid';

export async function GET() {
    try {
        const userId = 'admin-id'; // Simplified for this implementation
        const projects = db.prepare('SELECT * FROM projects WHERE user_id = ? ORDER BY created_at DESC').all(userId);
        return NextResponse.json(projects);
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const { name, description } = await request.json();
        const userId = 'admin-id';
        const id = uuidv4();

        const stmt = db.prepare('INSERT INTO projects (id, user_id, name, description) VALUES (?, ?, ?, ?)');
        stmt.run(id, userId, name, description);

        return NextResponse.json({ id, name, description, status: 'ACTIVE' });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
