// ==============================================
// PANEL DE ADMINISTRACIÓN - VERSIÓN COMPLETA Y CORREGIDA
// Complejo Educativo Fray Lucas de Zaragoza
// ==============================================

// ========== CONFIGURACIÓN INICIAL ==========
// Sistema de logging para desarrollo/producción
const Logger = {
    debug: (message, data = null) => {
        if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
            console.log(`[DEBUG] ${message}`, data || '');
        }
    },
    
    info: (message) => {
        console.info(`[INFO] ${message}`);
    },
    
    warn: (message, data = null) => {
        console.warn(`[WARN] ${message}`, data || '');
    },
    
    error: (message, error = null) => {
        console.error(`[ERROR] ${message}`, error || '');
        // En producción, enviar a servicio de monitoreo
    }
};

// Cache de datos para mejorar performance
class DataCache {
    constructor() {
        this.cache = new Map();
        this.ttl = 5 * 60 * 1000; // 5 minutos
    }
    
    set(key, data) {
        this.cache.set(key, {
            data: data,
            timestamp: Date.now()
        });
    }
    
    get(key) {
        const item = this.cache.get(key);
        if (!item) return null;
        
        if (Date.now() - item.timestamp > this.ttl) {
            this.cache.delete(key);
            return null;
        }
        
        return item.data;
    }
    
    clear(key = null) {
        if (key) {
            this.cache.delete(key);
        } else {
            this.cache.clear();
        }
    }
}

// Manager de estados de carga
class LoadingManager {
    show(element, message = 'Cargando...') {
        if (!element) return;
        
        const originalContent = element.innerHTML;
        element.dataset.originalContent = originalContent;
        
        element.innerHTML = `
            <div class="loading-overlay" style="
                display: flex;
                align-items: center;
                justify-content: center;
                padding: 40px;
                min-height: 100px;
                color: #666;
            ">
                <div style="text-align: center;">
                    <i class="fas fa-spinner fa-spin" style="font-size: 24px; margin-bottom: 10px;"></i>
                    <div style="font-size: 14px;">${message}</div>
                </div>
            </div>
        `;
    }
    
    hide(element) {
        if (!element || !element.dataset.originalContent) return;
        
        element.innerHTML = element.dataset.originalContent;
        delete element.dataset.originalContent;
    }
}

// Sistema de notificaciones
class NotificationSystem {
    constructor() {
        this.container = this.createContainer();
    }
    
