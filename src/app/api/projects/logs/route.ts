import { NextResponse } from 'next/server';
import db from '@/lib/db';
import { v4 as uuidv4 } from 'uuid';

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const userId = 'admin-id';
        const projectId = searchParams.get('projectId');
        const date = searchParams.get('date'); // YYYY-MM-DD
        const month = searchParams.get('month'); // YYYY-MM

        let query = 'SELECT pl.*, p.name as project_name FROM project_logs pl JOIN projects p ON pl.project_id = p.id WHERE pl.user_id = ?';
        const params: any[] = [userId];

        if (projectId) {
            query += ' AND pl.project_id = ?';
            params.push(projectId);
        }
        if (date) {
            query += ' AND pl.date = ?';
            params.push(date);
        } else if (month) {
            query += ' AND pl.date LIKE ?';
            params.push(`${month}%`);
        }

        query += ' ORDER BY pl.date DESC, pl.created_at DESC';

        const logs = db.prepare(query).all(...params);
        return NextResponse.json(logs);
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const { projectId, description, hours, date } = await request.json();
        const userId = 'admin-id';
        const id = uuidv4();

        const stmt = db.prepare('INSERT INTO project_logs (id, project_id, user_id, description, hours, date) VALUES (?, ?, ?, ?, ?, ?)');
        stmt.run(id, projectId, userId, description, hours, date);

        return NextResponse.json({ id, projectId, userId, description, hours, date });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
