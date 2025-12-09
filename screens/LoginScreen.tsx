import React, { useState } from "react";
// Komponen UI dari React Native
import { View, Text, TextInput, StyleSheet, Alert, TouchableOpacity, KeyboardAvoidingView, Platform, ScrollView } from "react-native";

import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../App";

// Firebase Auth dan Firestore
import { auth, signInWithEmailAndPassword, createUserWithEmailAndPassword, db } from "../firebase";
import { doc, setDoc } from "firebase/firestore";

type Props = NativeStackScreenProps<RootStackParamList, "Login">;

export default function LoginScreen({ navigation }: Props) {
    // State untuk input form
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [name, setName] = useState("");
    // login atau register
    const [isRegister, setIsRegister] = useState(false);
    // Untuk menampilkan proses loading
    const [loading, setLoading] = useState(false);

    const handleAuth = async () => {
        if (!email || !password) {
            Alert.alert("Error", "Email dan Password harus diisi!");
            return;
        }

        if (isRegister && !name.trim()) {
            Alert.alert("Error", "Nama harus diisi!");
            return;
        }

        setLoading(true);
        try {
            if (isRegister) {
                // Mode DAFTAR
                const userCredential = await createUserWithEmailAndPassword(auth, email, password);

                // Simpan nama user ke Firestore
                await setDoc(doc(db, "users", userCredential.user.uid), {
                    name: name.trim(),
                    email: email,
                    createdAt: new Date()
                });

                Alert.alert("Sukses", "Akun berhasil dibuat! Silakan Login.");
                setIsRegister(false);
                setName("");
                setEmail("");
                setPassword("");
            } else {
                // Mode LOGIN
                await signInWithEmailAndPassword(auth, email, password);
            }
        } catch (error: any) {
            let errorMsg = "Terjadi kesalahan";
            if (error.code === "auth/email-already-in-use") {
                errorMsg = "Email sudah terdaftar!";
            } else if (error.code === "auth/invalid-email") {
                errorMsg = "Format email tidak valid!";
            } else if (error.code === "auth/weak-password") {
                errorMsg = "Password minimal 6 karakter!";
            } else if (error.code === "auth/user-not-found") {
                errorMsg = "Email belum terdaftar!";
            } else if (error.code === "auth/wrong-password") {
                errorMsg = "Password salah!";
            }
            Alert.alert("Gagal", errorMsg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
            <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
                <View style={styles.logoContainer}>
                    <Text style={styles.logoEmoji}>💬</Text>
                    <Text style={styles.logoText}>ChatApp</Text>
                </View>

                <View style={styles.formContainer}>
                    <Text style={styles.title}>
                        {isRegister ? "Buat Akun Baru" : "Selamat Datang"}
                    </Text>
                    <Text style={styles.subtitle}>
                        {isRegister ? "Daftar untuk memulai chat" : "Login untuk melanjutkan"}
                    </Text>

                    {isRegister && (
                        <View style={styles.inputContainer}>
                            <Text style={styles.label}>Nama Lengkap</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="Masukkan nama Anda"
                                placeholderTextColor="#999"
                                value={name}
                                onChangeText={setName}
                                autoCapitalize="words"
                            />
                        </View>
                    )}

                    <View style={styles.inputContainer}>
                        <Text style={styles.label}>Email</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="nama@email.com"
                            placeholderTextColor="#999"
                            value={email}
                            onChangeText={setEmail}
                            autoCapitalize="none"
                            keyboardType="email-address"
                        />
                    </View>

                    <View style={styles.inputContainer}>
                        <Text style={styles.label}>Password</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Minimal 6 karakter"
                            placeholderTextColor="#999"
                            value={password}
                            onChangeText={setPassword}
                            secureTextEntry
                        />
                    </View>

                    <TouchableOpacity
                        style={[styles.button, loading && styles.buttonDisabled]}
                        onPress={handleAuth}
                        disabled={loading}
                    >
                        <Text style={styles.buttonText}>
                            {loading ? "Memproses..." : (isRegister ? "Daftar" : "Masuk")}
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        onPress={() => {
                            setIsRegister(!isRegister);
                            setName("");
                        }}
                        style={styles.switchButton}
                    >
                        <Text style={styles.switchText}>
                            {isRegister ? "Sudah punya akun? " : "Belum punya akun? "}
                            <Text style={styles.switchTextBold}>
                                {isRegister ? "Login" : "Daftar"}
                            </Text>
                        </Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8f9fa'
    },
    scrollContent: {
        flexGrow: 1,
        justifyContent: 'center',
        padding: 20,
    },
    logoContainer: {
        alignItems: 'center',
        marginBottom: 40,
    },
    logoEmoji: {
        fontSize: 64,
        marginBottom: 10,
    },
    logoText: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#2563eb',
    },
    formContainer: {
        backgroundColor: 'white',
        borderRadius: 20,
        padding: 24,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 5,
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#1f2937',
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 14,
        color: '#6b7280',
        marginBottom: 24,
    },
    inputContainer: {
        marginBottom: 16,
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        color: '#374151',
        marginBottom: 8,
    },
    input: {
        borderWidth: 1.5,
        borderColor: '#e5e7eb',
        padding: 14,
        borderRadius: 12,
        fontSize: 16,
        color: '#1f2937',
        backgroundColor: '#f9fafb',
    },
    button: {
        backgroundColor: '#2563eb',
        padding: 16,
        borderRadius: 12,
        alignItems: 'center',
        marginTop: 8,
        shadowColor: '#2563eb',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 4,
    },
    buttonDisabled: {
        backgroundColor: '#93c5fd',
    },
    buttonText: {
        color: 'white',
        fontSize: 16,
        fontWeight: 'bold',
    },
    switchButton: {
        marginTop: 20,
        alignItems: 'center',
    },
    switchText: {
        color: '#6b7280',
        fontSize: 14,
    },
    switchTextBold: {
        color: '#2563eb',
        fontWeight: 'bold',
    }
});