    createContainer() {
        const container = document.createElement('div');
        container.className = 'notification-container';
        container.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            z-index: 9999;
            max-width: 350px;
        `;
        document.body.appendChild(container);
        return container;
    }
    
    show(message, type = 'info', duration = 5000) {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.style.cssText = `
            background: ${this.getBackgroundColor(type)};
            color: white;
            padding: 15px 20px;
            margin-bottom: 10px;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            display: flex;
            align-items: center;
            animation: slideIn 0.3s ease-out;
            max-width: 350px;
        `;
        
        const icon = this.getIcon(type);
        notification.innerHTML = `
            <i class="fas ${icon}" style="margin-right: 10px; font-size: 18px;"></i>
            <span>${message}</span>
        `;
        
        this.container.appendChild(notification);
        
        // Auto-remover después de la duración
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease-in';
            setTimeout(() => {
                if (notification.parentNode === this.container) {
                    this.container.removeChild(notification);
                }
            }, 300);
        }, duration);
        
        return notification;
    }
    
    getBackgroundColor(type) {
        const colors = {
            success: '#4CAF50',
            error: '#f44336',
            warning: '#ff9800',
            info: '#2196F3'
        };
        return colors[type] || colors.info;
    }
    
    getIcon(type) {
        const icons = {
            success: 'fa-check-circle',
            error: 'fa-exclamation-circle',
            warning: 'fa-exclamation-triangle',
            info: 'fa-info-circle'
        };
        return icons[type] || icons.info;
    }
}

// ========== CLASE PRINCIPAL ADMINPANEL ==========
class AdminPanel {
    constructor() {
        this.currentUser = null;
        this.cache = new DataCache();
        this.loadingManager = new LoadingManager();
        this.notifications = new NotificationSystem();
        this.isInitialized = false;
        this.currentEditIndex = null;
        this.currentStudentEditIndex = null;
        this.currentTeacherEditIndex = null;
        this.currentSubjectEditIndex = null;
        Logger.info('Inicializando panel de administración...');
    }
    
    async initialize() {
        try {
            console.log('=== initialize() ===');
            // Verificar autenticación
            await this.checkAuthentication();
            
            // Configurar UI básica
            this.setupUI();
            
            // Configurar event listeners
            this.setupEventListeners();
            
            // Cargar datos iniciales
            console.log('Cargando datos iniciales...');
            await this.loadInitialData();
            
            this.isInitialized = true;
            Logger.info('Panel de administración inicializado correctamente');
            
            // Auto activate materias section by default
            const materiasNav = document.querySelector('.nav-link[href="#materias"]');
            const materiasSection = document.getElementById('materias');
            
            if (materiasNav && materiasSection) {
                // Remove active from all
                document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
                document.querySelectorAll('.content-section').forEach(s => s.classList.remove('active'));
                
                // Add active to materias
                materiasNav.classList.add('active');
                materiasSection.classList.add('active');
                
                // Load section data
                console.log('Cargando datos de la sección de materias...');
                await this.loadSectionData('materias');
            }
            
        } catch (error) {
            Logger.error('Error crítico al inicializar:', error);
            this.handleInitializationError(error);
        }
    }
    
    autoLoadGrades() {
        setTimeout(() => {
            // Seleccionar nivel
            const nivelSelect = document.getElementById('notasNivel');
            if (nivelSelect) {
                nivelSelect.value = 'secundaria';
                nivelSelect.dispatchEvent(new Event('change'));
                
                // Esperar a que se carguen los grados
                setTimeout(() => {
                    const gradoSelect = document.getElementById('notasGrado');
                    if (gradoSelect && gradoSelect.options.length > 1) {
                        gradoSelect.value = gradoSelect.options[1].value;
                        
                        // Esperar a que se carguen las materias
                        setTimeout(() => {
                            const materiaSelect = document.getElementById('notasMateria');
                            if (materiaSelect && materiaSelect.options.length > 1) {
                                materiaSelect.value = materiaSelect.options[1].value;
                                
                                const seccionSelect = document.getElementById('notasSeccion');
                                if (seccionSelect) {
                                    seccionSelect.value = 'A';
                                }
                                
                                const lapsoSelect = document.getElementById('notasLapso');
                                if (lapsoSelect) {
                                    lapsoSelect.value = '1';
                                }
                                
                                // Clic en el botón de cargar notas
                                const loadBtn = document.getElementById('loadGradesBtn');
                                if (loadBtn) {
                                    loadBtn.click();
                                    Logger.debug('Auto loaded grades');
                                }
                            }
                        }, 300);
                    }
                }, 300);
            }
        }, 500);
    }
    
    async checkAuthentication() {
        this.currentUser = JSON.parse(localStorage.getItem('currentUser'));
        
        if (!this.currentUser) {
            Logger.warn('Usuario no autenticado, redirigiendo...');
            window.location.href = 'pruebas.index.html';
            throw new Error('Usuario no autenticado');
        }
        
        if (this.currentUser.user_type !== 'admin') {
            this.notifications.show('No tienes permisos para acceder a esta página', 'error');
            setTimeout(() => {
                window.location.href = 'pruebas.index.html';
            }, 2000);
            throw new Error('Permisos insuficientes');
        }
        
        Logger.debug('Usuario autenticado:', this.currentUser.name);
    }
    
    setupUI() {
        // Mostrar nombre del usuario
        const adminNameElement = document.getElementById('adminName');
        if (adminNameElement) {
            adminNameElement.textContent = this.currentUser.name || 'Administrador';
        }
        
        // Configurar navegación
        this.setupNavigation();
        
        // Configurar modales
        this.setupModals();
        
        // Configurar campos condicionales
        this.setupConditionalFields();
        
        // Configurar capitalización automática
        this.setupAutoCapitalization();
    }
    
    // Función para capitalizar la primera letra de cada palabra (para nombres)
    capitalizeWords(str) {
        if (!str) return '';
        return str.toLowerCase().replace(/(?:^|\s)\S/g, (match) => match.toUpperCase());
    }
    
    // Función para capitalizar solo la primera letra (para campos generales)
    // Calcular edad a partir de fecha de nacimiento
    calculateAge(birthDate) {
        const today = new Date();
        const birth = new Date(birthDate);
        let age = today.getFullYear() - birth.getFullYear();
        const monthDiff = today.getMonth() - birth.getMonth();
        
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
            age--;
        }
        
        return age;
    }

    capitalizeFirst(str) {
        if (!str) return '';
        return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
    }
    
    // Configurar capitalización automática en campos de texto
    setupAutoCapitalization() {
        // Campos que deben capitalizar cada palabra (nombres)
        const nameFields = [
            'modalNombre',           // Nombre del estudiante
            'modalRepresentante',    // Nombre del representante
            'modalLugarNacimiento',  // Lugar de nacimiento
            'teacherNombre',         // Nombre del docente
            'teacherEspecialidad',   // Especialidad del docente
            'subjectNombre'          // Nombre de la materia
        ];
        
        // Campos que deben capitalizar solo la primera letra
        const firstCapFields = [
            'modalDireccion',        // Dirección
            'modalObservacionesSalud', // Observaciones de salud
            'modalTipoDiscapacidad', // Tipo de discapacidad
            'modalTipoEnfermedad',   // Tipo de enfermedad
            'teacherDireccion',      // Dirección del docente
            'subjectDescripcion',    // Descripción de la materia
            'subjectCodigo'          // Código de la materia
        ];
        
        // Aplicar capitalización de palabras a campos de nombres
        nameFields.forEach(fieldId => {
            const field = document.getElementById(fieldId);
            if (field) {
                field.addEventListener('blur', (e) => {
                    e.target.value = this.capitalizeWords(e.target.value);
                });
                // También aplicar mientras escribe para mejor experiencia
                field.addEventListener('input', (e) => {
                    const cursorPos = e.target.selectionStart;
                    const originalLength = e.target.value.length;
                    e.target.value = this.capitalizeWords(e.target.value);
                    // Mantener posición del cursor
                    const newLength = e.target.value.length;
                    e.target.setSelectionRange(cursorPos + (newLength - originalLength), cursorPos + (newLength - originalLength));
                });
            }
        });
        
        // Aplicar capitalización de primera letra a campos generales
        firstCapFields.forEach(fieldId => {
            const field = document.getElementById(fieldId);
            if (field) {
                field.addEventListener('blur', (e) => {
                    if (e.target.value.length > 0) {
                        e.target.value = e.target.value.charAt(0).toUpperCase() + e.target.value.slice(1);
                    }
                });
            }
        });
        
        Logger.debug('Capitalización automática configurada');
    }
    
    setupConditionalFields() {
        // Lógica para discapacidad
        const discapacidadSelect = document.getElementById('modalDiscapacidad');
        const tipoDiscapacidadInput = document.getElementById('modalTipoDiscapacidad');
        
        if (discapacidadSelect && tipoDiscapacidadInput) {
            discapacidadSelect.addEventListener('change', function() {
                tipoDiscapacidadInput.disabled = this.value !== 'Sí';
                if (this.value !== 'Sí') {
                    tipoDiscapacidadInput.value = '';
                }
            });
            
            // Inicializar estado
            tipoDiscapacidadInput.disabled = discapacidadSelect.value !== 'Sí';
        }
        
        // Lógica para enfermedad
        const enfermedadSelect = document.getElementById('modalEnfermedad');
        const tipoEnfermedadInput = document.getElementById('modalTipoEnfermedad');
        
        if (enfermedadSelect && tipoEnfermedadInput) {
            enfermedadSelect.addEventListener('change', function() {
                tipoEnfermedadInput.disabled = this.value !== 'Sí';
                if (this.value !== 'Sí') {
                    tipoEnfermedadInput.value = '';
                }
            });
            
            // Inicializar estado
            tipoEnfermedadInput.disabled = enfermedadSelect.value !== 'Sí';
        }
        
        // Lógica para nivel educativo
        const nivelSelect = document.getElementById('modalNivel');
        if (nivelSelect) {
            nivelSelect.addEventListener('change', () => this.actualizarGradosYSecciones());
        }
    }
    
    actualizarGradosYSecciones() {
        const nivel = document.getElementById('modalNivel')?.value;
        const gradoSelect = document.getElementById('modalGrado');
        const seccionSelect = document.getElementById('modalSeccion');
        const seccionRow = document.getElementById('seccionRow');
        
        if (!gradoSelect || !seccionSelect || !seccionRow) return;
        
        // Limpiar opciones actuales
        gradoSelect.innerHTML = '<option value="">Seleccionar</option>';
        seccionSelect.innerHTML = '<option value="">Seleccionar</option>';
        
        if (nivel === 'preescolar') {
            // Grados de preescolar
            const gradosPreescolar = [
                'Nivel 2',
                'Nivel 3'
            ];
            
            gradosPreescolar.forEach(grado => {
                const option = document.createElement('option');
                option.value = grado.toLowerCase().replace(' ', '-');
                option.textContent = grado;
                gradoSelect.appendChild(option);
            });
            
            // Preescolar solo tiene una sección (no mostrar selección)
            seccionRow.style.display = 'none';
            seccionSelect.value = 'unica';
            seccionSelect.required = false;
            
        } else if (nivel === 'primaria') {
            // Grados de primaria (1ro a 6to)
            const gradosPrimaria = [
                '1er Grado',
                '2do Grado', 
                '3er Grado',
                '4to Grado',
                '5to Grado',
                '6to Grado'
            ];
            
            gradosPrimaria.forEach(grado => {
                const option = document.createElement('option');
                option.value = grado.toLowerCase().replace(' ', '-');
                option.textContent = grado;
                gradoSelect.appendChild(option);
            });
            
            // Primaria solo tiene una sección (no mostrar selección)
            seccionRow.style.display = 'none';
            seccionSelect.value = 'unica';
            seccionSelect.required = false;
            
         } else if (nivel === 'secundaria') {
              // Años de secundaria (1ro a 5to)
              const gradosSecundaria = [
                  '1er Año',
                  '2do Año',
                  '3er Año',
                  '4to Año',
                  '5to Año'
              ];
            
            gradosSecundaria.forEach(grado => {
                const option = document.createElement('option');
                option.value = grado.toLowerCase().replace(' ', '-');
                option.textContent = grado;
                gradoSelect.appendChild(option);
            });
            
            // Secundaria tiene secciones A, B, C
            seccionRow.style.display = 'flex';
            seccionSelect.innerHTML = '<option value="">Seleccionar</option>';
            
            const secciones = ['A', 'B', 'C'];
            secciones.forEach(seccion => {
                const option = document.createElement('option');
                option.value = seccion;
                option.textContent = `Sección ${seccion}`;
                seccionSelect.appendChild(option);
            });
            
            seccionSelect.required = true;
         } else if (nivel === 'basica') {
             // Grados de Básica (1ro a 6to)
             const gradosBasica = [
                 '1er Grado',
                 '2do Grado', 
                 '3er Grado',
                 '4to Grado',
                 '5to Grado',
                 '6to Grado'
             ];
             
             gradosBasica.forEach(grado => {
                 const option = document.createElement('option');
                 option.value = grado.toLowerCase().replace(' ', '-');
                 option.textContent = grado;
                 gradoSelect.appendChild(option);
             });
             
             // Básica solo tiene una sección (no mostrar selección)
             seccionRow.style.display = 'none';
             seccionSelect.value = 'unica';
             seccionSelect.required = false;
         } else if (nivel === 'basica') {
             // Grados de Básica (1ro a 6to)
             const gradosBasica = [
                 '1er Grado',
                 '2do Grado', 
                 '3er Grado',
                 '4to Grado',
                 '5to Grado',
                 '6to Grado'
             ];
             
             gradosBasica.forEach(grado => {
                 const option = document.createElement('option');
                 option.value = grado.toLowerCase().replace(' ', '-');
                 option.textContent = grado;
                 gradoSelect.appendChild(option);
             });
             
             // Básica solo tiene una sección (no mostrar selección)
             seccionRow.style.display = 'none';
             seccionSelect.value = 'unica';
             seccionSelect.required = false;
         } else if (nivel === 'media-tecnica') {
             // Años de Media Técnica (1er Año y 2do Año)
             const gradosMediaTecnica = [
                 '1er Año',
                 '2do Año'
             ];
             
             gradosMediaTecnica.forEach(grado => {
                 const option = document.createElement('option');
                 option.value = grado.toLowerCase().replace(' ', '-');
                 option.textContent = grado;
                 gradoSelect.appendChild(option);
             });
             
             // Media Técnica tiene secciones A, B, C
             seccionRow.style.display = 'flex';
             seccionSelect.innerHTML = '<option value="">Seleccionar</option>';
             
             const secciones = ['A', 'B', 'C'];
             secciones.forEach(seccion => {
                 const option = document.createElement('option');
                 option.value = seccion;
                 option.textContent = `Sección ${seccion}`;
                 seccionSelect.appendChild(option);
             });
             
             seccionSelect.required = true;
         } else {
            // Nivel no seleccionado
            seccionRow.style.display = 'flex';
            seccionSelect.required = true;
        }
        
        // Habilitar o deshabilitar selectores
        gradoSelect.disabled = !nivel;
         seccionSelect.disabled = !nivel || nivel === 'preescolar' || nivel === 'primaria' || nivel === 'basica';
    }

    actualizarGradosNotas() {
        const nivel = document.getElementById('notasNivel')?.value;
        const gradoSelect = document.getElementById('notasGrado');
        const seccionSelect = document.getElementById('notasSeccion');

        if (!gradoSelect || !seccionSelect) return;

        // Limpiar opciones actuales
        gradoSelect.innerHTML = '<option value="">Seleccionar Grado</option>';
        seccionSelect.innerHTML = '<option value="">Seleccionar Sección</option>';

        if (nivel === 'preescolar') {
            // Grados de preescolar
            const gradosPreescolar = [
                'Nivel 2',
                'Nivel 3'
            ];

            gradosPreescolar.forEach(grado => {
                const option = document.createElement('option');
                option.value = grado.toLowerCase().replace(' ', '-');
                option.textContent = grado;
                gradoSelect.appendChild(option);
            });

            // Ocultar sección para preescolar
            seccionSelect.style.display = 'none';

        } else if (nivel === 'primaria') {
            // Grados de primaria (1ro a 6to)
            const gradosPrimaria = [
                '1er Grado',
                '2do Grado',
                '3er Grado',
                '4to Grado',
                '5to Grado',
                '6to Grado'
            ];

            gradosPrimaria.forEach(grado => {
                const option = document.createElement('option');
                option.value = grado.toLowerCase().replace(' ', '-');
                option.textContent = grado;
                gradoSelect.appendChild(option);
            });

            // Ocultar sección para primaria
            seccionSelect.style.display = 'none';

          } else if (nivel === 'secundaria') {
               // Años de secundaria (1ro a 5to)
               const gradosSecundaria = [
                   '1er Año',
                   '2do Año',
                   '3er Año',
                   '4to Año',
                   '5to Año'
               ];
  
              gradosSecundaria.forEach(grado => {
                  const option = document.createElement('option');
                  option.value = grado.toLowerCase().replace(' ', '-');
                  option.textContent = grado;
                  gradoSelect.appendChild(option);
              });
  
              // Mostrar sección para secundaria
              seccionSelect.style.display = 'block';
  
              // Secciones para secundaria: A, B, C
              const seccionesSecundaria = ['A', 'B', 'C'];
              seccionesSecundaria.forEach(seccion => {
                  const option = document.createElement('option');
                  option.value = seccion;
                  option.textContent = `Sección ${seccion}`;
                  seccionSelect.appendChild(option);
              });
  
          } else if (nivel === 'basica') {
              // Grados de Básica (1ro a 6to)
              const gradosBasica = [
                  '1er Grado',
                  '2do Grado', 
                  '3er Grado',
                  '4to Grado',
                  '5to Grado',
                  '6to Grado'
              ];
              
              gradosBasica.forEach(grado => {
                  const option = document.createElement('option');
                  option.value = grado.toLowerCase().replace(' ', '-');
                  option.textContent = grado;
                  gradoSelect.appendChild(option);
              });
              
              // Ocultar sección para básica
              seccionSelect.style.display = 'none';
          } else if (nivel === 'media-tecnica') {
             // Años de Media Técnica (1er Año y 2do Año)
             const gradosMediaTecnica = [
                 '1er Año',
                 '2do Año'
             ];
 
             gradosMediaTecnica.forEach(grado => {
                 const option = document.createElement('option');
                 option.value = grado.toLowerCase().replace(' ', '-');
                 option.textContent = grado;
                 gradoSelect.appendChild(option);
             });
 
             // Mostrar sección para Media Técnica
             seccionSelect.style.display = 'block';
 
             // Secciones para Media Técnica: A, B, C
             const seccionesMediaTecnica = ['A', 'B', 'C'];
             seccionesMediaTecnica.forEach(seccion => {
                 const option = document.createElement('option');
                 option.value = seccion;
                 option.textContent = `Sección ${seccion}`;
                 seccionSelect.appendChild(option);
             });
 
         } else {
            // Nivel no seleccionado
            gradoSelect.innerHTML = '<option value="">Primero seleccione nivel</option>';
            seccionSelect.style.display = 'block';
            seccionSelect.innerHTML = '<option value="">Primero seleccione nivel</option>';
        }
    }

    setupNavigation() {
        const navLinks = document.querySelectorAll('.nav-link');
        const contentSections = document.querySelectorAll('.content-section');
        
        navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                
                console.log('Navigation link clicked:', e.target);
                
                // Remover clase active de todos los enlaces
                navLinks.forEach(l => l.classList.remove('active'));
                
                // Agregar clase active al enlace clickeado
                link.classList.add('active');
                
                // Ocultar todas las secciones
                contentSections.forEach(section => section.classList.remove('active'));
                
                // Mostrar la sección correspondiente
                const targetId = link.getAttribute('href').substring(1);
                const targetSection = document.getElementById(targetId);
                if (targetSection) {
                    targetSection.classList.add('active');
                    console.log('Section shown:', targetId);
                    
                    // Cargar datos específicos de la sección si es necesario
                    this.loadSectionData(targetId);
                } else {
                    console.log('Section not found:', targetId);
                }
            });
        });
        
        // Configurar botón de cargar notas
        const loadGradesBtn = document.getElementById('loadGradesBtn');
        if (loadGradesBtn) {
            loadGradesBtn.addEventListener('click', () => this.loadStudentsForGrades());
        }
        
        // Configurar botón de guardar todas las notas
        const saveAllGradesBtn = document.getElementById('saveAllGradesBtn');
        if (saveAllGradesBtn) {
            saveAllGradesBtn.addEventListener('click', () => this.saveAllGrades());
        }
        
        // Add debug logs to verify DOM structure
        console.log('Navigation links found:', navLinks.length);
        console.log('Content sections found:', contentSections.length);
        const gradesSection = document.getElementById('notas');
        console.log('Grades section:', gradesSection);
        const gradesNavLink = document.querySelector('.nav-link[href="#notas"]');
        console.log('Grades nav link:', gradesNavLink);
    }
    
     async loadSectionData(sectionId) {
        Logger.debug(`Cargando datos para sección: ${sectionId}`);
        
        switch(sectionId) {
            case 'dashboard':
                await this.loadDashboardStats();
                break;
            case 'estudiantes':
                await this.loadStudents();
                break;
            case 'docentes':
                await this.loadTeachers();
                break;
            case 'materias':
                Logger.debug('Sección de materias activada, cargando materias...');
                await this.loadSubjects();
                break;
            case 'horarios':
                await this.loadTeachersForSelect('teacherSelect');
                break;
            case 'notas':
                // No need to load subjects here, they are loaded on grade selection
                break;
        }
    }

    async loadSubjectsForGrade() {
        Logger.debug('Cargando materias para el grado seleccionado');
        
        const nivel = document.getElementById('notasNivel').value;
        const grado = document.getElementById('notasGrado').value;
        const subjectSelect = document.getElementById('notasMateria');
        
        if (!nivel || !grado || !subjectSelect) {
            subjectSelect.innerHTML = '<option value="">Primero seleccione grado</option>';
            return;
        }

        try {
            const params = new URLSearchParams({
                nivel,
                grado
            });
            
            const response = await fetch(`/api/admin/subjects?${params}`);
            const data = await response.json();
            
            subjectSelect.innerHTML = '<option value="">Seleccionar Materia</option>';
            
            data.subjects.forEach(subject => {
                const option = document.createElement('option');
                option.value = subject.id;
                option.textContent = subject.nombre;
                subjectSelect.appendChild(option);
            });
            
            Logger.debug(`Materias cargadas: ${data.subjects.length}`);
        } catch (error) {
            Logger.error('Error al cargar materias:', error);
            this.notifications.show('error', 'No se pudieron cargar las materias');
        }
    }

    async loadStudentsForGrades() {
        Logger.debug('Cargando estudiantes para notas');
        
        const nivel = document.getElementById('notasNivel').value;
        const grado = document.getElementById('notasGrado').value;
        const seccion = document.getElementById('notasSeccion').value;
        const materiaId = document.getElementById('notasMateria').value;
        
        if (!nivel || !grado || !seccion || !materiaId) {
            this.notifications.show('warning', 'Por favor seleccione nivel, grado, sección y materia');
            return;
        }

        const container = document.getElementById('gradesContainer');
        const tbody = document.getElementById('gradesStudentsBody');
        
        try {
            // Cargar estudiantes
            const params = new URLSearchParams({
                nivel,
                grade: grado,
                section: seccion
            });
            
            const response = await fetch(`/api/admin/students-by-grade?${params}`);
            const studentsData = await response.json();
            const students = studentsData.students;
            
            if (students.length === 0) {
                this.notifications.show('info', 'No hay estudiantes en este grado y sección');
                container.style.display = 'none';
                return;
            }
            
            // Cargar notas existentes para la materia seleccionada
            const gradesParams = new URLSearchParams({
                nivel,
                grade: grado,
                section: seccion,
                materia: materiaId
            });
            const gradesResponse = await fetch(`/api/admin/grades?${gradesParams}`);
            const gradesData = await gradesResponse.json();
            
            // Crear tabla
            tbody.innerHTML = '';
            students.forEach((student, index) => {
                const row = document.createElement('tr');
                
                // Obtener notas del estudiante para la materia seleccionada
                const studentGrades = gradesData.grades.filter(g => g.student_id === student.id && g.subject_id == materiaId);
                
                row.innerHTML = `
                    <td>${index + 1}</td>
                    <td>
                        <div class="student-info">
                            <strong>${student.nombre_completo}</strong><br>
                            <small>${student.cedula || student.codigo}</small>
                        </div>
                    </td>
                    <td>${student.cedula || '-'}</td>
                    <td>
                        <input type="number" class="grade-input" 
                               data-student="${student.id}" 
                               data-materia="${materiaId}" 
                               data-lapso="1"
                               min="0" max="20" step="0.1"
                               value="${this.getGradeValue(studentGrades, 1)}">
                    </td>
                    <td>
                        <input type="number" class="grade-input" 
                               data-student="${student.id}" 
                               data-materia="${materiaId}" 
                               data-lapso="2"
                               min="0" max="20" step="0.1"
                               value="${this.getGradeValue(studentGrades, 2)}">
                    </td>
                    <td>
                        <input type="number" class="grade-input" 
                               data-student="${student.id}" 
                               data-materia="${materiaId}" 
                               data-lapso="3"
                               min="0" max="20" step="0.1"
                               value="${this.getGradeValue(studentGrades, 3)}">
                    </td>
                    <td class="promedio">
                        ${this.calculatePromedio(studentGrades).toFixed(1)}
                    </td>
                    <td>${this.getStudentStatus(studentGrades)}</td>
                    <td>
                        <button class="btn btn-sm btn-primary save-grade-btn" 
                                data-student="${student.id}"
                                data-materia="${materiaId}">
                            <i class="fas fa-save"></i> Guardar
                        </button>
                    </td>
                `;
                
                tbody.appendChild(row);
            });
            
            // Actualizar el título de la tabla
            this.updateGradesTableTitle(nivel, grado, seccion, materiaId);
            
            // Mostrar container
            container.style.display = 'block';
            
            // Asignar eventos a inputs
            this.setupGradeInputListeners();
            
            Logger.debug(`Estudiantes cargados: ${students.length}`);
        } catch (error) {
            Logger.error('Error al cargar estudiantes:', error);
            this.notifications.show('error', 'No se pudieron cargar los estudiantes');
        }
    }
    
    updateGradesTableTitle(nivel, grado, seccion, materiaId) {
        const gradeSectionSpan = document.getElementById('selectedGradeSection');
        const subjectSpan = document.getElementById('selectedSubject');
        
        if (gradeSectionSpan) {
            const nivelStr = nivel.charAt(0).toUpperCase() + nivel.slice(1);
            const gradoStr = grado.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
            gradeSectionSpan.textContent = `${nivelStr} - ${gradoStr} - Sección ${seccion}`;
        }
        
        if (subjectSpan) {
            // Cargar nombre de la materia
            this.loadSubjectName(materiaId, subjectSpan);
        }
    }
    
    async loadSubjectName(subjectId, element) {
        try {
            const response = await fetch(`/api/admin/subjects`);
            const data = await response.json();
            const subject = data.subjects.find(s => s.id == subjectId);
            element.textContent = subject ? subject.nombre : 'Materia';
        } catch (error) {
            Logger.error('Error al cargar nombre de la materia:', error);
            element.textContent = 'Materia';
        }
    }
    
    getStudentStatus(grades) {
        const promedio = this.calculatePromedio(grades);
        if (promedio >= 10) {
            return '<span class="status-approved">Aprobado</span>';
        } else {
            return '<span class="status-failed">Reprobado</span>';
        }
    }

    getGradeValue(grades, lapso) {
        const grade = grades.find(g => g.lapso === lapso);
        return grade ? grade.grade_value : '';
    }

    calculatePromedio(grades) {
        const validGrades = grades.filter(g => g.grade_value && g.grade_value >= 0 && g.grade_value <= 20);
        if (validGrades.length === 0) return 0;
        
        const sum = validGrades.reduce((acc, grade) => acc + grade.grade_value, 0);
        return sum / validGrades.length;
    }

    setupGradeInputListeners() {
        // Eventos para inputs de notas
        document.querySelectorAll('.grade-input').forEach(input => {
            input.addEventListener('input', (e) => {
                this.updatePromedio(e.target);
            });
        });
        
        // Eventos para botones de guardar
        document.querySelectorAll('.save-grade-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.saveStudentGrades(e.target);
            });
        });
    }

    updatePromedio(input) {
        const studentId = input.dataset.student;
        const materiaId = input.dataset.materia;
        
        // Recalcular promedio para el estudiante en la materia
        const row = input.closest('tr');
        const promedioCell = row.querySelector('.promedio');
        if (promedioCell) {
            const inputs = row.querySelectorAll('.grade-input');
            const grades = [];
            
            inputs.forEach(input => {
                const value = parseFloat(input.value);
                if (!isNaN(value) && value >= 0 && value <= 20) {
                    grades.push({ grade_value: value });
                }
            });
            
            const promedio = this.calculatePromedio(grades);
            promedioCell.textContent = promedio.toFixed(1);
            
            // Actualizar estado de aprobación/reprobación
            const statusCell = row.querySelector('.status');
            if (statusCell) {
                statusCell.innerHTML = promedio >= 10 
                    ? '<span class="status-approved">Aprobado</span>' 
                    : '<span class="status-failed">Reprobado</span>';
            }
        }
        
        // Recalcular resumen general
        this.calculateGradeSummary();
    }

    async saveStudentGrades(button) {
        const studentId = button.dataset.student;
        const materiaId = button.dataset.materia;
        const row = button.closest('tr');
        const inputs = row.querySelectorAll('.grade-input');
        
        const grades = [];
        inputs.forEach(input => {
            const lapso = parseInt(input.dataset.lapso);
            const value = parseFloat(input.value);
            
            if (!isNaN(value) && value >= 0 && value <= 20) {
                grades.push({
                    student_id: parseInt(studentId),
                    subject_id: parseInt(materiaId),
                    lapso: lapso,
                    grade_value: value
                });
            }
        });
        
        try {
            const response = await fetch('/api/admin/grades', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ grades })
            });
            
            if (response.ok) {
                this.notifications.show('success', 'Notas guardadas correctamente');
                button.innerHTML = '<i class="fas fa-check"></i> Guardado';
                setTimeout(() => {
                    button.innerHTML = '<i class="fas fa-save"></i> Guardar';
                }, 2000);
            } else {
                const error = await response.json();
                this.notifications.show('error', error.message || 'Error al guardar notas');
            }
        } catch (error) {
            Logger.error('Error al guardar notas:', error);
            this.notifications.show('error', 'Error de conexión');
        }
    }

    async saveAllGrades() {
        Logger.debug('Guardando todas las notas');
        
        const tbody = document.getElementById('gradesStudentsBody');
        const rows = tbody.querySelectorAll('tr');
        const allGrades = [];
        
        rows.forEach(row => {
            const inputs = row.querySelectorAll('.grade-input');
            inputs.forEach(input => {
                const studentId = parseInt(input.dataset.student);
                const materiaId = parseInt(input.dataset.materia);
                const lapso = parseInt(input.dataset.lapso);
                const value = parseFloat(input.value);
                
                if (!isNaN(value) && value >= 0 && value <= 20) {
                    allGrades.push({
                        student_id: studentId,
                        subject_id: materiaId,
                        lapso: lapso,
                        grade_value: value
                    });
                }
            });
        });
        
        if (allGrades.length === 0) {
            this.notifications.show('warning', 'No hay notas para guardar');
            return;
        }
        
        try {
            const response = await fetch('/api/admin/grades', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ grades: allGrades })
            });
            
            if (response.ok) {
                this.notifications.show('success', 'Todas las notas guardadas correctamente');
            } else {
                const error = await response.json();
                this.notifications.show('error', error.message || 'Error al guardar notas');
            }
        } catch (error) {
            Logger.error('Error al guardar todas las notas:', error);
            this.notifications.show('error', 'Error de conexión');
        }
    }
    
    calculateGradeSummary() {
        const tbody = document.getElementById('gradesStudentsBody');
        const rows = tbody.querySelectorAll('tr');
        
        let totalStudents = 0;
        let totalGrades = 0;
        let sumGrades = 0;
        let approvedCount = 0;
        let failedCount = 0;
        
        rows.forEach(row => {
            totalStudents++;
            
            const inputs = row.querySelectorAll('.grade-input');
            const grades = [];
            
            inputs.forEach(input => {
                const value = parseFloat(input.value);
                if (!isNaN(value) && value >= 0 && value <= 20) {
                    grades.push({ grade_value: value });
                    totalGrades++;
                    sumGrades += value;
                }
            });
            
            const promedio = this.calculatePromedio(grades);
            if (promedio >= 10) {
                approvedCount++;
            } else {
                failedCount++;
            }
        });
        
        const averageGrade = totalGrades > 0 ? sumGrades / totalGrades : 0;
        
        // Actualizar resumen
        const totalStudentsCount = document.getElementById('totalStudentsCount');
        const averageGradeElement = document.getElementById('averageGrade');
        const approvedCountElement = document.getElementById('approvedCount');
        const failedCountElement = document.getElementById('failedCount');
        
        if (totalStudentsCount) totalStudentsCount.textContent = totalStudents;
        if (averageGradeElement) averageGradeElement.textContent = averageGrade.toFixed(1);
        if (approvedCountElement) approvedCountElement.textContent = approvedCount;
        if (failedCountElement) failedCountElement.textContent = failedCount;
        
        // Mostrar resumen
        const gradesSummary = document.getElementById('gradesSummary');
        if (gradesSummary) gradesSummary.style.display = 'block';
    }
    
    setupModals() {
        this.modals = {
            student: document.getElementById('modal'),
            teacher: document.getElementById('teacherModal'),
            subject: document.getElementById('subjectModal')
        };
        
        // Configurar cierre de modales
        this.setupModalClosures();
    }
    
    setupModalClosures() {
        // Cerrar con botones X
        document.querySelectorAll('.close, .close-teacher, .close-subject').forEach(btn => {
            btn.addEventListener('click', () => this.closeAllModals());
        });
        
        // Cerrar con botones Cancelar
        document.querySelectorAll('#cancelBtn, #teacherCancelBtn, #subjectCancelBtn').forEach(btn => {
            btn.addEventListener('click', () => this.closeAllModals());
        });
        
        // Cerrar al hacer clic fuera del modal
        window.addEventListener('click', (e) => {
            Object.values(this.modals).forEach(modal => {
                if (modal && e.target === modal) {
                    this.closeAllModals();
                }
            });
        });
        
        // Cerrar con tecla Escape
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeAllModals();
            }
        });
    }
    
    openModal(modalType, title, isEditing = false) {
        Logger.debug(`Abriendo modal: ${modalType}`);
        
        const modal = this.modals[modalType];
        if (!modal) {
            Logger.error(`Modal no encontrado: ${modalType}`);
            return;
        }
        
        // Actualizar título
        const titleElement = modal.querySelector('.modal-header h3');
        if (titleElement) {
            titleElement.textContent = title;
        }
        
        // Limpiar formulario solo si no es edición
        const form = modal.querySelector('form');
        if (form && !isEditing) {
            form.reset();
        }

        // Resetear elementos específicos del formulario de estudiante
        if (modalType === 'student') {
            const cedulaInput = document.getElementById('modalCedula');
            const codigoContainer = document.getElementById('codigoEstudianteContainer');
            const codigoInput = document.getElementById('modalCodigoEstudiante');
            const changeCodeBtn = document.getElementById('changeCodeBtn');
            const switchToCedulaBtn = document.getElementById('switchToCedulaBtn');

            if (cedulaInput) {
                cedulaInput.disabled = false;
                cedulaInput.required = true;
                cedulaInput.placeholder = 'Ingrese cédula';
            }
            if (codigoContainer) codigoContainer.style.display = 'none';
            if (codigoInput) {
                codigoInput.value = '';
                codigoInput.readOnly = true;
                codigoInput.style.backgroundColor = '#f5f5f5';
            }
            if (changeCodeBtn) {
                changeCodeBtn.style.display = 'none';
                changeCodeBtn.innerHTML = '<i class="fas fa-edit"></i> Cambiar Código';
            }
            if (switchToCedulaBtn) switchToCedulaBtn.style.display = 'none';
        }

        // Resetear índice de edición
        this.currentEditIndex = null;
        
        // Mostrar modal
        modal.style.display = 'block';
        document.body.style.overflow = 'hidden';
        
        // Enfocar primer campo
        setTimeout(() => {
            const firstInput = modal.querySelector('input, select, textarea');
            if (firstInput) firstInput.focus();
        }, 100);
    }
    
    closeAllModals() {
        Object.values(this.modals).forEach(modal => {
            if (modal) {
                modal.style.display = 'none';
                
                // Resetear formularios
                const form = modal.querySelector('form');
                if (form) form.reset();
            }
        });
        
        document.body.style.overflow = 'auto';
        this.currentEditIndex = null;
        Logger.debug('Todos los modales cerrados');
    }
    
    setupEventListeners() {
        // Cerrar sesión
        document.getElementById('logoutBtn')?.addEventListener('click', () => this.logout());

        // Mobile menu toggle
        document.getElementById('mobileMenuToggle')?.addEventListener('click', () => this.toggleMobileMenu());
        document.getElementById('sidebarOverlay')?.addEventListener('click', () => this.closeMobileMenu());

        // Botones para abrir modales
        this.setupModalOpenButtons();

        // Guardar formularios
        this.setupFormSubmissions();

        // Búsquedas y filtros
        this.setupSearchAndFilters();

        // Funcionalidades específicas
        this.setupSpecificFeatures();

        // Event delegation para botones de acción en tablas
        this.setupTableActionDelegation();
    }
    
    setupModalOpenButtons() {
        document.getElementById('addStudentBtn')?.addEventListener('click', () => {
            this.openModal('student', 'Agregar Estudiante');
        });
        
        document.getElementById('addTeacherBtn')?.addEventListener('click', () => {
            this.openModal('teacher', 'Agregar Docente');
        });
        


        document.getElementById('addSubjectBtn')?.addEventListener('click', async () => {
            this.currentSubjectEditIndex = null; // Resetear para nueva materia
            await this.loadTeachersForSelect('subjectDocente');
            this.openModal('subject', 'Agregar Materia');
        });

        // Botón de descarga PDF
        document.getElementById('downloadSubjectsPDFBtn')?.addEventListener('click', () => {
            this.downloadSubjectsPDF();
        });
        
        // Botón de refresh materias
        document.getElementById('refreshSubjectsBtn')?.addEventListener('click', async () => {
            console.log('Refresh subjects button clicked');
            try {
                await this.loadSubjects();
                console.log('Load subjects completed');
                const cachedSubjects = this.cache.get('subjects');
                console.log('Cached subjects:', cachedSubjects);
            } catch (error) {
                console.error('Error in refresh subjects:', error);
            }
        });
    }
    
    setupFormSubmissions() {
        // Guardar estudiante
        document.getElementById('saveBtn')?.addEventListener('click', () => this.saveStudent());
        
        // Guardar docente
        document.getElementById('teacherSaveBtn')?.addEventListener('click', () => this.saveTeacher());
        
        // Guardar materia
        document.getElementById('saveSubjectBtn')?.addEventListener('click', () => this.saveSubject());
        
        // Cancelar materia
        document.getElementById('cancelSubjectBtn')?.addEventListener('click', () => this.closeAllModals());
    }
    
    setupSearchAndFilters() {
        // Búsqueda de estudiantes
        this.setupDebouncedSearch('searchStudent', 'estudiantes');
        
        // Búsqueda de docentes
        this.setupDebouncedSearch('searchTeacher', 'docentes');
        
        // Búsqueda de materias
        this.setupDebouncedSearch('searchSubject', 'materias');
        
        // Filtro por grado en materias
        document.getElementById('gradeFilter')?.addEventListener('change', (e) => {
            this.filterTableByGrade(e.target.value);
        });
    }
    
    setupDebouncedSearch(inputId, sectionId) {
        const input = document.getElementById(inputId);
        if (!input) return;
        
        let timeout;
        input.addEventListener('input', (e) => {
            clearTimeout(timeout);
            timeout = setTimeout(() => {
                this.filterTable(sectionId, e.target.value);
            }, 300);
        });
    }
    
    setupSpecificFeatures() {
        // Checkbox para "No tiene cédula"
        this.setupCedulaCheckbox();

        // Generador de constancias
        this.setupCertificateGenerator();

        // Gestión de notas
        this.setupGradesManagement();

        // Gestión de horarios
        this.setupScheduleManagement();

        // Transición de estudiantes
        this.setupStudentTransition();

        // Reportes
        this.setupReports();

        // Cálculo automático de edad
        this.setupAgeCalculation();
    }

    setupAgeCalculation() {
        // Para estudiantes
        const studentBirthDateInput = document.getElementById('modalFechaNacimiento');
        const studentAgeInput = document.getElementById('modalEdad');
        
        if (studentBirthDateInput && studentAgeInput) {
            studentBirthDateInput.addEventListener('change', (e) => {
                const age = this.calculateAge(e.target.value);
                studentAgeInput.value = age;
            });
        }

        // Para docentes
        const teacherBirthDateInput = document.getElementById('teacherFechaNacimiento');
        const teacherAgeInput = document.getElementById('teacherEdad');
        
        if (teacherBirthDateInput && teacherAgeInput) {
            teacherBirthDateInput.addEventListener('change', (e) => {
                const age = this.calculateAge(e.target.value);
                teacherAgeInput.value = age;
            });
        }
    }

    setupCedulaCheckbox() {
        const checkbox = document.getElementById('noCedulaCheckbox');
        const cedulaInput = document.getElementById('modalCedula');
        const codigoContainer = document.getElementById('codigoEstudianteContainer');
        const codigoInput = document.getElementById('modalCodigoEstudiante');
        const changeCodeBtn = document.getElementById('changeCodeBtn');
        const switchToCedulaBtn = document.getElementById('switchToCedulaBtn');

        if (!checkbox || !cedulaInput || !codigoContainer || !codigoInput) return;

        checkbox.addEventListener('change', (e) => {
            if (e.target.checked) {
                // Deshabilitar campo de cédula y mostrar código
                cedulaInput.value = '';
                cedulaInput.disabled = true;
                cedulaInput.required = false;
                cedulaInput.placeholder = 'Sin cédula';

                // Generar código automático si no existe
                if (!codigoInput.value) {
                    const codigo = this.generateStudentCode();
                    codigoInput.value = codigo;
                }
                codigoContainer.style.display = 'block';
                codigoInput.readOnly = true;
                changeCodeBtn.style.display = 'inline-block';
                switchToCedulaBtn.style.display = 'inline-block';
            } else {
                // Habilitar campo de cédula y ocultar código
                cedulaInput.disabled = false;
                cedulaInput.required = true;
                cedulaInput.placeholder = 'Ingrese cédula';
                cedulaInput.focus();

                codigoInput.value = '';
                codigoContainer.style.display = 'none';
                codigoInput.readOnly = true;
                changeCodeBtn.style.display = 'none';
                switchToCedulaBtn.style.display = 'none';
            }
        });

        // Funcionalidad para cambiar código
        changeCodeBtn.addEventListener('click', () => {
            if (codigoInput.readOnly) {
                // Habilitar edición
                codigoInput.readOnly = false;
                codigoInput.style.backgroundColor = 'white';
                codigoInput.focus();
                changeCodeBtn.innerHTML = '<i class="fas fa-save"></i> Guardar';
            } else {
                // Guardar cambios
                const newCode = codigoInput.value.trim();
                if (newCode) {
                    codigoInput.readOnly = true;
                    codigoInput.style.backgroundColor = '#f5f5f5';
                    changeCodeBtn.innerHTML = '<i class="fas fa-edit"></i> Cambiar Código';
                    this.notifications.show('Código de estudiante actualizado', 'success');
                } else {
                    this.notifications.show('El código no puede estar vacío', 'warning');
                    codigoInput.focus();
                }
            }
        });

        // Funcionalidad para cambiar a cédula
        switchToCedulaBtn.addEventListener('click', () => {
            checkbox.checked = false;
            cedulaInput.disabled = false;
            cedulaInput.required = true;
            cedulaInput.placeholder = 'Ingrese cédula';
            cedulaInput.focus();

            codigoInput.value = '';
            codigoContainer.style.display = 'none';
            changeCodeBtn.style.display = 'none';
            switchToCedulaBtn.style.display = 'none';

            this.notifications.show('Ahora puede ingresar la cédula del estudiante', 'info');
        });
    }

    generateStudentCode() {
        // Generar código único basado en timestamp y números aleatorios
        const timestamp = Date.now().toString().slice(-6); // Últimos 6 dígitos del timestamp
        const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0'); // 3 dígitos aleatorios
        return `EST${timestamp}${random}`;
    }

    setupTableActionDelegation() {
        // Delegación de eventos para todas las tablas
        document.addEventListener('click', (e) => {
            const actionBtn = e.target.closest('.btn-action');
            if (!actionBtn) return;
            
            e.preventDefault();
            e.stopPropagation();
            
            const row = actionBtn.closest('tr');
            const table = actionBtn.closest('table');
            const itemId = row?.dataset?.id;
            
            // Obtener el ID de la tabla basándonos en su contenido
            let tableId = '';
            if (table) {
                const tableBody = table.querySelector('tbody');
                tableId = tableBody?.id || '';
            }
            
            if (actionBtn.classList.contains('edit')) {
                this.handleEditAction(itemId, row, tableId);
            } else if (actionBtn.classList.contains('delete')) {
                this.handleDeleteAction(itemId, row, tableId);
            } else if (actionBtn.classList.contains('save')) {
                this.handleSaveGrades(row);
            } else if (actionBtn.classList.contains('view-students')) {
                this.showTeacherStudents(itemId, row);
            }
        });
    }
    
    // ========== FUNCIONALIDADES PRINCIPALES ==========
    
    async loadInitialData() {
        try {
            // Cargar estadísticas del dashboard
            await this.loadDashboardStats();
            
            // Cargar datos iniciales en paralelo
            await Promise.all([
                this.loadStudents(),
                this.loadTeachers(),
                this.loadSubjects()
            ]);
            
            this.notifications.show('Datos cargados correctamente', 'success');
            
        } catch (error) {
            Logger.error('Error al cargar datos iniciales:', error);
            this.notifications.show('Error al cargar datos', 'warning');
            
            // No cargar datos hardcodeados, mostrar tablas vacías
            const emptyData = [];
            this.displayStudents(emptyData);
            this.displayTeachers(emptyData);
            this.displaySubjects(emptyData);
            this.cache.set('students', emptyData);
            this.cache.set('teachers', emptyData);
            this.cache.set('subjects', emptyData);
        }
    }
    
    async loadDashboardStats() {
        try {
            const response = await fetch('/api/admin/dashboard');
            if (response.ok) {
                const stats = await response.json();
                this.cache.set('dashboard_stats', stats);
                this.updateDashboardStats(stats);
            } else {
                throw new Error('Error en la respuesta del servidor');
            }
        } catch (error) {
            Logger.error('Error al cargar estadísticas:', error);
            // Usar valores por defecto
            this.updateDashboardStats({
                total_students: '--',
                total_teachers: '--',
                total_subjects: '--',
                active_grades: '--'
            });
        }
    }
    
    updateDashboardStats(stats) {
        const elements = {
            totalStudents: stats.total_students,
            totalTeachers: stats.total_teachers,
            totalSubjects: stats.total_subjects,
            totalGrades: stats.active_grades
        };

        Object.entries(elements).forEach(([id, value]) => {
            const element = document.getElementById(id);
            if (element) {
                element.textContent = value;
            }
        });

        // Actualizar actividad reciente
        this.loadRecentActivity();
    }

    async loadRecentActivity() {
        try {
            // Obtener datos recientes de estudiantes y docentes
            let students = this.cache.get('students');
            let teachers = this.cache.get('teachers');

            // Si no están en cache, cargarlos
            if (!students) {
                await this.loadStudents();
                students = this.cache.get('students') || [];
            }
            if (!teachers) {
                await this.loadTeachers();
                teachers = this.cache.get('teachers') || [];
            }

            // Crear actividades basadas en los registros más recientes
            const activities = [];

            // Agregar estudiantes recientes
            const recentStudents = students.slice(-3).reverse();
            recentStudents.forEach(student => {
                activities.push({
                    icon: 'fa-user-plus',
                    text: `Nuevo estudiante registrado: ${student.first_name} ${student.last_name}`,
                    time: 'Reciente'
                });
            });

            // Agregar docentes recientes
            const recentTeachers = teachers.slice(-2).reverse();
            recentTeachers.forEach(teacher => {
                activities.push({
                    icon: 'fa-chalkboard-teacher',
                    text: `Nuevo docente registrado: ${teacher.first_name} ${teacher.last_name}`,
                    time: 'Reciente'
                });
            });

            // Si no hay actividades, mostrar algunas por defecto
            if (activities.length === 0) {
                activities.push(
                    { icon: 'fa-info-circle', text: 'Sistema inicializado correctamente', time: 'Ahora' },
                    { icon: 'fa-database', text: 'Base de datos conectada', time: 'Ahora' }
                );
            }

            // Limitar a 5 actividades
            activities.splice(5);

            this.updateRecentActivity(activities);

        } catch (error) {
            Logger.error('Error al cargar actividad reciente:', error);
        }
    }

    updateRecentActivity(activities) {
        const activityList = document.querySelector('.activity-list');
        if (!activityList) return;

        activityList.innerHTML = '';

        activities.forEach(activity => {
            const activityItem = document.createElement('div');
            activityItem.className = 'activity-item';

            activityItem.innerHTML = `
                <i class="fas ${activity.icon}"></i>
                <div class="activity-content">
                    <p>${activity.text}</p>
                    <span class="activity-time">${activity.time}</span>
                </div>
            `;

            activityList.appendChild(activityItem);
        });
    }
    
    async loadStudents() {
        const tableBody = document.getElementById('studentsTableBody');
        if (!tableBody) return;
        
        this.loadingManager.show(tableBody, 'Cargando estudiantes...');
        
        try {
            // Cargar desde la API del backend
            const response = await fetch('/api/admin/students');
            
            let students = [];
            
            if (response.ok) {
                const data = await response.json();
                // Mapear los datos del backend al formato esperado por el frontend
                students = data.map(student => ({
                    id: student.id,
                    cedula: student.cedula || '',
                    nombre_completo: student.nombre_completo || `${student.first_name || ''} ${student.last_name || ''}`.trim(),
                    edad: student.edad || this.calculateAge(student.birth_date),
                    fecha_nacimiento: student.birth_date || student.fecha_nacimiento || '',
                    sexo: student.gender || student.sexo || '',
                    nivel: student.nivel || (student.grade?.includes('grado') ? 'primaria' : 'secundaria'),
                    grado: student.grade || student.grado || '',
                    seccion: student.section || student.seccion || '',
                    representante: student.representante || '',
                    telefono_representante: student.telefono_representante || student.phone || '',
                    status: student.is_active !== false ? 'active' : 'inactive',
                    tiene_discapacidad: student.tiene_discapacidad,
                    tipo_discapacidad: student.tipo_discapacidad,
                    tiene_enfermedad: student.tiene_enfermedad,
                    tipo_enfermedad: student.tipo_enfermedad
                }));
            } else {
                // Si la API falla, mostrar tabla vacía
                Logger.warn('API no disponible, mostrar tabla vacía');
                students = [];
            }
            
            this.displayStudents(students);
            this.cache.set('students', students);
            
        } catch (error) {
            Logger.error('Error al cargar estudiantes:', error);
            this.notifications.show('Error al cargar estudiantes', 'warning');
            
            // Fallback a tabla vacía
            const fallbackStudents = [];
            this.displayStudents(fallbackStudents);
            this.cache.set('students', fallbackStudents);
        } finally {
            this.loadingManager.hide(tableBody);
        }
    }
    
    // Calcular edad a partir de fecha de nacimiento
    calculateAge(birthDate) {
        if (!birthDate) return '';
        const today = new Date();
        const birth = new Date(birthDate);
        let age = today.getFullYear() - birth.getFullYear();
        const monthDiff = today.getMonth() - birth.getMonth();
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
            age--;
        }
        return age.toString();
    }
    
    displayStudents(students) {
        const tableBody = document.getElementById('studentsTableBody');
        if (!tableBody) return;
        
        if (!students || students.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="12" style="text-align: center; padding: 40px; color: #666;">
                        <i class="fas fa-users-slash" style="font-size: 48px; margin-bottom: 10px; display: block;"></i>
                        No hay estudiantes registrados
                    </td>
                </tr>
            `;
            return;
        }
        
