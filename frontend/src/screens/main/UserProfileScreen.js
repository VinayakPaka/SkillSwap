import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    ActivityIndicator,
    Alert,
} from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { usersAPI, requestsAPI } from '../../services/api';
import { COLORS, SIZES, SHADOWS, FONTS, CATEGORY_ICONS, CATEGORY_COLORS } from '../../utils/constants';

const UserProfileScreen = ({ route, navigation }) => {
    const { userId } = route.params || {};
    const { user: currentUser } = useAuth();
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        // Validate userId before fetching
        if (!userId || userId === 'undefined' || userId === 'null') {
            setError('Invalid user ID');
            setLoading(false);
            return;
        }
        fetchUser();
    }, [userId]);

    const fetchUser = async () => {
        try {
            const response = await usersAPI.getUserById(userId);
            setUser(response.data.user);
            setError(null);
        } catch (err) {
            console.error('Error fetching user:', err);
            setError(err.response?.data?.message || 'Failed to load profile');
        } finally {
            setLoading(false);
        }
    };

    const handleSendRequest = (skill) => {
        // Current user must have skills to offer
        if (!currentUser?.skillsOffered || currentUser.skillsOffered.length === 0) {
            Alert.alert(
                'No Skills to Offer',
                'Please add skills you can teach before sending swap requests.',
                [
                    { text: 'Cancel', style: 'cancel' },
                    { text: 'Add Skills', onPress: () => navigation.navigate('EditSkills') }
                ]
            );
            return;
        }

        // Use the first skill the current user offers
        const skillToOffer = currentUser.skillsOffered[0];

        Alert.alert(
            'Send Swap Request',
            `Offer to teach "${skillToOffer.name}" in exchange for learning "${skill.name}" from ${user.name}?`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Send Request',
                    onPress: async () => {
                        try {
                            await requestsAPI.create({
                                receiverId: userId,
                                skillOffered: {
                                    name: skillToOffer.name,
                                    category: skillToOffer.category
                                },
                                skillWanted: {
                                    name: skill.name,
                                    category: skill.category
                                },
                                message: `I'd love to learn ${skill.name} from you! I can teach you ${skillToOffer.name} in return.`,
                            });
                            Alert.alert('Success', 'Request sent successfully!');
                        } catch (err) {
                            console.error('Request error:', err);
                            Alert.alert('Error', err.response?.data?.message || 'Failed to send request');
                        }
                    },
                },
            ]
        );
    };

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={COLORS.primary} />
            </View>
        );
    }

    if (error || !user) {
        return (
            <View style={styles.errorContainer}>
                <Text style={styles.errorIcon}>😕</Text>
                <Text style={styles.errorText}>{error || 'User not found'}</Text>
                <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
                    <Text style={styles.backButtonText}>Go Back</Text>
                </TouchableOpacity>
            </View>
        );
    }

    return (
        <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
            <View style={styles.header}>
                <View style={styles.avatarContainer}>
                    <Text style={styles.avatarText}>
                        {user.name?.charAt(0)?.toUpperCase() || '?'}
                    </Text>
                </View>
                <Text style={styles.userName}>{user.name}</Text>
                <Text style={styles.userBio}>{user.bio || 'Passionate about learning'}</Text>

                <View style={styles.statsRow}>
                    <View style={styles.statItem}>
                        <Text style={styles.statValue}>{user.totalSwaps || 0}</Text>
                        <Text style={styles.statLabel}>Swaps</Text>
                    </View>
                    <View style={styles.statDivider} />
                    <View style={styles.statItem}>
                        <Text style={styles.statValue}>⭐ {user.averageRating?.toFixed(1) || 'N/A'}</Text>
                        <Text style={styles.statLabel}>Rating</Text>
                    </View>
                </View>
            </View>

            <View style={styles.content}>
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Skills They Teach</Text>
                    {user.skillsOffered?.length > 0 ? (
                        user.skillsOffered.map((skill, index) => (
                            <View key={`offered-${index}`} style={styles.skillCard}>
                                <View style={[styles.skillIcon, { backgroundColor: (CATEGORY_COLORS[skill.category] || COLORS.primary) + '20' }]}>
                                    <Text>{CATEGORY_ICONS[skill.category] || '📚'}</Text>
                                </View>
                                <View style={styles.skillInfo}>
                                    <Text style={styles.skillName}>{skill.name}</Text>
                                    <Text style={styles.skillMeta}>{skill.category} • {skill.level || 'Flexible'}</Text>
                                </View>
                                <TouchableOpacity
                                    style={styles.requestButton}
                                    onPress={() => handleSendRequest(skill)}
                                >
                                    <Text style={styles.requestButtonText}>Request</Text>
                                </TouchableOpacity>
                            </View>
                        ))
                    ) : (
                        <Text style={styles.emptyText}>No skills listed yet</Text>
                    )}
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Skills They Want to Learn</Text>
                    {user.skillsWanted?.length > 0 ? (
                        <View style={styles.wantedTags}>
                            {user.skillsWanted.map((skill, index) => (
                                <View key={`wanted-${index}`} style={styles.wantedTag}>
                                    <Text style={styles.wantedTagText}>{skill.name}</Text>
                                </View>
                            ))}
                        </View>
                    ) : (
                        <Text style={styles.emptyText}>No skills listed yet</Text>
                    )}
                </View>
            </View>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: COLORS.background,
    },
    errorContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: COLORS.background,
        padding: 24,
    },
    errorIcon: {
        fontSize: 64,
        marginBottom: 16,
    },
    errorText: {
        fontSize: SIZES.lg,
        fontFamily: FONTS.semiBold,
        color: COLORS.text,
        marginBottom: 24,
        textAlign: 'center',
    },
    backButton: {
        backgroundColor: COLORS.primary,
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: SIZES.radiusMd,
    },
    backButtonText: {
        fontSize: SIZES.base,
        fontFamily: FONTS.semiBold,
        color: COLORS.white,
    },
    header: {
        backgroundColor: COLORS.white,
        padding: 24,
        alignItems: 'center',
        borderBottomLeftRadius: 30,
        borderBottomRightRadius: 30,
        ...SHADOWS.medium,
    },
    avatarContainer: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: COLORS.primaryLight + '40',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 12,
    },
    avatarText: {
        fontSize: 32,
        fontFamily: FONTS.bold,
        color: COLORS.primary,
    },
    userName: {
        fontSize: SIZES.xxl,
        fontFamily: FONTS.bold,
        color: COLORS.text,
        marginBottom: 4,
    },
    userBio: {
        fontSize: SIZES.base,
        fontFamily: FONTS.regular,
        color: COLORS.textSecondary,
        textAlign: 'center',
        marginBottom: 20,
    },
    statsRow: {
        flexDirection: 'row',
        backgroundColor: COLORS.background,
        borderRadius: SIZES.radiusLg,
        paddingVertical: 12,
        paddingHorizontal: 32,
    },
    statItem: {
        alignItems: 'center',
        paddingHorizontal: 20,
    },
    statValue: {
        fontSize: SIZES.lg,
        fontFamily: FONTS.bold,
        color: COLORS.text,
    },
    statLabel: {
        fontSize: SIZES.xs,
        fontFamily: FONTS.regular,
        color: COLORS.textSecondary,
        marginTop: 2,
    },
    statDivider: {
        width: 1,
        backgroundColor: COLORS.border,
    },
    content: {
        padding: 16,
    },
    section: {
        marginBottom: 24,
    },
    sectionTitle: {
        fontSize: SIZES.lg,
        fontFamily: FONTS.semiBold,
        color: COLORS.text,
        marginBottom: 12,
    },
    skillCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.white,
        borderRadius: SIZES.radiusMd,
        padding: 14,
        marginBottom: 10,
        ...SHADOWS.small,
    },
    skillIcon: {
        width: 44,
        height: 44,
        borderRadius: SIZES.radiusSm,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    skillInfo: {
        flex: 1,
    },
    skillName: {
        fontSize: SIZES.base,
        fontFamily: FONTS.semiBold,
        color: COLORS.text,
    },
    skillMeta: {
        fontSize: SIZES.xs,
        fontFamily: FONTS.regular,
        color: COLORS.textSecondary,
    },
    requestButton: {
        backgroundColor: COLORS.primary,
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: SIZES.radiusSm,
    },
    requestButtonText: {
        fontSize: SIZES.sm,
        fontFamily: FONTS.semiBold,
        color: COLORS.white,
    },
    wantedTags: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    wantedTag: {
        backgroundColor: COLORS.white,
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: SIZES.radiusFull,
        ...SHADOWS.small,
    },
    wantedTagText: {
        fontSize: SIZES.sm,
        fontFamily: FONTS.medium,
        color: COLORS.text,
    },
    emptyText: {
        fontSize: SIZES.base,
        fontFamily: FONTS.regular,
        color: COLORS.textMuted,
        fontStyle: 'italic',
    },
});

export default UserProfileScreen;
