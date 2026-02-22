// Sistema de Login Completo
console.log('Sistema de login cargado correctamente');
document.addEventListener('DOMContentLoaded', function() {
    // Elementos del DOM
    const loginForm = document.getElementById('loginForm');
    console.log('loginForm:', loginForm);
    const registerForm = document.getElementById('registerForm');
    const forgotPasswordForm = document.getElementById('forgotPasswordForm');
    const loginContainer = document.querySelector('.login-container');
    const registerContainer = document.querySelector('.register-container');
    const forgotContainer = document.querySelector('.forgot-password-container');
    const successModal = document.getElementById('successModal');
    const modalClose = document.getElementById('modalClose');

    // API base URL - cambiar según el entorno
    const API_BASE = 'http://localhost:5000';

    // Cambiar entre formularios
    document.getElementById('showRegister').addEventListener('click', function(e) {
        e.preventDefault();
        showForm('register');
    });

    document.getElementById('showLogin').addEventListener('click', function(e) {
        e.preventDefault();
        showForm('login');
    });

    document.getElementById('showForgotPassword').addEventListener('click', function(e) {
        e.preventDefault();
        showForm('forgot');
    });

    document.getElementById('backToLogin').addEventListener('click', function(e) {
        e.preventDefault();
        showForm('login');
    });

    function showForm(formType) {
        // Ocultar todos los formularios
        loginContainer.classList.remove('active');
        registerContainer.classList.remove('active');
        forgotContainer.classList.remove('active');

        // Mostrar el formulario seleccionado
        switch(formType) {
            case 'login':
                loginContainer.classList.add('active');
                break;
            case 'register':
                registerContainer.classList.add('active');
                break;
            case 'forgot':
                forgotContainer.classList.add('active');
                break;
        }
    }

    // Indicadores de tipo de usuario
    document.querySelectorAll('.type-option').forEach(option => {
        option.addEventListener('click', function() {
            const type = this.getAttribute('data-type');
            
            // Remover clase active de todos
            document.querySelectorAll('.type-option').forEach(el => {
                el.classList.remove('active');
            });
            
            // Agregar clase active al seleccionado
            this.classList.add('active');
        });
    });

    // Mostrar/ocultar contraseña
    document.querySelectorAll('.toggle-password').forEach(button => {
        button.addEventListener('click', function() {
            const passwordInput = this.parentElement.querySelector('input');
            const icon = this.querySelector('i');
            
            if (passwordInput.type === 'password') {
                passwordInput.type = 'text';
                icon.classList.remove('fa-eye');
                icon.classList.add('fa-eye-slash');
            } else {
                passwordInput.type = 'password';
                icon.classList.remove('fa-eye-slash');
                icon.classList.add('fa-eye');
            }
        });
    });

    // Validación de fuerza de contraseña
    const regPassword = document.getElementById('regPassword');
    const passwordStrength = document.getElementById('passwordStrength');
    const passwordStrengthText = document.getElementById('passwordStrengthText');

    if (regPassword) {
        regPassword.addEventListener('input', function() {
            const password = this.value;
            const strength = calculatePasswordStrength(password);
            
            // Actualizar barra de fuerza
            passwordStrength.className = 'strength-fill';
            passwordStrength.classList.add(`strength-${strength.score}`);
            
            // Actualizar texto
            passwordStrengthText.textContent = strength.text;
            passwordStrengthText.style.color = strength.color;
        });
    }

    function calculatePasswordStrength(password) {
        let score = 0;
        
        if (password.length >= 8) score++;
        if (password.match(/[a-z]/)) score++;
        if (password.match(/[A-Z]/)) score++;
        if (password.match(/[0-9]/)) score++;
        if (password.match(/[^a-zA-Z0-9]/)) score++;
        
        const texts = [
            'Muy débil',
            'Débil',
            'Regular',
            'Fuerte',
            'Muy fuerte'
        ];
        
        const colors = [
            '#e74c3c',
            '#e74c3c',
            '#f39c12',
            '#3498db',
            '#27ae60'
        ];
        
        return {
            score: score,
            text: texts[score],
            color: colors[score]
        };
    }

    // Validación de formulario de registro
    if (registerForm) {
        registerForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const username = document.getElementById('regUsername').value.trim();
            const firstName = document.getElementById('regFirstName').value.trim();
            const lastName = document.getElementById('regLastName').value.trim();
            const email = document.getElementById('regEmail').value.trim();
            const cedula = document.getElementById('regCedula').value.trim();
            const userType = document.getElementById('regUserType').value;
            const password = document.getElementById('regPassword').value;
            const confirmPassword = document.getElementById('regConfirmPassword').value;
            const acceptTerms = document.getElementById('acceptTerms').checked;
            
            // Validaciones
            if (!validateUsername(username)) {
                showError('regUsername', 'El nombre de usuario debe tener al menos 3 caracteres y solo letras, números y guiones');
                return;
            }



            if (!validateName(firstName)) {
                showError('regFirstName', 'El nombre debe tener al menos 2 caracteres');
                return;
            }

            if (!validateName(lastName)) {
                showError('regLastName', 'El apellido debe tener al menos 2 caracteres');
                return;
            }
            
            if (!validateEmail(email)) {
                showError('regEmail', 'Por favor ingresa un correo electrónico válido');
                return;
            }
            
            if (!validateCedula(cedula)) {
                showError('regCedula', 'Por favor ingresa una cédula válida');
                return;
            }
            
            if (!userType) {
                showError('regUserType', 'Por favor selecciona un tipo de usuario');
                return;
            }
            
            if (password.length < 8) {
                showError('regPassword', 'La contraseña debe tener al menos 8 caracteres');
                return;
            }
            
            if (password !== confirmPassword) {
                showError('regConfirmPassword', 'Las contraseñas no coinciden');
                return;
            }
            
            if (!acceptTerms) {
                showError('acceptTerms', 'Debes aceptar los términos y condiciones');
                return;
            }
            
            // Registrar usuario
            registerUser({
                username,
                firstName,
                lastName,
                email,
                cedula,
                userType,
                password
            });
        });
    }

    // Función de validación de email
    function validateEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    }

    // Función de validación de nombre
    function validateName(name) {
        return name.length >= 2;
    }

    // Función de validación de nombre de usuario
    function validateUsername(username) {
        const re = /^[a-zA-Z0-9_-]{3,}$/;
        return re.test(username);
    }

    // Función de validación de cédula (formato básico)
    function validateCedula(cedula) {
        const re = /^\d{1,8}(\.\d{3}){0,2}$/;
        return re.test(cedula);
    }

    // Mostrar error en campo
    function showError(fieldId, message) {
        const field = document.getElementById(fieldId);
        const errorElement = field.parentElement.querySelector('.error-message') || createErrorElement(field.parentElement);
        
        field.classList.add('error');
        errorElement.textContent = message;
        errorElement.classList.add('show');
        
        // Scroll al campo con error
        field.scrollIntoView({ behavior: 'smooth', block: 'center' });
        field.focus();
    }

    // Crear elemento de error
    function createErrorElement(parent) {
        const errorElement = document.createElement('div');
        errorElement.className = 'error-message';
        parent.appendChild(errorElement);
        return errorElement;
    }

    // Limpiar errores
    function clearErrors() {
        document.querySelectorAll('.error').forEach(field => {
            field.classList.remove('error');
        });
        
        document.querySelectorAll('.error-message').forEach(error => {
            error.classList.remove('show');
        });
    }

    // Registro usando API
    async function registerUser(userData) {
        const btn = document.querySelector('.btn-register');
        btn.classList.add('loading');

        try {
            const response = await fetch(`${API_BASE}/api/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    username: userData.username,
                    email: userData.email,
                    cedula: userData.cedula,
                    first_name: userData.firstName,
                    last_name: userData.lastName,
                    user_type: userData.userType,
                    password: userData.password
                })
            });

            const data = await response.json();

            if (response.ok) {
                // Mostrar modal de éxito
                showModal(
                    '¡Cuenta Creada Exitosamente!',
                    `Tu cuenta ha sido creada correctamente con el nombre de usuario "${userData.username}". Ya puedes iniciar sesión.`,
                    'success'
                );

                // Limpiar formulario
                registerForm.reset();
                passwordStrength.className = 'strength-fill';
                passwordStrengthText.textContent = 'Seguridad de la contraseña';
                passwordStrengthText.style.color = '';

                // Volver al login después de 3 segundos
                setTimeout(() => {
                    showForm('login');
                }, 3000);
            } else {
                showError('regUsername', data.error || 'Error en el registro');
            }
        } catch (error) {
            console.error('Error de conexión:', error);
            showError('regUsername', 'Error de conexión. Intente nuevamente.');
        } finally {
            btn.classList.remove('loading');
        }
    }

    // Login Form
    console.log('loginForm:', loginForm);
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            console.log('Form submit event:', e);
            e.preventDefault();
            
            const username = document.getElementById('username').value.trim();
            const password = document.getElementById('password').value;
            const rememberMe = document.getElementById('rememberMe').checked;
            const userType = document.querySelector('.type-option.active').getAttribute('data-type');
            
            console.log('Form values:', { username, password, userType, rememberMe });
            
            // Limpiar errores anteriores
            clearErrors();
            
            // Validaciones básicas
            if (!username) {
                showError('username', 'Por favor ingresa tu usuario');
                return;
            }
            
            if (!password) {
                showError('password', 'Por favor ingresa tu contraseña');
                return;
            }
            
            // Autenticar con API
            loginUser(username, password, userType, rememberMe);
        });
    }

    // Login usando API
    async function loginUser(username, password, userType, rememberMe) {
        console.log('loginUser called with:', { username, password, userType, rememberMe });
        const btn = document.querySelector('.btn-login');
        btn.classList.add('loading');

        try {
            console.log('Fetching:', `${API_BASE}/api/login`);
            const response = await fetch(`${API_BASE}/api/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    username,
                    password,
                    user_type: userType,
                    remember_me: rememberMe
                })
            });

            console.log('API response status:', response.status);
            const data = await response.json();
            console.log('API data:', data);

            if (response.ok) {
                // Guardar token/session en localStorage
                localStorage.setItem('currentUser', JSON.stringify(data.user));
                if (rememberMe) {
                    localStorage.setItem('rememberedUser', username);
                }

                // Redireccionar
                console.log('Redirecting to:', data.redirect);
                setTimeout(() => {
                    console.log('Redirecting now...');
                    window.location.href = data.redirect;
                }, 1000);
            } else {
                showError('username', data.error || 'Error en el login');
            }
        } catch (error) {
            console.error('Error de conexión:', error);
            showError('username', 'Error de conexión. Intente nuevamente.');
        } finally {
            btn.classList.remove('loading');
        }
    }

    // Forgot Password Form
    if (forgotPasswordForm) {
        forgotPasswordForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const email = document.getElementById('forgotEmail').value.trim();
            
            if (!validateEmail(email)) {
                showError('forgotEmail', 'Por favor ingresa un correo electrónico válido');
                return;
            }
            
            simulatePasswordReset(email);
        });
    }

    // Recuperación de contraseña usando API
    async function simulatePasswordReset(email) {
        const btn = document.querySelector('.btn-forgot');
        btn.classList.add('loading');
        
        try {
            const response = await fetch(`${API_BASE}/api/forgot-password`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email })
            });

            const data = await response.json();
            
            if (response.ok) {
                showModal(
                    'Enlace Enviado',
                    `Se ha enviado un enlace para restablecer tu contraseña a ${email}. Por favor revisa tu bandeja de entrada.`,
                    'success'
                );
                forgotPasswordForm.reset();
            } else {
                showModal(
                    'Correo No Encontrado',
                    'No encontramos ninguna cuenta asociada a este correo electrónico.',
                    'error'
                );
            }
        } catch (error) {
            console.error('Error de conexión:', error);
            showModal(
                'Error',
                'Error de conexión. Intente nuevamente.',
                'error'
            );
        } finally {
            btn.classList.remove('loading');
        }
    }

    // Modal functions
    function showModal(title, message, type) {
        document.getElementById('modalTitle').textContent = title;
        document.getElementById('modalMessage').textContent = message;
        
        const modalIcon = document.querySelector('.modal-icon');
        modalIcon.className = 'modal-icon';
        modalIcon.classList.add(type);
        
        if (type === 'success') {
            modalIcon.innerHTML = '<i class="fas fa-check-circle"></i>';
        } else {
            modalIcon.innerHTML = '<i class="fas fa-exclamation-circle"></i>';
        }
        
        successModal.classList.add('active');
    }

    modalClose.addEventListener('click', function() {
        successModal.classList.remove('active');
    });

    // Cerrar modal al hacer click fuera
    successModal.addEventListener('click', function(e) {
        if (e.target === successModal) {
            successModal.classList.remove('active');
        }
    });

    // Recordar usuario
    const rememberedUser = localStorage.getItem('rememberedUser');
    if (rememberedUser) {
        document.getElementById('username').value = rememberedUser;
        document.getElementById('rememberMe').checked = true;
    }

    // Limpiar errores al cambiar campos
    document.querySelectorAll('input, select').forEach(field => {
        field.addEventListener('input', function() {
            this.classList.remove('error');
            const errorElement = this.parentElement.querySelector('.error-message');
            if (errorElement) {
                errorElement.classList.remove('show');
            }
        });
    });

    // Efectos de entrada para inputs
    document.querySelectorAll('input, select').forEach(field => {
        field.addEventListener('focus', function() {
            this.parentElement.style.transform = 'scale(1.02)';
        });
        
        field.addEventListener('blur', function() {
            this.parentElement.style.transform = 'scale(1)';
        });
    });
    console.log('Sistema de login cargado correctamente');
});