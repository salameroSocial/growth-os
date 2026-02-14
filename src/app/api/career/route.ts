import { NextResponse } from 'next/server';
import db from '@/lib/db';
import { v4 as uuidv4 } from 'uuid';

export async function GET(request: Request) {
    try {
        const milestones = db.prepare('SELECT * FROM career_milestones ORDER BY created_at ASC').all();
        return NextResponse.json(milestones);
    } catch (error) {
        return NextResponse.json({ error: 'Failed to fetch milestones' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const { title, description, status, type } = await request.json();
        const id = uuidv4();
        const user_id = 'admin-id';

        const insert = db.prepare(`
      INSERT INTO career_milestones (id, user_id, title, description, status, type)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

        insert.run(id, user_id, title, description, status || 'PENDING', type || 'MILESTONE');

        return NextResponse.json({ id, title, description, status, type });
    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: 'Failed to create milestone' }, { status: 500 });
    }
}

export async function PATCH(request: Request) {
    try {
        const { id, status, completed_at } = await request.json();
        const update = db.prepare('UPDATE career_milestones SET status = ?, completed_at = ? WHERE id = ?');
        update.run(status, completed_at, id);
        return NextResponse.json({ success: true });
    } catch (error) {
        return NextResponse.json({ error: 'Failed to update milestone' }, { status: 500 });
    }
}
