
import sqlite3

def check_database():
    try:
        # Connect to the database
        conn = sqlite3.connect('instance/app.db')
        cursor = conn.cursor()
        
        print("Connected to database successfully!")
        
        # List all tables
        cursor.execute("SELECT name FROM sqlite_master WHERE type='table';")
        tables = cursor.fetchall()
        
        print("\nTables in database:")
        for table in tables:
            print(f" - {table[0]}")
        
        # Check students table if it exists
        if 'students' in [table[0] for table in tables]:
            print("\nStudents table schema:")
            cursor.execute("PRAGMA table_info(students);")
            columns = cursor.fetchall()
            for col in columns:
                print(f"   - {col[1]} ({col[2]})")
            
            # Check if tiene_cedula column exists
            column_names = [col[1] for col in columns]
            if 'tiene_cedula' not in column_names:
                print("\nError: 'tiene_cedula' column not found in students table!")
            else:
                print("\n'tiene_cedula' column exists in students table")
        
        conn.close()
        
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    check_database()
