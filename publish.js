// Gestion de la publication d'annonces
class PublishManager {
    constructor() {
        this.selectedImages = [];
        this.locationMarker = null;
        this.locationMap = null;
        this.setupPublishForm();
    }
    
    setupPublishForm() {
        // Écouteur pour le formulaire de publication
        document.getElementById('publishForm')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handlePublish();
        });
        
        // Gestion des images
        this.setupImageUpload();
        
        // Initialisation de la carte
        document.getElementById('publishModal')?.addEventListener('shown', () => {
            if (app.currentUser) {
                this.initLocationMap();
            }
        });
        
        // Navigation depuis la publication non connectée
        document.getElementById('loginFromPublish')?.addEventListener('click', () => {
            app.closeModal('publishModal');
            app.openModal('loginModal');
        });
        
        document.getElementById('registerFromPublish')?.addEventListener('click', () => {
            app.closeModal('publishModal');
            app.openModal('registerModal');
        });
        
        // Publier première annonce
        document.getElementById('publishFirstAd')?.addEventListener('click', () => {
            app.showPage('home');
            document.getElementById('publishBtn').click();
        });
    }
    
    // Gérer la publication
    async handlePublish() {
        if (!app.currentUser) {
            alert('Vous devez être connecté pour publier une annonce');
            return;
        }
        
        if (this.selectedImages.length === 0) {
            alert('Veuillez télécharger au moins une photo de la propriété');
            return;
        }
        
        const formData = this.getFormData();
        
        try {
            const newProperty = await ApiService.publishProperty(formData);
            window.propertiesManager.addProperty(newProperty);
            
            // Réinitialiser le formulaire
            this.resetForm();
            app.closeModal('publishModal');
            
            alert('Annonce publiée avec succès!');
        } catch (error) {
            alert('Erreur lors de la publication: ' + error.message);
        }
    }
    
    // Récupérer les données du formulaire
    getFormData() {
        const areaValue = document.getElementById('publishAreaValue').value;
        const areaUnit = document.getElementById('publishAreaUnit').value;
        const area = areaValue + ' ' + areaUnit;
        
        const latitude = parseFloat(document.getElementById('publishLatitude').value) || 6.3725;
        const longitude = parseFloat(document.getElementById('publishLongitude').value) || 2.3581;
        
        // Récupérer les caractéristiques sélectionnées
        const features = [];
        document.querySelectorAll('input[name="features"]:checked').forEach(checkbox => {
            features.push(checkbox.value);
        });
        
        return {
            title: document.getElementById('publishTitle').value,
            price: document.getElementById('publishPrice').value,
            location: document.getElementById('publishLocation').value,
            commune: document.getElementById('publishCommune').value,
            type: document.getElementById('publishPropertyType').value,
            offerType: document.getElementById('publishType').value,
            bedrooms: parseInt(document.getElementById('publishBedrooms').value) || 0,
            bathrooms: parseInt(document.getElementById('publishBathrooms').value) || 0,
            area: area,
            description: document.getElementById('publishDescription').value,
            features: features,
            images: this.selectedImages,
            latitude: latitude,
            longitude: longitude
        };
    }
    
    // Réinitialiser le formulaire
    resetForm() {
        document.getElementById('publishForm').reset();
        this.selectedImages = [];
        document.getElementById('imagePreview').innerHTML = '';
        document.getElementById('publishLatitude').value = "6.3725";
        document.getElementById('publishLongitude').value = "2.3581";
        
        // Décocher toutes les cases de caractéristiques
        document.querySelectorAll('input[name="features"]').forEach(checkbox => {
            checkbox.checked = false;
        });
    }
    
    // Configurer l'upload d'images
    setupImageUpload() {
        const photoUpload = document.getElementById('photoUpload');
        const propertyPhotos = document.getElementById('propertyPhotos');
        
        photoUpload?.addEventListener('click', () => {
            propertyPhotos.click();
        });
        
        propertyPhotos?.addEventListener('change', (e) => {
            this.handleImageUpload(e.target.files);
        });
    }
    
    // Gérer l'upload d'images
    handleImageUpload(files) {
        const imagePreview = document.getElementById('imagePreview');
        
        // Limiter à 4 images
        const filesToProcess = Array.from(files).slice(0, 4);
        
        filesToProcess.forEach((file, index) => {
            if (file.type.startsWith('image/')) {
                const reader = new FileReader();
                
                reader.onload = (e) => {
                    this.selectedImages.push(e.target.result);
                    this.updateImagePreview();
                };
                
                reader.readAsDataURL(file);
            }
        });
    }
    
    // Mettre à jour l'aperçu des images
    updateImagePreview() {
        const imagePreview = document.getElementById('imagePreview');
        imagePreview.innerHTML = '';
        
        this.selectedImages.forEach((image, index) => {
            const previewItem = document.createElement('div');
            previewItem.className = 'preview-item';
            previewItem.innerHTML = `
                <img src="${image}" alt="Preview ${index + 1}">
                <button type="button" class="remove-image" data-index="${index}">×</button>
            `;
            imagePreview.appendChild(previewItem);
            
            // Événement de suppression
            previewItem.querySelector('.remove-image').addEventListener('click', () => {
                this.selectedImages.splice(index, 1);
                this.updateImagePreview();
            });
        });
    }
    
    // Initialiser la carte de localisation
    initLocationMap() {
        if (this.locationMap) {
            this.locationMap.remove();
        }
        
        this.locationMap = L.map('location-map').setView([6.3725, 2.3581], 10);
        
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap contributors'
        }).addTo(this.locationMap);
        
        // Marqueur initial
        this.locationMarker = L.marker([6.3725, 2.3581])
            .addTo(this.locationMap)
            .bindPopup('Position de votre propriété')
            .openPopup();
        
        // Gérer les clics sur la carte
        this.locationMap.on('click', (e) => {
            const coords = e.latlng;
            this.updateMarkerPosition(coords);
            this.updateCoordinates(coords.lat, coords.lng);
        });
        
        // Mettre à jour le marqueur quand les coordonnées changent manuellement
        document.getElementById('publishLatitude').addEventListener('change', () => this.updateMarkerFromCoords());
        document.getElementById('publishLongitude').addEventListener('change', () => this.updateMarkerFromCoords());
    }
    
    // Mettre à jour la position du marqueur
    updateMarkerPosition(coords) {
        if (this.locationMarker) {
            this.locationMarker.setLatLng(coords);
        } else {
            this.locationMarker = L.marker(coords)
                .addTo(this.locationMap)
                .bindPopup('Position de votre propriété')
                .openPopup();
        }
    }
    
    // Mettre à jour les coordonnées affichées
    updateCoordinates(lat, lng) {
        document.getElementById('publishLatitude').value = lat.toFixed(6);
        document.getElementById('publishLongitude').value = lng.toFixed(6);
    }
    
    // Mettre à jour le marqueur depuis les coordonnées
    updateMarkerFromCoords() {
        const lat = parseFloat(document.getElementById('publishLatitude').value);
        const lng = parseFloat(document.getElementById('publishLongitude').value);
        
        if (!isNaN(lat) && !isNaN(lng)) {
            const coords = L.latLng(lat, lng);
            this.updateMarkerPosition(coords);
            this.locationMap.setView(coords, 15);
        }
    }
}

// Initialiser le gestionnaire de publication
document.addEventListener('DOMContentLoaded', () => {
    window.publishManager = new PublishManager();
});