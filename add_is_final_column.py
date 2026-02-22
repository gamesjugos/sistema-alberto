from app import create_app, db
from app.models.grade import Grade
from sqlalchemy import text

def add_is_final_column():
    app = create_app()
    
    with app.app_context():
        # Check if column exists
        from sqlalchemy import inspect
        
        inspector = inspect(db.engine)
        columns = [col['name'] for col in inspector.get_columns('grades')]
        
        if 'is_final' not in columns:
            print("Adding 'is_final' column to grades table...")
            
            # Add column
            with db.engine.connect() as conn:
                conn.execute(text("ALTER TABLE grades ADD COLUMN is_final BOOLEAN DEFAULT FALSE"))
            db.session.commit()
            print("Column added successfully")
        else:
            print("'is_final' column already exists")
            
        # Verify
        print("\nGrades table columns:")
        for col in inspector.get_columns('grades'):
            print(f"- {col['name']} ({col['type']})")

if __name__ == "__main__":
    add_is_final_column()
