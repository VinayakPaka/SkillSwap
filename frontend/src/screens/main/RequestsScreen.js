import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    RefreshControl,
    ActivityIndicator,
    Alert,
} from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { requestsAPI } from '../../services/api';
import { COLORS, SIZES, SHADOWS, FONTS, REQUEST_STATUS } from '../../utils/constants';

const RequestsScreen = ({ navigation }) => {
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState('active');
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const fetchRequests = async () => {
        try {
            const response = await requestsAPI.getAll();
            setRequests(response.data.requests || []);
        } catch (error) {
            console.error('Error fetching requests:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchRequests();
    }, []);

    useEffect(() => {
        const unsubscribe = navigation.addListener('focus', () => {
            fetchRequests();
        });
        return unsubscribe;
    }, [navigation]);

    const onRefresh = useCallback(() => {
        setRefreshing(true);
        fetchRequests();
    }, []);

    const filteredRequests = requests.filter((req) => {
        if (activeTab === 'active') {
            return req.status === 'accepted' || req.status === 'pending';
        }
        return req.status === 'completed' || req.status === 'rejected' || req.status === 'cancelled';
    });

    const handleAction = async (requestId, action) => {
        try {
            await requestsAPI.update(requestId, { status: action });
            Alert.alert('Success', `Request ${action} successfully`);
            fetchRequests();
        } catch (error) {
            Alert.alert('Error', error.response?.data?.message || 'Action failed');
        }
    };

    const handleComplete = async (requestId) => {
        Alert.alert(
            'Complete Swap',
            'Mark this skill swap as completed? This will update both users\' swap counts.',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Complete',
                    onPress: async () => {
                        try {
                            await requestsAPI.complete(requestId);
                            Alert.alert('Success', 'Skill swap completed! 🎉');
                            fetchRequests();
                        } catch (error) {
                            Alert.alert('Error', error.response?.data?.message || 'Failed to complete');
                        }
                    }
                }
            ]
        );
    };

    const getStatusInfo = (status) => {
        return REQUEST_STATUS[status] || { color: COLORS.textMuted, label: status, bgColor: '#F3F4F6' };
    };

    const isReceiver = (item) => {
        const receiverId = item.receiver?._id || item.receiver;
        const myId = user?._id || user?.id;
        return receiverId?.toString() === myId?.toString();
    };

    const renderRequestCard = ({ item }) => {
        const statusInfo = getStatusInfo(item.status);
        const amReceiver = isReceiver(item);
        const otherPerson = amReceiver ? item.sender : item.receiver;

        return (
            <View style={styles.card}>
                <View style={styles.cardHeader}>
                    <View style={styles.avatarContainer}>
                        <Text style={styles.avatarText}>
                            {otherPerson?.name?.charAt(0)?.toUpperCase() || '?'}
                        </Text>
                    </View>
                    <View style={styles.userInfo}>
                        <Text style={styles.userName}>
                            {otherPerson?.name || 'Unknown'}
                        </Text>
                        <View style={[styles.statusBadge, { backgroundColor: statusInfo.bgColor }]}>
                            <Text style={[styles.statusText, { color: statusInfo.color }]}>
                                {statusInfo.label}
                            </Text>
                        </View>
                    </View>
                </View>

                <View style={styles.skillsContainer}>
                    <View style={styles.skillRow}>
                        <View style={[styles.skillIconBox, { backgroundColor: COLORS.teachBg }]}>
                            <Text>🎨</Text>
                        </View>
                        <View>
                            <Text style={styles.skillLabel}>You Teach</Text>
                            <Text style={styles.skillName}>{amReceiver ? item.skillWanted?.name : item.skillOffered?.name}</Text>
                        </View>
                    </View>

                    <View style={styles.skillRow}>
                        <View style={[styles.skillIconBox, { backgroundColor: COLORS.learnBg }]}>
                            <Text>🎯</Text>
                        </View>
                        <View>
                            <Text style={styles.skillLabel}>You Learn</Text>
                            <Text style={styles.skillName}>{amReceiver ? item.skillOffered?.name : item.skillWanted?.name}</Text>
                        </View>
                    </View>
                </View>

                {/* Pending actions - only receiver can accept/reject */}
                {item.status === 'pending' && amReceiver && (
                    <View style={styles.actions}>
                        <TouchableOpacity
                            style={styles.declineButton}
                            onPress={() => handleAction(item._id, 'rejected')}
                        >
                            <Text style={styles.declineText}>Decline</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={styles.acceptButton}
                            onPress={() => handleAction(item._id, 'accepted')}
                        >
                            <Text style={styles.acceptText}>Accept</Text>
                        </TouchableOpacity>
                    </View>
                )}

                {/* Pending - sender can only wait */}
                {item.status === 'pending' && !amReceiver && (
                    <View style={styles.waitingInfo}>
                        <Text style={styles.waitingText}>⏳ Waiting for response...</Text>
                    </View>
                )}

                {/* Accepted - show chat and complete options */}
                {item.status === 'accepted' && (
                    <View style={styles.acceptedActions}>
                        <Text style={styles.nextSession}>📅 Schedule your next session</Text>
                        <View style={styles.actionRow}>
                            <TouchableOpacity
                                style={styles.chatButton}
                                onPress={() => navigation.navigate('Chat', { requestId: item._id })}
                            >
                                <Text style={styles.chatButtonText}>💬 Chat</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={styles.completeButton}
                                onPress={() => handleComplete(item._id)}
                            >
                                <Text style={styles.completeButtonText}>✅ Complete</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                )}
            </View>
        );
    };

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={COLORS.primary} />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <View style={styles.tabContainer}>
                <TouchableOpacity
                    style={[styles.tab, activeTab === 'active' && styles.tabActive]}
                    onPress={() => setActiveTab('active')}
                >
                    <Text style={[styles.tabText, activeTab === 'active' && styles.tabTextActive]}>
                        Active Swaps
                    </Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.tab, activeTab === 'history' && styles.tabActive]}
                    onPress={() => setActiveTab('history')}
                >
                    <Text style={[styles.tabText, activeTab === 'history' && styles.tabTextActive]}>
                        History
                    </Text>
                </TouchableOpacity>
            </View>

            <FlatList
                data={filteredRequests}
                renderItem={renderRequestCard}
                keyExtractor={(item, index) => item._id || `request-${index}`}
                contentContainerStyle={styles.listContent}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                }
                showsVerticalScrollIndicator={false}
                ListEmptyComponent={
                    <View style={styles.emptyState}>
                        <Text style={styles.emptyIcon}>📋</Text>
                        <Text style={styles.emptyText}>
                            {activeTab === 'active' ? 'No active swaps' : 'No swap history'}
                        </Text>
                        <Text style={styles.emptySubtext}>
                            Start by browsing skills and sending swap requests
                        </Text>
                    </View>
                }
            />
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
    tabContainer: {
        flexDirection: 'row',
        marginHorizontal: 16,
        marginBottom: 16,
        backgroundColor: COLORS.white,
        borderRadius: SIZES.radiusFull,
        padding: 4,
        ...SHADOWS.small,
    },
    tab: {
        flex: 1,
        paddingVertical: 12,
        alignItems: 'center',
        borderRadius: SIZES.radiusFull,
    },
    tabActive: {
        backgroundColor: COLORS.primary,
    },
    tabText: {
        fontSize: SIZES.sm,
        fontFamily: FONTS.semiBold,
        color: COLORS.textSecondary,
    },
    tabTextActive: {
        color: COLORS.white,
    },
    listContent: {
        padding: 16,
        paddingTop: 0,
        flexGrow: 1,
    },
    card: {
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
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: COLORS.primaryLight + '30',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    avatarText: {
        fontSize: SIZES.lg,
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
        marginBottom: 4,
    },
    statusBadge: {
        alignSelf: 'flex-start',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: SIZES.radiusFull,
    },
    statusText: {
        fontSize: SIZES.xs,
        fontFamily: FONTS.semiBold,
    },
    skillsContainer: {
        gap: 8,
        marginBottom: 16,
    },
    skillRow: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.background,
        borderRadius: SIZES.radiusMd,
        padding: 12,
    },
    skillIconBox: {
        width: 36,
        height: 36,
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
        fontSize: SIZES.base,
        fontFamily: FONTS.semiBold,
        color: COLORS.text,
    },
    actions: {
        flexDirection: 'row',
        gap: 12,
    },
    declineButton: {
        flex: 1,
        paddingVertical: 12,
        alignItems: 'center',
        borderRadius: SIZES.radiusMd,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    declineText: {
        fontSize: SIZES.base,
        fontFamily: FONTS.semiBold,
        color: COLORS.textSecondary,
    },
    acceptButton: {
        flex: 1,
        paddingVertical: 12,
        alignItems: 'center',
        borderRadius: SIZES.radiusMd,
        backgroundColor: COLORS.primary,
    },
    acceptText: {
        fontSize: SIZES.base,
        fontFamily: FONTS.semiBold,
        color: COLORS.white,
    },
    waitingInfo: {
        alignItems: 'center',
        paddingVertical: 8,
    },
    waitingText: {
        fontSize: SIZES.sm,
        fontFamily: FONTS.regular,
        color: COLORS.textSecondary,
    },
    acceptedActions: {
        gap: 12,
    },
    nextSession: {
        fontSize: SIZES.sm,
        fontFamily: FONTS.regular,
        color: COLORS.textSecondary,
    },
    actionRow: {
        flexDirection: 'row',
        gap: 12,
    },
    chatButton: {
        flex: 1,
        paddingVertical: 12,
        alignItems: 'center',
        borderRadius: SIZES.radiusMd,
        borderWidth: 1,
        borderColor: COLORS.text,
    },
    chatButtonText: {
        fontSize: SIZES.base,
        fontFamily: FONTS.semiBold,
        color: COLORS.text,
    },
    completeButton: {
        flex: 1,
        paddingVertical: 12,
        alignItems: 'center',
        borderRadius: SIZES.radiusMd,
        backgroundColor: COLORS.success,
    },
    completeButtonText: {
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
        textAlign: 'center',
        paddingHorizontal: 32,
    },
});

export default RequestsScreen;
