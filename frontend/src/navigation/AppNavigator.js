import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';

import { useAuth } from '../context/AuthContext';
import { COLORS, SIZES, SHADOWS, FONTS } from '../utils/constants';

// Auth Screens
import LoginScreen from '../screens/auth/LoginScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';

// Main Screens
import HomeScreen from '../screens/main/HomeScreen';
import BrowseScreen from '../screens/main/BrowseScreen';
import RequestsScreen from '../screens/main/RequestsScreen';
import ChatScreen from '../screens/main/ChatScreen';
import ProfileScreen from '../screens/main/ProfileScreen';
import EditSkillsScreen from '../screens/main/EditSkillsScreen';
import UserProfileScreen from '../screens/main/UserProfileScreen';
import RateUserScreen from '../screens/main/RateUserScreen';
import ConversationsScreen from '../screens/main/ConversationsScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const TabIcon = ({ name, focused }) => {
    const icons = {
        Home: { active: '🏠', inactive: '🏠' },
        Browse: { active: '🔍', inactive: '🔍' },
        Requests: { active: '📋', inactive: '📋' },
        Chats: { active: '💬', inactive: '💬' },
        Profile: { active: '👤', inactive: '👤' },
    };

    return (
        <View style={[styles.iconContainer, focused && styles.iconContainerActive]}>
            <Text style={[styles.icon, focused && styles.iconActive]}>
                {focused ? icons[name].active : icons[name].inactive}
            </Text>
        </View>
    );
};

const MainTabs = () => {
    return (
        <Tab.Navigator
            screenOptions={({ route }) => ({
                tabBarIcon: ({ focused }) => <TabIcon name={route.name} focused={focused} />,
                tabBarStyle: styles.tabBar,
                tabBarShowLabel: true,
                tabBarLabelStyle: styles.tabLabel,
                tabBarActiveTintColor: COLORS.primary,
                tabBarInactiveTintColor: COLORS.textMuted,
                headerStyle: styles.header,
                headerTintColor: COLORS.text,
                headerTitleStyle: styles.headerTitle,
                headerShadowVisible: false,
            })}
        >
            <Tab.Screen
                name="Home"
                component={HomeScreen}
                options={{ headerShown: false }}
            />
            <Tab.Screen
                name="Browse"
                component={BrowseScreen}
                options={{ headerShown: false, title: 'Discover' }}
            />
            <Tab.Screen
                name="Requests"
                component={RequestsScreen}
                options={{ headerShown: false, title: 'Swaps' }}
            />
            <Tab.Screen
                name="Chats"
                component={ConversationsScreen}
                options={{ headerShown: false, title: 'Messages' }}
            />
            <Tab.Screen
                name="Profile"
                component={ProfileScreen}
                options={{ headerShown: false }}
            />
        </Tab.Navigator>
    );
};

const AuthStack = () => {
    return (
        <Stack.Navigator
            screenOptions={{
                headerShown: false,
            }}
        >
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
        </Stack.Navigator>
    );
};

const AppStack = () => {
    return (
        <Stack.Navigator
            screenOptions={{
                headerStyle: styles.header,
                headerTintColor: COLORS.text,
                headerTitleStyle: styles.headerTitle,
                headerShadowVisible: false,
            }}
        >
            <Stack.Screen
                name="MainTabs"
                component={MainTabs}
                options={{ headerShown: false }}
            />
            <Stack.Screen
                name="Chat"
                component={ChatScreen}
                options={{ title: 'Chat' }}
            />
            <Stack.Screen
                name="EditSkills"
                component={EditSkillsScreen}
                options={{ title: 'Edit Skills' }}
            />
            <Stack.Screen
                name="UserProfile"
                component={UserProfileScreen}
                options={{ title: 'Profile' }}
            />
            <Stack.Screen
                name="RateUser"
                component={RateUserScreen}
                options={{ title: 'Rate User' }}
            />
        </Stack.Navigator>
    );
};

const LoadingScreen = () => (
    <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Loading...</Text>
    </View>
);

const AppNavigator = () => {
    const { isAuthenticated, isLoading } = useAuth();

    if (isLoading) {
        return <LoadingScreen />;
    }

    return (
        <NavigationContainer>
            {isAuthenticated ? <AppStack /> : <AuthStack />}
        </NavigationContainer>
    );
};

const styles = StyleSheet.create({
    tabBar: {
        backgroundColor: COLORS.white,
        borderTopWidth: 1,
        borderTopColor: COLORS.border,
        paddingTop: 8,
        paddingBottom: 8,
        height: 70,
        ...SHADOWS.small,
    },
    tabLabel: {
        fontSize: SIZES.xs,
        fontFamily: FONTS.medium,
        marginTop: 2,
    },
    iconContainer: {
        padding: 6,
        borderRadius: SIZES.radiusSm,
    },
    iconContainerActive: {
        backgroundColor: COLORS.primaryLight + '20',
    },
    icon: {
        fontSize: 22,
    },
    iconActive: {
        fontSize: 24,
    },
    header: {
        backgroundColor: COLORS.background,
        elevation: 0,
        shadowOpacity: 0,
    },
    headerTitle: {
        fontSize: SIZES.lg,
        fontFamily: FONTS.semiBold,
        color: COLORS.text,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: COLORS.background,
    },
    loadingText: {
        fontSize: SIZES.md,
        fontFamily: FONTS.regular,
        color: COLORS.textSecondary,
        marginTop: 12,
    },
});

export default AppNavigator;
