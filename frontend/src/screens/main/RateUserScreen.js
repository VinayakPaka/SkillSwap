import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    TextInput,
    Alert,
    ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { usersAPI } from '../../services/api';
import { COLORS, SIZES, SHADOWS, FONTS } from '../../utils/constants';

const RateUserScreen = ({ route, navigation }) => {
    const { userId, userName } = route.params;
    const [rating, setRating] = useState(0);
    const [comment, setComment] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async () => {
        if (rating === 0) {
            Alert.alert('Error', 'Please select a rating');
            return;
        }

        setLoading(true);
        try {
            await usersAPI.rateUser(userId, { rating, comment });
            Alert.alert('Success', 'Rating submitted!', [
                { text: 'OK', onPress: () => navigation.goBack() },
            ]);
        } catch (error) {
            Alert.alert('Error', error.response?.data?.message || 'Failed to submit');
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            <View style={styles.card}>
                <Text style={styles.title}>Rate {userName}</Text>
                <Text style={styles.subtitle}>How was your skill exchange?</Text>

                <View style={styles.starsContainer}>
                    {[1, 2, 3, 4, 5].map((star) => (
                        <TouchableOpacity key={star} onPress={() => setRating(star)} style={styles.starButton}>
                            <Text style={styles.star}>{star <= rating ? '⭐' : '☆'}</Text>
                        </TouchableOpacity>
                    ))}
                </View>
                <Text style={styles.ratingText}>
                    {rating === 0 ? 'Tap to rate' : `${rating} star${rating > 1 ? 's' : ''}`}
                </Text>

                <TextInput
                    style={styles.commentInput}
                    placeholder="Add a comment (optional)"
                    placeholderTextColor={COLORS.textMuted}
                    value={comment}
                    onChangeText={setComment}
                    multiline
                    numberOfLines={4}
                />

                <TouchableOpacity
                    style={[styles.submitButton, loading && styles.submitButtonDisabled]}
                    onPress={handleSubmit}
                    disabled={loading}
                >
                    <LinearGradient
                        colors={[COLORS.primary, COLORS.primaryDark]}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={styles.submitGradient}
                    >
                        {loading ? (
                            <ActivityIndicator color={COLORS.white} />
                        ) : (
                            <Text style={styles.submitText}>Submit Rating</Text>
                        )}
                    </LinearGradient>
                </TouchableOpacity>

                <TouchableOpacity style={styles.skipButton} onPress={() => navigation.goBack()}>
                    <Text style={styles.skipText}>Skip for now</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
        padding: 16,
        justifyContent: 'center',
    },
    card: {
        backgroundColor: COLORS.white,
        borderRadius: SIZES.radiusXl,
        padding: 24,
        alignItems: 'center',
        ...SHADOWS.medium,
    },
    title: {
        fontSize: SIZES.xxl,
        fontFamily: FONTS.bold,
        color: COLORS.text,
        marginBottom: 8,
    },
    subtitle: {
        fontSize: SIZES.base,
        fontFamily: FONTS.regular,
        color: COLORS.textSecondary,
        marginBottom: 24,
    },
    starsContainer: {
        flexDirection: 'row',
        marginBottom: 8,
    },
    starButton: {
        padding: 8,
    },
    star: {
        fontSize: 36,
    },
    ratingText: {
        fontSize: SIZES.md,
        fontFamily: FONTS.medium,
        color: COLORS.textSecondary,
        marginBottom: 24,
    },
    commentInput: {
        width: '100%',
        backgroundColor: COLORS.background,
        borderRadius: SIZES.radiusMd,
        padding: 16,
        fontSize: SIZES.base,
        fontFamily: FONTS.regular,
        color: COLORS.text,
        textAlignVertical: 'top',
        minHeight: 100,
        marginBottom: 24,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    submitButton: {
        width: '100%',
        borderRadius: SIZES.radiusMd,
        overflow: 'hidden',
        marginBottom: 12,
    },
    submitButtonDisabled: {
        opacity: 0.7,
    },
    submitGradient: {
        paddingVertical: 16,
        alignItems: 'center',
    },
    submitText: {
        fontSize: SIZES.md,
        fontFamily: FONTS.semiBold,
        color: COLORS.white,
    },
    skipButton: {
        padding: 12,
    },
    skipText: {
        fontSize: SIZES.base,
        fontFamily: FONTS.regular,
        color: COLORS.textMuted,
    },
});

export default RateUserScreen;
