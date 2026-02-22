================================================================================
        SISTEMA DE GESTIÓN ESCOLAR - COMPLEJO EDUCATIVO FRAY LUCAS DE ZARAGOZA
================================================================================

DESCRIPCIÓN:
Este es un sistema web completo de gestión escolar desarrollado con Flask (backend)
y HTML/CSS/JavaScript (frontend). Incluye paneles de administración, docente y
página pública institucional.

================================================================================
REQUISITOS DEL SISTEMA:
================================================================================

1. Python 3.8 o superior instalado
2. Pip (gestor de paquetes de Python)
3. Navegador web moderno (Chrome, Firefox, Edge, etc.)
4. Conexión a internet (para algunas librerías externas)

================================================================================
INSTALACIÓN Y CONFIGURACIÓN:
================================================================================

PASO 1: Verificar instalación de Python
----------------------------------------
Abre una terminal/consola y ejecuta:
python --version
pip --version

Si no tienes Python instalado, descárgalo desde: https://python.org

PASO 2: Instalar dependencias
-----------------------------
1. Navega a la carpeta del proyecto:
   cd "ruta\a\la\carpeta\INSTITUCION PAGINA WEB R"

2. Instala las dependencias requeridas:
   pip install -r requirements.txt

PASO 3: Configurar la base de datos
-----------------------------------
1. Ejecuta el script de inicialización de la base de datos:
   python init_db.py

   Esto creará:
   - La base de datos SQLite (app.db)
   - Datos de prueba (usuarios, estudiantes, docentes)

================================================================================
EJECUCIÓN DE LA APLICACIÓN:
================================================================================

PASO 1: Iniciar el servidor
--------------------------
Ejecuta el comando:
python run.py

Deberías ver un mensaje como:
* Running on http://127.0.0.1:5000/ (Press CTRL+C to quit)

PASO 2: Acceder a la aplicación
------------------------------
Abre tu navegador web y ve a:
http://127.0.0.1:5000/

================================================================================
USUARIOS DE PRUEBA:
================================================================================

ADMINISTRADOR:
- Usuario: admin
- Contraseña: admin123
- URL: http://127.0.0.1:5000/admin.html

DOCENTE:
- Usuario: docente
- Contraseña: docente123
- URL: http://127.0.0.1:5000/teacher.html

================================================================================
ESTRUCTURA DEL PROYECTO:
================================================================================

INSTITUCION PAGINA WEB R/
├── app/                          # Código backend (Flask)
│   ├── __init__.py              # Inicialización de la aplicación
│   ├── models/                  # Modelos de base de datos
│   │   ├── __init__.py
│   │   ├── user.py             # Modelo de usuarios
│   │   ├── student.py          # Modelo de estudiantes
│   │   ├── teacher.py          # Modelo de docentes
│   │   ├── subject.py          # Modelo de materias
│   │   ├── grade.py            # Modelo de calificaciones
│   │   └── attendance.py       # Modelo de asistencia
│   ├── routes/                  # Rutas/endpoints de la API
│   │   ├── __init__.py
│   │   ├── admin.py            # Rutas del panel administrativo
│   │   └── teacher.py          # Rutas del panel docente
│   └── utils/                   # Utilidades
│       ├── pdf_generator.py    # Generador de PDFs
│       └── validators.py       # Validadores de datos
├── static/                      # Archivos estáticos
│   ├── certificates/           # PDFs de certificados
│   ├── reports/                # PDFs de reportes
│   └── schedules/              # PDFs de horarios
├── admin.css                    # Estilos del panel admin
├── admin.html                   # Página del panel administrativo
├── admin.js                     # JavaScript del panel admin
├── init_db.py                   # Script de inicialización de BD
├── login.css                    # Estilos de la página de login
├── login.html                   # Página de login
├── login.js                     # JavaScript de login
├── logo.jpeg                    # Logo de la institución
├── liceo.jpeg                   # Imagen del colegio
├── pruebas.index.html           # Página principal (pública)
├── requirements.txt             # Dependencias de Python
├── run.py                       # Script para ejecutar la aplicación
├── script.js                    # JavaScript de la página principal
├── styles.css                   # Estilos de la página principal
├── teacher.css                  # Estilos del panel docente
├── teacher.html                 # Página del panel docente
├── teacher.js                   # JavaScript del panel docente
└── README.txt                   # Este archivo

================================================================================
FUNCIONALIDADES DEL SISTEMA:
================================================================================

PÁGINA PÚBLICA (pruebas.index.html):
- Información institucional
- Programas académicos
- Información de contacto
- Enlaces a login

PANEL ADMINISTRATIVO (admin.html):
- Dashboard con estadísticas
- Gestión de estudiantes
- Gestión de docentes
- Gestión de materias
- Gestión de calificaciones
- Generación de constancias
- Gestión de horarios
- Transición de estudiantes
- Reportes (rendimiento, matrícula, asistencia)
- Gestión de recursos
- Comunicación interna
- Backup y restauración
- Notificaciones

PANEL DOCENTE (teacher.html):
- Dashboard personal
- Lista de estudiantes asignados
- Registro de calificaciones
- Visualización de horario
- Control de asistencia

================================================================================
DEPURACIÓN Y SOLUCIÓN DE PROBLEMAS:
================================================================================

PROBLEMA: "ModuleNotFoundError" al ejecutar
SOLUCIÓN: Asegúrate de haber ejecutado: pip install -r requirements.txt

PROBLEMA: Error de puerto ocupado
SOLUCIÓN: Cambia el puerto en run.py o cierra otras aplicaciones

PROBLEMA: No se puede acceder desde otro dispositivo
SOLUCIÓN: Cambia '127.0.0.1' por '0.0.0.0' en run.py

PROBLEMA: Error de base de datos
SOLUCIÓN: Borra app.db y ejecuta python init_db.py nuevamente

================================================================================
DESARROLLADORES:
================================================================================

Asesor metodológico: Ing. Esp. Natali Márquez
Asesor técnico: Ing. Crisbel Moreno

Autores:
- Alberto García C.I: 31.315.192
- Héctor Mayaudón C.I: 27.001.043
- Andris Campos C.I: 28.397.377

================================================================================
DERECHOS DE AUTOR:
================================================================================

© 2025 Complejo Educativo Fray Lucas de Zaragoza
Todos los derechos reservados.

================================================================================
CONTACTO DE SOPORTE:
================================================================================

Para soporte técnico contactar a:
- Email: info@c.eFrayldeZaragoza.edu
- Teléfono: 0412-9904565
- Dirección: Av. P Vuelta Larga, Parroquia La Pica, Maturín, Edo. Monagas

================================================================================
INSTRUCCIONES PARA DESPLIEGUE EN PRODUCCIÓN:
================================================================================

Para desplegar en un servidor de producción:

1. Configurar un servidor web (Apache/Nginx)
2. Usar un servidor WSGI (Gunicorn)
3. Configurar base de datos PostgreSQL/MySQL
4. Configurar variables de entorno
5. Configurar HTTPS/SSL

================================================================================
FIN DEL DOCUMENTO
================================================================================
