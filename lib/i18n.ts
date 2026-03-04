import { Language } from './types';

type TranslationKey =
  // Navigation
  | 'nav_dashboard' | 'nav_goals' | 'nav_activities' | 'nav_procurement'
  | 'nav_analytics' | 'nav_administration'
  // Common
  | 'add' | 'edit' | 'delete' | 'save' | 'cancel' | 'close' | 'confirm'
  | 'back' | 'search' | 'filter' | 'loading' | 'empty' | 'error'
  | 'yes' | 'no' | 'ok' | 'required_field' | 'select_option'
  // Status
  | 'status_planned' | 'status_in_progress' | 'status_achieved' | 'status_on_hold'
  | 'status_completed' | 'status_cancelled' | 'status_pending'
  // Priority
  | 'priority_low' | 'priority_medium' | 'priority_high' | 'priority_critical'
  // Goals
  | 'goals_title' | 'goals_empty' | 'goal_new' | 'goal_edit' | 'goal_delete'
  | 'goal_title' | 'goal_description' | 'goal_start_date' | 'goal_end_date'
  | 'goal_status' | 'goal_progress' | 'goal_activities_count'
  | 'goal_delete_confirm' | 'goal_period'
  // Activities
  | 'activities_title' | 'activities_empty' | 'activity_new' | 'activity_edit'
  | 'activity_delete' | 'activity_name' | 'activity_description' | 'activity_goal'
  | 'activity_priority' | 'activity_status' | 'activity_location'
  | 'activity_distance' | 'activity_observations' | 'activity_start_date'
  | 'activity_end_date' | 'activity_travel_cost' | 'activity_delete_confirm'
  | 'activity_linked_goal' | 'activity_no_goal'
  // Analytics
  | 'analytics_title' | 'analytics_total_goals' | 'analytics_active_goals'
  | 'analytics_total_activities' | 'analytics_total_distance' | 'analytics_total_cost'
  | 'analytics_by_status' | 'analytics_by_priority' | 'analytics_overview'
  // Dashboard
  | 'dashboard_title' | 'dashboard_welcome' | 'dashboard_quick_stats'
  | 'dashboard_recent_goals' | 'dashboard_recent_activities' | 'dashboard_overview'
  // Admin
  | 'admin_title' | 'admin_export' | 'admin_export_desc' | 'admin_import'
  | 'admin_import_desc' | 'admin_import_paste' | 'admin_import_placeholder'
  | 'admin_import_success' | 'admin_import_error' | 'admin_export_success'
  | 'admin_language' | 'admin_travel_rate' | 'admin_currency'
  | 'admin_settings' | 'admin_data_management' | 'admin_import_instructions'
  // Procurement
  | 'procurement_title' | 'procurement_empty' | 'procurement_coming_soon'
  // Travel cost
  | 'travel_rate_label' | 'travel_cost_formula' | 'km_unit'
  // Goal analytics widget
  | 'goal_analytics_total_distance' | 'goal_analytics_total_cost' | 'goal_analytics_activities';

