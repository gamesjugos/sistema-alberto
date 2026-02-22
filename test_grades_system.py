import requests
import json

def test_grades_system():
    base_url = "http://localhost:5000/api/admin"
    
    print("Testing Grades Management System...")
    print("=" * 50)
    
    # Test 1: Get subjects for 1st year secondary
    print("\n1. Testing subjects endpoint:")
    subjects_url = f"{base_url}/subjects?nivel=secundaria&grado=1ro"
    try:
        response = requests.get(subjects_url)
        print(f"Status: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print(f"Subjects found: {len(data['subjects'])}")
            
            if data['subjects']:
                # Print first 3 subjects
                for i, subject in enumerate(data['subjects'][:3]):
                    print(f"  {i+1}. {subject['nombre']} ({subject['codigo']})")
                
                if len(data['subjects']) > 3:
                    print(f"  ...and {len(data['subjects']) - 3} more")
    except Exception as e:
        print(f"Error: {e}")
    
    # Test 2: Get students for 1st year secondary
    print("\n2. Testing students-by-grade endpoint:")
    students_url = f"{base_url}/students-by-grade?nivel=secundaria&grade=1ro&section=A"
    try:
        response = requests.get(students_url)
        print(f"Status: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print(f"Students found: {len(data['students'])}")
            
            for i, student in enumerate(data['students']):
                print(f"  {i+1}. {student['nombre_completo']} ({student['cedula']})")
    except Exception as e:
        print(f"Error: {e}")
    
    # Test 3: Get grades for a student and subject
    print("\n3. Testing grades endpoint (no grades yet):")
    # Get first subject and student
    subjects_url = f"{base_url}/subjects?nivel=secundaria&grado=1ro"
    students_url = f"{base_url}/students-by-grade?nivel=secundaria&grade=1ro&section=A"
    
    try:
        subjects_response = requests.get(subjects_url)
        students_response = requests.get(students_url)
        
        if subjects_response.status_code == 200 and students_response.status_code == 200:
            subjects_data = subjects_response.json()
            students_data = students_response.json()
            
            if subjects_data['subjects'] and students_data['students']:
                first_subject = subjects_data['subjects'][0]
                first_student = students_data['students'][0]
                
                grades_url = f"{base_url}/grades?materia={first_subject['id']}"
                grades_response = requests.get(grades_url)
                
                print(f"Status: {grades_response.status_code}")
                if grades_response.status_code == 200:
                    grades_data = grades_response.json()
                    print(f"Grades found: {len(grades_data['grades'])}")
    except Exception as e:
        print(f"Error: {e}")
    
    # Test 4: Save a grade
    print("\n4. Testing save grade endpoint:")
    try:
        subjects_response = requests.get(subjects_url)
        students_response = requests.get(students_url)
        
        if subjects_response.status_code == 200 and students_response.status_code == 200:
            subjects_data = subjects_response.json()
            students_data = students_response.json()
            
            if subjects_data['subjects'] and students_data['students']:
                first_subject = subjects_data['subjects'][0]
                first_student = students_data['students'][0]
                
                save_grade_url = f"{base_url}/grades"
                grade_data = {
                    "grades": [
                        {
                            "student_id": first_student['id'],
                            "subject_id": first_subject['id'],
                            "lapso": 1,
                            "grade_value": 15.5
                        }
                    ]
                }
                
                response = requests.post(
                    save_grade_url,
                    headers={"Content-Type": "application/json"},
                    data=json.dumps(grade_data)
                )
                
                print(f"Status: {response.status_code}")
                if response.status_code == 200:
                    print("Grade saved successfully")
                else:
                    print(f"Error: {response.text}")
    except Exception as e:
        print(f"Error: {e}")
    
    # Test 5: Verify grade was saved
    print("\n5. Verifying grade was saved:")
    try:
        subjects_response = requests.get(subjects_url)
        students_response = requests.get(students_url)
        
        if subjects_response.status_code == 200 and students_response.status_code == 200:
            subjects_data = subjects_response.json()
            students_data = students_response.json()
            
            if subjects_data['subjects'] and students_data['students']:
                first_subject = subjects_data['subjects'][0]
                first_student = students_data['students'][0]
                
                grades_url = f"{base_url}/grades?materia={first_subject['id']}"
                grades_response = requests.get(grades_url)
                
                if grades_response.status_code == 200:
                    grades_data = grades_response.json()
                    print(f"Grades found: {len(grades_data['grades'])}")
                    
                    for grade in grades_data['grades']:
                        print(f"  Student: {first_student['nombre_completo']}")
                        print(f"  Subject: {first_subject['nombre']}")
                        print(f"  Lapso: {grade['lapso']}")
                        print(f"  Grade: {grade['grade_value']}")
    except Exception as e:
        print(f"Error: {e}")
    
    print("\n" + "=" * 50)
    print("All tests completed!")

if __name__ == "__main__":
    test_grades_system()
