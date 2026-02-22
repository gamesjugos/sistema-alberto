from app import create_app, db
from app.models.subject import Subject

def list_subjects():
    app = create_app()

    with app.app_context():
        subjects = Subject.query.all()
        print(f"Total de materias: {len(subjects)}")
        for subject in subjects:
            print(f"ID: {subject.id}, Code: {subject.code}, Name: {subject.name}, Grade: {subject.grade}, Active: {subject.is_active}")

if __name__ == '__main__':
    list_subjects()