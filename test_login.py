import requests

# Test login with admin user
url = 'http://localhost:5000/api/login'
data = {
    'username': 'admin',
    'password': 'admin123',
    'user_type': 'admin',
    'remember_me': False
}

try:
    response = requests.post(url, json=data)
    print(f'Status code: {response.status_code}')
    print(f'Response: {response.json()}')
    
    if response.status_code == 200:
        print('Login successful!')
        print(f'User: {response.json()["user"]}')
        print(f'Redirect: {response.json()["redirect"]}')
    else:
        print('Login failed!')
        
except requests.exceptions.RequestException as e:
    print(f'Error: {e}')