        tableBody.innerHTML = students.map(student => {
            // Determinar texto para grado/sección
            let gradoSeccionText = '';
             if (student.nivel === 'primaria' || student.nivel === 'basica') {
                gradoSeccionText = student.grado ? student.grado.replace('-', ' ') : '';
            } else {
                gradoSeccionText = `${student.grado ? student.grado.replace('-', ' ') : ''} ${student.seccion ? 'Sec. ' + student.seccion : ''}`;
            }
            
            // Determinar qué mostrar en la columna de cédula/código
            const cedulaDisplay = student.tiene_cedula === false || (!student.cedula && student.codigo_estudiante)
                ? `<span title="Código de estudiante">${this.escapeHtml(student.codigo_estudiante || 'Sin código')}</span>`
                : this.escapeHtml(student.cedula || '');

            return `
                <tr data-id="${student.id}">
                    <td>${cedulaDisplay}</td>
                    <td>${this.escapeHtml(student.nombre_completo)}</td>
                    <td>${student.edad}</td>
                    <td>${this.escapeHtml(student.fecha_nacimiento || '')}</td>
                    <td>${student.sexo}</td>
                    <td>${student.nivel === 'preescolar' ? 'Preescolar' : student.nivel === 'primaria' ? 'Primaria' : student.nivel === 'secundaria' ? 'Secundaria' : student.nivel === 'basica' ? 'Básica' : 'Media Técnica'}</td>
                    <td>${gradoSeccionText}</td>
                    <td>${this.escapeHtml(student.representante)}</td>
                    <td>${this.escapeHtml(student.telefono_representante)}</td>
                    <td>
                        <span class="status" style="
                            display: inline-block;
                            padding: 4px 12px;
                            border-radius: 20px;
                            font-size: 12px;
                            font-weight: 500;
                            background-color: ${student.status === 'active' ? '#4CAF50' : '#f44336'};
                            color: white;
                        ">
                            ${student.status === 'active' ? 'Activo' : 'Inactivo'}
                        </span>
                    </td>
                    <td>
                        <button class="btn-action edit" title="Editar" data-action="edit" style="
                            background: none;
                            border: none;
                            color: #2196F3;
                            cursor: pointer;
                            padding: 5px;
                            margin: 0 2px;
                            font-size: 16px;
                        ">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn-action delete" title="Eliminar" data-action="delete" style="
                            background: none;
                            border: none;
                            color: #f44336;
                            cursor: pointer;
                            padding: 5px;
                            margin: 0 2px;
                            font-size: 16px;
                        ">
                            <i class="fas fa-trash"></i>
                        </button>
                    </td>
                </tr>
            `;
        }).join('');
    }
    
    async loadTeachers() {
        const tableBody = document.getElementById('teachersTableBody');
        if (!tableBody) return;
        
        this.loadingManager.show(tableBody, 'Cargando docentes...');
        
        try {
            // Cargar desde la API del backend
            const response = await fetch('/api/admin/teachers');
            
            let teachers = [];
            
            if (response.ok) {
                const data = await response.json();
                // Mapear los datos del backend al formato esperado por el frontend
                teachers = data.map(teacher => ({
                    id: teacher.id,
                    cedula: teacher.cedula || '',
                    nombre_completo: teacher.nombre_completo || `${teacher.first_name || ''} ${teacher.last_name || ''}`.trim(),
                    especialidad: teacher.specialization || teacher.especialidad || '',
                    area_trabajo: teacher.area_trabajo || 'primaria',
                    cargo: teacher.cargo || 'docente',
                    correo: teacher.email || teacher.correo || '',
                    telefono: teacher.phone || teacher.telefono || '',
                    status: teacher.is_active !== false ? 'active' : 'inactive'
                }));
            } else {
                // Si la API falla, mostrar tabla vacía
                Logger.warn('API no disponible, mostrar tabla vacía');
                teachers = [];
            }
            
            this.displayTeachers(teachers);
            this.cache.set('teachers', teachers);
            
        } catch (error) {
            Logger.error('Error al cargar docentes:', error);
            this.notifications.show('Error al cargar docentes', 'warning');
            
            // Fallback a tabla vacía
            const fallbackTeachers = [];
            this.displayTeachers(fallbackTeachers);
            this.cache.set('teachers', fallbackTeachers);
        } finally {
            this.loadingManager.hide(tableBody);
        }
    }
    
    displayTeachers(teachers) {
        const tableBody = document.getElementById('teachersTableBody');
        if (!tableBody) return;
        
        if (!teachers || teachers.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="8" style="text-align: center; padding: 40px; color: #666;">
                        <i class="fas fa-chalkboard-teacher" style="font-size: 48px; margin-bottom: 10px; display: block;"></i>
                        No hay docentes registrados
                    </td>
                </tr>
            `;
            return;
        }
        
        // Mapear áreas de trabajo a texto legible
        const areaText = {
            'preescolar': 'Preescolar',
            'primaria': 'Primaria',
            'secundaria': 'Secundaria',
            'ambas': 'Todas las Áreas'
        };
        
        // Mapear cargos a texto legible
        const cargoText = {
            'docente': 'Docente',
            'especialista': 'Especialista',
            'coordinador': 'Coordinador',
            'directivo': 'Directivo'
        };
        
        tableBody.innerHTML = teachers.map(teacher => `
            <tr data-id="${teacher.id}">
                <td>${this.escapeHtml(teacher.cedula)}</td>
                <td>${this.escapeHtml(teacher.nombre_completo)}</td>
                <td>${this.escapeHtml(teacher.especialidad)}</td>
                <td>
                    <span class="area-badge ${teacher.area_trabajo || 'primaria'}" style="
                        padding: 4px 10px;
                        border-radius: 15px;
                        font-size: 0.8rem;
                        font-weight: 500;
                        display: inline-block;
                        background-color: ${teacher.area_trabajo === 'preescolar' ? '#fff3e0' : 
                                          teacher.area_trabajo === 'primaria' ? '#e3f2fd' : 
                                          teacher.area_trabajo === 'secundaria' ? '#f3e5f5' : '#e8f5e9'};
                        color: ${teacher.area_trabajo === 'preescolar' ? '#ef6c00' : 
                                teacher.area_trabajo === 'primaria' ? '#1565c0' : 
                                teacher.area_trabajo === 'secundaria' ? '#7b1fa2' : '#2e7d32'};
                        border: 1px solid ${teacher.area_trabajo === 'preescolar' ? '#ffb74d' : 
                                          teacher.area_trabajo === 'primaria' ? '#90caf9' : 
                                          teacher.area_trabajo === 'secundaria' ? '#ce93d8' : '#a5d6a7'};
                    ">
                        ${areaText[teacher.area_trabajo] || 'Primaria'}
                    </span>
                </td>
                <td>${cargoText[teacher.cargo] || 'Docente'}</td>
                <td>${this.escapeHtml(teacher.correo)}</td>
                <td>${this.escapeHtml(teacher.telefono)}</td>
                <td>
                    <button class="btn-action view-students" title="Ver Estudiantes" data-action="view-students" style="
                        background: none;
                        border: none;
                        color: #4CAF50;
                        cursor: pointer;
                        padding: 5px;
                        margin: 0 2px;
                        font-size: 16px;
                    ">
                        <i class="fas fa-users"></i>
                    </button>
                    <button class="btn-action edit" title="Editar" data-action="edit" style="
                        background: none;
                        border: none;
                        color: #2196F3;
                        cursor: pointer;
                        padding: 5px;
                        margin: 0 2px;
                        font-size: 16px;
                    ">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-action delete" title="Eliminar" data-action="delete" style="
                        background: none;
                        border: none;
                        color: #f44336;
                        cursor: pointer;
                        padding: 5px;
                        margin: 0 2px;
                        font-size: 16px;
                    ">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `).join('');
    }
    
    async loadSubjects() {
        console.log('========================================================');
        console.log('======= INICIO DE loadSubjects() =======');
        console.log('========================================================');
        const tableBody = document.getElementById('subjectsTableBody');
        console.log('1. tableBody:', tableBody);
        if (!tableBody) return;

        this.loadingManager.show(tableBody, 'Cargando materias...');
        
        try {
            const apiUrl = '/api/admin/subjects';
            console.log('2. Intentando fetch:', apiUrl);
            
            const response = await fetch(apiUrl, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                }
            });
            
            console.log('3. Response status:', response.status);
            console.log('4. Response ok:', response.ok);
            
            if (!response.ok) {
                throw new Error(`API error: ${response.status} - ${response.statusText}`);
            }
            
            const data = await response.json();
            console.log('5. API data received:', data);
            console.log('6. Data type:', typeof data);
            console.log('7. Is array:', Array.isArray(data));
            console.log('8. Data length:', data.length);
            
            let subjects = [];
            
            if (Array.isArray(data) && data.length > 0) {
                subjects = data.map(subject => ({
                    id: subject.id,
                    codigo: subject.code || subject.codigo || '',
                    nombre: subject.name || subject.nombre || '',
                    grado: subject.grade || subject.grado || '',
                    docente_id: subject.teacher_id || subject.docente_id || '',
                    docente_nombre: subject.docente_nombre || 'Sin asignar',
                    horas_semanales: subject.weekly_hours || subject.horas_semanales || 0,
                    estado: subject.is_active !== false ? 'activa' : 'inactiva',
                    descripcion: subject.description || subject.descripcion || ''
                }));
            }
            
            console.log('9. Materias mapeadas:', subjects);
            
            console.log('10. Calling displaySubjects with:', subjects);
            this.displaySubjects(subjects);
            this.cache.set('subjects', subjects);
            console.log('11. Materias guardadas en cache:', this.cache.get('subjects'));
            
        } catch (error) {
            console.error('Error en loadSubjects:', error);
            console.error('Stack trace:', error.stack);
            console.error('Error name:', error.name);
            console.error('Error message:', error.message);
            Logger.error('Error al cargar materias:', error);
            // this.notifications.show('Error al cargar materias', 'warning');
            
            // Intentar cargar materias desde el cache
            const cachedSubjects = this.cache.get('subjects') || [];
            if (cachedSubjects.length > 0) {
                this.displaySubjects(cachedSubjects);
            } else {
                // Fallback a tabla vacía
                const fallbackSubjects = [];
                this.displaySubjects(fallbackSubjects);
                this.cache.set('subjects', fallbackSubjects);
            }
        } finally {
            this.loadingManager.hide(tableBody);
        }
    }

    // Función para descargar PDF de materias
    async downloadSubjectsPDF() {
        const gradeFilter = document.getElementById('gradeFilter').value;
        
        if (!gradeFilter) {
            this.notifications.show('Por favor seleccione un grado para generar el PDF', 'warning');
            return;
        }

        try {
            this.notifications.show('Generando PDF...', 'info');
            
            // Normalizar el grado para la API (remover "-año" si existe)
            let normalizedGrade = gradeFilter;
            if (normalizedGrade.includes('-año')) {
                normalizedGrade = normalizedGrade.split('-')[0];
            }
            
            const response = await fetch(`/api/admin/subjects/pdf?grade=${encodeURIComponent(normalizedGrade)}&level=secundaria`);
            
            if (!response.ok) {
                throw new Error(`Error al generar PDF: ${response.status}`);
            }
            
            // Obtener el PDF como blob
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            
            // Crear enlace de descarga
            const a = document.createElement('a');
            a.href = url;
            a.download = `materias_${gradeFilter}_${new Date().toISOString().split('T')[0]}.pdf`;
            a.click();
            
            // Liberar recursos
            window.URL.revokeObjectURL(url);
            
            this.notifications.show('PDF descargado correctamente', 'success');
            
        } catch (error) {
            Logger.error('Error al descargar PDF:', error);
            this.notifications.show('Error al generar el PDF', 'error');
        }
    }
    
    displaySubjects(subjects) {
        console.log('=== displaySubjects() ===');
        console.log('1. Subjects:', subjects);
        console.log('2. Subjects length:', subjects.length);
        
        const tableBody = document.getElementById('subjectsTableBody');
        console.log('8. tableBody:', tableBody);
        if (!tableBody) return;
        
        if (!subjects || subjects.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="7" style="text-align: center; padding: 40px; color: #666;">
                        <i class="fas fa-book" style="font-size: 48px; margin-bottom: 10px; display: block;"></i>
                        No hay materias registradas
                    </td>
                </tr>
            `;
            return;
        }
        
        console.log('=== Generating table HTML ===');
        
        // Limpiar tabla
        tableBody.innerHTML = '';
        
        // Crear filas individuales de forma simple
        for (let i = 0; i < subjects.length; i++) {
            const subject = subjects[i];
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${subject.codigo}</td>
                <td>${subject.nombre}</td>
                <td>${subject.grado}</td>
                <td>${subject.docente_nombre || 'Sin asignar'}</td>
                <td>${subject.horas_semanales}</td>
                <td><span class="status" style="display:inline-block;padding:4px 12px;border-radius:20px;font-size:12px;font-weight:500;background-color:${subject.estado === 'activa' ? '#4CAF50' : '#f44336'};color:white;">${subject.estado === 'activa' ? 'Activa' : 'Inactiva'}</span></td>
                <td>
                    <button class="btn-action edit" title="Editar" data-action="edit" style="background:none;border:none;color:#2196F3;cursor:pointer;padding:5px;margin:0 2px;font-size:16px;"><i class="fas fa-edit"></i></button>
                    <button class="btn-action delete" title="Eliminar" data-action="delete" style="background:none;border:none;color:#f44336;cursor:pointer;padding:5px;margin:0 2px;font-size:16px;"><i class="fas fa-trash"></i></button>
                </td>
            `;
            row.dataset.id = subject.id;
            tableBody.appendChild(row);
        }
        
        console.log('Table body after update (children count):', tableBody.children.length);
        const rowsCount = tableBody.querySelectorAll('tr').length;
        console.log('Number of tr elements:', rowsCount);
    }
    
    async loadTeachersForSelect(selectId) {
        const select = document.getElementById(selectId);
        if (!select) return;
        
        try {
            const cachedTeachers = this.cache.get('teachers') || [];
            
            // Guardar selección actual si estamos editando
            const currentValue = select.value;
            
            // Limpiar y poblar select
            select.innerHTML = '<option value="">Seleccionar...</option>';
            
            cachedTeachers.forEach(teacher => {
                const option = document.createElement('option');
                option.value = teacher.id;
                option.textContent = teacher.nombre_completo;
                select.appendChild(option);
            });
            
            // Restaurar selección si existe
            if (currentValue) {
                select.value = currentValue;
            }
            
            Logger.debug(`Select ${selectId} actualizado con ${cachedTeachers.length} docentes`);
            
        } catch (error) {
            Logger.error(`Error al cargar docentes para select ${selectId}:`, error);
        }
    }
    
    // ========== GESTIÓN DE FORMULARIOS ==========
    
    async saveStudent() {
        const form = document.getElementById('studentForm');
        if (!form || !form.checkValidity()) {
            this.notifications.show('Complete todos los campos requeridos', 'warning');
            return;
        }

        const saveBtn = document.getElementById('saveBtn');
        const originalText = saveBtn.textContent;

        try {
            saveBtn.textContent = 'Guardando...';
            saveBtn.disabled = true;

            // Datos del formulario
            const noCedulaCheckbox = document.getElementById('noCedulaCheckbox');
            const cedulaValue = document.getElementById('modalCedula').value;
            const codigoValue = document.getElementById('modalCodigoEstudiante').value;
            const nombreCompleto = document.getElementById('modalNombre').value;
            const nombreParts = nombreCompleto.split(' ');
            const firstName = nombreParts[0] || '';
            const lastName = nombreParts.slice(1).join(' ') || '';

            const studentData = {
                id: this.currentEditIndex || null, // Para edición
                cedula: noCedulaCheckbox.checked ? null : cedulaValue,
                first_name: firstName,
                last_name: lastName,
                birth_date: document.getElementById('modalFechaNacimiento').value,
                gender: document.getElementById('modalSexo').value,
                address: document.getElementById('modalDireccion').value,
                phone: document.getElementById('modalTelefono').value,
                email: document.getElementById('modalCorreo').value,
                nivel: document.getElementById('modalNivel').value,
                grade: document.getElementById('modalGrado').value,
                section: document.getElementById('modalNivel').value === 'primaria' ? 'Única' : document.getElementById('modalSeccion').value,
                representante: document.getElementById('modalRepresentante').value,
                telefono_representante: document.getElementById('modalTelefonoRepresentante').value,
                tiene_cedula: !noCedulaCheckbox.checked,
                codigo_estudiante: noCedulaCheckbox.checked ? codigoValue : null,
                tiene_discapacidad: document.getElementById('modalDiscapacidad').value === 'Sí',
                tipo_discapacidad: document.getElementById('modalTipoDiscapacidad').value,
                tiene_enfermedad: document.getElementById('modalEnfermedad').value === 'Sí',
                tipo_enfermedad: document.getElementById('modalTipoEnfermedad').value
            };

            Logger.debug('Enviando datos del estudiante:', studentData);

            // Enviar a la API
            const response = await fetch('/api/admin/students', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(studentData)
            });

            // Verificar si la respuesta es JSON
            const contentType = response.headers.get('content-type');
            if (!contentType || !contentType.includes('application/json')) {
                const errorText = await response.text();
                Logger.error('Respuesta no JSON recibida:', errorText);
                throw new Error(`Respuesta inválida del servidor: ${response.status} ${response.statusText}`);
            }

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Error al guardar estudiante');
            }

            const result = await response.json();
            Logger.debug('Respuesta de la API:', result);

            // Recargar estudiantes desde la API
            await this.loadStudents();

            this.notifications.show('Estudiante guardado correctamente', 'success');
            this.closeAllModals();

            // Actualizar estadísticas del dashboard
            this.loadDashboardStats();

        } catch (error) {
            Logger.error('Error al guardar estudiante:', error);
            
            // Mejor mensajería de error
            let errorMessage = 'Error al guardar estudiante';
            if (error.message.includes('Failed to fetch')) {
                errorMessage = 'No se pudo conectar con el servidor. Verifique que el backend esté en ejecución.';
            } else if (error.message.includes('Respuesta inválida')) {
                errorMessage = 'El servidor respondió con un formato incorrecto. Verifique la configuración de la API.';
            } else if (error.message) {
                errorMessage = error.message;
            }
            
            this.notifications.show(errorMessage, 'error');
        } finally {
            saveBtn.textContent = originalText;
            saveBtn.disabled = false;
        }
    }

    async saveTeacher() {
        const form = document.getElementById('teacherForm');
        if (!form || !form.checkValidity()) {
            this.notifications.show('Complete todos los campos requeridos', 'warning');
            return;
        }
        
        const saveBtn = document.getElementById('teacherSaveBtn');
        const originalText = saveBtn.textContent;
        
        try {
            saveBtn.textContent = 'Guardando...';
            saveBtn.disabled = true;
            
            // Obtener nombre completo y separar en first_name y last_name
            const nombreCompleto = document.getElementById('teacherNombre').value;
            const nombreParts = nombreCompleto.split(' ');
            const firstName = nombreParts.slice(0, Math.ceil(nombreParts.length / 2)).join(' ');
            const lastName = nombreParts.slice(Math.ceil(nombreParts.length / 2)).join(' ');
            
            // Datos para enviar a la API
            const apiData = {
                cedula: document.getElementById('teacherCedula').value,
                first_name: firstName,
                last_name: lastName,
                email: document.getElementById('teacherCorreo').value,
                specialization: document.getElementById('teacherEspecialidad').value,
                hire_date: document.getElementById('teacherFechaIngreso').value,
                address: document.getElementById('teacherDireccion').value,
                phone: document.getElementById('teacherTelefono').value,
                area_trabajo: document.getElementById('teacherAreaTrabajo').value,
                cargo: document.getElementById('teacherCargo').value
            };
            
            // Enviar a la API
            const response = await fetch('/api/admin/teachers', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(apiData)
            });
            
            // Datos del formulario para el cache local
            const teacherData = {
                id: this.currentTeacherEditIndex || Date.now(),
                cedula: document.getElementById('teacherCedula').value,
                nombre_completo: nombreCompleto,
                edad: document.getElementById('teacherEdad').value,
                correo: document.getElementById('teacherCorreo').value,
                especialidad: document.getElementById('teacherEspecialidad').value,
                fecha_ingreso: document.getElementById('teacherFechaIngreso').value,
                area_trabajo: document.getElementById('teacherAreaTrabajo').value,
                cargo: document.getElementById('teacherCargo').value,
                direccion: document.getElementById('teacherDireccion').value,
                telefono: document.getElementById('teacherTelefono').value,
                status: 'active'
            };
            
            if (response.ok) {
                const result = await response.json();
                teacherData.id = result.teacher?.id || teacherData.id;
                Logger.debug('Docente guardado en BD:', result);
            } else {
                Logger.warn('No se pudo guardar en BD, guardando localmente');
            }
            
            // Obtener docentes actuales del cache
            let teachers = this.cache.get('teachers') || [];
            
            if (this.currentTeacherEditIndex) {
                // Editar docente existente
                const index = teachers.findIndex(t => t.id == this.currentTeacherEditIndex);
                if (index !== -1) {
                    teachers[index] = { ...teachers[index], ...teacherData };
                }
            } else {
                // Agregar nuevo docente
                teachers.push(teacherData);
            }
            
            // Actualizar cache
            this.cache.set('teachers', teachers);
            
            // Actualizar la tabla inmediatamente
            this.displayTeachers(teachers);
            
            this.notifications.show('Docente guardado correctamente', 'success');
            this.closeAllModals();

            // Actualizar estadísticas del dashboard
            this.loadDashboardStats();
            
            // Resetear índice de edición
            this.currentTeacherEditIndex = null;
            
            // Actualizar selectores de docentes en otras secciones
            await this.loadTeachersForSelect('subjectDocente');
            await this.loadTeachersForSelect('teacherSelect');
            
            // Recargar datos desde la API para sincronizar
            await this.loadTeachers();
            
        } catch (error) {
            Logger.error('Error al guardar docente:', error);
            this.notifications.show('Error al guardar docente', 'error');
        } finally {
            saveBtn.textContent = originalText;
            saveBtn.disabled = false;
        }
    }

    async saveSubject() {
        const form = document.getElementById('subjectForm');
        if (!form || !form.checkValidity()) {
            this.notifications.show('Complete todos los campos requeridos', 'warning');
            return;
        }
        
        const saveBtn = document.getElementById('saveSubjectBtn');
        const originalText = saveBtn.textContent;
        
        try {
            saveBtn.textContent = 'Guardando...';
            saveBtn.disabled = true;
            
            // Datos para enviar a la API
            const apiData = {
                code: document.getElementById('modalSubjectCode').value,
                name: document.getElementById('modalSubjectName').value,
                grade: document.getElementById('subjectGrado').value,
                teacher_id: docenteId ? parseInt(docenteId) : null,
                grade: document.getElementById('modalSubjectGrade').value,
                weekly_hours: parseInt(document.getElementById('modalSubjectHours').value),
                is_active: document.getElementById('modalSubjectActive').value === 'true',
                description: document.getElementById('modalSubjectDescription').value
            };
            
            // Enviar a la API
            const response = await fetch('/api/admin/subjects', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(apiData)
            });
            
            // Datos del formulario para el cache local
            const subjectData = {
                id: this.currentSubjectEditIndex || Date.now(),
                codigo: document.getElementById('modalSubjectCode').value,
                nombre: document.getElementById('modalSubjectName').value,
                grado: document.getElementById('modalSubjectGrade').value,
                docente_id: null,
                docente_nombre: 'Sin asignar',
                horas_semanales: parseInt(document.getElementById('modalSubjectHours').value),
                estado: document.getElementById('modalSubjectActive').value === 'true' ? 'activa' : 'inactiva',
                descripcion: document.getElementById('modalSubjectDescription').value
            };
            
            if (response.ok) {
                const result = await response.json();
                subjectData.id = result.subject?.id || subjectData.id;
                Logger.debug('Materia guardada en BD:', result);
            } else {
                Logger.warn('No se pudo guardar en BD, guardando localmente');
            }
            
            // Obtener materias actuales del cache
            let subjects = this.cache.get('subjects') || [];
            
            if (this.currentSubjectEditIndex) {
                // Editar materia existente
                const index = subjects.findIndex(s => s.id == this.currentSubjectEditIndex);
                if (index !== -1) {
                    subjects[index] = { ...subjects[index], ...subjectData };
                }
            } else {
                // Agregar nueva materia
                subjects.push(subjectData);
            }
            
            // Recargar materias desde la API para asegurar sincronización
            await this.loadSubjects();
            
            this.notifications.show('Materia guardada correctamente', 'success');
            this.closeAllModals();

            // Actualizar estadísticas del dashboard
            this.loadDashboardStats();
            
            // Resetear índice de edición
            this.currentSubjectEditIndex = null;
            
        } catch (error) {
            Logger.error('Error al guardar materia:', error);
            this.notifications.show('Error al guardar materia', 'error');
        } finally {
            saveBtn.textContent = originalText;
            saveBtn.disabled = false;
        }
    }

    async loadTeachersForSelect(selectId) {
        const select = document.getElementById(selectId);
        if (!select) return;
        
        try {
            const cachedTeachers = this.cache.get('teachers') || [];
            
            // Guardar selección actual si estamos editando
            const currentValue = select.value;
            
            // Limpiar y poblar select
            select.innerHTML = '<option value="">Seleccionar...</option>';
            
            cachedTeachers.forEach(teacher => {
                const option = document.createElement('option');
                option.value = teacher.id;
                option.textContent = teacher.nombre_completo;
                select.appendChild(option);
            });
            
            // Restaurar selección si existe
            if (currentValue) {
                select.value = currentValue;
            }
            
            Logger.debug(`Select ${selectId} actualizado con ${cachedTeachers.length} docentes`);
            
        } catch (error) {
            Logger.error(`Error al cargar docentes para select ${selectId}:`, error);
        }
    }
    
    // ========== BÚSQUEDA Y FILTRADO ==========
    
    filterTable(sectionId, searchTerm) {
        let tableBody;
        let allItems = [];
        
        // Identificar qué tabla estamos filtrando y obtener datos
        if (sectionId === 'estudiantes') {
            tableBody = document.getElementById('studentsTableBody');
            allItems = this.cache.get('students') || [];
        } else if (sectionId === 'docentes') {
            tableBody = document.getElementById('teachersTableBody');
            allItems = this.cache.get('teachers') || [];
        } else if (sectionId === 'materias') {
            tableBody = document.getElementById('subjectsTableBody');
            // Aplicar filtro de grado primero
            const gradeFilter = document.getElementById('gradeFilter')?.value;
            allItems = this.cache.get('subjects') || [];
            
            if (gradeFilter) {
                allItems = allItems.filter(subject => {
                    const subjectGrade = subject.grado?.toLowerCase() || '';
                    const filterGrade = gradeFilter.toLowerCase();
                    // Verificar si el grado de la materia contiene el filtro (para manejar formatos como "1er" o "1er-año")
                    return subjectGrade.includes(filterGrade.replace('-año', ''));
                });
            }
        }
        
        if (!tableBody) return;
        
        // Filtrar por término de búsqueda
        if (searchTerm.trim() !== '') {
            const term = searchTerm.toLowerCase().trim();
            allItems = allItems.filter(item => {
                // Buscar en todas las propiedades del objeto
                return Object.values(item).some(value => 
                    value && value.toString().toLowerCase().includes(term)
                );
            });
        }
        
        // Mostrar resultados filtrados
        if (sectionId === 'estudiantes') {
            this.displayStudents(allItems);
        } else if (sectionId === 'docentes') {
            this.displayTeachers(allItems);
        } else if (sectionId === 'materias') {
            this.displaySubjects(allItems);
        }
    }
    
    async filterTableByGrade(grade) {
        const tableBody = document.getElementById('subjectsTableBody');
        if (!tableBody) return;
        
        this.loadingManager.show(tableBody, 'Filtrando materias...');
        
        try {
            // Construir la URL con parámetros de filtro
            let url = '/api/admin/subjects';
            if (grade) {
                // El grado ya tiene el formato correcto desde el select (ej: "1er-año")
                // La API ya soporta este formato gracias al contains()
                url = `/api/admin/subjects?grade=${encodeURIComponent(grade)}`;
            }
            
            // Cargar materias filtradas desde la API
            const response = await fetch(url);
            
            let subjects = [];
            
            if (response.ok) {
                const data = await response.json();
                console.log('=== filterTableByGrade ===');
                console.log('1. Response status:', response.status);
                console.log('2. Response data:', data);
                console.log('3. Data type:', typeof data);
                console.log('4. Is array:', Array.isArray(data));
                const subjectsData = Array.isArray(data) ? data : (data.subjects || []); 
                console.log('Subjects data to map:', subjectsData);
                subjects = subjectsData.map(subject => ({
                    id: subject.id,
                    codigo: subject.code || subject.codigo || '',
                    nombre: subject.name || subject.nombre || '',
                    grado: subject.grade || subject.grado || '',
                    docente_id: subject.teacher_id || subject.docente_id || '',
                    docente_nombre: subject.docente_nombre || 'Sin asignar',
                    horas_semanales: subject.weekly_hours || subject.horas_semanales || 0,
                    estado: subject.is_active !== false ? 'activa' : 'inactiva',
                    descripcion: subject.description || subject.descripcion || ''
                }));
                
                console.log('Materias cargadas para filtrado:', subjects);
                console.log('Grado a filtrar:', grade);
            }
            
            console.log('Materias filtradas:', subjects);
            
            // Mostrar las materias filtradas
            this.displaySubjects(subjects);
            
            // Guardar en cache para futuros usos
            this.cache.set('subjects', subjects);
            
        } catch (error) {
            Logger.error('Error al filtrar materias:', error);
            this.notifications.show('Error al filtrar materias', 'warning');
            
            // Fallback a tabla vacía
            this.displaySubjects([]);
        } finally {
            this.loadingManager.hide(tableBody);
        }
    }
    
    showNoResultsMessage(table, show, message) {
        let messageRow = table.querySelector('.no-results-message');
        
        if (show && !messageRow) {
            messageRow = document.createElement('tr');
            messageRow.className = 'no-results-message';
            messageRow.innerHTML = `
                <td colspan="100" style="text-align: center; padding: 40px; color: #666;">
                    <i class="fas fa-search" style="font-size: 48px; margin-bottom: 10px; display: block;"></i>
                    ${message}
                </td>
            `;
            table.appendChild(messageRow);
        } else if (!show && messageRow) {
            messageRow.remove();
        }
    }
    
    // ========== ACCIONES DE TABLA ==========
    
    handleEditAction(itemId, row, tableId) {
        // Obtener la tabla a la que pertenece la fila
        console.log('Edit action:', { itemId, tableId, row });
        const table = row.closest('table');
        const tableBody = table.querySelector('tbody');
        
        // Determinar qué tabla es basándonos en su contenido
        if (tableBody.id === 'studentsTableBody') {
            this.editStudent(itemId, row);
        } else if (tableBody.id === 'teachersTableBody') {
            this.editTeacher(itemId, row);
        } else if (tableBody.id === 'subjectsTableBody') {
            this.editSubject(itemId, row);
        } else {
            this.notifications.show(`Editando registro ID: ${itemId}`, 'info');
        }
    }
    async editStudent(itemId, row) {
        console.log('Editando estudiante ID:', itemId);
        
        // Asegurar que los datos estén cargados
        let students = this.cache.get('students');
        console.log('Estudiantes en cache:', students);
        
        if (!students) {
            await this.loadStudents();
            students = this.cache.get('students') || [];
        }

        const student = students.find(s => s.id == itemId);
        console.log('Estudiante encontrado:', student);

        if (!student) {
            this.notifications.show('Estudiante no encontrado', 'error');
            return;
        }

        // Mostrar confirmación antes de editar
        const studentName = student.nombre_completo || `${student.first_name} ${student.last_name}`;
        const confirmed = confirm(`¿Está seguro que quiere modificar los datos de ${studentName}?`);

        if (!confirmed) {
            return;
        }

        // Primero, cargar los datos en el formulario
        this.loadStudentFormData(student);

        // Luego abrir el modal
        this.openModal('student', 'Editar Estudiante', true);
        
        // Guardar índice para actualización
        this.currentEditIndex = itemId;
        this.currentStudentEditIndex = itemId; // También actualizar el índice específico
    }

    loadStudentFormData(student) {
        // Obtener referencias a los elementos del formulario
        const noCedulaCheckbox = document.getElementById('noCedulaCheckbox');
        const cedulaInput = document.getElementById('modalCedula');
        const codigoContainer = document.getElementById('codigoEstudianteContainer');
        const codigoInput = document.getElementById('modalCodigoEstudiante');
        const changeCodeBtn = document.getElementById('changeCodeBtn');
        const switchToCedulaBtn = document.getElementById('switchToCedulaBtn');

        // Configurar checkbox y campos según si tiene cédula o no
        const noCedula = student.tiene_cedula === false || (!student.cedula && student.codigo_estudiante);
        
        if (noCedula) {
            // No tiene cédula - mostrar código
            if (noCedulaCheckbox) noCedulaCheckbox.checked = true;
            if (cedulaInput) {
                cedulaInput.value = '';
                cedulaInput.disabled = true;
                cedulaInput.required = false;
                cedulaInput.placeholder = 'Sin cédula';
            }
            if (codigoInput) {
                codigoInput.value = student.codigo_estudiante || '';
                codigoInput.readOnly = true;
                codigoInput.style.backgroundColor = '#f5f5f5';
            }
            if (codigoContainer) codigoContainer.style.display = 'block';
            if (changeCodeBtn) {
                changeCodeBtn.style.display = 'inline-block';
                changeCodeBtn.innerHTML = '<i class="fas fa-edit"></i> Cambiar Código';
            }
            if (switchToCedulaBtn) switchToCedulaBtn.style.display = 'inline-block';
        } else {
            // Tiene cédula - mostrar campo normal
            if (noCedulaCheckbox) noCedulaCheckbox.checked = false;
            if (cedulaInput) {
                cedulaInput.value = student.cedula || '';
                cedulaInput.disabled = false;
                cedulaInput.required = true;
                cedulaInput.placeholder = 'Ingrese cédula';
            }
            if (codigoInput) {
                codigoInput.value = '';
                codigoInput.readOnly = true;
            }
            if (codigoContainer) codigoContainer.style.display = 'none';
            if (changeCodeBtn) changeCodeBtn.style.display = 'none';
            if (switchToCedulaBtn) switchToCedulaBtn.style.display = 'none';
        }

        // Cargar todos los campos disponibles
        const setValue = (id, value) => {
            const element = document.getElementById(id);
            if (element) element.value = value || '';
        };

        setValue('modalNombre', student.nombre_completo || '');
        setValue('modalFechaNacimiento', student.fecha_nacimiento || student.birth_date || '');
        setValue('modalLugarNacimiento', student.lugar_nacimiento || '');
        setValue('modalEdad', student.edad || '');
        setValue('modalSexo', student.sexo || student.gender || '');
        setValue('modalDireccion', student.direccion || student.address || '');
        setValue('modalCorreo', student.correo || student.email || '');
        setValue('modalTelefono', student.telefono || student.phone || '');
        setValue('modalTelefonoCasa', student.telefono_casa || '');
        setValue('modalFechaIngreso', student.fecha_ingreso || '');

        // Discapacidad y enfermedad
        setValue('modalDiscapacidad', student.tiene_discapacidad ? 'Sí' : 'No');
        setValue('modalTipoDiscapacidad', student.tipo_discapacidad || '');
        setValue('modalEnfermedad', student.tiene_enfermedad ? 'Sí' : 'No');
        setValue('modalTipoEnfermedad', student.tipo_enfermedad || '');
        setValue('modalObservacionesSalud', student.observaciones_salud || '');

        // Actualizar estado de campos condicionales
        const discapacidadSelect = document.getElementById('modalDiscapacidad');
        const enfermedadSelect = document.getElementById('modalEnfermedad');
        const tipoDiscapacidadInput = document.getElementById('modalTipoDiscapacidad');
        const tipoEnfermedadInput = document.getElementById('modalTipoEnfermedad');
        
        if (discapacidadSelect && tipoDiscapacidadInput) {
            tipoDiscapacidadInput.disabled = discapacidadSelect.value !== 'Sí';
        }
        
        if (enfermedadSelect && tipoEnfermedadInput) {
            tipoEnfermedadInput.disabled = enfermedadSelect.value !== 'Sí';
        }

        // Cargar nivel y grados
        const nivelSelect = document.getElementById('modalNivel');
        if (nivelSelect && student.nivel) {
            nivelSelect.value = student.nivel;
            
            // Disparar el evento para actualizar grados
            nivelSelect.dispatchEvent(new Event('change'));
            
            // Esperar un momento para que se actualicen los selects
            setTimeout(() => {
                const gradoSelect = document.getElementById('modalGrado');
                const seccionSelect = document.getElementById('modalSeccion');
                
                if (gradoSelect && student.grado) {
                    // Buscar la opción que coincida
                    for (let option of gradoSelect.options) {
                        if (option.value === student.grado || option.text.includes(student.grado)) {
                            gradoSelect.value = option.value;
                            break;
                        }
                    }
                }
                
                if (seccionSelect && student.seccion && student.nivel === 'secundaria') {
                    seccionSelect.value = student.seccion;
                }
            }, 100);
        }

        // Cargar información del representante
        setValue('modalRepresentante', student.representante || '');
        setValue('modalCedulaRepresentante', student.cedula_representante || '');
        setValue('modalParentesco', student.parentesco || '');
        setValue('modalTelefonoRepresentante', student.telefono_representante || '');
        setValue('modalCorreoRepresentante', student.correo_representante || '');
    }

    // Modificar la función openModal para manejar correctamente la edición
    openModal(modalType, title, isEditing = false) {
        Logger.debug(`Abriendo modal: ${modalType}`);
        
        const modal = this.modals[modalType];
        if (!modal) {
            Logger.error(`Modal no encontrado: ${modalType}`);
            return;
        }
        
        // Actualizar título
        const titleElement = modal.querySelector('.modal-header h3');
        if (titleElement) {
            titleElement.textContent = title;
        }
        
        // Solo limpiar el formulario si no es edición
        if (!isEditing) {
            const form = modal.querySelector('form');
            if (form) {
                form.reset();
                
                // Resetear elementos específicos del formulario de estudiante
                if (modalType === 'student') {
                    this.resetStudentForm();
                }
            }
        }
        
        // Mostrar modal
        modal.style.display = 'block';
        document.body.style.overflow = 'hidden';
        
        // Enfocar primer campo
        setTimeout(() => {
            const firstInput = modal.querySelector('input, select, textarea');
            if (firstInput) firstInput.focus();
        }, 100);
    }

    resetStudentForm() {
        const cedulaInput = document.getElementById('modalCedula');
        const codigoContainer = document.getElementById('codigoEstudianteContainer');
        const codigoInput = document.getElementById('modalCodigoEstudiante');
        const changeCodeBtn = document.getElementById('changeCodeBtn');
        const switchToCedulaBtn = document.getElementById('switchToCedulaBtn');
        const noCedulaCheckbox = document.getElementById('noCedulaCheckbox');

        if (cedulaInput) {
            cedulaInput.disabled = false;
            cedulaInput.required = true;
            cedulaInput.placeholder = 'Ingrese cédula';
            cedulaInput.value = '';
        }
        if (codigoContainer) codigoContainer.style.display = 'none';
        if (codigoInput) {
            codigoInput.value = '';
            codigoInput.readOnly = true;
            codigoInput.style.backgroundColor = '#f5f5f5';
        }
        if (changeCodeBtn) {
            changeCodeBtn.style.display = 'none';
            changeCodeBtn.innerHTML = '<i class="fas fa-edit"></i> Cambiar Código';
        }
        if (switchToCedulaBtn) switchToCedulaBtn.style.display = 'none';
        if (noCedulaCheckbox) noCedulaCheckbox.checked = false;
        
        // Resetear nivel y grados
        const nivelSelect = document.getElementById('modalNivel');
        if (nivelSelect) {
            nivelSelect.value = '';
            nivelSelect.dispatchEvent(new Event('change'));
        }
    }
    
    async editTeacher(itemId, row) {
        // Asegurar que los datos estén cargados
        let teachers = this.cache.get('teachers');
        if (!teachers) {
            await this.loadTeachers();
            teachers = this.cache.get('teachers') || [];
        }

        const teacher = teachers.find(t => t.id == itemId);

        if (!teacher) {
            this.notifications.show('Docente no encontrado. Intente recargar la página.', 'error');
            return;
        }

        // Mostrar confirmación antes de editar
        const teacherName = teacher.nombre_completo || `${teacher.first_name} ${teacher.last_name}`;
        const confirmed = confirm(`¿Está seguro que quiere modificar los datos de ${teacherName}?`);

        if (!confirmed) {
            return;
        }

        // Abrir modal primero
        this.openModal('teacher', 'Editar Docente', true);
        
        // Cargar datos en el formulario
        document.getElementById('teacherCedula').value = teacher.cedula || '';
        document.getElementById('teacherNombre').value = teacher.nombre_completo || '';
        document.getElementById('teacherEdad').value = teacher.edad || '';
        document.getElementById('teacherCorreo').value = teacher.correo || '';
        document.getElementById('teacherEspecialidad').value = teacher.especialidad || '';
        document.getElementById('teacherFechaIngreso').value = teacher.fecha_ingreso || '';
        // NUEVOS CAMPOS
        document.getElementById('teacherAreaTrabajo').value = teacher.area_trabajo || 'primaria';
        document.getElementById('teacherCargo').value = teacher.cargo || 'docente';
        // Campos existentes
        document.getElementById('teacherDireccion').value = teacher.direccion || '';
        document.getElementById('teacherTelefono').value = teacher.telefono || '';
        
        // Guardar índice para actualización
        this.currentEditIndex = itemId;
    }
    
    async handleDeleteAction(itemId, row, tableId) {
        const itemName = row.cells[1]?.textContent || 'este registro';
        
        if (!confirm(`¿Está seguro de eliminar "${itemName}"? Esta acción no se puede deshacer.`)) {
            return;
        }
        
        const deleteBtn = row.querySelector('.btn-action.delete');
        if (deleteBtn) {
            deleteBtn.disabled = true;
            deleteBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';
        }
        
        try {
            // Eliminar el registro de la API
            const response = await fetch('/api/admin/subjects', {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ id: itemId })
            });
            
            if (response.ok) {
                row.remove();
                this.notifications.show(`"${itemName}" ha sido eliminado`, 'success');

                // Limpiar cache correspondiente y recargar datos
                if (tableId?.includes('student')) {
                    this.cache.clear('students');
                    await this.loadStudents();
                } else if (tableId?.includes('teacher')) {
                    this.cache.clear('teachers');
                    await this.loadTeachers();
                } else if (tableId?.includes('subject')) {
                    this.cache.clear('subjects');
                    await this.loadSubjects();
                }

                // Actualizar estadísticas del dashboard
                this.loadDashboardStats();
            } else {
                throw new Error('Error al eliminar el registro');
            }
            
        } catch (error) {
            Logger.error('Error al eliminar:', error);
            this.notifications.show('Error al eliminar el registro', 'error');
            
            if (deleteBtn) {
                deleteBtn.disabled = false;
                deleteBtn.innerHTML = '<i class="fas fa-trash"></i>';
            }
        }
    }
    
    handleSaveGrades(row) {
        const saveBtn = row.querySelector('.btn-action.save');
        if (!saveBtn) return;
        
        const originalHtml = saveBtn.innerHTML;
        saveBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';
        saveBtn.disabled = true;
        
        // Simular guardado
        setTimeout(() => {
            this.notifications.show('Notas guardadas correctamente', 'success');
            saveBtn.innerHTML = originalHtml;
            saveBtn.disabled = false;
        }, 800);
    }
    
    // ========== FUNCIONALIDADES ESPECÍFICAS ==========
    
    setupCertificateGenerator() {
        const searchBtn = document.getElementById('searchPersonBtn');
        const generateBtn = document.getElementById('generatePdfBtn');
        
        if (searchBtn) {
            searchBtn.addEventListener('click', () => this.searchPersonForCertificate());
        }
        
        if (generateBtn) {
            generateBtn.addEventListener('click', () => this.generateCertificatePDF());
        }
        
        // Configurar listener para cambio de tipo de constancia
        this.setupCertificateTypeListener();
    }
    
    searchPersonForCertificate() {
        const cedulaInput = document.getElementById('cedulaInput');
        const cedula = cedulaInput?.value.trim();
        
        if (!cedula) {
            this.notifications.show('Ingrese un número de cédula', 'warning');
            return;
        }
        
        // Realizar búsqueda en el backend
        fetch(`/api/admin/search-person?cedula=${encodeURIComponent(cedula)}`)
        .then(response => {
            if (!response.ok) {
                throw new Error('No se encontró a la persona');
            }
            return response.json();
        })
        .then(data => {
            this.displayPersonInfo(data);
            this.updateCertificatePreview(data);
            this.notifications.show('Personal encontrado', 'success');
        })
        .catch(error => {
            console.error('Error al buscar la persona:', error);
            this.notifications.show('No se encontró personal con esa cédula', 'error');
        });
    }
    
    searchPersonByCedula(cedula) {
        // En una aplicación real, esta función buscaría en la base de datos
        // Primero, intentamos buscar un estudiante
        const students = this.cache.get('students') || [];
        const student = students.find(s => s.cedula === cedula);
        if (student) {
            return {
                nombre: student.nombre_completo,
                cedula: student.cedula,
                cargo: `${student.grado} - ${student.nivel} - Sección ${student.section}`,
                fechaIngreso: 'Fecha de matrícula',
                tipo: 'estudiante'
            };
        }
        
        // Si no es estudiante, intentamos buscar un docente
        const teachers = this.cache.get('teachers') || [];
        const teacher = teachers.find(t => t.cedula === cedula);
        if (teacher) {
            return {
                nombre: teacher.nombre_completo,
                cedula: teacher.cedula,
                cargo: teacher.especialidad,
                fechaIngreso: 'Fecha de ingreso',
                tipo: 'docente'
            };
        }
        
        return null;
    }
    
    displayPersonInfo(data) {
        document.getElementById('infoNombre').value = data.nombre;
        document.getElementById('infoCedula').value = data.cedula;
        document.getElementById('infoCargo').value = data.cargo;
        document.getElementById('infoFechaIngreso').value = data.fechaIngreso;
        
        const personInfo = document.getElementById('personInfo');
        if (personInfo) {
            personInfo.style.display = 'block';
        }
    }
    
    updateCertificatePreview(data) {
        document.getElementById('previewNombre').textContent = data.nombre;
        document.getElementById('previewCedula').textContent = data.cedula;
        document.getElementById('previewCargo').textContent = data.cargo;
        document.getElementById('previewFechaIngreso').textContent = data.fechaIngreso;
    }
    
    // Función para mostrar/ocultar campos según el tipo de constancia
    setupCertificateTypeListener() {
        const certificateTypeSelect = document.getElementById('certificateType');
        
        if (certificateTypeSelect) {
            certificateTypeSelect.addEventListener('change', () => {
                const certificateType = certificateTypeSelect.value;
                
                // Ocultar todos los campos condicionales
                document.getElementById('salaryField').style.display = 'none';
                document.getElementById('antiguedadField').style.display = 'none';
                document.getElementById('gradoField').style.display = 'none';
                document.getElementById('nivelField').style.display = 'none';
                document.getElementById('seccionField').style.display = 'none';
                
                // Mostrar campos relevantes según el tipo de constancia
                if (certificateType === 'sueldo') {
                    document.getElementById('salaryField').style.display = 'flex';
                } else if (certificateType === 'antiguedad') {
                    document.getElementById('antiguedadField').style.display = 'flex';
                } else if (certificateType === 'estudio') {
                    document.getElementById('gradoField').style.display = 'flex';
                    document.getElementById('nivelField').style.display = 'flex';
                    document.getElementById('seccionField').style.display = 'flex';
                }
            });
        }
    }
    
    generateCertificatePDF() {
        const cedulaInput = document.getElementById('cedulaInput');
        const cedula = cedulaInput?.value.trim();
        const certificateType = document.getElementById('certificateType').value;
        
        if (!cedula) {
            this.notifications.show('Primero debe buscar un personal por cédula', 'warning');
            return;
        }
        
        // Obtener datos personalizados
        const customData = {
            nombre: document.getElementById('infoNombre').value,
            cedula: document.getElementById('infoCedula').value,
            cargo: document.getElementById('infoCargo').value,
            fecha_ingreso: document.getElementById('infoFechaIngreso').value,
            fecha_emision: document.getElementById('infoFechaEmision').value,
            salario: document.getElementById('infoSalario').value,
            antiguedad: document.getElementById('infoAntiguedad').value,
            grado: document.getElementById('infoGrado').value,
            nivel: document.getElementById('infoNivel').value,
            seccion: document.getElementById('infoSeccion').value
        };
        
        // Filtrar datos vacíos
        Object.keys(customData).forEach(key => {
            if (!customData[key]) {
                delete customData[key];
            }
        });
        
        this.notifications.show('Generando PDF de constancia...', 'info');
        
        // Enviar solicitud al backend para generar el PDF
        fetch('/api/admin/generate-certificate', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                cedula: cedula,
                type: certificateType,
                custom_data: customData
            })
        })
        .then(response => {
            if (!response.ok) {
                throw new Error('Error al generar la constancia');
            }
            return response.blob(); // Obtener el blob del PDF
        })
        .then(blob => {
            // Crear un enlace para descargar el PDF
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `constancia_${cedula}.pdf`;
            document.body.appendChild(a);
            a.click();
            
            // Limpiar
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
            
            this.notifications.show('PDF generado correctamente', 'success');
        })
        .catch(error => {
            console.error('Error al generar el PDF:', error);
            this.notifications.show('Error al generar la constancia', 'error');
        });
    }
    
    setupGradesManagement() {
        const loadBtn = document.getElementById('loadStudentsForGrades');
        if (loadBtn) {
            loadBtn.addEventListener('click', () => this.loadStudentsForGrades());
        }

        const saveAllBtn = document.getElementById('saveAllGradesBtn');
        if (saveAllBtn) {
            saveAllBtn.addEventListener('click', () => this.saveAllGrades());
        }

        const nivelSelect = document.getElementById('notasNivel');
        if (nivelSelect) {
            nivelSelect.addEventListener('change', () => this.actualizarGradosNotas());
            // No set default value
        }

        const gradoSelect = document.getElementById('notasGrado');
        if (gradoSelect) {
            gradoSelect.addEventListener('change', () => this.loadSubjectsForGrade());
        }

        // Event delegation for save buttons
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('save-grade-btn') || e.target.closest('.save-grade-btn')) {
                const btn = e.target.classList.contains('save-grade-btn') ? e.target : e.target.closest('.save-grade-btn');
                const studentId = btn.dataset.student;
                const materiaId = btn.dataset.materia;
                this.saveStudentGrades(btn);
            }
        });

        // Event delegation for grade inputs to calculate final grade
        document.addEventListener('input', (e) => {
            if (e.target.classList.contains('grade-input')) {
                this.updatePromedio(e.target);
            }
        });
    }
    
    async loadGrades() {
        const nivel = document.getElementById('notasNivel')?.value;
        const grado = document.getElementById('notasGrado')?.value;
        const seccion = document.getElementById('notasSeccion')?.value;
        const materia = document.getElementById('notasMateria')?.value;
        const lapso = document.getElementById('notasLapso')?.value;

        const isPrimaria = nivel === 'primaria';

        if (!nivel || !grado || (!isPrimaria && !seccion) || !materia || !lapso) {
            const message = isPrimaria ?
                'Seleccione nivel, grado, materia y lapso' :
                'Seleccione nivel, grado, sección, materia y lapso';
            this.notifications.show(message, 'warning');
            return;
        }

        const container = document.getElementById('gradesContainer');
        const tableBody = document.getElementById('gradesStudentsBody');
        const titleElement = document.getElementById('gradesTitle');
        const selectedGradeSection = document.getElementById('selectedGradeSection');
        const selectedSubject = document.getElementById('selectedSubject');

        this.loadingManager.show(container, 'Cargando estudiantes y notas...');

        try {
            // Obtener estudiantes
            const studentsResponse = await fetch(`/api/admin/students-by-grade?nivel=${encodeURIComponent(nivel)}&grade=${encodeURIComponent(grado)}&section=${encodeURIComponent(seccion || '')}`);
            if (!studentsResponse.ok) {
                throw new Error('Error al cargar estudiantes');
            }
            const students = await studentsResponse.json();

            // Obtener notas existentes
            const gradesResponse = await fetch(`/api/admin/grades?grade=${encodeURIComponent(grado)}&section=${encodeURIComponent(seccion || '')}&subject=${encodeURIComponent(materia)}`);
            if (!gradesResponse.ok) {
                throw new Error('Error al cargar notas existentes');
            }
            const existingGrades = await gradesResponse.json();

            // Crear mapa de notas existentes por estudiante y lapso
            const gradesMap = {};
            existingGrades.forEach(grade => {
                if (!gradesMap[grade.student_id]) {
                    gradesMap[grade.student_id] = {};
                }
                gradesMap[grade.student_id][grade.lapso] = grade.grade_value;
            });

            // Limpiar tabla
            tableBody.innerHTML = '';

            // Agregar filas para cada estudiante
            students.forEach((student, index) => {
                const row = document.createElement('tr');

                const studentGrades = gradesMap[student.id] || {};

                row.innerHTML = `
                    <td>${index + 1}</td>
                    <td>${student.nombre_completo}</td>
                    <td>${student.cedula}</td>
                    <td><input type="number" class="grade-input" data-student-id="${student.id}" data-lapso="1" value="${studentGrades['1'] || ''}" min="0" max="20" step="0.1"></td>
                    <td><input type="number" class="grade-input" data-student-id="${student.id}" data-lapso="2" value="${studentGrades['2'] || ''}" min="0" max="20" step="0.1"></td>
                    <td><input type="number" class="grade-input" data-student-id="${student.id}" data-lapso="3" value="${studentGrades['3'] || ''}" min="0" max="20" step="0.1"></td>
                    <td class="final-grade" id="final-${student.id}">--</td>
                    <td class="status" id="status-${student.id}">--</td>
                    <td>
                        <button class="btn btn-sm btn-primary save-grade-btn" data-student-id="${student.id}">
                            <i class="fas fa-save"></i> Guardar
                        </button>
                    </td>
                `;

                tableBody.appendChild(row);
            });

            // Actualizar título
            const seccionText = isPrimaria ? '' : ` - ${seccion}`;
            selectedGradeSection.textContent = `${nivel} - ${grado}${seccionText}`;
            selectedSubject.textContent = document.getElementById('notasMateria').options[document.getElementById('notasMateria').selectedIndex].text;

            // Mostrar contenedor
            container.style.display = 'block';

            // Calcular promedios iniciales
            document.querySelectorAll('.grade-input').forEach(input => {
                this.calculateFinalGrade(input.dataset.studentId);
            });
            this.calculateGradeSummary();

            this.notifications.show(`Cargadas ${students.length} estudiantes`, 'success');

        } catch (error) {
            Logger.error('Error al cargar notas:', error);
            this.notifications.show('Error al cargar los datos', 'error');
        } finally {
            this.loadingManager.hide(container);
        }
    }

    async saveStudentGrade(studentId) {
        const materia = document.getElementById('notasMateria')?.value;

        if (!materia) {
            this.notifications.show('Error: Materia no seleccionada', 'error');
            return;
        }

        // Obtener todas las notas del estudiante
        const gradeInputs = document.querySelectorAll(`.grade-input[data-student-id="${studentId}"]`);
        const grades = [];

        gradeInputs.forEach(input => {
            const lapso = input.dataset.lapso;
            const grade = parseFloat(input.value);

            if (!isNaN(grade) && grade >= 0 && grade <= 20) {
                grades.push({
                    student_id: parseInt(studentId),
                    subject_id: parseInt(materia),
                    grade_value: grade,
                    lapso: parseInt(lapso),
                    is_final: false
                });
            }
        });

        if (grades.length === 0) {
            this.notifications.show('No hay notas válidas para guardar', 'warning');
            return;
        }

        try {
            const response = await fetch('/api/admin/grades', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    grades: grades
                })
            });

            if (response.ok) {
                this.notifications.show('Notas guardadas exitosamente', 'success');
                this.calculateFinalGrade(studentId);
                this.calculateGradeSummary();
            } else {
                throw new Error('Error al guardar las notas');
            }
        } catch (error) {
            Logger.error('Error al guardar notas:', error);
            this.notifications.show('Error al guardar las notas', 'error');
        }
    }

    async saveAllGrades() {
        const materia = document.getElementById('notasMateria')?.value;
        if (!materia) {
            this.notifications.show('Error: Materia no seleccionada', 'error');
            return;
        }

        const grades = [];
        const gradeInputs = document.querySelectorAll('.grade-input');

        gradeInputs.forEach(input => {
            const grade = parseFloat(input.value);
            if (!isNaN(grade) && grade >= 0 && grade <= 20) {
                grades.push({
                    student_id: parseInt(input.dataset.studentId),
                    subject_id: parseInt(materia),
                    grade_value: grade,
                    lapso: parseInt(input.dataset.lapso),
                    is_final: false
                });
            }
        });

        if (grades.length === 0) {
            this.notifications.show('No hay notas válidas para guardar', 'warning');
            return;
        }

        try {
            const response = await fetch('/api/admin/grades', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ grades })
            });

            if (response.ok) {
                this.notifications.show(`${grades.length} notas guardadas exitosamente`, 'success');
                // Recalcular promedios después de guardar
                document.querySelectorAll('.grade-input').forEach(input => {
                    this.calculateFinalGrade(input.dataset.studentId);
                });
                this.calculateGradeSummary();
            } else {
                throw new Error('Error al guardar las notas');
            }
        } catch (error) {
            Logger.error('Error al guardar notas:', error);
            this.notifications.show('Error al guardar las notas', 'error');
        }
    }

    calculateFinalGrade(studentId) {
        const inputs = document.querySelectorAll(`.grade-input[data-student-id="${studentId}"]`);
        let sum = 0;
        let count = 0;

        inputs.forEach(input => {
            const value = parseFloat(input.value);
            if (!isNaN(value) && value >= 0) {
                sum += value;
                count++;
            }
        });

        const finalGrade = count > 0 ? (sum / count).toFixed(1) : '--';
        const finalElement = document.getElementById(`final-${studentId}`);
        const statusElement = document.getElementById(`status-${studentId}`);

        if (finalElement) {
            finalElement.textContent = finalGrade;
        }

        if (statusElement && finalGrade !== '--') {
            const grade = parseFloat(finalGrade);
            if (grade >= 10) {
                statusElement.textContent = 'Aprobado';
                statusElement.className = 'status approved';
            } else {
                statusElement.textContent = 'Reprobado';
                statusElement.className = 'status failed';
            }
        }
    }

    calculateGradeSummary() {
        const finalGrades = document.querySelectorAll('.final-grade');
        let total = 0;
        let approved = 0;
        let failed = 0;
        let validGrades = 0;

        finalGrades.forEach(element => {
            const grade = parseFloat(element.textContent);
            if (!isNaN(grade)) {
                total += grade;
                validGrades++;
                if (grade >= 10) {
                    approved++;
                } else {
                    failed++;
                }
            }
        });

        const average = validGrades > 0 ? (total / validGrades).toFixed(1) : '0.0';

        document.getElementById('totalStudentsCount').textContent = finalGrades.length;
        document.getElementById('averageGrade').textContent = average;
        document.getElementById('approvedCount').textContent = approved;
        document.getElementById('failedCount').textContent = failed;

        document.getElementById('gradesSummary').style.display = 'block';
    }



    setupScheduleManagement() {
        const loadBtn = document.getElementById('loadScheduleBtn');
        const printBtn = document.getElementById('printAdminScheduleBtn');
        
        if (loadBtn) {
            loadBtn.addEventListener('click', () => this.loadTeacherSchedule());
        }
        
        if (printBtn) {
            printBtn.addEventListener('click', () => this.printSchedule());
        }
    }
    
    async loadTeacherSchedule() {
        const teacherSelect = document.getElementById('teacherSelect');
        const teacherId = teacherSelect?.value;
        
        if (!teacherId) {
            this.notifications.show('Seleccione un docente', 'warning');
            return;
        }
        
        const container = document.getElementById('adminScheduleContainer');
        if (!container) return;
        
        const loadBtn = document.getElementById('loadScheduleBtn');
        const originalHtml = loadBtn.innerHTML;
        
        try {
            loadBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Cargando...';
            loadBtn.disabled = true;
            
            // Simular carga
            await new Promise(resolve => setTimeout(resolve, 1200));
            
            container.style.display = 'block';
            this.notifications.show('Horario cargado correctamente', 'success');
            
        } catch (error) {
            Logger.error('Error al cargar horario:', error);
            this.notifications.show('Error al cargar el horario', 'error');
        } finally {
            loadBtn.innerHTML = originalHtml;
            loadBtn.disabled = false;
        }
    }
    handleEditAction(itemId, row, tableId) {
        // Obtener la tabla a la que pertenece la fila
        const table = row.closest('table');
        const tableBody = table.querySelector('tbody');
        
        // Determinar qué tabla es basándonos en su ID o contenido
        if (tableBody && tableBody.id === 'studentsTableBody') {
            this.editStudent(itemId, row);
        } else if (tableBody && tableBody.id === 'teachersTableBody') {
            this.editTeacher(itemId, row);
        } else if (tableBody && tableBody.id === 'subjectsTableBody') {
            this.editSubject(itemId, row);
        } else {
            this.notifications.show(`Editando registro ID: ${itemId}`, 'info');
        }
    }


    // Mostrar estudiantes asignados a un docente
    showTeacherStudents(teacherId, row) {
        const teachers = this.cache.get('teachers') || [];
        const teacher = teachers.find(t => t.id == teacherId);
        
        if (!teacher) {
            this.notifications.show('Docente no encontrado', 'error');
            return;
        }
        
        // Obtener materias asignadas al docente
        const subjects = this.cache.get('subjects') || [];
        const teacherSubjects = subjects.filter(s => s.docente_id == teacherId || s.docente_nombre === teacher.nombre_completo);
        
        // Obtener estudiantes del cache
        const students = this.cache.get('students') || [];
        
        // Filtrar estudiantes por los grados que enseña el docente
        const teacherGrades = teacherSubjects.map(s => s.grado);
        const assignedStudents = students.filter(student => {
            // Verificar si el área de trabajo del docente coincide con el nivel del estudiante
            const areaMatch = teacher.area_trabajo === 'ambas' ||
                             teacher.area_trabajo === student.nivel;
            
            // Verificar si el grado del estudiante está en los grados que enseña
            const gradeMatch = teacherGrades.length === 0 || teacherGrades.some(grade => {
                const studentGrade = student.grado?.toLowerCase().replace(/\s+/g, '-');
                const teacherGrade = grade?.toLowerCase().replace(/\s+/g, '-');
                return studentGrade?.includes(teacherGrade) || teacherGrade?.includes(studentGrade);
            });
            
            return areaMatch;
        });
        
        // Crear y mostrar el modal con los estudiantes
        this.showStudentsModal(teacher, assignedStudents, teacherSubjects);
    }
    
    // Mostrar modal con lista de estudiantes
    showStudentsModal(teacher, students, subjects) {
        // Remover modal existente si hay uno
        const existingModal = document.getElementById('studentsListModal');
        if (existingModal) {
            existingModal.remove();
        }
        
        // Crear el modal
        const modal = document.createElement('div');
        modal.id = 'studentsListModal';
        modal.className = 'modal';
        modal.style.cssText = 'display: block; position: fixed; z-index: 10000; left: 0; top: 0; width: 100%; height: 100%; background-color: rgba(0,0,0,0.5);';
        
        const subjectsList = subjects.length > 0
            ? subjects.map(s => `<span class="subject-badge" style="
                background: #e3f2fd;
                color: #1565c0;
                padding: 4px 10px;
                border-radius: 15px;
                font-size: 0.8rem;
                margin: 2px;
                display: inline-block;
            ">${s.nombre} (${s.grado})</span>`).join('')
            : '<span style="color: #666;">Sin materias asignadas</span>';
        
        const studentsTable = students.length > 0
            ? `<table style="width: 100%; border-collapse: collapse; margin-top: 15px;">
                <thead>
                    <tr style="background: #f5f5f5;">
                        <th style="padding: 12px; text-align: left; border-bottom: 2px solid #ddd;">Cédula</th>
                        <th style="padding: 12px; text-align: left; border-bottom: 2px solid #ddd;">Nombre</th>
                        <th style="padding: 12px; text-align: left; border-bottom: 2px solid #ddd;">Nivel</th>
                        <th style="padding: 12px; text-align: left; border-bottom: 2px solid #ddd;">Grado/Año</th>
                        <th style="padding: 12px; text-align: left; border-bottom: 2px solid #ddd;">Sección</th>
                    </tr>
                </thead>
                <tbody>
                    ${students.map(s => `
                        <tr style="border-bottom: 1px solid #eee;">
                            <td style="padding: 10px;">${this.escapeHtml(s.cedula)}</td>
                            <td style="padding: 10px;">${this.escapeHtml(s.nombre_completo)}</td>
                            <td style="padding: 10px;">${s.nivel === 'preescolar' ? 'Preescolar' : s.nivel === 'primaria' ? 'Primaria' : 'Secundaria'}</td>
                            <td style="padding: 10px;">${s.grado?.replace('-', ' ') || ''}</td>
                            <td style="padding: 10px;">${s.seccion || '-'}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>`
            : `<div style="text-align: center; padding: 40px; color: #666;">
                <i class="fas fa-users-slash" style="font-size: 48px; margin-bottom: 10px; display: block;"></i>
                <p>No hay estudiantes asignados a este docente</p>
                <p style="font-size: 0.9rem;">Los estudiantes se asignan según el área de trabajo y las materias del docente.</p>
            </div>`;
        
        modal.innerHTML = `
            <div class="modal-content" style="
                background: white;
                margin: 5% auto;
                padding: 0;
                border-radius: 12px;
                width: 90%;
                max-width: 900px;
                max-height: 80vh;
                overflow: hidden;
                box-shadow: 0 5px 30px rgba(0,0,0,0.3);
            ">
                <div class="modal-header" style="
                    background: linear-gradient(135deg, #1a237e 0%, #3949ab 100%);
                    color: white;
                    padding: 20px 25px;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                ">
                    <div>
                        <h3 style="margin: 0; font-size: 1.3rem;">
                            <i class="fas fa-users" style="margin-right: 10px;"></i>
                            Estudiantes de ${this.escapeHtml(teacher.nombre_completo)}
                        </h3>
                        <p style="margin: 5px 0 0 0; font-size: 0.9rem; opacity: 0.9;">
                            ${teacher.especialidad || 'Docente'} - ${teacher.area_trabajo === 'preescolar' ? 'Preescolar' : teacher.area_trabajo === 'primaria' ? 'Primaria' : teacher.area_trabajo === 'secundaria' ? 'Secundaria' : 'Todas las Áreas'}
                        </p>
                    </div>
                    <span class="close-students-modal" style="
                        font-size: 28px;
                        cursor: pointer;
                        opacity: 0.8;
                        transition: opacity 0.2s;
                    ">&times;</span>
                </div>
                <div class="modal-body" style="padding: 25px; max-height: 60vh; overflow-y: auto;">
                    <div style="margin-bottom: 20px;">
                        <h4 style="margin: 0 0 10px 0; color: #333;">
                            <i class="fas fa-book" style="margin-right: 8px; color: #1a237e;"></i>
                            Materias Asignadas:
                        </h4>
                        <div>${subjectsList}</div>
                    </div>
                    
                    <div>
                        <h4 style="margin: 0 0 10px 0; color: #333;">
                            <i class="fas fa-user-graduate" style="margin-right: 8px; color: #1a237e;"></i>
                            Estudiantes (${students.length}):
                        </h4>
                        ${studentsTable}
                    </div>
                </div>
                <div class="modal-footer" style="
                    padding: 15px 25px;
                    background: #f5f5f5;
                    text-align: right;
                    border-top: 1px solid #eee;
                ">
                    <button class="btn-close-students" style="
                        background: #1a237e;
                        color: white;
                        border: none;
                        padding: 10px 25px;
                        border-radius: 6px;
                        cursor: pointer;
                        font-size: 14px;
                        transition: background 0.2s;
                    ">Cerrar</button>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        document.body.style.overflow = 'hidden';
        
        // Event listeners para cerrar
        const closeModal = () => {
            modal.remove();
            document.body.style.overflow = '';
        };
        
        modal.querySelector('.close-students-modal').addEventListener('click', closeModal);
        modal.querySelector('.btn-close-students').addEventListener('click', closeModal);
        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeModal();
        });
        
        // Cerrar con Escape
        const escapeHandler = (e) => {
            if (e.key === 'Escape') {
                closeModal();
                document.removeEventListener('keydown', escapeHandler);
            }
        };
        document.addEventListener('keydown', escapeHandler);
    }

    async editSubject(itemId, row) {
        const subjects = this.cache.get('subjects') || [];
        const subject = subjects.find(s => s.id == itemId);
        
        if (!subject) {
            this.notifications.show('Materia no encontrada', 'error');
            return;
        }
        
        // Cargar datos en el formulario
        document.getElementById('modalSubjectCode').value = subject.codigo || '';
        document.getElementById('modalSubjectName').value = subject.nombre || '';
        document.getElementById('modalSubjectGrade').value = subject.grado || '';
        document.getElementById('modalSubjectHours').value = subject.horas_semanales || 5;
        document.getElementById('modalSubjectActive').value = subject.estado === 'activa' ? 'true' : 'false';
        document.getElementById('modalSubjectDescription').value = subject.descripcion || '';
        
        // Guardar índice para actualización
        this.currentSubjectEditIndex = itemId;
        
        // Mostrar modal
        this.openModal('subject', 'Editar Materia');
    }
    printSchedule() {
        this.notifications.show('Preparando horario para impresión...', 'info');
        
        // Simular preparación para impresión
        setTimeout(() => {
            window.print();
        }, 800);
    }
    
    setupStudentTransition() {
        const loadBtn = document.getElementById('loadStudentsForTransition');
        const executeBtn = document.getElementById('executeTransition');
        
        if (loadBtn) {
            loadBtn.addEventListener('click', () => this.loadStudentsForTransition());
        }
        
        if (executeBtn) {
            executeBtn.addEventListener('click', () => this.executeStudentTransition());
        }
    }
    
    loadStudentsForTransition() {
        const currentGrade = document.getElementById('currentGrade')?.value;
        
        if (!currentGrade) {
            this.notifications.show('Seleccione un grado', 'warning');
            return;
        }
        
        const table = document.getElementById('transitionTable');
        if (table) {
            table.style.display = 'block';
            this.notifications.show(`Estudiantes del grado ${currentGrade} cargados`, 'success');
        }
    }
    
    executeStudentTransition() {
        this.notifications.show('Transición de estudiantes en proceso...', 'info');
        
        // Simular transición
        setTimeout(() => {
            this.notifications.show('Transición completada exitosamente', 'success');
        }, 2000);
    }
    
    setupReports() {
        const reportButtons = document.querySelectorAll('.report-card button');
        
        reportButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                const reportType = e.target.closest('.report-card').querySelector('h3').textContent;
                this.generateReport(reportType);
            });
        });
    }
    
    async generateReport(reportType) {
        const button = event?.target;
        const originalText = button?.textContent;
        
        if (button) {
            button.textContent = 'Generando...';
            button.disabled = true;
        }
        
        this.notifications.show(`Generando reporte: ${reportType}`, 'info');
        
        try {
            // Mapear tipo de reporte a la ruta Flask correspondiente
            let url = '';
            if (reportType.includes('Rendimiento Académico')) {
                url = '/api/admin/generate-academic-report';
            } else if (reportType.includes('Matrícula')) {
                url = '/api/admin/generate-enrollment-report';
            } else if (reportType.includes('Asistencia')) {
                url = '/api/admin/generate-attendance-report';
            } else {
                throw new Error('Tipo de reporte no reconocido');
            }
            
            // Solicitar el PDF al servidor
            const response = await fetch(url);
            if (!response.ok) {
                throw new Error(`Error al generar reporte: ${response.statusText}`);
            }
            
            // Convertir la respuesta a blob
            const blob = await response.blob();
            
            // Crear enlace para descarga
            const link = document.createElement('a');
            const blobUrl = window.URL.createObjectURL(blob);
            link.href = blobUrl;
            
            // Establecer nombre de archivo
            let fileName = '';
            if (reportType.includes('Rendimiento Académico')) {
                fileName = 'reporte_rendimiento_academico.pdf';
            } else if (reportType.includes('Matrícula')) {
                fileName = 'reporte_matricula.pdf';
            } else if (reportType.includes('Asistencia')) {
                fileName = 'reporte_asistencia.pdf';
            }
            
            link.download = fileName;
            document.body.appendChild(link);
            link.click();
            
            // Limpiar
            document.body.removeChild(link);
            window.URL.revokeObjectURL(blobUrl);
            
            this.notifications.show(`Reporte "${reportType}" generado correctamente`, 'success');
            
        } catch (error) {
            Logger.error('Error al generar reporte:', error);
            this.notifications.show(`Error al generar reporte: ${error.message}`, 'error');
        } finally {
            if (button) {
                button.textContent = originalText;
                button.disabled = false;
            }
        }
    }
    
    // ========== UTILIDADES ==========
    
    escapeHtml(text) {
        if (!text) return '';
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
    


    // Mobile menu functionality
    toggleMobileMenu() {
        const sidebar = document.querySelector('.sidebar');
        const overlay = document.getElementById('sidebarOverlay');

        if (sidebar && overlay) {
            sidebar.classList.toggle('open');
            overlay.classList.toggle('open');
        }
    }

    closeMobileMenu() {
        const sidebar = document.querySelector('.sidebar');
        const overlay = document.getElementById('sidebarOverlay');

        if (sidebar && overlay) {
            sidebar.classList.remove('open');
            overlay.classList.remove('open');
        }
    }

    handleInitializationError(error) {
        // Mostrar mensaje de error al usuario
        const mainContent = document.querySelector('.main-content');
        if (mainContent) {
            mainContent.innerHTML = `
                <div style="text-align: center; padding: 60px 20px; color: #d32f2f;">
                    <i class="fas fa-exclamation-triangle" style="font-size: 64px; margin-bottom: 20px;"></i>
                    <h2 style="margin-bottom: 15px;">Error al cargar el panel de administración</h2>
                    <p style="margin-bottom: 25px; color: #666;">
                        Ha ocurrido un error al inicializar el sistema. Por favor, intente recargar la página.
                    </p>
                    <div style="margin-bottom: 20px; padding: 15px; background: #ffebee; border-radius: 8px; text-align: left;">
                        <strong>Detalles técnicos:</strong><br>
                        <code style="font-size: 12px; color: #b71c1c;">${error.message}</code>
                    </div>
                    <button onclick="window.location.reload()" style="
                        background: #2196F3;
                        color: white;
                        border: none;
                        padding: 12px 30px;
                        border-radius: 6px;
                        cursor: pointer;
                        font-size: 16px;
                        transition: background 0.3s;
                    ">
                        <i class="fas fa-redo"></i> Recargar página
                    </button>
                </div>
            `;
        }
    }
    
    logout() {
        if (confirm('¿Estás seguro de que deseas cerrar sesión?')) {
            // Limpiar datos de sesión
            localStorage.removeItem('currentUser');
            localStorage.removeItem('authToken');
            localStorage.removeItem('rememberedUser');
            
            // Limpiar cache
            this.cache.clear();
            
            // Redirigir a página principal
            this.notifications.show('Sesión cerrada correctamente', 'info');
            setTimeout(() => {
                window.location.href = 'pruebas.index.html';
            }, 1000);
        }
    }
}

