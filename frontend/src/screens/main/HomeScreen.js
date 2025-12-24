import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    TextInput,
    RefreshControl,
    ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../../context/AuthContext';
import { skillsAPI, requestsAPI } from '../../services/api';
import { COLORS, SIZES, SHADOWS, FONTS, CATEGORY_ICONS } from '../../utils/constants';

const HomeScreen = ({ navigation }) => {
    const { user } = useAuth();
    const [matches, setMatches] = useState([]);
    const [pendingRequests, setPendingRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    const fetchData = async () => {
        try {
            const [matchesRes, requestsRes] = await Promise.all([
                skillsAPI.getMatches(),
                requestsAPI.getAll({ type: 'received', status: 'pending' }),
            ]);
            // Backend returns 'id' not '_id' for matches
            const validMatches = (matchesRes.data.matches || []).filter(m => m && (m.id || m._id));
            setMatches(validMatches);
            // Filter out requests without valid _id
            const validRequests = (requestsRes.data.requests || []).filter(r => r && r._id);
            setPendingRequests(validRequests);
        } catch (error) {
            console.error('Error fetching home data:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    useEffect(() => {
        const unsubscribe = navigation.addListener('focus', () => {
            fetchData();
        });
        return unsubscribe;
    }, [navigation]);

    const onRefresh = useCallback(() => {
        setRefreshing(true);
        fetchData();
    }, []);

    // Helper to get user ID (backend returns 'id', not '_id')
    const getMatchId = (match) => match.id || match._id;

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={COLORS.primary} />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <ScrollView
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                }
            >
                {/* Search Bar */}
                <View style={styles.searchContainer}>
                    <View style={styles.searchInputWrapper}>
                        <Text style={styles.searchIcon}>🔍</Text>
                        <TextInput
                            style={styles.searchInput}
                            placeholder="Find people to swap with..."
                            placeholderTextColor={COLORS.textMuted}
                            value={searchQuery}
                            onChangeText={setSearchQuery}
                            onFocus={() => navigation.navigate('Browse')}
                        />
                    </View>
                    <TouchableOpacity style={styles.filterButton}>
                        <Text style={styles.filterIcon}>⚙️</Text>
                    </TouchableOpacity>
                </View>

                {/* Banner Card */}
                <View style={styles.bannerCard}>
                    <View style={styles.bannerContent}>
                        <Text style={styles.bannerTitle}>Exchange Skills,{'\n'}Grow Together.</Text>
                    </View>
                    <View style={styles.bannerIllustration}>
                        <Text style={styles.chartEmoji}>📊</Text>
                    </View>
                </View>

                {/* Potential Matches */}
                {matches.length > 0 && (
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Suggested Matches</Text>
                        {matches.slice(0, 3).map((match, index) => {
                            const matchId = getMatchId(match);
                            return (
                                <TouchableOpacity
                                    key={matchId || `match-${index}`}
                                    style={styles.matchCard}
                                    onPress={() => matchId && navigation.navigate('UserProfile', { userId: matchId })}
                                >
                                    <View style={styles.matchHeader}>
                                        <View style={styles.avatarContainer}>
                                            <Text style={styles.avatarText}>
                                                {match.name?.charAt(0)?.toUpperCase() || '?'}
                                            </Text>
                                        </View>
                                        <View style={styles.matchInfo}>
                                            <Text style={styles.matchName}>{match.name || 'Unknown'}</Text>
                                            <Text style={styles.matchBio} numberOfLines={1}>
                                                {match.bio || 'Passionate about learning'}
                                            </Text>
                                        </View>
                                    </View>

                                    {match.skillsOffered?.[0] && (
                                        <View style={styles.skillRow}>
                                            <View style={[styles.skillIcon, { backgroundColor: COLORS.teachBg }]}>
                                                <Text>{CATEGORY_ICONS[match.skillsOffered[0].category] || '🎯'}</Text>
                                            </View>
                                            <View>
                                                <Text style={styles.skillLabel}>Teach</Text>
                                                <Text style={styles.skillName}>{match.skillsOffered[0].name}</Text>
                                            </View>
                                        </View>
                                    )}

                                    {match.skillsWanted?.[0] && (
                                        <View style={styles.skillRow}>
                                            <View style={[styles.skillIcon, { backgroundColor: COLORS.learnBg }]}>
                                                <Text>{CATEGORY_ICONS[match.skillsWanted[0].category] || '🎯'}</Text>
                                            </View>
                                            <View>
                                                <Text style={styles.skillLabel}>Learn</Text>
                                                <Text style={styles.skillName}>{match.skillsWanted[0].name}</Text>
                                            </View>
                                        </View>
                                    )}

                                    <View style={styles.matchMeta}>
                                        <Text style={styles.metaText}>⏱️ 2 Hours per Week</Text>
                                        <View style={styles.tags}>
                                            <View style={styles.tag}>
                                                <Text style={styles.tagText}>Remote</Text>
                                            </View>
                                            <View style={styles.tag}>
                                                <Text style={styles.tagText}>Flexible Time</Text>
                                            </View>
                                        </View>
                                    </View>

                                    <TouchableOpacity
                                        style={styles.viewProfileButton}
                                        onPress={() => matchId && navigation.navigate('UserProfile', { userId: matchId })}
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
                                </TouchableOpacity>
                            );
                        })}
                    </View>
                )}

                {/* Quick Stats */}
                <View style={styles.statsContainer}>
                    <View style={styles.statCard}>
                        <Text style={styles.statValue}>{user?.skillsOffered?.length || 0}</Text>
                        <Text style={styles.statLabel}>Skills I Teach</Text>
                    </View>
                    <View style={styles.statCard}>
                        <Text style={styles.statValue}>{user?.skillsWanted?.length || 0}</Text>
                        <Text style={styles.statLabel}>Skills I Learn</Text>
                    </View>
                    <View style={styles.statCard}>
                        <Text style={styles.statValue}>{user?.totalSwaps || 0}</Text>
                        <Text style={styles.statLabel}>Total Swaps</Text>
                    </View>
                </View>

                {/* Pending Requests */}
                {pendingRequests.length > 0 && (
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Pending Requests</Text>
                        {pendingRequests.slice(0, 2).map((request, index) => (
                            <TouchableOpacity
                                key={request._id || `request-${index}`}
                                style={styles.requestCard}
                                onPress={() => navigation.navigate('Requests')}
                            >
                                <View style={styles.requestAvatar}>
                                    <Text style={styles.requestAvatarText}>
                                        {request.sender?.name?.charAt(0)?.toUpperCase() || '?'}
                                    </Text>
                                </View>
                                <View style={styles.requestInfo}>
                                    <Text style={styles.requestName}>{request.sender?.name || 'Unknown'}</Text>
                                    <Text style={styles.requestSkill}>
                                        Wants to learn: {request.skillWanted?.name || 'a skill'}
                                    </Text>
                                </View>
                                <View style={styles.pendingBadge}>
                                    <Text style={styles.pendingBadgeText}>New</Text>
                                </View>
                            </TouchableOpacity>
                        ))}
                    </View>
                )}

                <View style={styles.bottomPadding} />
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
        paddingTop: 50,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: COLORS.background,
    },
    searchContainer: {
        flexDirection: 'row',
        paddingHorizontal: 16,
        marginBottom: 16,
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
    bannerCard: {
        flexDirection: 'row',
        backgroundColor: COLORS.white,
        marginHorizontal: 16,
        borderRadius: SIZES.radiusLg,
        padding: 20,
        marginBottom: 20,
        ...SHADOWS.medium,
    },
    bannerContent: {
        flex: 1,
    },
    bannerTitle: {
        fontSize: SIZES.xl,
        fontFamily: FONTS.bold,
        color: COLORS.text,
        lineHeight: 28,
    },
    bannerIllustration: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    chartEmoji: {
        fontSize: 60,
    },
    section: {
        marginBottom: 24,
    },
    sectionTitle: {
        fontSize: SIZES.lg,
        fontFamily: FONTS.semiBold,
        color: COLORS.text,
        marginBottom: 12,
        paddingHorizontal: 16,
    },
    matchCard: {
        backgroundColor: COLORS.white,
        marginHorizontal: 16,
        borderRadius: SIZES.radiusLg,
        padding: 16,
        marginBottom: 12,
        ...SHADOWS.small,
    },
    matchHeader: {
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
    matchInfo: {
        flex: 1,
    },
    matchName: {
        fontSize: SIZES.md,
        fontFamily: FONTS.semiBold,
        color: COLORS.text,
    },
    matchBio: {
        fontSize: SIZES.sm,
        fontFamily: FONTS.regular,
        color: COLORS.textSecondary,
        marginTop: 2,
    },
    skillRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
        backgroundColor: COLORS.background,
        borderRadius: SIZES.radiusMd,
        padding: 12,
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
    matchMeta: {
        marginTop: 4,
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
    statsContainer: {
        flexDirection: 'row',
        paddingHorizontal: 16,
        marginBottom: 24,
        gap: 12,
    },
    statCard: {
        flex: 1,
        backgroundColor: COLORS.white,
        borderRadius: SIZES.radiusMd,
        padding: 16,
        alignItems: 'center',
        ...SHADOWS.small,
    },
    statValue: {
        fontSize: SIZES.xxl,
        fontFamily: FONTS.bold,
        color: COLORS.primary,
    },
    statLabel: {
        fontSize: SIZES.xs,
        fontFamily: FONTS.medium,
        color: COLORS.textSecondary,
        marginTop: 4,
        textAlign: 'center',
    },
    requestCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.white,
        marginHorizontal: 16,
        borderRadius: SIZES.radiusMd,
        padding: 12,
        marginBottom: 8,
        ...SHADOWS.small,
    },
    requestAvatar: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: COLORS.secondary + '20',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    requestAvatarText: {
        fontSize: SIZES.md,
        fontFamily: FONTS.bold,
        color: COLORS.secondary,
    },
    requestInfo: {
        flex: 1,
    },
    requestName: {
        fontSize: SIZES.base,
        fontFamily: FONTS.semiBold,
        color: COLORS.text,
    },
    requestSkill: {
        fontSize: SIZES.sm,
        fontFamily: FONTS.regular,
        color: COLORS.textSecondary,
    },
    pendingBadge: {
        backgroundColor: COLORS.primary,
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: SIZES.radiusFull,
    },
    pendingBadgeText: {
        fontSize: SIZES.xs,
        fontFamily: FONTS.semiBold,
        color: COLORS.white,
    },
    bottomPadding: {
        height: 20,
    },
});

export default HomeScreen;
