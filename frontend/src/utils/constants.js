// Light Theme Color Palette - Matching Reference Design
export const COLORS = {
    // Primary colors (Coral/Salmon)
    primary: '#FF6B6B',
    primaryLight: '#FF8A8A',
    primaryDark: '#E85555',
    primaryGradient: ['#FF6B6B', '#FF8A8A'],

    // Secondary colors (Blue)
    secondary: '#4A90D9',
    secondaryLight: '#6BA3E0',
    secondaryDark: '#3A7BC8',

    // Accent colors
    accent: '#FFB347',
    accentLight: '#FFC574',
    purple: '#9B7BFF',
    pink: '#FF6B9D',

    // Background colors (Light theme)
    background: '#F8F9FA',
    backgroundLight: '#FFFFFF',
    card: '#FFFFFF',
    cardLight: '#FAFBFC',

    // Text colors (Dark on light)
    text: '#1A1A2E',
    textSecondary: '#6B7280',
    textMuted: '#9CA3AF',
    textLight: '#FFFFFF',

    // Status colors
    success: '#10B981',
    successLight: '#D1FAE5',
    warning: '#F59E0B',
    warningLight: '#FEF3C7',
    error: '#EF4444',
    errorLight: '#FEE2E2',
    info: '#3B82F6',
    infoLight: '#DBEAFE',

    // UI colors
    border: '#E5E7EB',
    borderLight: '#F3F4F6',
    shadow: 'rgba(0, 0, 0, 0.08)',
    overlay: 'rgba(0, 0, 0, 0.5)',
    transparent: 'transparent',
    white: '#FFFFFF',
    black: '#000000',

    // Skill tag backgrounds
    teachBg: '#FFE4E4',
    learnBg: '#E4F0FF',

    // Status specific
    inProgress: '#4A90D9',
    pending: '#FFB347',
    completed: '#10B981',
};

// Font families - Poppins
export const FONTS = {
    regular: 'Poppins_400Regular',
    medium: 'Poppins_500Medium',
    semiBold: 'Poppins_600SemiBold',
    bold: 'Poppins_700Bold',
};

export const SIZES = {
    // Font sizes
    xs: 10,
    sm: 12,
    base: 14,
    md: 16,
    lg: 18,
    xl: 20,
    xxl: 24,
    xxxl: 32,
    title: 28,

    // Spacing
    padding: 16,
    margin: 16,
    radius: 16,
    radiusSm: 8,
    radiusMd: 12,
    radiusLg: 20,
    radiusXl: 24,
    radiusFull: 50,
};

export const SHADOWS = {
    small: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    medium: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 8,
        elevation: 4,
    },
    large: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.12,
        shadowRadius: 16,
        elevation: 8,
    },
};

export const SKILL_CATEGORIES = [
    'Programming',
    'Design',
    'Music',
    'Languages',
    'Arts',
    'Sports',
    'Cooking',
    'Business',
    'Other',
];

export const CATEGORY_ICONS = {
    Programming: '💻',
    Design: '🎨',
    Music: '🎵',
    Languages: '🌍',
    Arts: '🖼️',
    Sports: '⚽',
    Cooking: '🍳',
    Business: '💼',
    Other: '📚',
};

export const CATEGORY_COLORS = {
    Programming: '#4A90D9',
    Design: '#FF6B9D',
    Music: '#9B7BFF',
    Languages: '#10B981',
    Arts: '#FFB347',
    Sports: '#FF6B6B',
    Cooking: '#F97316',
    Business: '#3B82F6',
    Other: '#6B7280',
};

export const SKILL_LEVELS = ['Beginner', 'Intermediate', 'Advanced', 'Expert'];

export const REQUEST_STATUS = {
    pending: { color: '#FFB347', label: 'Pending Confirmation', bgColor: '#FEF3C7' },
    accepted: { color: '#4A90D9', label: 'In Progress', bgColor: '#DBEAFE' },
    rejected: { color: '#EF4444', label: 'Declined', bgColor: '#FEE2E2' },
    completed: { color: '#10B981', label: 'Completed', bgColor: '#D1FAE5' },
    cancelled: { color: '#6B7280', label: 'Cancelled', bgColor: '#F3F4F6' },
};