// ========== INICIALIZACIÓN ==========
document.addEventListener('DOMContentLoaded', () => {
    try {
        // Crear estilos para animaciones de notificaciones
        const style = document.createElement('style');
        style.textContent = `
            @keyframes slideIn {
                from {
                    transform: translateX(100%);
                    opacity: 0;
                }
                to {
                    transform: translateX(0);
                    opacity: 1;
                }
            }
            
            @keyframes slideOut {
                from {
                    transform: translateX(0);
                    opacity: 1;
                }
                to {
                    transform: translateX(100%);
                    opacity: 0;
                }
            }
        `;
        document.head.appendChild(style);
        
        // Inicializar el panel
        window.adminPanel = new AdminPanel();
        adminPanel.initialize();
        
        // Test: Ejecutar loadSubjects() directamente para verificar
        console.log('=== Inicialización completada ===');
        console.log('Objeto adminPanel creado:', window.adminPanel);
        
        // Ejecutar loadSubjects() después de un pequeño delay para asegurar que el DOM está listo
        setTimeout(() => {
            console.log('=== Ejecutando loadSubjects() ===');
            adminPanel.loadSubjects()
                .then(() => {
                    console.log('loadSubjects() completado');
                    console.log('Materias cargadas:', adminPanel.cache.get('subjects'));
                })
                .catch((error) => {
                    console.error('Error en loadSubjects():', error);
                    console.error('Stack trace:', error.stack);
                });
        }, 500);
        
    } catch (error) {
        console.error('Error crítico al inicializar la aplicación:', error);
        
        // Mostrar mensaje de error crítico
        document.body.innerHTML = `
            <div style="
                position: fixed;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                display: flex;
                align-items: center;
                justify-content: center;
                background: white;
                z-index: 99999;
                padding: 20px;
            ">
                <div style="text-align: center; max-width: 500px;">
                    <i class="fas fa-bug" style="font-size: 72px; color: #d32f2f; margin-bottom: 20px;"></i>
                    <h1 style="color: #d32f2f; margin-bottom: 20px;">Error Crítico</h1>
                    <p style="margin-bottom: 20px; color: #666;">
                        Lo sentimos, ha ocurrido un error crítico en la aplicación.
                        Por favor, contacte al administrador del sistema.
                    </p>
                    <button onclick="window.location.href='index.html'" style="
                        background: #2196F3;
                        color: white;
                        border: none;
                        padding: 12px 30px;
                        border-radius: 6px;
                        cursor: pointer;
                        font-size: 16px;
                        margin: 10px;
                    ">
                        <i class="fas fa-home"></i> Volver al inicio
                    </button>
                    <button onclick="window.location.reload()" style="
                        background: #4CAF50;
                        color: white;
                        border: none;
                        padding: 12px 30px;
                        border-radius: 6px;
                        cursor: pointer;
                        font-size: 16px;
                        margin: 10px;
                    ">
                        <i class="fas fa-redo"></i> Reintentar
                    </button>
                </div>
            </div>
        `;
    }
});

// Manejo de errores global
window.addEventListener('error', (event) => {
    console.error('Error global capturado:', event.error);
});

window.addEventListener('unhandledrejection', (event) => {
    console.error('Promesa no manejada:', event.reason);
});

// Exportar para acceso global si es necesario
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { AdminPanel, Logger, DataCache };
}
