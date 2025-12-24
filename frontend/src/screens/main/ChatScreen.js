import React, { useState, useEffect, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TextInput,
    TouchableOpacity,
    KeyboardAvoidingView,
    Platform,
    ActivityIndicator,
} from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { messagesAPI } from '../../services/api';
import { COLORS, SIZES, SHADOWS, FONTS } from '../../utils/constants';

const ChatScreen = ({ route }) => {
    const { requestId } = route.params;
    const { user } = useAuth();
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);
    const flatListRef = useRef(null);

    const fetchMessages = async () => {
        try {
            const response = await messagesAPI.getByRequest(requestId);
            setMessages(response.data.messages || []);
        } catch (error) {
            console.error('Error fetching messages:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMessages();
        const interval = setInterval(fetchMessages, 5000);
        return () => clearInterval(interval);
    }, [requestId]);

    const handleSend = async () => {
        if (!newMessage.trim()) return;

        setSending(true);
        try {
            await messagesAPI.send({
                requestId,
                content: newMessage.trim(),
            });
            setNewMessage('');
            fetchMessages();
        } catch (error) {
            console.error('Error sending message:', error);
        } finally {
            setSending(false);
        }
    };

    const formatTime = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    // WhatsApp style - my messages on right, others on left
    const isMyMessage = (item) => {
        const senderId = item.sender?._id || item.sender;
        const myId = user?._id || user?.id;
        return senderId?.toString() === myId?.toString();
    };

    const renderMessage = ({ item, index }) => {
        const isMe = isMyMessage(item);
        const showDate = index === 0 ||
            new Date(messages[index - 1]?.createdAt).toDateString() !== new Date(item.createdAt).toDateString();

        return (
            <>
                {showDate && (
                    <View style={styles.dateHeader}>
                        <Text style={styles.dateText}>
                            {new Date(item.createdAt).toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })}
                        </Text>
                    </View>
                )}
                <View style={[styles.messageRow, isMe ? styles.messageRowMe : styles.messageRowOther]}>
                    {!isMe && (
                        <View style={styles.messageAvatar}>
                            <Text style={styles.messageAvatarText}>
                                {item.sender?.name?.charAt(0)?.toUpperCase() || '?'}
                            </Text>
                        </View>
                    )}
                    <View style={[styles.messageBubble, isMe ? styles.messageBubbleMe : styles.messageBubbleOther]}>
                        <Text style={[styles.messageText, isMe && styles.messageTextMe]}>
                            {item.content}
                        </Text>
                        <Text style={[styles.messageTime, isMe && styles.messageTimeMe]}>
                            {formatTime(item.createdAt)}
                        </Text>
                    </View>
                </View>
            </>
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
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            keyboardVerticalOffset={90}
        >
            <FlatList
                ref={flatListRef}
                data={messages}
                renderItem={renderMessage}
                keyExtractor={(item, index) => item._id || `msg-${index}`}
                contentContainerStyle={styles.messagesList}
                showsVerticalScrollIndicator={false}
                onContentSizeChange={() => flatListRef.current?.scrollToEnd()}
                ListEmptyComponent={
                    <View style={styles.emptyState}>
                        <Text style={styles.emptyIcon}>👋</Text>
                        <Text style={styles.emptyText}>Start the conversation!</Text>
                        <Text style={styles.emptySubtext}>Say hello to your skill swap partner</Text>
                    </View>
                }
            />

            <View style={styles.inputContainer}>
                <TextInput
                    style={styles.input}
                    placeholder="Type a message..."
                    placeholderTextColor={COLORS.textMuted}
                    value={newMessage}
                    onChangeText={setNewMessage}
                    multiline
                    maxLength={500}
                />
                <TouchableOpacity
                    style={[styles.sendButton, (!newMessage.trim() || sending) && styles.sendButtonDisabled]}
                    onPress={handleSend}
                    disabled={!newMessage.trim() || sending}
                >
                    {sending ? (
                        <ActivityIndicator size="small" color={COLORS.white} />
                    ) : (
                        <Text style={styles.sendButtonText}>➤</Text>
                    )}
                </TouchableOpacity>
            </View>
        </KeyboardAvoidingView>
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
    messagesList: {
        padding: 16,
        flexGrow: 1,
    },
    dateHeader: {
        alignItems: 'center',
        marginVertical: 16,
    },
    dateText: {
        fontSize: SIZES.xs,
        fontFamily: FONTS.medium,
        color: COLORS.textMuted,
        backgroundColor: COLORS.white,
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: SIZES.radiusFull,
    },
    messageRow: {
        flexDirection: 'row',
        marginBottom: 12,
        alignItems: 'flex-end',
    },
    messageRowOther: {
        justifyContent: 'flex-start',
    },
    messageRowMe: {
        justifyContent: 'flex-end',
    },
    messageAvatar: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: COLORS.secondary + '30',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 8,
    },
    messageAvatarText: {
        fontSize: SIZES.sm,
        fontFamily: FONTS.bold,
        color: COLORS.secondary,
    },
    messageBubble: {
        maxWidth: '75%',
        padding: 12,
        borderRadius: SIZES.radiusLg,
        ...SHADOWS.small,
    },
    messageBubbleOther: {
        backgroundColor: COLORS.white,
        borderBottomLeftRadius: 4,
    },
    messageBubbleMe: {
        backgroundColor: COLORS.primary,
        borderBottomRightRadius: 4,
    },
    messageText: {
        fontSize: SIZES.base,
        fontFamily: FONTS.regular,
        color: COLORS.text,
        lineHeight: 20,
    },
    messageTextMe: {
        color: COLORS.white,
    },
    messageTime: {
        fontSize: SIZES.xs,
        fontFamily: FONTS.regular,
        color: COLORS.textMuted,
        marginTop: 4,
        alignSelf: 'flex-end',
    },
    messageTimeMe: {
        color: 'rgba(255,255,255,0.7)',
    },
    emptyState: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 60,
    },
    emptyIcon: {
        fontSize: 48,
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
    inputContainer: {
        flexDirection: 'row',
        padding: 16,
        backgroundColor: COLORS.white,
        borderTopWidth: 1,
        borderTopColor: COLORS.border,
        alignItems: 'flex-end',
    },
    input: {
        flex: 1,
        backgroundColor: COLORS.background,
        borderRadius: SIZES.radiusLg,
        paddingHorizontal: 16,
        paddingVertical: 12,
        fontSize: SIZES.base,
        fontFamily: FONTS.regular,
        color: COLORS.text,
        maxHeight: 100,
        marginRight: 12,
    },
    sendButton: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: COLORS.primary,
        justifyContent: 'center',
        alignItems: 'center',
    },
    sendButtonDisabled: {
        opacity: 0.5,
    },
    sendButtonText: {
        fontSize: 20,
        color: COLORS.white,
    },
});

export default ChatScreen;
