from app import create_app, db
from app.models.subject import Subject

def add_level_column():
    app = create_app()
    
    with app.app_context():
        try:
            # Check if column exists
            inspector = db.inspect(db.engine)
            columns = [col['name'] for col in inspector.get_columns('subjects')]
            
            if 'level' not in columns:
                # Add level column
                from sqlalchemy import text
                with db.engine.connect() as conn:
                    conn.execute(text('ALTER TABLE subjects ADD COLUMN level VARCHAR(20) NOT NULL DEFAULT "secundaria"'))
                    conn.commit()
                print("Column 'level' added to subjects table")
            else:
                print("Column 'level' already exists")
            
            # Initialize level for existing subjects
            subjects = Subject.query.all()
            updated_count = 0
            for subject in subjects:
                if not subject.level or subject.level not in ['primaria', 'secundaria', 'media-tecnica']:
                    # Determine level based on grade
                    grade = subject.grade.lower()
                    
                    if any(g in grade for g in ['1ro', '2do', '3ro', '4to', '5to', '6to']):
                        if any(g in grade for g in ['1er', '2do', '3er', '4to', '5to', '6to']):
                            subject.level = 'primaria'
                        else:
                            subject.level = 'secundaria'
                    else:
                        subject.level = 'secundaria'
                    updated_count += 1
            
            if updated_count > 0:
                db.session.commit()
                print(f"Updated level for {updated_count} subjects")
            else:
                print("No subjects needed level update")
                
        except Exception as e:
            db.session.rollback()
            print(f"Error: {e}")

if __name__ == '__main__':
    add_level_column()