import mysql from 'mysql2/promise';
import bcrypt from 'bcrypt';
import dotenv from 'dotenv';

dotenv.config({ path: '../.env' });

async function fixPassword() {
  try {
    // Generar hash
    const password = 'Admin123!';
    const hash = await bcrypt.hash(password, 10);
    
    console.log('Password:', password);
    console.log('Hash generado:', hash);
    
    // Conectar a MySQL
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'inventario_db',
    });
    
    console.log('Conectado a MySQL');
    
    // Actualizar password
    const [result] = await connection.execute(
      'UPDATE usuarios SET password_hash = ? WHERE id = 1',
      [hash]
    );
    
    console.log('Password actualizado correctamente');
    console.log('Filas afectadas:', result.affectedRows);
    
    await connection.end();
    
    console.log('\n✅ ¡Listo! Ahora puedes hacer login con:');
    console.log('Email: director@inventario.com');
    console.log('Password: Admin123!');
    
  } catch (error) {
    console.error('Error:', error.message);
  }
}

fixPassword();
