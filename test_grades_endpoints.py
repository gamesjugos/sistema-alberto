import requests

# Test login
login_url = 'http://localhost:5000/api/login'
login_data = {
    'username': 'admin',
    'password': 'admin123'
}
response = requests.post(login_url, json=login_data)
if response.status_code == 200:
    print('Login successful!')
    login_result = response.json()
    print(f'User: {login_result["user"]["full_name"]}')
else:
    print(f'Login failed: {response.text}')

# Test students endpoint - should return 6 students in 1ro A secundaria
print('\n=== Testing Students by Grade ===')
students_url = 'http://localhost:5000/api/admin/students-by-grade?nivel=secundaria&grade=1ro&section=A'
response = requests.get(students_url)
if response.status_code == 200:
    students = response.json()['students']
    print(f'Students found: {len(students)}')
    for i, student in enumerate(students):
        print(f'{i+1}. {student["nombre_completo"]} ({student["cedula"]})')
else:
    print(f'Error: {response.text}')

# Test subjects endpoint - should return 9 subjects for 1ro secundaria
print('\n=== Testing Subjects ===')
subjects_url = 'http://localhost:5000/api/admin/subjects?nivel=secundaria&grado=1ro'
response = requests.get(subjects_url)
if response.status_code == 200:
    subjects = response.json()['subjects']
    print(f'Subjects found: {len(subjects)}')
    for i, subject in enumerate(subjects[:3]):  # Show first 3 subjects
        print(f'{i+1}. {subject["nombre"]}')
    if len(subjects) > 3:
        print(f'... and {len(subjects) - 3} more')
else:
    print(f'Error: {response.text}')

# Test grades endpoint - should return some grades for first subject
if response.status_code == 200 and subjects:
    print('\n=== Testing Grades for First Subject ===')
    first_subject = subjects[0]
    grades_url = f'http://localhost:5000/api/admin/grades?materia={first_subject["id"]}'
    response = requests.get(grades_url)
    if response.status_code == 200:
        grades = response.json()['grades']
        print(f'Grades found for {first_subject["nombre"]}: {len(grades)}')
        for grade in grades[:3]:  # Show first 3 grades
            print(f'- Student ID: {grade["student_id"]}, Lapso 1: {grade["grade_value"]}')
    else:
        print(f'Error: {response.text}')