const translations: Record<Language, Record<TranslationKey, string>> = {
  en: {
    // Navigation
    nav_dashboard: 'Focus Dashboard',
    nav_goals: 'Strategic Goals',
    nav_activities: 'Activities',
    nav_procurement: 'Procurement',
    nav_analytics: 'Analytics',
    nav_administration: 'Administration',
    // Common
    add: 'Add',
    edit: 'Edit',
    delete: 'Delete',
    save: 'Save',
    cancel: 'Cancel',
    close: 'Close',
    confirm: 'Confirm',
    back: 'Back',
    search: 'Search',
    filter: 'Filter',
    loading: 'Loading...',
    empty: 'No items found',
    error: 'An error occurred',
    yes: 'Yes',
    no: 'No',
    ok: 'OK',
    required_field: 'This field is required',
    select_option: 'Select an option',
    // Status
    status_planned: 'Planned',
    status_in_progress: 'In Progress',
    status_achieved: 'Achieved',
    status_on_hold: 'On Hold',
    status_completed: 'Completed',
    status_cancelled: 'Cancelled',
    status_pending: 'Pending',
    // Priority
    priority_low: 'Low',
    priority_medium: 'Medium',
    priority_high: 'High',
    priority_critical: 'Critical',
    // Goals
    goals_title: 'Strategic Goals',
    goals_empty: 'No goals yet. Create your first strategic goal.',
    goal_new: 'New Goal',
    goal_edit: 'Edit Goal',
    goal_delete: 'Delete Goal',
    goal_title: 'Goal Title',
    goal_description: 'Description',
    goal_start_date: 'Start Date',
    goal_end_date: 'End Date',
    goal_status: 'Status',
    goal_progress: 'Progress',
    goal_activities_count: 'Activities',
    goal_delete_confirm: 'Delete this goal and all its activities?',
    goal_period: 'Period',
    // Activities
    activities_title: 'Project Activities',
    activities_empty: 'No activities found.',
    activity_new: 'New Activity',
    activity_edit: 'Edit Activity',
    activity_delete: 'Delete Activity',
    activity_name: 'Activity Name',
    activity_description: 'Description',
    activity_goal: 'Linked Goal',
    activity_priority: 'Priority',
    activity_status: 'Status',
    activity_location: 'Location',
    activity_distance: 'Estimated Distance (km)',
    activity_observations: 'Observation Notes',
    activity_start_date: 'Start Date',
    activity_end_date: 'End Date',
    activity_travel_cost: 'Travel Cost Estimate',
    activity_delete_confirm: 'Delete this activity?',
    activity_linked_goal: 'Linked to Goal',
    activity_no_goal: 'No Goal',
    // Analytics
    analytics_title: 'Analytics',
    analytics_total_goals: 'Total Goals',
    analytics_active_goals: 'Active Goals',
    analytics_total_activities: 'Total Activities',
    analytics_total_distance: 'Total Distance',
    analytics_total_cost: 'Total Travel Cost',
    analytics_by_status: 'Goals by Status',
    analytics_by_priority: 'Activities by Priority',
    analytics_overview: 'Overview',
    // Dashboard
    dashboard_title: 'Focus Dashboard',
    dashboard_welcome: 'Welcome to OrgTier',
    dashboard_quick_stats: 'Quick Stats',
    dashboard_recent_goals: 'Recent Goals',
    dashboard_recent_activities: 'Recent Activities',
    dashboard_overview: 'Organizational Overview',
    // Admin
    admin_title: 'Administration',
    admin_export: 'Export Backup',
    admin_export_desc: 'Export all your data as a JSON backup file',
    admin_import: 'Import Backup',
    admin_import_desc: 'Restore your data from a JSON backup',
    admin_import_paste: 'Paste JSON Data',
    admin_import_placeholder: 'Paste your backup JSON here...',
    admin_import_success: 'Data imported successfully!',
    admin_import_error: 'Invalid backup data. Please check the format.',
    admin_export_success: 'Backup exported successfully!',
    admin_language: 'Language',
    admin_travel_rate: 'Travel Rate (per km)',
    admin_currency: 'Currency',
    admin_settings: 'Settings',
    admin_data_management: 'Data Management',
    admin_import_instructions: 'Copy and paste the JSON content from your backup file',
    // Procurement
    procurement_title: 'Procurement',
    procurement_empty: 'No procurement items yet.',
    procurement_coming_soon: 'Procurement module — coming in Phase 3',
    // Travel cost
    travel_rate_label: 'Rate per km',
    travel_cost_formula: 'Distance × Rate',
    km_unit: 'km',
    // Goal analytics widget
    goal_analytics_total_distance: 'Total Distance',
    goal_analytics_total_cost: 'Estimated Travel Cost',
    goal_analytics_activities: 'Total Activities',
  },
  fr: {
    // Navigation
    nav_dashboard: 'Tableau de Bord',
    nav_goals: 'Objectifs Stratégiques',
    nav_activities: 'Activités',
    nav_procurement: 'Approvisionnement',
    nav_analytics: 'Analytique',
    nav_administration: 'Administration',
    // Common
    add: 'Ajouter',
    edit: 'Modifier',
    delete: 'Supprimer',
    save: 'Enregistrer',
    cancel: 'Annuler',
    close: 'Fermer',
    confirm: 'Confirmer',
    back: 'Retour',
    search: 'Rechercher',
    filter: 'Filtrer',
    loading: 'Chargement...',
    empty: 'Aucun élément trouvé',
    error: 'Une erreur est survenue',
    yes: 'Oui',
    no: 'Non',
    ok: 'OK',
    required_field: 'Ce champ est obligatoire',
    select_option: 'Sélectionner une option',
    // Status
    status_planned: 'Planifié',
    status_in_progress: 'En cours',
    status_achieved: 'Atteint',
    status_on_hold: 'En attente',
    status_completed: 'Terminé',
    status_cancelled: 'Annulé',
    status_pending: 'En attente',
    // Priority
    priority_low: 'Faible',
    priority_medium: 'Moyen',
    priority_high: 'Élevé',
    priority_critical: 'Critique',
    // Goals
    goals_title: 'Objectifs Stratégiques',
    goals_empty: 'Aucun objectif. Créez votre premier objectif stratégique.',
    goal_new: 'Nouvel Objectif',
    goal_edit: 'Modifier l\'Objectif',
    goal_delete: 'Supprimer l\'Objectif',
    goal_title: 'Titre de l\'Objectif',
    goal_description: 'Description',
    goal_start_date: 'Date de Début',
    goal_end_date: 'Date de Fin',
    goal_status: 'Statut',
    goal_progress: 'Progression',
    goal_activities_count: 'Activités',
    goal_delete_confirm: 'Supprimer cet objectif et toutes ses activités?',
    goal_period: 'Période',
    // Activities
    activities_title: 'Activités du Projet',
    activities_empty: 'Aucune activité trouvée.',
    activity_new: 'Nouvelle Activité',
    activity_edit: 'Modifier l\'Activité',
    activity_delete: 'Supprimer l\'Activité',
    activity_name: 'Nom de l\'Activité',
    activity_description: 'Description',
    activity_goal: 'Objectif Lié',
    activity_priority: 'Priorité',
    activity_status: 'Statut',
    activity_location: 'Lieu',
    activity_distance: 'Distance Estimée (km)',
    activity_observations: 'Notes d\'Observation',
    activity_start_date: 'Date de Début',
    activity_end_date: 'Date de Fin',
    activity_travel_cost: 'Coût de Déplacement Estimé',
    activity_delete_confirm: 'Supprimer cette activité?',
    activity_linked_goal: 'Lié à l\'Objectif',
    activity_no_goal: 'Sans Objectif',
    // Analytics
    analytics_title: 'Analytique',
    analytics_total_goals: 'Total Objectifs',
    analytics_active_goals: 'Objectifs Actifs',
    analytics_total_activities: 'Total Activités',
    analytics_total_distance: 'Distance Totale',
    analytics_total_cost: 'Coût Total de Déplacement',
    analytics_by_status: 'Objectifs par Statut',
    analytics_by_priority: 'Activités par Priorité',
    analytics_overview: 'Vue d\'Ensemble',
    // Dashboard
    dashboard_title: 'Tableau de Bord',
    dashboard_welcome: 'Bienvenue sur OrgTier',
    dashboard_quick_stats: 'Statistiques Rapides',
    dashboard_recent_goals: 'Objectifs Récents',
    dashboard_recent_activities: 'Activités Récentes',
    dashboard_overview: 'Vue Organisationnelle',
    // Admin
    admin_title: 'Administration',
    admin_export: 'Exporter la Sauvegarde',
    admin_export_desc: 'Exportez toutes vos données en fichier JSON',
    admin_import: 'Importer la Sauvegarde',
    admin_import_desc: 'Restaurez vos données depuis une sauvegarde JSON',
    admin_import_paste: 'Coller les Données JSON',
    admin_import_placeholder: 'Collez votre JSON de sauvegarde ici...',
    admin_import_success: 'Données importées avec succès!',
    admin_import_error: 'Données de sauvegarde invalides. Vérifiez le format.',
    admin_export_success: 'Sauvegarde exportée avec succès!',
    admin_language: 'Langue',
    admin_travel_rate: 'Tarif de Déplacement (par km)',
    admin_currency: 'Devise',
    admin_settings: 'Paramètres',
    admin_data_management: 'Gestion des Données',
    admin_import_instructions: 'Copiez et collez le contenu JSON de votre fichier de sauvegarde',
    // Procurement
    procurement_title: 'Approvisionnement',
    procurement_empty: 'Aucun article d\'approvisionnement.',
    procurement_coming_soon: 'Module d\'approvisionnement — disponible en Phase 3',
    // Travel cost
    travel_rate_label: 'Tarif par km',
    travel_cost_formula: 'Distance × Tarif',
    km_unit: 'km',
    // Goal analytics widget
    goal_analytics_total_distance: 'Distance Totale',
    goal_analytics_total_cost: 'Coût de Déplacement Estimé',
    goal_analytics_activities: 'Total Activités',
  },
  mg: {
    // Navigation
    nav_dashboard: 'Fototry ny Asa',
    nav_goals: 'Tanjona Stratejika',
    nav_activities: 'Hetsika',
    nav_procurement: 'Fividianana',
    nav_analytics: 'Fanadihadiana',
    nav_administration: 'Fitantanana',
    // Common
    add: 'Manampy',
    edit: 'Hanova',
    delete: 'Hamafa',
    save: 'Hitahiry',
    cancel: 'Hiala',
    close: 'Hanidy',
    confirm: 'Hanamafy',
    back: 'Hiverina',
    search: 'Hikaroka',
    filter: 'Hanasaraka',
    loading: 'Miandry...',
    empty: 'Tsy misy vokatra',
    error: 'Nisy olana',
    yes: 'Eny',
    no: 'Tsia',
    ok: 'Ekena',
    required_field: 'Ilaina ity saha ity',
    select_option: 'Misafidy safidy',
    // Status
    status_planned: 'Voakarina',
    status_in_progress: 'Anaovana',
    status_achieved: 'Vita',
    status_on_hold: 'Miandry',
    status_completed: 'Vitan\'ny',
    status_cancelled: 'Voajanona',
    status_pending: 'Miandry',
    // Priority
    priority_low: 'Ambany',
    priority_medium: 'Antonony',
    priority_high: 'Avo',
    priority_critical: 'Ilaina ery',
    // Goals
    goals_title: 'Tanjona Stratejika',
    goals_empty: 'Tsy misy tanjona. Mamorona ny tanjona stratejika voalohany.',
    goal_new: 'Tanjona Vaovao',
    goal_edit: 'Hanova ny Tanjona',
    goal_delete: 'Hamafa ny Tanjona',
    goal_title: 'Lohateny ny Tanjona',
    goal_description: 'Famaritana',
    goal_start_date: 'Daty Fanombohan\'asa',
    goal_end_date: 'Daty Famaranana',
    goal_status: 'Toetry',
    goal_progress: 'Fandrosoan\'asa',
    goal_activities_count: 'Hetsika',
    goal_delete_confirm: 'Hamafa ity tanjona sy ny hetsika rehetra?',
    goal_period: 'Fetrandro',
    // Activities
    activities_title: 'Hetsika Tetikasa',
    activities_empty: 'Tsy misy hetsika.',
    activity_new: 'Hetsika Vaovao',
    activity_edit: 'Hanova ny Hetsika',
    activity_delete: 'Hamafa ny Hetsika',
    activity_name: 'Anaran\'ny Hetsika',
    activity_description: 'Famaritana',
    activity_goal: 'Tanjona Mifandray',
    activity_priority: 'Laharam-pahamehana',
    activity_status: 'Toetry',
    activity_location: 'Toerana',
    activity_distance: 'Lavitra Voakarina (km)',
    activity_observations: 'Fanamarihana',
    activity_start_date: 'Daty Fanombohan\'asa',
    activity_end_date: 'Daty Famaranana',
    activity_travel_cost: 'Sandam-pifamoivoizana',
    activity_delete_confirm: 'Hamafa ity hetsika?',
    activity_linked_goal: 'Mifandray amin\'ny Tanjona',
    activity_no_goal: 'Tsy misy Tanjona',
    // Analytics
    analytics_title: 'Fanadihadiana',
    analytics_total_goals: 'Tanjona Rehetra',
    analytics_active_goals: 'Tanjona Miasa',
    analytics_total_activities: 'Hetsika Rehetra',
    analytics_total_distance: 'Lavitra Rehetra',
    analytics_total_cost: 'Sandan\'ny Fifamoivoizana',
    analytics_by_status: 'Tanjona araka ny Toetry',
    analytics_by_priority: 'Hetsika araka ny Laharam-pahamehana',
    analytics_overview: 'Fijery Ankapobeny',
    // Dashboard
    dashboard_title: 'Fototry ny Asa',
    dashboard_welcome: 'Tongasoa ao OrgTier',
    dashboard_quick_stats: 'Statistika Haingana',
    dashboard_recent_goals: 'Tanjona Farany',
    dashboard_recent_activities: 'Hetsika Farany',
    dashboard_overview: 'Fijery ny Fikambanana',
    // Admin
    admin_title: 'Fitantanana',
    admin_export: 'Manondrana Tahiry',
    admin_export_desc: 'Manondrana ny angona rehetra ho JSON',
    admin_import: 'Mampiditra Tahiry',
    admin_import_desc: 'Avereno ny angona avy amin\'ny tahiry JSON',
    admin_import_paste: 'Mametraka ny JSON',
    admin_import_placeholder: 'Mametraka ny JSON tahiry eto...',
    admin_import_success: 'Angona nampidirina soa aman-tsara!',
    admin_import_error: 'Angona tahiry tsy mety. Jereo ny endrika.',
    admin_export_success: 'Tahiry nalefa soa aman-tsara!',
    admin_language: 'Fiteny',
    admin_travel_rate: 'Sandan\'ny Firogodana (isan\'km)',
    admin_currency: 'Vola',
    admin_settings: 'Fandrindrana',
    admin_data_management: 'Fitantanana Angona',
    admin_import_instructions: 'Kaopy ary mametraka ny votoatiny JSON avy amin\'ny rakitra tahiry',
    // Procurement
    procurement_title: 'Fividianana',
    procurement_empty: 'Tsy misy akora fividianana.',
    procurement_coming_soon: 'Modiolin\'ny fividianana — tonga amin\'ny Dingana 3',
    // Travel cost
    travel_rate_label: 'Sanda isan\'km',
    travel_cost_formula: 'Lavitra × Sanda',
    km_unit: 'km',
    // Goal analytics widget
    goal_analytics_total_distance: 'Lavitra Rehetra',
    goal_analytics_total_cost: 'Vidim-pifamoivoizana',
    goal_analytics_activities: 'Hetsika Rehetra',
  },
};

export function getTranslation(language: Language, key: TranslationKey): string {
  return translations[language][key] || translations['en'][key] || key;
}

export type { TranslationKey };
export default translations;
