
from app import create_app, db
from sqlalchemy import text
from app.models.student import Student

app = create_app()
with app.app_context():
    # Add missing columns to students table
    try:
        # Add tiene_cedula column with default True
        db.session.execute(text('ALTER TABLE students ADD COLUMN tiene_cedula BOOLEAN DEFAULT 1'))
        # Add codigo_estudiante column with unique constraint
        db.session.execute(text('ALTER TABLE students ADD COLUMN codigo_estudiante VARCHAR(50)'))
        db.session.execute(text('CREATE UNIQUE INDEX IF NOT EXISTS idx_students_codigo_estudiante ON students(codigo_estudiante)'))
        db.session.commit()
        print('Successfully added missing columns to students table')
        
        # Verify the changes
        students = Student.query.all()
        print(f'Number of students: {len(students)}')
        
    except Exception as e:
        print(f'Error: {e}')
        db.session.rollback()
