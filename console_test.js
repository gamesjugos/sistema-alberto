// Test de ejecución de loadSubjects() directamente desde la consola
console.log('=== Test de loadSubjects() ===');

// Intentar obtener el objeto admin existente o crear uno nuevo
let admin;
try {
    // Intentar usar el admin existente
    admin = window.admin;
    if (!admin) {
        throw new Error('El objeto admin no existe');
    }
    console.log('Objeto admin existente encontrado');
} catch (error) {
    console.log('Creando nuevo objeto admin');
    admin = new AdminPanel();
    window.admin = admin;
}

// Ejecutar loadSubjects() y capturar la promesa
admin.loadSubjects()
    .then(() => {
        console.log('loadSubjects() completado');
        console.log('Materias cargadas:', admin.cache.get('subjects'));
    })
    .catch((error) => {
        console.error('Error en loadSubjects():', error);
    });
