// Gestion principale de l'application
class App {
    constructor() {
        this.currentUser = null;
        this.currentPage = 'home';
        this.init();
    }
    
    init() {
        this.loadCommunes();
        this.setupEventListeners();
        this.checkAuthStatus();
        this.showPage('home');
    }
    
    // Charger les communes dans les selects
    loadCommunes() {
        const selects = [
            document.getElementById('commune'),
            document.getElementById('publishCommune'),
            document.getElementById('registerCommune'),
            document.getElementById('profileCommune')
        ];
        
        selects.forEach(select => {
            if (select) {
                COMMUNES_BENIN.sort().forEach(commune => {
                    const option = document.createElement('option');
                    option.value = commune;
                    option.textContent = commune;
                    select.appendChild(option);
                });
            }
        });
    }
    
    // Configuration des écouteurs d'événements
    setupEventListeners() {
        // Navigation
        this.setupNavigation();
        
        // Recherche
        this.setupSearch();
        
        // Modales
        this.setupModals();
        
        // Authentification
        this.setupAuth();
    }
    
    setupNavigation() {
        // Navigation entre pages
        document.querySelectorAll('.nav-links a').forEach(link => {
            link.addEventListener('click', (e) => {
                const target = e.target.getAttribute('href');
                if (target.startsWith('#')) {
                    e.preventDefault();
                    this.showPage(target.substring(1));
                }
            });
        });
        
        // Boutons de retour
        document.getElementById('backToHome')?.addEventListener('click', () => this.showPage('home'));
        document.getElementById('backToHomeFromMyProperties')?.addEventListener('click', () => this.showPage('home'));
        document.getElementById('backToHomeFromHowItWorks')?.addEventListener('click', () => this.showPage('home'));
        document.getElementById('backToHomeFromPlans')?.addEventListener('click', () => this.showPage('home'));
        document.getElementById('backToHomeFromProfile')?.addEventListener('click', () => this.showPage('home'));
        document.getElementById('backToList')?.addEventListener('click', () => this.showPage('home'));
    }
    
    setupSearch() {
        const searchButton = document.getElementById('searchButton');
        const searchInput = document.getElementById('searchInput');
        
        searchButton?.addEventListener('click', () => this.performSearch());
        searchInput?.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.performSearch();
        });
        
        // Filtres de recherche
        ['commune', 'typeBien', 'typeOffre', 'budgetMax'].forEach(id => {
            document.getElementById(id)?.addEventListener('change', () => this.performSearch());
        });
    }
    
    setupModals() {
        // Gestion des modales
        this.setupModal('loginModal');
        this.setupModal('registerModal');
        this.setupModal('publishModal');
        this.setupModal('deleteConfirmationModal');
        this.setupModal('termsModal');
        this.setupModal('emailConfirmationModal');
        
        // Boutons d'ouverture de modales
        document.getElementById('loginBtn')?.addEventListener('click', () => this.openModal('loginModal'));
        document.getElementById('registerBtn')?.addEventListener('click', () => this.openModal('registerModal'));
        document.getElementById('publishBtn')?.addEventListener('click', () => this.openModal('publishModal'));
        
        // Navigation entre modales
        document.getElementById('showRegister')?.addEventListener('click', (e) => {
            e.preventDefault();
            this.closeModal('loginModal');
            this.openModal('registerModal');
        });
        
        document.getElementById('showLogin')?.addEventListener('click', (e) => {
            e.preventDefault();
            this.closeModal('registerModal');
            this.openModal('loginModal');
        });
    }
    
    setupAuth() {
        // Menu déroulant connexion
        const authBtn = document.getElementById('authBtn');
        const authDropdown = document.getElementById('authDropdown');
        
        authBtn?.addEventListener('click', () => {
            authDropdown.classList.toggle('show');
        });
        
        // Menu utilisateur
        const userAvatar = document.getElementById('userAvatar');
        const userDropdown = document.getElementById('userDropdown');
        
        userAvatar?.addEventListener('click', () => {
            userDropdown.classList.toggle('show');
        });
        
        // Fermer les menus en cliquant ailleurs
        document.addEventListener('click', (e) => {
            if (!e.target.matches('#authBtn')) {
                authDropdown?.classList.remove('show');
            }
            if (!userAvatar?.contains(e.target)) {
                userDropdown?.classList.remove('show');
            }
        });
    }
    
    setupModal(modalId) {
        const modal = document.getElementById(modalId);
        const closeBtn = modal?.querySelector('.close-modal');
        
        closeBtn?.addEventListener('click', () => this.closeModal(modalId));
        
        // Fermer en cliquant à l'extérieur
        window.addEventListener('click', (e) => {
            if (e.target === modal) {
                this.closeModal(modalId);
            }
        });
    }
    
    // Afficher une page spécifique
    showPage(pageId) {
        // Masquer toutes les pages
        const pages = [
            'accueil', 'proprietes', 'propertyDetail', 'dashboard', 
            'myProperties', 'comment-ca-marche-page', 'abonnements', 'profilePage'
        ];
        
        pages.forEach(id => {
            const element = document.getElementById(id);
            if (element) element.style.display = 'none';
        });
        
        // Afficher les sections d'accueil par défaut
        if (pageId === 'home') {
            document.querySelector('.hero').style.display = 'block';
            document.querySelector('.features').style.display = 'block';
            document.querySelector('.properties').style.display = 'block';
            this.currentPage = 'home';
        } else {
            // Afficher la page spécifique
            const targetPage = document.getElementById(pageId);
            if (targetPage) {
                targetPage.style.display = 'block';
                this.currentPage = pageId;
            }
        }
    }
    
    // Effectuer une recherche
    async performSearch() {
        const filters = {
            search: document.getElementById('searchInput')?.value || '',
            commune: document.getElementById('commune')?.value || '',
            type: document.getElementById('typeBien')?.value || '',
            offerType: document.getElementById('typeOffre')?.value || '',
            budgetMax: document.getElementById('budgetMax')?.value || ''
        };
        
        const properties = await ApiService.getProperties(filters);
        window.propertiesManager.displayProperties(properties);
    }
    
    // Gestion des modales
    openModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.style.display = 'flex';
        }
    }
    
    closeModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.style.display = 'none';
        }
    }
    
    // Vérifier le statut d'authentification
    checkAuthStatus() {
        const storedUser = localStorage.getItem('currentUser');
        if (storedUser) {
            this.currentUser = JSON.parse(storedUser);
            this.updateAuthUI();
        }
    }
    
    // Mettre à jour l'interface selon l'authentification
    updateAuthUI() {
        const authMenu = document.getElementById('authMenu');
        const userMenu = document.getElementById('userMenu');
        
        if (this.currentUser) {
            authMenu.style.display = 'none';
            userMenu.style.display = 'block';
            document.getElementById('userAvatar').textContent = this.currentUser.username.charAt(0);
        } else {
            authMenu.style.display = 'block';
            userMenu.style.display = 'none';
        }
    }
    
    // Déconnexion
    logout() {
        this.currentUser = null;
        localStorage.removeItem('currentUser');
        this.updateAuthUI();
        this.showPage('home');
    }
}

// Initialiser l'application
let app;
document.addEventListener('DOMContentLoaded', () => {
    app = new App();
});