import { NextResponse } from 'next/server';
import db from '@/lib/db';
import { v4 as uuidv4 } from 'uuid';

export async function GET(request: Request) {
    try {
        const goals = db.prepare('SELECT * FROM goals ORDER BY created_at DESC').all();
        return NextResponse.json(goals);
    } catch (error) {
        return NextResponse.json({ error: 'Failed to fetch goals' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const { title, category, target_date, progress } = await request.json();
        const id = uuidv4();
        // For now using a hardcoded admin-id as we are in development
        const user_id = 'admin-id';

        const insert = db.prepare(`
      INSERT INTO goals (id, user_id, title, category, target_date, progress, status)
      VALUES (?, ?, ?, ?, ?, ?, 'PENDING')
    `);

        insert.run(id, user_id, title, category, target_date, progress || 0);

        return NextResponse.json({ id, title, category, target_date, progress });
    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: 'Failed to create goal' }, { status: 500 });
    }
}

export async function PATCH(request: Request) {
    try {
        const { id, progress, status } = await request.json();
        const update = db.prepare('UPDATE goals SET progress = ?, status = ? WHERE id = ?');
        update.run(progress, status, id);
        return NextResponse.json({ success: true });
    } catch (error) {
        return NextResponse.json({ error: 'Failed to update goal' }, { status: 500 });
    }
}
