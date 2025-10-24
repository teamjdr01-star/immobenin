// Gestion du tableau de bord
class DashboardManager {
    constructor() {
        this.setupDashboard();
    }
    
    setupDashboard() {
        // Navigation dans le tableau de bord
        document.getElementById('dashboardBtn')?.addEventListener('click', (e) => {
            e.preventDefault();
            app.showPage('dashboard');
            this.loadDashboardData();
        });
        
        document.getElementById('myPropertiesBtn')?.addEventListener('click', (e) => {
            e.preventDefault();
            app.showPage('myProperties');
            window.propertiesManager.displayMyProperties();
        });
        
        document.getElementById('profileBtn')?.addEventListener('click', (e) => {
            e.preventDefault();
            app.showPage('profilePage');
            this.loadProfileData();
        });
        
        // Actions du tableau de bord
        document.getElementById('createAdFromDashboard')?.addEventListener('click', () => {
            app.showPage('home');
            document.getElementById('publishBtn').click();
        });
        
        document.getElementById('manageAdsFromDashboard')?.addEventListener('click', () => {
            app.showPage('myProperties');
            window.propertiesManager.displayMyProperties();
        });
        
        document.getElementById('subscriptionPlansBtn')?.addEventListener('click', (e) => {
            e.preventDefault();
            app.showPage('abonnements');
        });
    }
    
    // Charger les données du tableau de bord
    loadDashboardData() {
        if (!app.currentUser) return;
        
        // Mettre à jour les informations de base
        document.getElementById('dashboardAvatar').textContent = app.currentUser.username.charAt(0);
        document.getElementById('dashboardName').textContent = app.currentUser.username;
        document.getElementById('dashboardType').textContent = 
            app.currentUser.type === 'bailleur' ? 'Bailleur/Vendeur' : 'Locataire/Acheteur';
        
        // Statistiques pour les vendeurs/bailleurs
        if (app.currentUser.type === 'bailleur') {
            const userProperties = window.propertiesManager.properties.filter(p => p.userId === app.currentUser.id);
            const activeProperties = userProperties.length;
            const totalContacts = Math.floor(Math.random() * 100);
            const totalViews = Math.floor(Math.random() * 1000);
            const responseRate = Math.floor(Math.random() * 100);
            
            document.getElementById('activePropertiesCount').textContent = activeProperties;
            document.getElementById('totalContactsCount').textContent = totalContacts;
            document.getElementById('totalViewsCount').textContent = totalViews;
            document.getElementById('responseRate').textContent = responseRate + '%';
        }
        
        // Informations d'affiliation et d'abonnement
        document.getElementById('affiliatesCount').textContent = app.currentUser.affiliates || 0;
        document.getElementById('totalEarnings').textContent = (app.currentUser.earnings || 0) + ' FCFA';
        document.getElementById('subscriptionPlan').textContent = app.currentUser.subscription || 'Plan Gratuit';
        document.getElementById('subscriptionExpiry').textContent = 'Expire le: ' + (app.currentUser.expiry || '31/12/2023');
        document.getElementById('affiliateCode').textContent = app.currentUser.affiliateCode || 'immobenin.bj/affiliate/ABC123';
    }
    
    // Charger les données du profil
    loadProfileData() {
        if (!app.currentUser) return;
        
        document.getElementById('profileAvatar').textContent = app.currentUser.username.charAt(0);
        document.getElementById('profileName').textContent = app.currentUser.username;
        document.getElementById('profileType').textContent = app.currentUser.type === 'bailleur' ? 'Bailleur/Vendeur' : 'Locataire/Acheteur';
        document.getElementById('profileUsername').value = app.currentUser.username;
        document.getElementById('profileEmail').value = app.currentUser.email;
        document.getElementById('profilePhone').value = app.currentUser.phone || '';
        document.getElementById('profileCommune').value = app.currentUser.commune || '';
    }
}

// Initialiser le gestionnaire du tableau de bord
document.addEventListener('DOMContentLoaded', () => {
    window.dashboardManager = new DashboardManager();
});