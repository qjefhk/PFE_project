// Configuration de l'URL de base de l'API
// Cette URL peut changer selon que tu utilises ngrok ou localhost

// ⚠️ IMPORTANT : Maintenant que React est servi par Django, utilise des chemins relatifs
// L'API est sur le même domaine via /api/v1

// URL locale pour l'API (localhost)
export const API_BASE_URL = 'http://localhost:8000/api/v1';

// Helper pour construire les URLs complètes
export const buildApiUrl = (endpoint) => {
    // S'assurer qu'il n'y a pas de double slash
    const baseUrl = API_BASE_URL.endsWith('/') 
        ? API_BASE_URL.slice(0, -1) 
        : API_BASE_URL;
    
    const cleanEndpoint = endpoint.startsWith('/') 
        ? endpoint.slice(1) 
        : endpoint;
    
    return `${baseUrl}/${cleanEndpoint}`;
};
