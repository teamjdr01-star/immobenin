// Gestion des propriétés
class PropertiesManager {
    constructor() {
        this.properties = [...SAMPLE_PROPERTIES];
        this.setupProperties();
    }
    
    setupProperties() {
        // Afficher les propriétés au chargement
        this.displayProperties();
        
        // Écouteurs pour les boutons de détail
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('view-detail-btn')) {
                const propertyId = parseInt(e.target.getAttribute('data-id'));
                this.showPropertyDetail(propertyId);
            }
            
            if (e.target.classList.contains('delete-property')) {
                const propertyId = parseInt(e.target.getAttribute('data-id'));
                this.confirmDeleteProperty(propertyId);
            }
        });
    }
    
    // Afficher les propriétés dans la liste
    displayProperties(propertiesToDisplay = null) {
        const propertiesList = document.getElementById('propertiesList');
        const properties = propertiesToDisplay || this.properties;
        
        propertiesList.innerHTML = '';
        
        if (properties.length === 0) {
            document.getElementById('noResultsMessage').style.display = 'block';
            return;
        } else {
            document.getElementById('noResultsMessage').style.display = 'none';
        }
        
        properties.forEach(property => {
            const propertyCard = this.createPropertyCard(property);
            propertiesList.appendChild(propertyCard);
        });
    }
    
    // Créer une carte de propriété
    createPropertyCard(property) {
        const propertyCard = document.createElement('div');
        propertyCard.className = 'property-card';
        propertyCard.innerHTML = `
            <div class="property-image" style="background-image: url('${property.images[0]}')">
                <div class="property-badge ${property.offerType === 'location' ? 'badge-location' : 'badge-vente'}">
                    ${property.offerType === 'location' ? 'Location' : 'Vente'}
                </div>
                ${this.isUserProperty(property) ? `
                    <div class="property-actions">
                        <button class="btn btn-danger btn-sm delete-property" data-id="${property.id}" title="Supprimer cette annonce">🗑️</button>
                    </div>
                ` : ''}
            </div>
            <div class="property-info">
                <div class="property-price">${property.price}</div>
                <h3 class="property-title">${property.title}</h3>
                <div class="property-location">
                    <i>📍</i> ${property.location}
                </div>
                <div class="property-features">
                    ${property.bedrooms ? `<span>${property.bedrooms} chambres</span>` : ''}
                    ${property.bathrooms ? `<span>${property.bathrooms} sdb</span>` : ''}
                    <span>${property.area}</span>
                </div>
                <button class="btn btn-outline view-detail-btn" data-id="${property.id}" style="width: 100%;">Voir détails</button>
            </div>
        `;
        return propertyCard;
    }
    
    // Afficher les détails d'une propriété
    showPropertyDetail(propertyId) {
        const property = this.properties.find(p => p.id === propertyId);
        if (!property) return;
        
        app.showPage('propertyDetail');
        
        const propertyDetailContent = document.getElementById('propertyDetailContent');
        propertyDetailContent.innerHTML = this.createPropertyDetailHTML(property);
        
        // Initialiser la carte
        this.initPropertyMap(property.latitude, property.longitude, property.title);
        
        // Gérer les miniatures
        this.setupThumbnails();
    }
    
    // Créer le HTML des détails d'une propriété
    createPropertyDetailHTML(property) {
        return `
            <div class="property-gallery">
                <div class="main-image" style="background-image: url('${property.images[0]}')"></div>
                ${property.images.slice(1).map((img, index) => 
                    `<div class="thumbnail" style="background-image: url('${img}')"></div>`
                ).join('')}
            </div>
            <div class="property-info-detail">
                <div class="property-header">
                    <h2>${property.title}</h2>
                    <span class="property-type">${property.type}</span>
                </div>
                <div class="property-price">${property.price}</div>
                <div class="property-location">
                    <i>📍</i> ${property.location}
                </div>
                
                <div class="property-description">
                    <h3>Description</h3>
                    <p>${property.description}</p>
                </div>
                
                <div class="property-features-detail">
                    ${property.bedrooms ? `
                        <div class="feature-item">
                            <div class="feature-icon">🛏️</div>
                            <div>${property.bedrooms} chambre(s)</div>
                        </div>
                    ` : ''}
                    ${property.bathrooms ? `
                        <div class="feature-item">
                            <div class="feature-icon">🚿</div>
                            <div>${property.bathrooms} salle(s) de bain</div>
                        </div>
                    ` : ''}
                    <div class="feature-item">
                        <div class="feature-icon">📐</div>
                        <div>${property.area}</div>
                    </div>
                    ${property.features.map(feature => `
                        <div class="feature-item">
                            <div class="feature-icon">✅</div>
                            <div>${feature}</div>
                        </div>
                    `).join('')}
                </div>
                
                <div class="map-container">
                    <div id="property-map"></div>
                </div>
                
                <div class="contact-bailleur">
                    <h3>Contacter le ${property.offerType === 'location' ? 'bailleur' : 'vendeur'}</h3>
                    <div class="contact-info">
                        <div class="contact-avatar">${property.publisher ? property.publisher.charAt(0) : 'A'}</div>
                        <div>
                            <h4>${property.publisher || 'Anonyme'}</h4>
                            <p>📞 +229 XX XX XX XX</p>
                        </div>
                    </div>
                    <button class="btn btn-success" style="width: 100%;">Envoyer un message</button>
                </div>
            </div>
        `;
    }
    
    // Initialiser la carte pour une propriété
    initPropertyMap(lat, lng, title) {
        setTimeout(() => {
            const map = L.map('property-map').setView([lat, lng], 15);
            
            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                attribution: '© OpenStreetMap contributors'
            }).addTo(map);
            
            L.marker([lat, lng])
                .addTo(map)
                .bindPopup(title)
                .openPopup();
        }, 100);
    }
    
    // Configurer les miniatures
    setupThumbnails() {
        const mainImage = document.querySelector('.main-image');
        const thumbnails = document.querySelectorAll('.thumbnail');
        
        thumbnails.forEach(thumb => {
            thumb.addEventListener('click', function() {
                mainImage.style.backgroundImage = this.style.backgroundImage;
            });
        });
    }
    
    // Afficher les propriétés de l'utilisateur
    displayMyProperties() {
        const myPropertiesList = document.getElementById('myPropertiesList');
        const userProperties = this.properties.filter(p => this.isUserProperty(p));
        
        myPropertiesList.innerHTML = '';
        
        if (userProperties.length === 0) {
            document.getElementById('noMyPropertiesMessage').style.display = 'block';
            return;
        } else {
            document.getElementById('noMyPropertiesMessage').style.display = 'none';
        }
        
        userProperties.forEach(property => {
            const propertyCard = this.createPropertyCard(property);
            myPropertiesList.appendChild(propertyCard);
        });
    }
    
    // Vérifier si la propriété appartient à l'utilisateur connecté
    isUserProperty(property) {
        return app.currentUser && property.userId === app.currentUser.id;
    }
    
    // Confirmer la suppression d'une propriété
    confirmDeleteProperty(propertyId) {
        const property = this.properties.find(p => p.id === propertyId);
        if (!property || !this.isUserProperty(property)) return;
        
        // Stocker la propriété à supprimer
        this.propertyToDelete = propertyId;
        app.openModal('deleteConfirmationModal');
        
        // Configurer les boutons de confirmation
        document.getElementById('cancelDelete').onclick = () => {
            app.closeModal('deleteConfirmationModal');
            this.propertyToDelete = null;
        };
        
        document.getElementById('confirmDelete').onclick = () => {
            this.deleteProperty(this.propertyToDelete);
            app.closeModal('deleteConfirmationModal');
            this.propertyToDelete = null;
        };
    }
    
    // Supprimer une propriété
    deleteProperty(propertyId) {
        const index = this.properties.findIndex(p => p.id === propertyId);
        if (index !== -1) {
            this.properties.splice(index, 1);
            
            // Réafficher les listes
            this.displayProperties();
            if (document.getElementById('myProperties').style.display !== 'none') {
                this.displayMyProperties();
            }
            
            alert('Annonce supprimée avec succès!');
        }
    }
    
    // Ajouter une nouvelle propriété
    addProperty(propertyData) {
        const newProperty = {
            id: Date.now(),
            ...propertyData,
            publisher: app.currentUser.username,
            userId: app.currentUser.id
        };
        
        this.properties.unshift(newProperty);
        this.displayProperties();
        return newProperty;
    }
}

// Initialiser le gestionnaire de propriétés
document.addEventListener('DOMContentLoaded', () => {
    window.propertiesManager = new PropertiesManager();
});