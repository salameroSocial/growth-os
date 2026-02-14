import { NextResponse } from 'next/server';
import db from '@/lib/db';
import { v4 as uuidv4 } from 'uuid';

export async function GET(request: Request) {
    try {
        const routines = db.prepare('SELECT * FROM routines ORDER BY time ASC').all();
        return NextResponse.json(routines);
    } catch (error) {
        return NextResponse.json({ error: 'Failed to fetch routines' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const { title, time, points } = await request.json();
        const id = uuidv4();
        const user_id = 'admin-id';

        const insert = db.prepare(`
      INSERT INTO routines (id, user_id, title, time, status)
      VALUES (?, ?, ?, ?, 'ACTIVE')
    `);

        insert.run(id, user_id, title, time);

        return NextResponse.json({ id, title, time });
    } catch (error) {
        return NextResponse.json({ error: 'Failed to create routine' }, { status: 500 });
    }
}

export async function DELETE(request: Request) {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    try {
        db.prepare('DELETE FROM routines WHERE id = ?').run(id);
        return NextResponse.json({ success: true });
    } catch (error) {
        return NextResponse.json({ error: 'Failed to delete routine' }, { status: 500 });
    }
}
