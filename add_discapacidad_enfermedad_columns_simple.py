import sqlite3
import os

def add_columns():
    # Obtener la ruta de la base de datos
    db_path = os.path.join(os.path.dirname(__file__), 'instance', 'app.db')
    
    # Conectar a la base de datos
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    
    try:
        # Verificar si las columnas existen
        cursor.execute('PRAGMA table_info(students)')
        columns = [column[1] for column in cursor.fetchall()]
        
        if 'tiene_discapacidad' not in columns:
            cursor.execute('ALTER TABLE students ADD COLUMN tiene_discapacidad INTEGER DEFAULT 0')
            print('Columna tiene_discapacidad agregada')
        
        if 'tipo_discapacidad' not in columns:
            cursor.execute('ALTER TABLE students ADD COLUMN tipo_discapacidad TEXT')
            print('Columna tipo_discapacidad agregada')
        
        if 'tiene_enfermedad' not in columns:
            cursor.execute('ALTER TABLE students ADD COLUMN tiene_enfermedad INTEGER DEFAULT 0')
            print('Columna tiene_enfermedad agregada')
        
        if 'tipo_enfermedad' not in columns:
            cursor.execute('ALTER TABLE students ADD COLUMN tipo_enfermedad TEXT')
            print('Columna tipo_enfermedad agregada')
        
        conn.commit()
        print('Cambios guardados correctamente')
        
    except Exception as e:
        print(f'Error al agregar columnas: {e}')
        conn.rollback()
        
    finally:
        conn.close()

if __name__ == '__main__':
    add_columns()
