import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    TextInput,
    RefreshControl,
    ActivityIndicator,
    ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../../context/AuthContext';
import { skillsAPI } from '../../services/api';
import { COLORS, SIZES, SHADOWS, FONTS, SKILL_CATEGORIES, CATEGORY_ICONS } from '../../utils/constants';

const BrowseScreen = ({ navigation }) => {
    const { user } = useAuth();
    const [skills, setSkills] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('All');

    const fetchSkills = async () => {
        try {
            const params = {};
            if (searchQuery) params.search = searchQuery;
            if (selectedCategory !== 'All') params.category = selectedCategory;

            const response = await skillsAPI.getAll(params);
            console.log('Skills response:', JSON.stringify(response.data.skills?.[0], null, 2));
            // Filter out skills without valid user data
            const validSkills = (response.data.skills || []).filter(
                skill => skill && skill.user && (skill.user.id || skill.user._id)
            );
            setSkills(validSkills);
        } catch (error) {
            console.error('Error fetching skills:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchSkills();
    }, [selectedCategory]);

    useEffect(() => {
        const timeoutId = setTimeout(() => {
            fetchSkills();
        }, 500);
        return () => clearTimeout(timeoutId);
    }, [searchQuery]);

    const onRefresh = useCallback(() => {
        setRefreshing(true);
        fetchSkills();
    }, []);

    const getUserId = (skill) => {
        // Backend returns user.id (not user._id)
        const id = skill.user?.id || skill.user?._id;
        console.log('Getting user ID:', id, 'from skill:', skill.user);
        return id;
    };

    const handleViewProfile = (skill) => {
        const userId = getUserId(skill);
        console.log('Navigating to UserProfile with userId:', userId);
        if (userId && userId !== 'undefined') {
            navigation.navigate('UserProfile', { userId: userId.toString() });
        } else {
            console.warn('Invalid userId, not navigating');
        }
    };

    const renderSkillCard = ({ item, index }) => {
        // Backend returns skillName, skillCategory, skillLevel
        const skillName = item.skillName || item.name;
        const skillCategory = item.skillCategory || item.category;
        const skillLevel = item.skillLevel || item.level;

        return (
            <View style={styles.skillCard}>
                <View style={styles.cardHeader}>
                    <View style={styles.avatarContainer}>
                        <Text style={styles.avatarText}>
                            {item.user?.name?.charAt(0)?.toUpperCase() || '?'}
                        </Text>
                    </View>
                    <View style={styles.userInfo}>
                        <Text style={styles.userName}>{item.user?.name || 'Unknown'}</Text>
                        <Text style={styles.userBio} numberOfLines={1}>
                            {item.user?.bio || 'Passionate about skills exchange'}
                        </Text>
                    </View>
                </View>

                <View style={styles.skillRow}>
                    <View style={[styles.skillIcon, { backgroundColor: COLORS.teachBg }]}>
                        <Text>{CATEGORY_ICONS[skillCategory] || '🎯'}</Text>
                    </View>
                    <View>
                        <Text style={styles.skillLabel}>Teach</Text>
                        <Text style={styles.skillName}>{skillName}</Text>
                    </View>
                </View>

                {item.user?.skillsWanted?.[0] && (
                    <View style={styles.skillRow}>
                        <View style={[styles.skillIcon, { backgroundColor: COLORS.learnBg }]}>
                            <Text>{CATEGORY_ICONS[item.user.skillsWanted[0].category] || '🎯'}</Text>
                        </View>
                        <View>
                            <Text style={styles.skillLabel}>Learn</Text>
                            <Text style={styles.skillName}>{item.user.skillsWanted[0].name}</Text>
                        </View>
                    </View>
                )}

                <View style={styles.cardMeta}>
                    <Text style={styles.metaText}>⏱️ {skillLevel || 'Flexible'}</Text>
                    <View style={styles.tags}>
                        <View style={styles.tag}>
                            <Text style={styles.tagText}>{skillCategory}</Text>
                        </View>
                    </View>
                </View>

                <TouchableOpacity
                    style={styles.viewProfileButton}
                    onPress={() => handleViewProfile(item)}
                >
                    <LinearGradient
                        colors={[COLORS.primary, COLORS.primaryDark]}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={styles.viewProfileGradient}
                    >
                        <Text style={styles.viewProfileText}>View Profile</Text>
                    </LinearGradient>
                </TouchableOpacity>
            </View>
        );
    };

    return (
        <View style={styles.container}>
            <View style={styles.searchContainer}>
                <View style={styles.searchInputWrapper}>
                    <Text style={styles.searchIcon}>🔍</Text>
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Find people to swap with..."
                        placeholderTextColor={COLORS.textMuted}
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                    />
                </View>
                <TouchableOpacity style={styles.filterButton}>
                    <Text style={styles.filterIcon}>⚙️</Text>
                </TouchableOpacity>
            </View>

            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={styles.categoriesContainer}
                contentContainerStyle={styles.categoriesContent}
            >
                <TouchableOpacity
                    style={[styles.categoryChip, selectedCategory === 'All' && styles.categoryChipActive]}
                    onPress={() => setSelectedCategory('All')}
                >
                    <Text style={[styles.categoryChipText, selectedCategory === 'All' && styles.categoryChipTextActive]}>
                        All
                    </Text>
                </TouchableOpacity>
                {SKILL_CATEGORIES.map((category) => (
                    <TouchableOpacity
                        key={category}
                        style={[styles.categoryChip, selectedCategory === category && styles.categoryChipActive]}
                        onPress={() => setSelectedCategory(category)}
                    >
                        <Text style={styles.categoryEmoji}>{CATEGORY_ICONS[category]}</Text>
                        <Text style={[styles.categoryChipText, selectedCategory === category && styles.categoryChipTextActive]}>
                            {category}
                        </Text>
                    </TouchableOpacity>
                ))}
            </ScrollView>

            {loading ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={COLORS.primary} />
                </View>
            ) : (
                <FlatList
                    data={skills}
                    renderItem={renderSkillCard}
                    keyExtractor={(item, index) => `${item.user?.id || item.user?._id || 'user'}-${item.skillName || item.name || 'skill'}-${index}`}
                    contentContainerStyle={styles.listContent}
                    refreshControl={
                        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                    }
                    showsVerticalScrollIndicator={false}
                    ListEmptyComponent={
                        <View style={styles.emptyState}>
                            <Text style={styles.emptyIcon}>🔍</Text>
                            <Text style={styles.emptyText}>No skills found</Text>
                            <Text style={styles.emptySubtext}>Try adjusting your search or filters</Text>
                        </View>
                    }
                />
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
        paddingTop: 50,
    },
    searchContainer: {
        flexDirection: 'row',
        paddingHorizontal: 16,
        marginBottom: 12,
        gap: 12,
    },
    searchInputWrapper: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.white,
        borderRadius: SIZES.radiusFull,
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    searchIcon: {
        fontSize: 18,
        marginRight: 10,
    },
    searchInput: {
        flex: 1,
        fontSize: SIZES.base,
        fontFamily: FONTS.regular,
        color: COLORS.text,
    },
    filterButton: {
        width: 48,
        height: 48,
        borderRadius: SIZES.radiusMd,
        backgroundColor: COLORS.white,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    filterIcon: {
        fontSize: 20,
    },
    categoriesContainer: {
        maxHeight: 50,
        marginBottom: 12,
    },
    categoriesContent: {
        paddingHorizontal: 16,
    },
    categoryChip: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.white,
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: SIZES.radiusFull,
        marginRight: 8,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    categoryChipActive: {
        backgroundColor: COLORS.primary,
        borderColor: COLORS.primary,
    },
    categoryEmoji: {
        marginRight: 6,
    },
    categoryChipText: {
        fontSize: SIZES.sm,
        fontFamily: FONTS.medium,
        color: COLORS.textSecondary,
    },
    categoryChipTextActive: {
        color: COLORS.white,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    listContent: {
        padding: 16,
        paddingTop: 4,
        flexGrow: 1,
    },
    skillCard: {
        backgroundColor: COLORS.white,
        borderRadius: SIZES.radiusLg,
        padding: 16,
        marginBottom: 12,
        ...SHADOWS.small,
    },
    cardHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
    },
    avatarContainer: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: COLORS.primaryLight + '30',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    avatarText: {
        fontSize: SIZES.xl,
        fontFamily: FONTS.bold,
        color: COLORS.primary,
    },
    userInfo: {
        flex: 1,
    },
    userName: {
        fontSize: SIZES.md,
        fontFamily: FONTS.semiBold,
        color: COLORS.text,
    },
    userBio: {
        fontSize: SIZES.sm,
        fontFamily: FONTS.regular,
        color: COLORS.textSecondary,
        marginTop: 2,
    },
    skillRow: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.background,
        borderRadius: SIZES.radiusMd,
        padding: 12,
        marginBottom: 8,
    },
    skillIcon: {
        width: 40,
        height: 40,
        borderRadius: SIZES.radiusSm,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    skillLabel: {
        fontSize: SIZES.xs,
        fontFamily: FONTS.regular,
        color: COLORS.textSecondary,
    },
    skillName: {
        fontSize: SIZES.md,
        fontFamily: FONTS.semiBold,
        color: COLORS.text,
    },
    cardMeta: {
        marginTop: 8,
        marginBottom: 16,
    },
    metaText: {
        fontSize: SIZES.sm,
        fontFamily: FONTS.regular,
        color: COLORS.textSecondary,
        marginBottom: 8,
    },
    tags: {
        flexDirection: 'row',
        gap: 8,
    },
    tag: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        backgroundColor: COLORS.background,
        borderRadius: SIZES.radiusFull,
    },
    tagText: {
        fontSize: SIZES.xs,
        fontFamily: FONTS.medium,
        color: COLORS.textSecondary,
    },
    viewProfileButton: {
        borderRadius: SIZES.radiusMd,
        overflow: 'hidden',
    },
    viewProfileGradient: {
        paddingVertical: 14,
        alignItems: 'center',
    },
    viewProfileText: {
        fontSize: SIZES.base,
        fontFamily: FONTS.semiBold,
        color: COLORS.white,
    },
    emptyState: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 60,
    },
    emptyIcon: {
        fontSize: 64,
        marginBottom: 16,
    },
    emptyText: {
        fontSize: SIZES.lg,
        fontFamily: FONTS.semiBold,
        color: COLORS.text,
        marginBottom: 8,
    },
    emptySubtext: {
        fontSize: SIZES.base,
        fontFamily: FONTS.regular,
        color: COLORS.textSecondary,
    },
});

export default BrowseScreen;
