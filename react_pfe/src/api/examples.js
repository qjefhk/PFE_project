/**
 * EXEMPLES D'UTILISATION DE L'API AVEC NGROK
 * 
 * Tous ces exemples utilisent la configuration centralisée dans axios.js
 * Plus besoin de répéter l'URL complète ou le header ngrok !
 */

import api from './axios';

// ============================================================================
// 1. AUTHENTIFICATION
// ============================================================================

// Login - Utiliser 'token/' sans slash au début
const handleLogin = async (credentials) => {
    try {
        const response = await api.post('token/', credentials);
        console.log('Token:', response.data.access);
        console.log('User:', response.data.user);
        
        // Stocker le token
        localStorage.setItem('token', response.data.access);
        localStorage.setItem('refresh', response.data.refresh);
        localStorage.setItem('user', JSON.stringify(response.data.user));
        
        return response.data;
    } catch (error) {
        console.error("Erreur de connexion", error);
        throw error;
    }
};

// Register - Utiliser FormData pour les fichiers
const handleRegister = async (userData) => {
    try {
        const response = await api.post('register/', userData, {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        });
        console.log('Inscription réussie:', response.data);
        return response.data;
    } catch (error) {
        console.error("Erreur d'inscription", error.response?.data);
        throw error;
    }
};

// ============================================================================
// 2. UTILISATEURS
// ============================================================================

// Récupérer un utilisateur par ID
const getUserById = async (userId) => {
    try {
        const response = await api.get(`utilisateurs/${userId}/`);
        return response.data;
    } catch (error) {
        console.error("Erreur de récupération utilisateur", error);
        throw error;
    }
};

// Mettre à jour un utilisateur
const updateUser = async (userId, data) => {
    try {
        const response = await api.patch(`utilisateurs/${userId}/`, data);
        return response.data;
    } catch (error) {
        console.error("Erreur de mise à jour", error);
        throw error;
    }
};

// ============================================================================
// 3. UNIVERSITÉS
// ============================================================================

// Récupérer toutes les universités
const getUniversities = async () => {
    try {
        const response = await api.get('universites/');
        return response.data;
    } catch (error) {
        console.error("Erreur de récupération universités", error);
        throw error;
    }
};

// ============================================================================
// 4. OFFRES
// ============================================================================

// Récupérer toutes les offres
const getOffers = async () => {
    try {
        const response = await api.get('offres/');
        return response.data;
    } catch (error) {
        console.error("Erreur de récupération offres", error);
        throw error;
    }
};

// Créer une offre
const createOffer = async (offerData) => {
    try {
        const response = await api.post('offres/', offerData);
        return response.data;
    } catch (error) {
        console.error("Erreur de création offre", error);
        throw error;
    }
};

// Supprimer une offre
const deleteOffer = async (offerId) => {
    try {
        await api.delete(`offres/${offerId}/`);
    } catch (error) {
        console.error("Erreur de suppression offre", error);
        throw error;
    }
};

// ============================================================================
// 5. CANDIDATURES
// ============================================================================

// Récupérer toutes les candidatures
const getCandidatures = async () => {
    try {
        const response = await api.get('candidatures/');
        return response.data;
    } catch (error) {
        console.error("Erreur de récupération candidatures", error);
        throw error;
    }
};

// Créer une candidature avec fichier
const createCandidature = async (formData) => {
    try {
        const response = await api.post('candidatures/', formData, {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        });
        return response.data;
    } catch (error) {
        console.error("Erreur de candidature", error);
        throw error;
    }
};

// Mettre à jour le statut d'une candidature
const updateCandidatureStatus = async (candidatureId, status) => {
    try {
        const response = await api.patch(`candidatures/${candidatureId}/`, {
            statut: status
        });
        return response.data;
    } catch (error) {
        console.error("Erreur de mise à jour candidature", error);
        throw error;
    }
};

// ============================================================================
// 6. NOTIFICATIONS
// ============================================================================

// Récupérer les notifications
const getNotifications = async () => {
    try {
        const response = await api.get('notifications/');
        return response.data;
    } catch (error) {
        console.error("Erreur de récupération notifications", error);
        throw error;
    }
};

// Marquer une notification comme lue
const markNotificationAsRead = async (notificationId) => {
    try {
        const response = await api.patch(`notifications/${notificationId}/`, {
            is_read: true
        });
        return response.data;
    } catch (error) {
        console.error("Erreur de mise à jour notification", error);
        throw error;
    }
};

// Supprimer une notification
const deleteNotification = async (notificationId) => {
    try {
        await api.delete(`notifications/${notificationId}/`);
    } catch (error) {
        console.error("Erreur de suppression notification", error);
        throw error;
    }
};

// ============================================================================
// 7. CONSEILS
// ============================================================================

// Récupérer tous les conseils
const getConseils = async () => {
    try {
        const response = await api.get('conseils/');
        return response.data;
    } catch (error) {
        console.error("Erreur de récupération conseils", error);
        throw error;
    }
};

// Créer un conseil
const createConseil = async (conseilData) => {
    try {
        const response = await api.post('conseils/', conseilData);
        return response.data;
    } catch (error) {
        console.error("Erreur de création conseil", error);
        throw error;
    }
};

// ============================================================================
// POINTS IMPORTANTS À RETENIR
// ============================================================================

/**
 * ✅ BONNES PRATIQUES :
 * 
 * 1. Toujours utiliser des endpoints relatifs sans slash initial :
 *    - ✅ api.post('token/')
 *    - ❌ api.post('/token/')
 * 
 * 2. Pour les fichiers, utiliser FormData et définir le Content-Type :
 *    ```javascript
 *    const formData = new FormData();
 *    formData.append('cv_pdf', file);
 *    await api.post('register/', formData, {
 *        headers: { 'Content-Type': 'multipart/form-data' }
 *    });
 *    ```
 * 
 * 3. Le header 'ngrok-skip-browser-warning' est automatiquement inclus
 *    dans tous les appels grâce à la configuration axios
 * 
 * 4. Si l'URL ngrok change, mettre à jour uniquement src/config.js
 * 
 * 5. Pour passer en localhost, commenter/décommenter dans src/config.js :
 *    ```javascript
 *    // export const API_BASE_URL = 'https://...ngrok-free.dev/api/v1';
 *    export const API_BASE_URL = 'http://localhost:8000/api';
 *    ```
 */

export {
    handleLogin,
    handleRegister,
    getUserById,
    updateUser,
    getUniversities,
    getOffers,
    createOffer,
    deleteOffer,
    getCandidatures,
    createCandidature,
    updateCandidatureStatus,
    getNotifications,
    markNotificationAsRead,
    deleteNotification,
    getConseils,
    createConseil
};
