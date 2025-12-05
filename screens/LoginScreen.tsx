import React, { useState } from "react";
import { View, Text, TextInput, Button, StyleSheet, Alert, TouchableOpacity } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../App";
import { auth, signInWithEmailAndPassword, createUserWithEmailAndPassword } from "../firebase";

type Props = NativeStackScreenProps<RootStackParamList, "Login">;

export default function LoginScreen({ navigation }: Props) {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [isRegister, setIsRegister] = useState(false); // Switch Login/Register

    const handleAuth = async () => {
        if (!email || !password) {
            Alert.alert("Error", "Email dan Password harus diisi!");
            return;
        }

        try {
            if (isRegister) {
                // Mode DAFTAR
                await createUserWithEmailAndPassword(auth, email, password);
                Alert.alert("Sukses", "Akun berhasil dibuat! Silakan Login.");
                setIsRegister(false); // Balik ke mode login
            } else {
                // Mode LOGIN
                await signInWithEmailAndPassword(auth, email, password);
                // Navigasi otomatis dihandle oleh App.tsx lewat onAuthStateChanged
            }
        } catch (error: any) {
            Alert.alert("Gagal", error.message);
        }
    };

    return (
        <View style={styles.container}>
            <Text style={styles.title}>
                {isRegister ? "Daftar Akun Baru" : "Login ChatApp"}
            </Text>

            <TextInput
                style={styles.input}
                placeholder="Email"
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
            />
            <TextInput
                style={styles.input}
                placeholder="Password"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
            />

            <Button
                title={isRegister ? "Daftar Sekarang" : "Masuk"}
                onPress={handleAuth}
            />

            <TouchableOpacity onPress={() => setIsRegister(!isRegister)}>
                <Text style={styles.switchText}>
                    {isRegister ? "Sudah punya akun? Login" : "Belum punya akun? Daftar"}
                </Text>
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, justifyContent: "center", padding: 20 },
    title: { fontSize: 24, textAlign: "center", marginBottom: 20, fontWeight: 'bold' },
    input: { borderWidth: 1, padding: 12, borderRadius: 8, marginBottom: 15, borderColor: '#ccc' },
    switchText: { marginTop: 20, color: 'blue', textAlign: 'center' }
});