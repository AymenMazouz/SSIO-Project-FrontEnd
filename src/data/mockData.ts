// Users
export const mockUsers = [
  { id: "USR001", status: "Actif", firstName: "Jean", lastName: "Dupont", email: "jean.dupont@ssio.com", role: "Administrateur", organization: "SSIO" },
  { id: "USR002", status: "Actif", firstName: "Marie", lastName: "Martin", email: "marie.martin@ssio.com", role: "Opérateur", organization: "SSIO" },
  { id: "USR003", status: "Inactif", firstName: "Pierre", lastName: "Bernard", email: "pierre.bernard@ssio.com", role: "Lecteur", organization: "Tech Corp" },
  { id: "USR004", status: "Actif", firstName: "Sophie", lastName: "Petit", email: "sophie.petit@ssio.com", role: "Opérateur", organization: "SSIO" },
  { id: "USR005", status: "En attente", firstName: "Lucas", lastName: "Moreau", email: "lucas.moreau@ssio.com", role: "Lecteur", organization: "Tech Corp" },
  { id: "USR006", status: "Actif", firstName: "Emma", lastName: "Laurent", email: "emma.laurent@ssio.com", role: "Administrateur", organization: "SSIO" },
  { id: "USR007", status: "Inactif", firstName: "Hugo", lastName: "Garcia", email: "hugo.garcia@ssio.com", role: "Opérateur", organization: "Industrie SA" },
  { id: "USR008", status: "Actif", firstName: "Léa", lastName: "Roux", email: "lea.roux@ssio.com", role: "Lecteur", organization: "SSIO" },
];

// Roles
export const mockRoles = [
  { id: "ROLE001", name: "Administrateur", description: "Accès complet au système", permissions: ["Lecture", "Écriture", "Suppression", "Admin"], userCount: 2 },
  { id: "ROLE002", name: "Opérateur", description: "Gestion des objets IoT et alertes", permissions: ["Lecture", "Écriture"], userCount: 3 },
  { id: "ROLE003", name: "Lecteur", description: "Consultation uniquement", permissions: ["Lecture"], userCount: 3 },
  { id: "ROLE004", name: "Superviseur", description: "Supervision et rapports", permissions: ["Lecture", "Rapports"], userCount: 0 },
];

// IoT Objects
export const mockIoTObjects = [
  { id: "IOT001", name: "Capteur Température Zone A", type: "Capteur", status: "En ligne", lastActivity: "2024-01-15 14:32:00", location: "Bâtiment A" },
  { id: "IOT002", name: "Caméra Entrée Principale", type: "Caméra", status: "En ligne", lastActivity: "2024-01-15 14:35:00", location: "Entrée" },
  { id: "IOT003", name: "Détecteur Mouvement Hall", type: "Détecteur", status: "Hors ligne", lastActivity: "2024-01-14 09:00:00", location: "Hall" },
  { id: "IOT004", name: "Thermostat Bureau 201", type: "Thermostat", status: "En ligne", lastActivity: "2024-01-15 14:30:00", location: "Bureau 201" },
  { id: "IOT005", name: "Capteur Humidité Serre", type: "Capteur", status: "En ligne", lastActivity: "2024-01-15 14:28:00", location: "Serre" },
  { id: "IOT006", name: "Serrure Connectée Stock", type: "Serrure", status: "En ligne", lastActivity: "2024-01-15 12:00:00", location: "Stock" },
  { id: "IOT007", name: "Capteur CO2 Salle Réunion", type: "Capteur", status: "Maintenance", lastActivity: "2024-01-13 16:45:00", location: "Salle Réunion" },
];

// History
export const mockHistory = [
  { id: "HIS001", date: "2024-01-15 14:32:00", object: "Capteur Température Zone A", eventType: "Mesure", value: "23.5°C", user: "Système" },
  { id: "HIS002", date: "2024-01-15 14:30:00", object: "Thermostat Bureau 201", eventType: "Modification", value: "22°C → 24°C", user: "Jean Dupont" },
  { id: "HIS003", date: "2024-01-15 14:28:00", object: "Capteur Humidité Serre", eventType: "Mesure", value: "65%", user: "Système" },
  { id: "HIS004", date: "2024-01-15 12:00:00", object: "Serrure Connectée Stock", eventType: "Accès", value: "Déverrouillé", user: "Marie Martin" },
  { id: "HIS005", date: "2024-01-15 10:15:00", object: "Caméra Entrée Principale", eventType: "Détection", value: "Mouvement détecté", user: "Système" },
  { id: "HIS006", date: "2024-01-14 18:00:00", object: "Détecteur Mouvement Hall", eventType: "Alerte", value: "Hors ligne", user: "Système" },
];

// Alerts
export const mockAlerts = [
  { id: "ALT001", date: "2024-01-15 14:35:00", type: "Sécurité", severity: "Haute", description: "Tentative d'accès non autorisé détectée", status: "Non traité" },
  { id: "ALT002", date: "2024-01-15 12:00:00", type: "Système", severity: "Moyenne", description: "Capteur CO2 en maintenance requise", status: "En cours" },
  { id: "ALT003", date: "2024-01-14 18:00:00", type: "Connectivité", severity: "Basse", description: "Détecteur Mouvement Hall hors ligne", status: "Résolu" },
  { id: "ALT004", date: "2024-01-14 09:30:00", type: "Performance", severity: "Moyenne", description: "Latence élevée sur le réseau IoT", status: "Résolu" },
  { id: "ALT005", date: "2024-01-13 22:00:00", type: "Sécurité", severity: "Critique", description: "Intrusion potentielle Zone B", status: "Résolu" },
];

// Stats for Overview
export const mockStats = {
  activeUsers: 156,
  connectedDevices: 48,
  activeAlerts: 3,
  intrusionsDetected: 1,
};

// Chart data
export const mockChartData = {
  userActivity: [
    { name: "Lun", value: 120 },
    { name: "Mar", value: 145 },
    { name: "Mer", value: 132 },
    { name: "Jeu", value: 158 },
    { name: "Ven", value: 142 },
    { name: "Sam", value: 85 },
    { name: "Dim", value: 72 },
  ],
  deviceStatus: [
    { name: "En ligne", value: 42, fill: "hsl(var(--success))" },
    { name: "Hors ligne", value: 4, fill: "hsl(var(--destructive))" },
    { name: "Maintenance", value: 2, fill: "hsl(var(--warning))" },
  ],
  alertsByType: [
    { name: "Jan", security: 4, system: 2, connectivity: 1 },
    { name: "Fév", security: 3, system: 4, connectivity: 2 },
    { name: "Mar", security: 2, system: 1, connectivity: 3 },
    { name: "Avr", security: 5, system: 3, connectivity: 1 },
    { name: "Mai", security: 3, system: 2, connectivity: 2 },
    { name: "Juin", security: 1, system: 2, connectivity: 1 },
  ],
};
