from app import create_app, db
from app.models.grade import Grade
from app.models.student import Student
from app.models.subject import Subject

def add_test_grades():
    app = create_app()
    with app.app_context():
        # Get some students and subjects
        students = Student.query.all()
        subjects = Subject.query.all()
        
        if not students:
            print("No students found. Please create some students first.")
            return
            
        if not subjects:
            print("No subjects found. Please create some subjects first.")
            return
            
        # Add some test grades
        for i, student in enumerate(students[:3]):
            for j, subject in enumerate(subjects[:2]):
                for lapso in range(1, 4):
                    # Create a unique grade for each combination
                    grade = Grade(
                        student_id=student.id,
                        subject_id=subject.id,
                        lapso=lapso,
                        grade_value=10 + i + j  # Random grade between 10-14
                    )
                    db.session.add(grade)
        
        db.session.commit()
        print(f"Added {len(students[:3]) * len(subjects[:2]) * 3} test grades")

if __name__ == "__main__":
    add_test_grades()