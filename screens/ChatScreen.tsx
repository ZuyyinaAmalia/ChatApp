import React, { useEffect, useState } from "react";
import { View, Text, TextInput, Button, FlatList, StyleSheet, Image, TouchableOpacity, Alert, ActivityIndicator } from "react-native";
import {
    addDoc,
    serverTimestamp,
    query,
    orderBy,
    onSnapshot,
    messagesCollection,
    auth,
    signOut,
    storage, // Imports storage
} from "../firebase";
import AsyncStorage from '@react-native-async-storage/async-storage';
import ImagePicker from "react-native-image-crop-picker";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
// import { uploadString } from "firebase/storage";
// import storage from '@react-native-firebase/storage';
import { RootStackParamList } from "../App";
// import RNFS from "react-native-fs";

type MessageType = {
    id: string;
    text: string;
    user: string;
    imageUrl?: string; // Bisa ada gambar, bisa tidak
    createdAt: any;
};

type Props = NativeStackScreenProps<RootStackParamList, "Chat">;

export default function ChatScreen({ route }: Props) {
    // Ambil email dari User Login atau Params (Cadangan)
    const userEmail = auth.currentUser?.email || route.params?.email || "Anonymous";

    const [message, setMessage] = useState<string>("");
    const [messages, setMessages] = useState<MessageType[]>([]);
    const [uploading, setUploading] = useState(false);

    // 1. LOAD CACHE (Offline)
    useEffect(() => {
        const loadCache = async () => {
            try {
                const cached = await AsyncStorage.getItem('chat_messages');
                if (cached) setMessages(JSON.parse(cached));
            } catch (e) { console.log(e); }
        };
        loadCache();
    }, []);

    // 2. LISTEN REALTIME
    useEffect(() => {
        const q = query(messagesCollection, orderBy("createdAt", "asc"));
        const unsub = onSnapshot(q, (snapshot) => {
            const list: MessageType[] = [];
            snapshot.forEach((doc) => {
                list.push({
                    id: doc.id,
                    ...(doc.data() as Omit<MessageType, "id">),
                });
            });
            setMessages(list);
            AsyncStorage.setItem('chat_messages', JSON.stringify(list));
        });
        return () => unsub();
    }, []);

    // 3. KIRIM PESAN TEKS
    const sendMessage = async () => {
        if (!message.trim()) return;
        try {
            await addDoc(messagesCollection, {
                text: message,
                user: userEmail,
                createdAt: serverTimestamp(),
            });
            setMessage("");
        } catch (error: any) {
            Alert.alert("Gagal Kirim", error.message);
        }
    };

    // 4. PILIH & UPLOAD GAMBAR
    const selectImage = async () => {
        try {
            const image = await ImagePicker.openPicker({
                mediaType: "photo",
                includeBase64: true,    // 🔥 WAJIB
                compressImageQuality: 0.7,
            });

            console.log("PICKED IMAGE:", image);

            if (image.data) {
                uploadImage(image.data); // base64 string
            }

        } catch (error) {
            console.log("Image picker error:", error);
        }
    };



    const uploadImage = async (base64: string) => {
        console.log("UPLOAD BASE64 LENGTH:", base64.length);
        setUploading(true);

        try {
            const imageUrl = `data:image/jpeg;base64,${base64}`;

            await addDoc(messagesCollection, {
                imageUrl,
                user: userEmail,
                createdAt: serverTimestamp(),
            });

            console.log("IMAGE STORED!");

        } catch (error: any) {
            console.error("UPLOAD ERROR:", error);
            Alert.alert("Gagal Upload", error.message);
        } finally {
            setUploading(false);
        }
    };


    const handleLogout = () => {
        Alert.alert("Logout", "Keluar dari akun?", [
            { text: "Batal", style: "cancel" },
            { text: "Ya", onPress: () => signOut(auth) }
        ]);
    };

    const renderItem = ({ item }: { item: MessageType }) => (
        <View style={[styles.msgBox, item.user === userEmail ? styles.myMsg : styles.otherMsg]}>
            <Text style={styles.sender}>{item.user}</Text>
            {item.imageUrl ? (
                <Image source={{ uri: item.imageUrl }} style={styles.chatImage} />
            ) : (
                <Text style={{ color: '#000' }}>{item.text}</Text>
            )}
        </View>
    );

    return (
        <View style={{ flex: 1, backgroundColor: '#f5f5f5' }}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Chat Room</Text>
                <TouchableOpacity onPress={handleLogout} style={styles.logoutBtn}>
                    <Text style={{ color: 'white', fontWeight: 'bold' }}>LOGOUT</Text>
                </TouchableOpacity>
            </View>

            <FlatList
                data={messages}
                keyExtractor={(item) => item.id}
                renderItem={renderItem}
                contentContainerStyle={{ padding: 10, paddingBottom: 20 }}
            />

            <View style={styles.inputRow}>
                <TouchableOpacity onPress={selectImage} style={styles.camBtn} disabled={uploading}>
                    {uploading ? <ActivityIndicator color="#000" size="small" /> : <Text style={{ fontSize: 20 }}>📷</Text>}
                </TouchableOpacity>

                <TextInput
                    style={styles.input}
                    placeholder={uploading ? "Sedang upload..." : "Ketik pesan..."}
                    value={message}
                    onChangeText={setMessage}
                    editable={!uploading}
                    placeholderTextColor="#888"
                />
                <Button title="Kirim" onPress={sendMessage} disabled={uploading} />
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    header: { flexDirection: 'row', justifyContent: 'space-between', padding: 15, backgroundColor: '#fff', elevation: 4 },
    headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#333' },
    logoutBtn: { backgroundColor: '#ff4444', padding: 5, borderRadius: 5 },
    inputRow: { flexDirection: "row", padding: 10, borderTopWidth: 1, borderColor: "#ccc", backgroundColor: '#fff', alignItems: 'center' },
    camBtn: { padding: 10, marginRight: 5 },
    input: { flex: 1, borderWidth: 1, marginRight: 10, padding: 10, borderRadius: 20, borderColor: '#ccc', backgroundColor: '#fafafa', color: '#000' },
    msgBox: { padding: 12, marginVertical: 4, borderRadius: 10, maxWidth: "80%" },
    myMsg: { backgroundColor: "#d1f0ff", alignSelf: "flex-end", borderBottomRightRadius: 0 },
    otherMsg: { backgroundColor: "#fff", alignSelf: "flex-start", borderBottomLeftRadius: 0, borderWidth: 1, borderColor: '#eee' },
    sender: { fontSize: 10, fontWeight: "bold", marginBottom: 4, color: '#555' },
    chatImage: { width: 200, height: 150, borderRadius: 10, resizeMode: 'cover', marginTop: 5 }
});