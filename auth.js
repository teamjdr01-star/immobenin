// Gestion de l'authentification
class AuthManager {
    constructor(app) {
        this.app = app;
        this.setupAuthForms();
    }
    
    setupAuthForms() {
        // Formulaire de connexion
        document.getElementById('loginForm')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleLogin();
        });
        
        // Formulaire d'inscription
        document.getElementById('registerForm')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleRegister();
        });
        
        // Formulaire de profil
        document.getElementById('profileForm')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleProfileUpdate();
        });
        
        // Bouton déconnexion
        document.getElementById('logoutBtn')?.addEventListener('click', (e) => {
            e.preventDefault();
            this.handleLogout();
        });
        
        // Visualisation des mots de passe
        this.setupPasswordToggles();
    }
    
    async handleLogin() {
        const email = document.getElementById('loginEmail').value;
        const password = document.getElementById('loginPassword').value;
        
        try {
            const user = await ApiService.loginUser({ email, password });
            this.app.currentUser = user;
            localStorage.setItem('currentUser', JSON.stringify(user));
            this.app.updateAuthUI();
            this.app.closeModal('loginModal');
            
            // Mettre à jour le tableau de bord si ouvert
            if (window.dashboardManager) {
                window.dashboardManager.loadDashboardData();
            }
        } catch (error) {
            alert('Erreur de connexion: ' + error.message);
        }
    }
    
    async handleRegister() {
        const formData = {
            username: document.getElementById('registerUsername').value,
            name: document.getElementById('registerName').value,
            email: document.getElementById('registerEmail').value,
            phone: document.getElementById('registerPhone').value,
            commune: document.getElementById('registerCommune').value,
            type: document.getElementById('registerType').value,
            password: document.getElementById('registerPassword').value
        };
        
        // Validation du mot de passe
        const passwordError = this.validatePassword(formData.password);
        if (passwordError) {
            alert(passwordError);
            return;
        }
        
        if (formData.password !== document.getElementById('registerConfirmPassword').value) {
            alert('Les mots de passe ne correspondent pas!');
            return;
        }
        
        if (!document.getElementById('acceptTerms').checked) {
            alert('Vous devez accepter les termes et conditions!');
            return;
        }
        
        try {
            const user = await ApiService.registerUser(formData);
            this.app.currentUser = user;
            localStorage.setItem('currentUser', JSON.stringify(user));
            
            // Afficher confirmation email
            this.app.closeModal('registerModal');
            this.app.openModal('emailConfirmationModal');
            
            // Mettre à jour l'interface après confirmation
            setTimeout(() => {
                this.app.updateAuthUI();
                this.app.closeModal('emailConfirmationModal');
            }, 2000);
            
        } catch (error) {
            alert('Erreur d\'inscription: ' + error.message);
        }
    }
    
    async handleProfileUpdate() {
        if (!this.app.currentUser) return;
        
        const updates = {
            username: document.getElementById('profileUsername').value,
            email: document.getElementById('profileEmail').value,
            phone: document.getElementById('profilePhone').value,
            commune: document.getElementById('profileCommune').value
        };
        
        // Mettre à jour l'utilisateur
        Object.assign(this.app.currentUser, updates);
        localStorage.setItem('currentUser', JSON.stringify(this.app.currentUser));
        
        // Mettre à jour l'interface
        this.app.updateAuthUI();
        if (window.dashboardManager) {
            window.dashboardManager.loadDashboardData();
        }
        
        alert('Profil mis à jour avec succès!');
    }
    
    handleLogout() {
        this.app.logout();
        alert('Déconnexion réussie!');
    }
    
    validatePassword(password) {
        const minLength = 8;
        const hasUpperCase = /[A-Z]/.test(password);
        const hasLowerCase = /[a-z]/.test(password);
        const hasNumbers = /\d/.test(password);
        
        if (password.length < minLength) {
            return "Le mot de passe doit contenir au moins 8 caractères";
        }
        if (!hasUpperCase) {
            return "Le mot de passe doit contenir au moins une majuscule";
        }
        if (!hasLowerCase) {
            return "Le mot de passe doit contenir au moins une minuscule";
        }
        if (!hasNumbers) {
            return "Le mot de passe doit contenir au moins un chiffre";
        }
        return null;
    }
    
    setupPasswordToggles() {
        // Basculer la visibilité des mots de passe
        ['toggleLoginPassword', 'toggleRegisterPassword', 'toggleConfirmPassword'].forEach(id => {
            document.getElementById(id)?.addEventListener('click', function() {
                const targetId = this.id.replace('toggle', '').toLowerCase() + 'Password';
                const passwordInput = document.getElementById(targetId);
                if (passwordInput) {
                    passwordInput.type = passwordInput.type === 'password' ? 'text' : 'password';
                }
            });
        });
        
        // Validation en temps réel du mot de passe
        document.getElementById('registerPassword')?.addEventListener('input', function() {
            const errorElement = document.getElementById('passwordError');
            const error = this.validatePassword(this.value);
            
            if (error) {
                errorElement.textContent = error;
                errorElement.style.display = 'block';
            } else {
                errorElement.style.display = 'none';
            }
        }.bind(this));
    }
}

// Initialiser le gestionnaire d'authentification
document.addEventListener('DOMContentLoaded', () => {
    window.authManager = new AuthManager(app);
});