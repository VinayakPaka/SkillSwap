import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    TextInput,
    Alert,
    ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../../context/AuthContext';
import { usersAPI } from '../../services/api';
import { COLORS, SIZES, SHADOWS, FONTS, SKILL_CATEGORIES, SKILL_LEVELS, CATEGORY_COLORS, CATEGORY_ICONS } from '../../utils/constants';

const EditSkillsScreen = ({ navigation }) => {
    const { user, updateUser } = useAuth();
    const [skillsOffered, setSkillsOffered] = useState([]);
    const [skillsWanted, setSkillsWanted] = useState([]);
    const [loading, setLoading] = useState(false);
    const [activeTab, setActiveTab] = useState('teach');

    const [showForm, setShowForm] = useState(false);
    const [skillName, setSkillName] = useState('');
    const [skillCategory, setSkillCategory] = useState('Programming');
    const [skillDescription, setSkillDescription] = useState('');
    const [skillLevel, setSkillLevel] = useState('Intermediate');

    useEffect(() => {
        if (user) {
            setSkillsOffered(user.skillsOffered || []);
            setSkillsWanted(user.skillsWanted || []);
        }
    }, [user]);

    const handleSave = async () => {
        setLoading(true);
        try {
            const response = await usersAPI.updateSkills({
                skillsOffered,
                skillsWanted,
            });
            updateUser(response.data.user);
            Alert.alert('Success', 'Skills updated successfully!');
            navigation.goBack();
        } catch (error) {
            Alert.alert('Error', error.response?.data?.message || 'Failed to update skills');
        } finally {
            setLoading(false);
        }
    };

    const addSkill = () => {
        if (!skillName.trim()) {
            Alert.alert('Error', 'Please enter a skill name');
            return;
        }

        const newSkill = activeTab === 'teach'
            ? { name: skillName.trim(), category: skillCategory, description: skillDescription.trim(), level: skillLevel }
            : { name: skillName.trim(), category: skillCategory };

        if (activeTab === 'teach') {
            setSkillsOffered([...skillsOffered, newSkill]);
        } else {
            setSkillsWanted([...skillsWanted, newSkill]);
        }
        resetForm();
    };

    const removeSkill = (index) => {
        if (activeTab === 'teach') {
            setSkillsOffered(skillsOffered.filter((_, i) => i !== index));
        } else {
            setSkillsWanted(skillsWanted.filter((_, i) => i !== index));
        }
    };

    const resetForm = () => {
        setShowForm(false);
        setSkillName('');
        setSkillDescription('');
        setSkillLevel('Intermediate');
        setSkillCategory('Programming');
    };

    const currentSkills = activeTab === 'teach' ? skillsOffered : skillsWanted;

    return (
        <View style={styles.container}>
            <View style={styles.tabContainer}>
                <TouchableOpacity
                    style={[styles.tab, activeTab === 'teach' && styles.tabActive]}
                    onPress={() => { setActiveTab('teach'); setShowForm(false); }}
                >
                    <Text style={[styles.tabText, activeTab === 'teach' && styles.tabTextActive]}>
                        I Can Teach ({skillsOffered.length})
                    </Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.tab, activeTab === 'learn' && styles.tabActive]}
                    onPress={() => { setActiveTab('learn'); setShowForm(false); }}
                >
                    <Text style={[styles.tabText, activeTab === 'learn' && styles.tabTextActive]}>
                        I Want to Learn ({skillsWanted.length})
                    </Text>
                </TouchableOpacity>
            </View>

            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                {showForm ? (
                    <View style={styles.formCard}>
                        <Text style={styles.formTitle}>
                            {activeTab === 'teach' ? 'I Can Teach' : 'I Want to Learn'}
                        </Text>

                        <View style={styles.inputGroup}>
                            <Text style={styles.inputLabel}>Select a skill {activeTab === 'teach' ? 'you can teach' : 'to learn'}</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="e.g., React Native, Guitar, Spanish"
                                placeholderTextColor={COLORS.textMuted}
                                value={skillName}
                                onChangeText={setSkillName}
                            />
                        </View>

                        <View style={styles.inputGroup}>
                            <Text style={styles.inputLabel}>Category</Text>
                            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                                <View style={styles.optionsRow}>
                                    {SKILL_CATEGORIES.map((cat) => (
                                        <TouchableOpacity
                                            key={cat}
                                            style={[styles.categoryChip, skillCategory === cat && styles.categoryChipActive]}
                                            onPress={() => setSkillCategory(cat)}
                                        >
                                            <Text style={styles.categoryEmoji}>{CATEGORY_ICONS[cat]}</Text>
                                            <Text style={[styles.categoryChipText, skillCategory === cat && styles.categoryChipTextActive]}>
                                                {cat}
                                            </Text>
                                        </TouchableOpacity>
                                    ))}
                                </View>
                            </ScrollView>
                        </View>

                        {activeTab === 'teach' && (
                            <>
                                <View style={styles.inputGroup}>
                                    <Text style={styles.inputLabel}>Your Level</Text>
                                    <View style={styles.levelRow}>
                                        {SKILL_LEVELS.map((level) => (
                                            <TouchableOpacity
                                                key={level}
                                                style={[styles.levelChip, skillLevel === level && styles.levelChipActive]}
                                                onPress={() => setSkillLevel(level)}
                                            >
                                                <Text style={[styles.levelChipText, skillLevel === level && styles.levelChipTextActive]}>
                                                    {level}
                                                </Text>
                                            </TouchableOpacity>
                                        ))}
                                    </View>
                                </View>

                                <View style={styles.inputGroup}>
                                    <Text style={styles.inputLabel}>Short Bio (optional)</Text>
                                    <TextInput
                                        style={[styles.input, styles.textArea]}
                                        placeholder="e.g., Product Designer Passionate about Languages"
                                        placeholderTextColor={COLORS.textMuted}
                                        value={skillDescription}
                                        onChangeText={setSkillDescription}
                                        multiline
                                        numberOfLines={3}
                                    />
                                </View>
                            </>
                        )}

                        <TouchableOpacity style={styles.publishButton} onPress={addSkill}>
                            <LinearGradient
                                colors={[COLORS.primary, COLORS.primaryDark]}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 0 }}
                                style={styles.publishGradient}
                            >
                                <Text style={styles.publishText}>Add Skill</Text>
                            </LinearGradient>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.cancelButton} onPress={resetForm}>
                            <Text style={styles.cancelText}>Cancel</Text>
                        </TouchableOpacity>
                    </View>
                ) : (
                    <>
                        <TouchableOpacity style={styles.addButton} onPress={() => setShowForm(true)}>
                            <Text style={styles.addButtonIcon}>➕</Text>
                            <Text style={styles.addButtonText}>
                                Add {activeTab === 'teach' ? 'Skill to Teach' : 'Skill to Learn'}
                            </Text>
                        </TouchableOpacity>

                        {currentSkills.map((skill, index) => (
                            <View key={index} style={styles.skillCard}>
                                <View style={[styles.skillIconBox, { backgroundColor: (CATEGORY_COLORS[skill.category] || COLORS.primary) + '20' }]}>
                                    <Text>{CATEGORY_ICONS[skill.category] || '📚'}</Text>
                                </View>
                                <View style={styles.skillInfo}>
                                    <Text style={styles.skillName}>{skill.name}</Text>
                                    <Text style={styles.skillMeta}>{skill.category} {skill.level ? `• ${skill.level}` : ''}</Text>
                                </View>
                                <TouchableOpacity style={styles.removeButton} onPress={() => removeSkill(index)}>
                                    <Text style={styles.removeButtonText}>✕</Text>
                                </TouchableOpacity>
                            </View>
                        ))}

                        {currentSkills.length === 0 && (
                            <View style={styles.emptyState}>
                                <Text style={styles.emptyIcon}>{activeTab === 'teach' ? '🎓' : '📚'}</Text>
                                <Text style={styles.emptyText}>No skills added yet</Text>
                            </View>
                        )}
                    </>
                )}
            </ScrollView>

            {!showForm && (
                <View style={styles.footer}>
                    <TouchableOpacity
                        style={[styles.saveButton, loading && styles.saveButtonDisabled]}
                        onPress={handleSave}
                        disabled={loading}
                    >
                        {loading ? (
                            <ActivityIndicator color={COLORS.white} />
                        ) : (
                            <Text style={styles.saveButtonText}>Save Changes</Text>
                        )}
                    </TouchableOpacity>
                </View>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    tabContainer: {
        flexDirection: 'row',
        margin: 16,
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
    content: {
        flex: 1,
        paddingHorizontal: 16,
    },
    formCard: {
        backgroundColor: COLORS.white,
        borderRadius: SIZES.radiusLg,
        padding: 20,
        ...SHADOWS.medium,
    },
    formTitle: {
        fontSize: SIZES.lg,
        fontFamily: FONTS.bold,
        color: COLORS.text,
        marginBottom: 20,
    },
    inputGroup: {
        marginBottom: 20,
    },
    inputLabel: {
        fontSize: SIZES.sm,
        fontFamily: FONTS.medium,
        color: COLORS.textSecondary,
        marginBottom: 8,
    },
    input: {
        backgroundColor: COLORS.background,
        borderRadius: SIZES.radiusMd,
        paddingHorizontal: 16,
        paddingVertical: 14,
        fontSize: SIZES.base,
        fontFamily: FONTS.regular,
        color: COLORS.text,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    textArea: {
        height: 80,
        textAlignVertical: 'top',
    },
    optionsRow: {
        flexDirection: 'row',
    },
    categoryChip: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 14,
        paddingVertical: 8,
        backgroundColor: COLORS.background,
        borderRadius: SIZES.radiusFull,
        marginRight: 8,
    },
    categoryChipActive: {
        backgroundColor: COLORS.primary,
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
    levelRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    levelChip: {
        paddingHorizontal: 16,
        paddingVertical: 10,
        backgroundColor: COLORS.background,
        borderRadius: SIZES.radiusMd,
    },
    levelChipActive: {
        backgroundColor: COLORS.secondary,
    },
    levelChipText: {
        fontSize: SIZES.sm,
        fontFamily: FONTS.medium,
        color: COLORS.textSecondary,
    },
    levelChipTextActive: {
        color: COLORS.white,
    },
    publishButton: {
        borderRadius: SIZES.radiusMd,
        overflow: 'hidden',
        marginTop: 8,
    },
    publishGradient: {
        paddingVertical: 16,
        alignItems: 'center',
    },
    publishText: {
        fontSize: SIZES.md,
        fontFamily: FONTS.semiBold,
        color: COLORS.white,
    },
    cancelButton: {
        paddingVertical: 16,
        alignItems: 'center',
    },
    cancelText: {
        fontSize: SIZES.base,
        fontFamily: FONTS.medium,
        color: COLORS.textSecondary,
    },
    addButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: COLORS.white,
        borderRadius: SIZES.radiusLg,
        padding: 20,
        marginBottom: 16,
        borderWidth: 2,
        borderColor: COLORS.primary,
        borderStyle: 'dashed',
    },
    addButtonIcon: {
        fontSize: 20,
        marginRight: 8,
    },
    addButtonText: {
        fontSize: SIZES.md,
        fontFamily: FONTS.semiBold,
        color: COLORS.primary,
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
    skillIconBox: {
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
        marginTop: 2,
    },
    removeButton: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: COLORS.errorLight,
        justifyContent: 'center',
        alignItems: 'center',
    },
    removeButtonText: {
        fontSize: 14,
        color: COLORS.error,
    },
    emptyState: {
        alignItems: 'center',
        paddingVertical: 40,
    },
    emptyIcon: {
        fontSize: 48,
        marginBottom: 12,
    },
    emptyText: {
        fontSize: SIZES.base,
        fontFamily: FONTS.regular,
        color: COLORS.textMuted,
    },
    footer: {
        padding: 16,
        backgroundColor: COLORS.white,
        borderTopWidth: 1,
        borderTopColor: COLORS.border,
    },
    saveButton: {
        backgroundColor: COLORS.primary,
        borderRadius: SIZES.radiusMd,
        paddingVertical: 16,
        alignItems: 'center',
    },
    saveButtonDisabled: {
        opacity: 0.7,
    },
    saveButtonText: {
        fontSize: SIZES.md,
        fontFamily: FONTS.semiBold,
        color: COLORS.white,
    },
});

export default EditSkillsScreen;
