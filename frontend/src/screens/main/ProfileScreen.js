import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Alert,
} from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { COLORS, SIZES, SHADOWS, FONTS, CATEGORY_COLORS, CATEGORY_ICONS } from '../../utils/constants';

const ProfileScreen = ({ navigation }) => {
    const { user, logout } = useAuth();

    const handleLogout = () => {
        Alert.alert('Logout', 'Are you sure you want to logout?', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Logout', onPress: logout, style: 'destructive' },
        ]);
    };

    return (
        <View style={styles.container}>
            <ScrollView showsVerticalScrollIndicator={false}>
                <Text style={styles.headerTitle}>My Learning Orbit</Text>
                <Text style={styles.headerSubtitle}>Your Skills Exchange Universe</Text>

                <View style={styles.orbitContainer}>
                    <View style={styles.orbitOuter}>
                        <View style={styles.orbitMiddle}>
                            <View style={styles.orbitInner}>
                                <View style={styles.avatarCenter}>
                                    <Text style={styles.avatarText}>
                                        {user?.name?.charAt(0)?.toUpperCase() || '?'}
                                    </Text>
                                </View>
                            </View>
                        </View>
                    </View>

                    <View style={[styles.orbitIcon, { top: 20, right: 60 }]}>
                        <Text>🎨</Text>
                    </View>
                    <View style={[styles.orbitIcon, { top: 80, left: 30 }]}>
                        <Text>💻</Text>
                    </View>
                    <View style={[styles.orbitIcon, { bottom: 40, right: 40 }]}>
                        <Text>🎵</Text>
                    </View>
                    <View style={[styles.orbitIcon, { bottom: 60, left: 50 }]}>
                        <Text>🌍</Text>
                    </View>

                    <View style={styles.legend}>
                        <View style={styles.legendItem}>
                            <View style={[styles.legendDot, { backgroundColor: COLORS.primary }]} />
                            <Text style={styles.legendText}>Skills I Learn</Text>
                        </View>
                        <View style={styles.legendItem}>
                            <View style={[styles.legendDot, { backgroundColor: COLORS.secondary }]} />
                            <Text style={styles.legendText}>Skills I Teach</Text>
                        </View>
                    </View>
                </View>

                <View style={styles.statsRow}>
                    <View style={styles.statCard}>
                        <Text style={styles.statIcon}>📚</Text>
                        <Text style={styles.statValue}>{user?.skillsWanted?.length || 0} Skills Learnt</Text>
                        <View style={styles.skillTags}>
                            {user?.skillsWanted?.slice(0, 2).map((skill, index) => (
                                <Text key={index} style={styles.skillTag}>{skill.name}</Text>
                            ))}
                        </View>
                    </View>
                </View>

                <View style={styles.statsRow}>
                    <View style={styles.statCard}>
                        <Text style={styles.statIcon}>👥</Text>
                        <Text style={styles.statValue}>{user?.totalSwaps || 0} People Connected</Text>
                    </View>
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Skills I Teach</Text>
                    {user?.skillsOffered?.length > 0 ? (
                        user.skillsOffered.map((skill, index) => (
                            <View key={index} style={styles.skillCard}>
                                <View style={[styles.skillIconBox, { backgroundColor: (CATEGORY_COLORS[skill.category] || COLORS.primary) + '20' }]}>
                                    <Text>{CATEGORY_ICONS[skill.category] || '📚'}</Text>
                                </View>
                                <View style={styles.skillInfo}>
                                    <Text style={styles.skillName}>{skill.name}</Text>
                                    <Text style={styles.skillLevel}>{skill.level}</Text>
                                </View>
                            </View>
                        ))
                    ) : (
                        <Text style={styles.emptyText}>No skills added yet</Text>
                    )}
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Skills I Want to Learn</Text>
                    {user?.skillsWanted?.length > 0 ? (
                        <View style={styles.wantedTags}>
                            {user.skillsWanted.map((skill, index) => (
                                <View key={index} style={styles.wantedTag}>
                                    <Text style={styles.wantedTagText}>{skill.name}</Text>
                                </View>
                            ))}
                        </View>
                    ) : (
                        <Text style={styles.emptyText}>No skills added yet</Text>
                    )}
                </View>

                <View style={styles.actions}>
                    <TouchableOpacity
                        style={styles.editButton}
                        onPress={() => navigation.navigate('EditSkills')}
                    >
                        <Text style={styles.editButtonText}>Edit Skills</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.logoutButton}
                        onPress={handleLogout}
                    >
                        <Text style={styles.logoutButtonText}>Logout</Text>
                    </TouchableOpacity>
                </View>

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
    headerTitle: {
        fontSize: SIZES.xxl,
        fontFamily: FONTS.bold,
        color: COLORS.text,
        textAlign: 'center',
        marginBottom: 4,
    },
    headerSubtitle: {
        fontSize: SIZES.base,
        fontFamily: FONTS.regular,
        color: COLORS.textSecondary,
        textAlign: 'center',
        marginBottom: 20,
    },
    orbitContainer: {
        height: 200,
        marginHorizontal: 16,
        marginBottom: 24,
        justifyContent: 'center',
        alignItems: 'center',
        position: 'relative',
    },
    orbitOuter: {
        width: 180,
        height: 180,
        borderRadius: 90,
        borderWidth: 2,
        borderColor: COLORS.secondary + '40',
        borderStyle: 'dashed',
        justifyContent: 'center',
        alignItems: 'center',
    },
    orbitMiddle: {
        width: 120,
        height: 120,
        borderRadius: 60,
        borderWidth: 2,
        borderColor: COLORS.primary + '40',
        borderStyle: 'dashed',
        justifyContent: 'center',
        alignItems: 'center',
    },
    orbitInner: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: COLORS.white,
        justifyContent: 'center',
        alignItems: 'center',
        ...SHADOWS.medium,
    },
    avatarCenter: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: COLORS.primaryLight + '40',
        justifyContent: 'center',
        alignItems: 'center',
    },
    avatarText: {
        fontSize: SIZES.xl,
        fontFamily: FONTS.bold,
        color: COLORS.primary,
    },
    orbitIcon: {
        position: 'absolute',
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: COLORS.white,
        justifyContent: 'center',
        alignItems: 'center',
        ...SHADOWS.small,
    },
    legend: {
        position: 'absolute',
        bottom: 0,
        flexDirection: 'row',
        gap: 20,
    },
    legendItem: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    legendDot: {
        width: 10,
        height: 10,
        borderRadius: 5,
        marginRight: 6,
    },
    legendText: {
        fontSize: SIZES.xs,
        fontFamily: FONTS.regular,
        color: COLORS.textSecondary,
    },
    statsRow: {
        paddingHorizontal: 16,
        marginBottom: 12,
    },
    statCard: {
        backgroundColor: COLORS.white,
        borderRadius: SIZES.radiusLg,
        padding: 16,
        ...SHADOWS.small,
    },
    statIcon: {
        fontSize: 24,
        marginBottom: 8,
    },
    statValue: {
        fontSize: SIZES.md,
        fontFamily: FONTS.semiBold,
        color: COLORS.text,
        marginBottom: 8,
    },
    skillTags: {
        flexDirection: 'row',
        gap: 8,
    },
    skillTag: {
        fontSize: SIZES.xs,
        fontFamily: FONTS.regular,
        color: COLORS.textSecondary,
        backgroundColor: COLORS.background,
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: SIZES.radiusSm,
    },
    section: {
        marginTop: 24,
        paddingHorizontal: 16,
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
        padding: 12,
        marginBottom: 8,
        ...SHADOWS.small,
    },
    skillIconBox: {
        width: 40,
        height: 40,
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
    skillLevel: {
        fontSize: SIZES.xs,
        fontFamily: FONTS.regular,
        color: COLORS.textSecondary,
    },
    emptyText: {
        fontSize: SIZES.base,
        fontFamily: FONTS.regular,
        color: COLORS.textMuted,
        fontStyle: 'italic',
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
    actions: {
        padding: 16,
        marginTop: 24,
        gap: 12,
    },
    editButton: {
        backgroundColor: COLORS.primary,
        paddingVertical: 16,
        borderRadius: SIZES.radiusMd,
        alignItems: 'center',
    },
    editButtonText: {
        fontSize: SIZES.md,
        fontFamily: FONTS.semiBold,
        color: COLORS.white,
    },
    logoutButton: {
        paddingVertical: 16,
        borderRadius: SIZES.radiusMd,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    logoutButtonText: {
        fontSize: SIZES.md,
        fontFamily: FONTS.medium,
        color: COLORS.textSecondary,
    },
    bottomPadding: {
        height: 20,
    },
});

export default ProfileScreen;
