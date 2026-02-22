from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
import time

def clear_local_storage():
    # Configurar el navegador
    driver = webdriver.Chrome()
    
    try:
        # Ir a la página de login
        driver.get('http://localhost:5000/login.html')
        
        # Limpiar localStorage
        driver.execute_script('localStorage.clear()')
        print('localStorage limpiado correctamente')
        
        # Esperar un momento para ver el resultado
        time.sleep(2)
        
        # Cerrar el navegador
        driver.quit()
        
    except Exception as e:
        print(f'Error: {e}')
        driver.quit()

if __name__ == '__main__':
    clear_local_storage()
