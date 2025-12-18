import { useAuthStore } from '@/stores/authStore';
import { useThemeStore } from '@/stores/themeStore';
import { getTheme } from '@/theme/theme';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

export default function AuthScreen() {
    const { mode } = useThemeStore();
    const theme = getTheme(mode);

    const { signIn, signUp, isLoading } = useAuthStore();

    const [isSignUp, setIsSignUp] = useState(false);
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [pass, setPass] = useState('');

    function friendlyAuthError(err: any) {
        const code = err?.code as string | undefined;

        switch (code) {
            case 'auth/invalid-email':
                return 'E-mail inválido.';
            case 'auth/user-not-found':
            case 'auth/wrong-password':
            case 'auth/invalid-credential':
                return 'E-mail ou senha incorretos.';
            case 'auth/email-already-in-use':
                return 'Esse e-mail já está em uso.';
            case 'auth/weak-password':
                return 'Senha fraca. Use pelo menos 6 caracteres.';
            case 'auth/network-request-failed':
                return 'Sem conexão. Verifique sua internet.';
            default:
                return err?.message ?? 'Ocorreu um erro. Tente novamente.';
        }
    }

    async function submit() {
        if (isLoading) return;

        const e = email.trim();
        const p = pass;

        if (!e) return Alert.alert('Atenção', 'Informe o e-mail.');
        if (p.length < 6) return Alert.alert('Atenção', 'Senha deve ter 6+ caracteres.');

        if (isSignUp && !name.trim()) {
            return Alert.alert('Atenção', 'Informe seu nome.');
        }

        try {
            if (isSignUp) {
                await signUp(e, p, name);
            } else {
                await signIn(e, p);
            }

            // ✅ não navega aqui.
            // Deixa o app/index.tsx + Redirect cuidar do fluxo com base no user.
        } catch (err: any) {
            Alert.alert('Falha no login', friendlyAuthError(err));
        }
    }


    return (
        <View style={{ flex: 1 }}>
            <LinearGradient
                colors={['#FF5F90', '#F06A8F', '#E94E77']}
                style={StyleSheet.absoluteFillObject}
            />

            <View style={styles.inner}>
                <View style={styles.logoWrap}>
                    <View style={styles.logoBox}>
                        <Ionicons name="time-outline" size={18} color="#fff" />
                    </View>
                </View>

                <Text style={styles.brand}>Moment</Text>
                <Text style={styles.tagline}>Capture every second.</Text>

                {isSignUp && (
                    <View style={styles.inputWrap}>
                        <Ionicons name="person-outline" size={16} color="rgba(255,255,255,0.8)" />
                        <TextInput
                            value={name}
                            onChangeText={setName}
                            placeholder="Name"
                            placeholderTextColor="rgba(255,255,255,0.65)"
                            style={styles.input}
                        />
                    </View>
                )}

                <View style={styles.inputWrap}>
                    <Ionicons name="mail-outline" size={16} color="rgba(255,255,255,0.8)" />
                    <TextInput
                        value={email}
                        onChangeText={setEmail}
                        placeholder="Email Address"
                        placeholderTextColor="rgba(255,255,255,0.65)"
                        autoCapitalize="none"
                        keyboardType="email-address"
                        style={styles.input}
                    />
                </View>

                <View style={styles.inputWrap}>
                    <Ionicons name="lock-closed-outline" size={16} color="rgba(255,255,255,0.8)" />
                    <TextInput
                        value={pass}
                        onChangeText={setPass}
                        placeholder="Password"
                        placeholderTextColor="rgba(255,255,255,0.65)"
                        secureTextEntry
                        style={styles.input}
                    />
                    <Ionicons name="eye-outline" size={16} color="rgba(255,255,255,0.65)" />
                </View>

                <Pressable style={{ alignSelf: 'flex-end', marginTop: 8 }}>
                    <Text style={styles.forgot}>Forgot Password?</Text>
                </Pressable>

                <Pressable
                    onPress={submit}
                    style={({ pressed }) => [styles.loginBtn, { opacity: pressed ? 0.92 : 1 }]}
                    disabled={isLoading}
                >
                    <Text style={styles.loginText}>{isSignUp ? 'Sign Up' : 'Log In'}</Text>
                </Pressable>

                <Text style={styles.or}>Or continue with</Text>

                <View style={styles.socialRow}>
                    <View style={styles.socialBtn}><Text style={styles.socialG}>G</Text></View>
                    <View style={styles.socialBtn}><Ionicons name="logo-apple" size={18} color="#fff" /></View>
                </View>

                <Pressable onPress={() => setIsSignUp((v) => !v)} style={{ marginTop: 18 }}>
                    <Text style={styles.bottomText}>
                        {isSignUp ? 'Already have an account? ' : "Don't have an account? "}
                        <Text style={{ fontWeight: '900', color: '#fff' }}>{isSignUp ? 'Log In' : 'Sign Up'}</Text>
                    </Text>
                </Pressable>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    inner: { flex: 1, paddingHorizontal: 24, paddingTop: 64, alignItems: 'center' },

    logoWrap: { width: '100%', alignItems: 'center' },
    logoBox: {
        width: 44,
        height: 44,
        borderRadius: 14,
        backgroundColor: 'rgba(255,255,255,0.22)',
        alignItems: 'center',
        justifyContent: 'center',
    },

    brand: { marginTop: 14, color: '#fff', fontSize: 24, fontWeight: '900' },
    tagline: { marginTop: 6, color: 'rgba(255,255,255,0.85)', fontWeight: '700', fontSize: 12 },

    inputWrap: {
        marginTop: 14,
        width: '100%',
        height: 46,
        borderRadius: 14,
        backgroundColor: 'rgba(255,255,255,0.18)',
        paddingHorizontal: 12,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    input: { flex: 1, color: '#fff', fontWeight: '800', fontSize: 12 },

    forgot: { marginTop: 6, color: 'rgba(255,255,255,0.9)', fontWeight: '800', fontSize: 11 },

    loginBtn: {
        marginTop: 14,
        width: '100%',
        height: 46,
        borderRadius: 14,
        backgroundColor: '#fff',
        alignItems: 'center',
        justifyContent: 'center',
    },
    loginText: { color: '#E94E77', fontWeight: '900' },

    or: { marginTop: 14, color: 'rgba(255,255,255,0.85)', fontWeight: '800', fontSize: 11 },

    socialRow: { marginTop: 12, flexDirection: 'row', gap: 12 },
    socialBtn: {
        width: 52,
        height: 46,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.25)',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'rgba(255,255,255,0.12)',
    },
    socialG: { color: '#fff', fontWeight: '900', fontSize: 18 },

    bottomText: { color: 'rgba(255,255,255,0.85)', fontWeight: '700', fontSize: 11, textAlign: 'center' },
});
