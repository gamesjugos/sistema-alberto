from app import create_app, db
from app.models.student import Student

def add_columns():
    app = create_app()
    with app.app_context():
        try:
            # Obtener la conexión y el cursor
            conn = db.engine.connect()
            
            # Verificar si la columna tiene_discapacidad existe
            result = conn.execute('PRAGMA table_info(students)')
            columns = [row[1] for row in result]
            
            if 'tiene_discapacidad' not in columns:
                conn.execute('ALTER TABLE students ADD COLUMN tiene_discapacidad BOOLEAN DEFAULT 0')
                print('Columna tiene_discapacidad agregada')
            
            if 'tipo_discapacidad' not in columns:
                conn.execute('ALTER TABLE students ADD COLUMN tipo_discapacidad TEXT')
                print('Columna tipo_discapacidad agregada')
            
            if 'tiene_enfermedad' not in columns:
                conn.execute('ALTER TABLE students ADD COLUMN tiene_enfermedad BOOLEAN DEFAULT 0')
                print('Columna tiene_enfermedad agregada')
            
            if 'tipo_enfermedad' not in columns:
                conn.execute('ALTER TABLE students ADD COLUMN tipo_enfermedad TEXT')
                print('Columna tipo_enfermedad agregada')
            
            db.session.commit()
            print('Cambios guardados correctamente')
            
        except Exception as e:
            db.session.rollback()
            print(f'Error al agregar columnas: {e}')

if __name__ == '__main__':
    add_columns()
