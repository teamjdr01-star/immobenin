// Configuration et données globales
const CONFIG = {
    API_URL: 'https://api.immobenin.bj/v1',
    MAP_DEFAULT_CENTER: [6.3725, 2.3581], // Cotonou
    MAP_DEFAULT_ZOOM: 10
};

// Liste des 77 communes du Bénin
const COMMUNES_BENIN = [
    // Département de l'Atlantique
    "Abomey-Calavi", "Allada", "Kpomassè", "Ouidah", "Sô-Ava", "Toffo", "Tori-Bossito", "Zè",
    // Département du Borgou
    "Bembèrèkè", "Kalalé", "N'Dali", "Nikki", "Parakou", "Pèrèrè", "Sinendé", "Tchaourou",
    // Département des Collines
    "Bantè", "Dassa-Zoumè", "Glazoué", "Ouèssè", "Savalou", "Savè",
    // Département du Couffo
    "Aplahoué", "Djakotomey", "Dogbo", "Klouékanmè", "Lalo", "Toviklin",
    // Département de la Donga
    "Bassila", "Copargo", "Djougou", "Ouaké",
    // Département du Littoral
    "Cotonou",
    // Département du Mono
    "Athiemè", "Bopa", "Comè", "Grand-Popo", "Houéyogbé", "Lokossa",
    // Département de l'Ouémé
    "Adjarra", "Adjohoun", "Aguégués", "Akpro-Missérété", "Avrankou", "Bonou", "Dangbo", "Porto-Novo", "Sèmè-Kpodji",
    // Département du Plateau
    "Ifangni", "Adja-Ouèrè", "Kétou", "Pobè", "Sakété",
    // Département du Zou
    "Abomey", "Agbangnizoun", "Bohicon", "Covè", "Djidja", "Ouinhi", "Zagnanado", "Za-Kpota", "Zogbodomey"
];

// Données d'exemple pour les propriétés (10 annonces)
const SAMPLE_PROPERTIES = [
    {
        id: 1,
        title: "Appartement moderne à Cotonou",
        price: "120,000 FCFA/mois",
        location: "Cotonou, Akpakpa",
        commune: "Cotonou",
        type: "Appartement",
        offerType: "location",
        bedrooms: 3,
        bathrooms: 2,
        area: "120 m²",
        description: "Bel appartement moderne situé dans un quartier calme de Cotonou. Proche des commodités et des transports. Appartement entièrement climatisé avec balcon offrant une belle vue.",
        images: [
            "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=800&q=80",
            "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=800&q=80",
            "https://images.unsplash.com/photo-1556909114-4d0d853e5e25?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=800&q=80",
            "https://images.unsplash.com/photo-1560185127-6ed189bf02f4?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=800&q=80"
        ],
        features: ["Climatisation", "Internet", "Cuisine équipée", "Parking sécurisé"],
        latitude: 6.3725,
        longitude: 2.3581,
        publisher: "Jean Dossou",
        userId: "user1"
    },
    // ... autres propriétés d'exemple
];

// Fonctions API (simulation)
class ApiService {
    static async getProperties(filters = {}) {
        // Simulation d'appel API
        return new Promise((resolve) => {
            setTimeout(() => {
                let filtered = [...SAMPLE_PROPERTIES];
                
                if (filters.commune) {
                    filtered = filtered.filter(p => p.commune === filters.commune);
                }
                
                if (filters.type) {
                    filtered = filtered.filter(p => p.type === filters.type);
                }
                
                if (filters.offerType) {
                    filtered = filtered.filter(p => p.offerType === filters.offerType);
                }
                
                if (filters.search) {
                    const searchTerm = filters.search.toLowerCase();
                    filtered = filtered.filter(p => 
                        p.title.toLowerCase().includes(searchTerm) ||
                        p.location.toLowerCase().includes(searchTerm) ||
                        p.commune.toLowerCase().includes(searchTerm)
                    );
                }
                
                resolve(filtered);
            }, 300);
        });
    }
    
    static async registerUser(userData) {
        // Simulation d'inscription
        return new Promise((resolve) => {
            setTimeout(() => {
                const user = {
                    id: "user" + Math.floor(Math.random() * 1000),
                    ...userData,
                    affiliates: 0,
                    earnings: 0,
                    subscription: "Plan Gratuit",
                    expiry: "31/12/2023",
                    affiliateCode: "immobenin.bj/affiliate/" + Math.random().toString(36).substr(2, 8).toUpperCase()
                };
                resolve(user);
            }, 500);
        });
    }
    
    static async loginUser(credentials) {
        // Simulation de connexion
        return new Promise((resolve) => {
            setTimeout(() => {
                const user = {
                    id: "user1",
                    username: "UtilisateurTest",
                    name: "Utilisateur Test",
                    email: "test@example.com",
                    phone: "+229 60 00 00 00",
                    commune: "Cotonou",
                    type: "bailleur",
                    affiliates: 5,
                    earnings: 125000,
                    subscription: "Plan Premium",
                    expiry: "31/12/2024",
                    affiliateCode: "immobenin.bj/affiliate/USER123"
                };
                resolve(user);
            }, 300);
        });
    }
    
    static async publishProperty(propertyData) {
        // Simulation de publication
        return new Promise((resolve) => {
            setTimeout(() => {
                const property = {
                    id: Date.now(),
                    ...propertyData,
                    createdAt: new Date().toISOString()
                };
                resolve(property);
            }, 500);
        });
    }
}

// Export pour utilisation dans d'autres modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { CONFIG, COMMUNES_BENIN, SAMPLE_PROPERTIES, ApiService };
}