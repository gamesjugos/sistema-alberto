// Panel Docente - Funcionalidades
document.addEventListener('DOMContentLoaded', function() {
    // ========== SECCIÓN 1: VERIFICACIÓN DE USUARIO ==========
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    if (!currentUser) {
        window.location.href = 'login.html';
        return;
    }

    if (currentUser.user_type !== 'teacher') {
        alert('No tienes permisos para acceder a esta página');
        window.location.href = 'login.html';
        return;
    }

    // ========== SECCIÓN 2: INICIALIZACIÓN ==========
    // Mostrar nombre del docente (SOLO desde currentUser)
    document.getElementById('teacherName').textContent = currentUser.name;
    document.querySelector('#dashboard .section-header p').textContent = 
        `Bienvenido, ${currentUser.name} - Resumen de sus actividades`;

    // Referencias globales DENTRO de este scope
    const navLinks = document.querySelectorAll('.nav-link');
    const contentSections = document.querySelectorAll('.content-section');

    // ========== SECCIÓN 3: NAVEGACIÓN ==========
    // Configurar navegación del sidebar
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            // Remover clase active de todos los enlaces
            navLinks.forEach(l => l.classList.remove('active'));
            
            // Agregar clase active al enlace clickeado
            this.classList.add('active');
            
            // Ocultar todas las secciones
            contentSections.forEach(section => section.classList.remove('active'));
            
            // Mostrar la sección correspondiente
            const targetId = this.getAttribute('href').substring(1);
            const targetSection = document.getElementById(targetId);
            if (targetSection) {
                targetSection.classList.add('active');
            }
            
            // Si es la sección "mismaterias", cargar los datos
            if (targetId === 'mismaterias') {
                loadMySubjectsSection();
            }
        });
    });

    // Función global para mostrar secciones desde action cards
    window.showSection = function(sectionId) {
        navLinks.forEach(l => l.classList.remove('active'));
        contentSections.forEach(section => section.classList.remove('active'));
        
        const targetLink = document.querySelector(`[href="#${sectionId}"]`);
        if (targetLink) targetLink.classList.add('active');
        
        const targetSection = document.getElementById(sectionId);
        if (targetSection) targetSection.classList.add('active');
        
        // Si es la sección "mismaterias", cargar los datos
        if (sectionId === 'mismaterias') {
            loadMySubjectsSection();
        }
    };

    // ========== SECCIÓN 4: CERRAR SESIÓN ==========
    document.getElementById('logoutBtn').addEventListener('click', function() {
        if (confirm('¿Estás seguro de que deseas cerrar sesión?')) {
            localStorage.removeItem('currentUser');
            localStorage.removeItem('rememberedUser');
            localStorage.removeItem('myTeacherAssignments');
            window.location.href = 'pruebas.index.html';
        }
    });

    // ========== SECCIÓN 5: CARGA DE ASIGNACIONES ==========
    // Cargar materias asignadas al docente
    function loadTeacherAssignments(teacherId) {
        // En una aplicación real, esto vendría de una API
        // Por ahora, simulamos datos desde localStorage
        const teacherAssignments = JSON.parse(localStorage.getItem('teacherAssignments')) || [];
        
        // Filtrar asignaciones del docente actual
        const myAssignments = teacherAssignments.filter(assignment => 
            assignment.teacherId === teacherId || assignment.teacherName === currentUser.name
        );
        
        if (myAssignments.length > 0) {
            // Guardar en localStorage para uso en otras secciones
            localStorage.setItem('myTeacherAssignments', JSON.stringify(myAssignments));
            
            // Actualizar dashboard con información
            updateDashboardWithAssignments(myAssignments);
            
            // Actualizar filtros con las materias asignadas
            updateFiltersWithAssignments(myAssignments);
        } else {
            // Si no hay asignaciones, mostrar mensaje de que no hay datos
            const emptyAssignments = [];
            localStorage.setItem('myTeacherAssignments', JSON.stringify(emptyAssignments));
            updateDashboardWithAssignments(emptyAssignments);
            updateFiltersWithAssignments(emptyAssignments);
        }
    }
    
    function updateDashboardWithAssignments(assignments) {
        // Actualizar estadísticas
        const uniqueSubjects = [...new Set(assignments.map(a => a.subject))];
        const subjectsCount = document.querySelector('.stat-card:nth-child(2) h3');
        if (subjectsCount) subjectsCount.textContent = uniqueSubjects.length;
        
        // Actualizar horario con materias reales
        updateScheduleWithAssignments(assignments);
        
        // Mostrar lista de materias en el dashboard
        showAssignedSubjects(assignments);
    }
    
    function showAssignedSubjects(assignments) {
        const quickActions = document.querySelector('.quick-actions');
        if (!quickActions) return;
        
        // Crear sección de materias asignadas si no existe
        let subjectsSection = document.getElementById('assignedSubjects');
        if (!subjectsSection) {
            subjectsSection = document.createElement('div');
            subjectsSection.id = 'assignedSubjects';
            subjectsSection.className = 'assigned-subjects';
            subjectsSection.innerHTML = `
                <h3>Materias y Secciones Asignadas</h3>
                <div class="subjects-list"></div>
            `;
            quickActions.parentNode.insertBefore(subjectsSection, quickActions);
        }
        
        const subjectsList = subjectsSection.querySelector('.subjects-list');
        subjectsList.innerHTML = '';
        
        assignments.forEach(assignment => {
            const subjectCard = document.createElement('div');
            subjectCard.className = 'subject-card';
            subjectCard.innerHTML = `
                <div class="subject-icon">
                    <i class="fas fa-book"></i>
                </div>
                <div class="subject-info">
                    <h4>${assignment.subject}</h4>
                    <p>${assignment.grade} Sección ${assignment.section}</p>
                    <small>${assignment.schedule || 'Horario por asignar'}</small>
                </div>
            `;
            subjectCard.addEventListener('click', function() {
                window.showSection('horario');
            });
            subjectsList.appendChild(subjectCard);
        });
    }
    
    function updateFiltersWithAssignments(assignments) {
        const materiaFilter = document.getElementById('materiaFilter');
        const notasMateria = document.getElementById('notasMateria');
        const claseAsistencia = document.getElementById('claseAsistencia');
        
        if (!materiaFilter || !notasMateria || !claseAsistencia) return;
        
        // Limpiar opciones existentes (excepto la primera)
        while (materiaFilter.options.length > 1) materiaFilter.remove(1);
        while (notasMateria.options.length > 1) notasMateria.remove(1);
        while (claseAsistencia.options.length > 1) claseAsistencia.remove(1);
        
        // Agregar materias asignadas
        assignments.forEach((assignment, index) => {
            const materiaText = `${assignment.subject} ${assignment.grade}${assignment.section}`;
            
            // Para filtro de estudiantes
            const option1 = new Option(materiaText, assignment.subject);
            materiaFilter.add(option1);
            
            // Para registro de notas
            const option2 = new Option(materiaText, assignment.subject);
            notasMateria.add(option2);
            
            // Para control de asistencia
            const option3 = new Option(`${assignment.subject} ${assignment.grade}${assignment.section}`, 
                                    `${assignment.subject}_${assignment.grade}${assignment.section}`);
            claseAsistencia.add(option3);
        });
    }
    
    function updateScheduleWithAssignments(assignments) {
        // Esta función actualizaría el horario con las materias reales del docente
        console.log('Horario actualizado con asignaciones:', assignments);
    }

    // ========== SECCIÓN 6: MIS MATERIAS ==========
    // Función para cargar la sección de Mis Materias
    function loadMySubjectsSection() {
        const myAssignments = JSON.parse(localStorage.getItem('myTeacherAssignments')) || [];
        const container = document.getElementById('subjectsContainer');
        
        if (!container || myAssignments.length === 0) {
            // Crear contenedor si no existe
            const section = document.getElementById('mismaterias');
            if (section && !container) {
                const newContainer = document.createElement('div');
                newContainer.id = 'subjectsContainer';
                newContainer.className = 'subjects-container';
                section.appendChild(newContainer);
            }
            return;
        }
        
        container.innerHTML = '';
        
        myAssignments.forEach(assignment => {
            const subjectCard = createSubjectCard(assignment);
            container.appendChild(subjectCard);
        });
        
        // Actualizar resumen
        updateSubjectsSummary(myAssignments);
    }
    
    function createSubjectCard(assignment) {
        const card = document.createElement('div');
        card.className = 'subject-card-full';
        
        // Calcular horas estimadas
        const hoursPerWeek = assignment.schedule ? assignment.schedule.split(',').length * 1 : 3;
        
        card.innerHTML = `
            <div class="subject-header">
                <div class="subject-icon-large">
                    <i class="fas fa-book"></i>
                </div>
                <div class="subject-title">
                    <h3>${assignment.subject}</h3>
                    <p>${assignment.grade}° Año - Sección ${assignment.section}</p>
                </div>
            </div>
            <div class="subject-details">
                <div class="detail-row">
                    <span class="detail-label">Código de Materia:</span>
                    <span class="detail-value">${assignment.subjectCode || 'MAT-001'}</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Horario:</span>
                    <span class="detail-value">${assignment.schedule || 'Por asignar'}</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Horas Semanales:</span>
                    <span class="detail-value">${hoursPerWeek} horas</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Período:</span>
                    <span class="detail-value">${assignment.period || '2024-2025'}</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Aula:</span>
                    <span class="detail-value">${assignment.classroom || 'A-' + assignment.section}</span>
                </div>
            </div>
        `;
        
        return card;
    }
    
    function updateSubjectsSummary(assignments) {
        const totalSubjects = assignments.length;
        const totalSections = [...new Set(assignments.map(a => a.section))].length;
        const totalHours = totalSubjects * 3; // Estimado
        
        // Actualizar elementos si existen
        const totalSubjectsEl = document.getElementById('totalSubjects');
        const totalSectionsEl = document.getElementById('totalSections');
        const totalHoursEl = document.getElementById('totalHours');
        
        if (totalSubjectsEl) totalSubjectsEl.textContent = totalSubjects;
        if (totalSectionsEl) totalSectionsEl.textContent = totalSections;
        if (totalHoursEl) totalHoursEl.textContent = totalHours;
    }

    // ========== SECCIÓN 7: FILTROS ESTUDIANTES ==========
    document.getElementById('materiaFilter')?.addEventListener('change', filterStudents);
    document.getElementById('gradoFilter')?.addEventListener('change', filterStudents);
    
    function filterStudents() {
        const materia = document.getElementById('materiaFilter')?.value || '';
        const grado = document.getElementById('gradoFilter')?.value || '';
        console.log(`Filtrando por materia: ${materia}, grado: ${grado}`);
    }

    // ========== SECCIÓN 8: NOTAS ==========
    document.getElementById('cargarEstudiantesBtn')?.addEventListener('click', function() {
        const grado = document.getElementById('notasGrado')?.value;
        const seccion = document.getElementById('notasSeccion')?.value;
        const materia = document.getElementById('notasMateria')?.value;
        const lapso = document.getElementById('notasLapso')?.value;
        
        if (!grado || !seccion || !materia || !lapso) {
            alert('Por favor, complete todos los filtros');
            return;
        }
        
        // Verificar que la materia esté asignada al docente
        const myAssignments = JSON.parse(localStorage.getItem('myTeacherAssignments')) || [];
        const isValidAssignment = myAssignments.some(assignment => 
            assignment.subject === materia && 
            assignment.grade === grado && 
            assignment.section === seccion
        );
        
        if (!isValidAssignment) {
            alert('No tiene permiso para registrar notas en esta materia/sección');
            return;
        }
        
        // Continuar con la carga de estudiantes...
        alert(`Cargando estudiantes de ${grado} sección ${seccion} para ${materia} - ${lapso} lapso`);
    });

    // Validación en tiempo real de notas
    document.addEventListener('input', function(e) {
        if (e.target.type === 'number' && e.target.closest('#estudiantesNotas')) {
            const value = parseFloat(e.target.value);
            if (value < 0 || value > 20) {
                e.target.classList.add('invalid');
            } else {
                e.target.classList.remove('invalid');
            }
        }
    });

    // Guardar notas individuales
    document.addEventListener('click', function(e) {
        if (e.target.closest('.btn-action.save')) {
            const row = e.target.closest('tr');
            const estudiante = row.cells[0].textContent;
            const nota = row.querySelector('input[type="number"]').value;
            const observaciones = row.querySelector('input[type="text"]').value;
            
            if (nota < 0 || nota > 20) {
                alert('La nota debe estar entre 0 y 20');
                return;
            }
            
            alert(`Nota de ${estudiante} guardada:\nNota: ${nota}\nObservaciones: ${observaciones}`);
        }
    });

    // Función para filtrar materias por grado
    function filterSubjectsByGrade() {
        const grado = document.getElementById('notasGrado')?.value;
        const notasMateria = document.getElementById('notasMateria');
        const notasSeccion = document.getElementById('notasSeccion');

        if (!notasMateria) return;

        // Limpiar opciones existentes (excepto la primera)
        while (notasMateria.options.length > 1) notasMateria.remove(1);

        // Resetear sección
        if (notasSeccion) {
            notasSeccion.value = '';
        }

        if (!grado) return;

        // Obtener asignaciones del docente
        const myAssignments = JSON.parse(localStorage.getItem('myTeacherAssignments')) || [];

        // Filtrar asignaciones por grado
        const filteredAssignments = myAssignments.filter(assignment => assignment.grade === grado);

        // Agregar materias filtradas
        const addedSubjects = new Set(); // Para evitar duplicados
        filteredAssignments.forEach(assignment => {
            if (!addedSubjects.has(assignment.subject)) {
                const option = new Option(`${assignment.subject} ${assignment.grade}${assignment.section}`, assignment.subject);
                notasMateria.add(option);
                addedSubjects.add(assignment.subject);
            }
        });
    }

    // Event listener para cambio de grado
    document.getElementById('notasGrado')?.addEventListener('change', filterSubjectsByGrade);

    // ========== SECCIÓN 9: ASISTENCIA ==========
    // Limitar fecha de asistencia a hoy o antes
    const fechaAsistencia = document.getElementById('fechaAsistencia');
    if (fechaAsistencia) {
        fechaAsistencia.max = new Date().toISOString().split('T')[0];
    }
    
    document.getElementById('cargarAsistenciaBtn')?.addEventListener('click', function() {
        const fecha = document.getElementById('fechaAsistencia')?.value;
        const clase = document.getElementById('claseAsistencia')?.value;
        
        if (!fecha || !clase) {
            alert('Por favor, seleccione fecha y clase');
            return;
        }
        
        alert(`Cargando lista de asistencia para ${clase} del ${fecha}`);
    });
    
    document.getElementById('guardarAsistenciaBtn')?.addEventListener('click', function() {
        const fecha = document.getElementById('fechaAsistencia')?.value;
        const clase = document.getElementById('claseAsistencia')?.value;
        
        if (!fecha || !clase) {
            alert('Primero debe cargar una lista de asistencia');
            return;
        }
        
        const asistencias = [];
        const rows = document.querySelectorAll('#listaAsistencia tr');
        
        rows.forEach(row => {
            const estudiante = row.cells[0].textContent;
            const estado = row.querySelector('.attendance-status')?.value;
            const observaciones = row.querySelector('input[type="text"]')?.value || '';
            
            asistencias.push({
                estudiante,
                estado,
                observaciones
            });
        });
        
        alert(`Asistencia guardada para ${clase} del ${fecha}\nTotal de estudiantes: ${asistencias.length}`);
        console.log('Datos de asistencia:', asistencias);
    });

    // ========== SECCIÓN 10: IMPRIMIR HORARIO ==========
    document.getElementById('printScheduleBtn')?.addEventListener('click', function() {
        printSchedule();
    });

    function printSchedule() {
        const printWindow = window.open('', '_blank');
        const teacherName = localStorage.getItem('currentUser') ?
            JSON.parse(localStorage.getItem('currentUser')).name : 'Prof. María Castillo';

        const scheduleHTML = `
            <!DOCTYPE html>
            <html>
            <head>
                <title>Horario de Clases - ${teacherName}</title>
                <style>
                    body { font-family: Arial, sans-serif; margin: 20px; }
                    .header { text-align: center; margin-bottom: 30px; }
                    .schedule { border-collapse: collapse; width: 100%; }
                    .schedule th, .schedule td {
                        border: 1px solid #000;
                        padding: 10px;
                        text-align: center;
                    }
                    .schedule th { background-color: #f0f0f0; }
                    .time-column { width: 120px; }
                    .day { width: 150px; }
                    .class { min-height: 60px; }
                    .math { background-color: #e3f2fd; }
                    .physics { background-color: #fff3e0; }
                    .free { background-color: #f5f5f5; color: #999; }
                    @media print { body { margin: 0; } }
                </style>
            </head>
            <body>
                <div class="header">
                    <h1>Complejo Educativo Fray Lucas de Zaragoza</h1>
                    <h2>Horario de Clases</h2>
                    <h3>${teacherName}</h3>
                </div>
                <table class="schedule">
                    <thead>
                        <tr>
                            <th class="time-column">Hora</th>
                            <th class="day">Lunes</th>
                            <th class="day">Martes</th>
                            <th class="day">Miércoles</th>
                            <th class="day">Jueves</th>
                            <th class="day">Viernes</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>7:00 - 8:00</td>
                            <td class="class math">Matemáticas 3A</td>
                            <td class="class free"></td>
                            <td class="class math">Matemáticas 3A</td>
                            <td class="class free"></td>
                            <td class="class math">Matemáticas 3A</td>
                        </tr>
                        <tr>
                            <td>8:00 - 9:00</td>
                            <td class="class physics">Física 3B</td>
                            <td class="class math">Matemáticas 3B</td>
                            <td class="class physics">Física 3B</td>
                            <td class="class math">Matemáticas 3B</td>
                            <td class="class physics">Física 3B</td>
                        </tr>
                    </tbody>
                </table>
            </body>
            </html>
        `;

        printWindow.document.write(scheduleHTML);
        printWindow.document.close();
        printWindow.print();
    }

    // ========== SECCIÓN 11: INICIALIZACIÓN FINAL ==========
    console.log('Panel docente cargado para:', currentUser.name);
    
    // Cargar asignaciones del docente (usar ID del usuario como teacherId)
    loadTeacherAssignments(currentUser.id || 1);
    
    // Asegurar que la sección dashboard esté activa al cargar
    if (!document.querySelector('.content-section.active')) {
        document.getElementById('dashboard').classList.add('active');
    }
});