import db from '@/lib/db';
import { v4 as uuidv4 } from 'uuid';
import bcrypt from 'bcryptjs';

async function seed() {
    const adminId = uuidv4();
    const hashedPassword = await bcrypt.hash('admin123', 10);

    try {
        const insert = db.prepare('INSERT INTO users (id, email, password, role) VALUES (?, ?, ?, ?)');
        insert.run(adminId, 'admin@growth-os.local', hashedPassword, 'ADMIN');
        console.log('Admin user created: admin@growth-os.local / admin123');
    } catch (error) {
        console.log('Admin user might already exist.');
    }
}

// Note: Running this and then using it in the app.
// I'll need bcryptjs since I used it here.
