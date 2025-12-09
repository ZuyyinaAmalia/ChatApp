import React, { useEffect, useState } from "react";
// Import komponen UI dasar dari React Native
import { View, Text, TextInput, FlatList, StyleSheet, Image, TouchableOpacity, Alert, ActivityIndicator } from "react-native";
// Import fungsi Firebase untuk kirim pesan, baca realtime, auth, dll.
import {
    addDoc,
    serverTimestamp,
    query,
    orderBy,
    onSnapshot,
    messagesCollection,
    auth,
    signOut,
    db,
} from "../firebase";
// Akses dokumen user dari Firestore
import { doc, getDoc } from "firebase/firestore";
// Penyimpanan lokal
import AsyncStorage from '@react-native-async-storage/async-storage';
// Library untuk memilih gambar dari galeri
import ImagePicker from "react-native-image-crop-picker";
// navigasi
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../App";

type MessageType = {
    id: string;
    text: string;
    user: string;
    userName: string; // Tambah field nama
    imageUrl?: string;
    createdAt: any;
};

type Props = NativeStackScreenProps<RootStackParamList, "Chat">;

export default function ChatScreen({ route }: Props) {
    // Ambil email user
    const userEmail = auth.currentUser?.email || route.params?.email || "Anonymous";
    // State untuk pesan, daftar pesan, status upload, dan nama user
    const [message, setMessage] = useState<string>("");
    const [messages, setMessages] = useState<MessageType[]>([]);
    const [uploading, setUploading] = useState(false);
    const [userName, setUserName] = useState<string>("User");

    // Ambil nama user dari Firestore
    useEffect(() => {
        const fetchUserName = async () => {
            if (auth.currentUser) {
                try {
                    const userDoc = await getDoc(doc(db, "users", auth.currentUser.uid));
                    if (userDoc.exists()) {
                        setUserName(userDoc.data().name || "User");
                    }
                } catch (error) {
                    console.log("Error fetching user name:", error);
                }
            }
        };
        fetchUserName();
    }, []);

    // Load Cache
    useEffect(() => {
        const loadCache = async () => {
            try {
                const cached = await AsyncStorage.getItem('chat_messages');
                if (cached) setMessages(JSON.parse(cached));
            } catch (e) { console.log(e); }
        };
        loadCache();
    }, []);

    // Listen Realtime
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

    // Kirim Pesan Teks
    const sendMessage = async () => {
        if (!message.trim()) return;
        try {
            await addDoc(messagesCollection, {
                text: message,
                user: userEmail,
                userName: userName, // Simpan nama user
                createdAt: serverTimestamp(),
            });
            setMessage("");
        } catch (error: any) {
            Alert.alert("Gagal Kirim", error.message);
        }
    };

    // Pilih & Upload Gambar
    const selectImage = async () => {
        try {
            const image = await ImagePicker.openPicker({
                mediaType: "photo",
                includeBase64: true,
                compressImageQuality: 0.7,
            });
            if (image.data) {
                uploadImage(image.data);
            }
        } catch (error) {
            console.log("Image picker error:", error);
        }
    };

    const uploadImage = async (base64: string) => {
        setUploading(true);
        try {
            const imageUrl = `data:image/jpeg;base64,${base64}`;
            await addDoc(messagesCollection, {
                imageUrl,
                user: userEmail,
                userName: userName,
                createdAt: serverTimestamp(),
            });
        } catch (error: any) {
            Alert.alert("Gagal Upload", error.message);
        } finally {
            setUploading(false);
        }
    };
    // Logout user
    const handleLogout = () => {
        Alert.alert("Logout", "Keluar dari akun?", [
            { text: "Batal", style: "cancel" },
            { text: "Ya", onPress: () => signOut(auth) }
        ]);
    };
    // Render tiap pesan dalam list
    const renderItem = ({ item }: { item: MessageType }) => {
        const isMyMessage = item.user === userEmail;
        return (
            <View style={[styles.msgBox, isMyMessage ? styles.myMsg : styles.otherMsg]}>
                <View style={styles.messageHeader}>
                    <View style={[styles.avatar, isMyMessage ? styles.myAvatar : styles.otherAvatar]}>
                        <Text style={styles.avatarText}>
                            {item.userName ? item.userName.charAt(0).toUpperCase() : "?"}
                        </Text>
                    </View>
                    <Text style={styles.sender}>{item.userName || item.user}</Text>
                </View>
                {item.imageUrl ? (
                    <Image source={{ uri: item.imageUrl }} style={styles.chatImage} />
                ) : (
                    <Text style={styles.messageText}>{item.text}</Text>
                )}
                <Text style={styles.timestamp}>
                    {item.createdAt?.toDate?.()?.toLocaleTimeString('id-ID', {
                        hour: '2-digit',
                        minute: '2-digit'
                    }) || ''}
                </Text>
            </View>
        );
    };

    return (
        <View style={styles.container}>
            {/* Header chat + tombol logout */}
            <View style={styles.header}>
                <View>
                    <Text style={styles.headerTitle}>Chat Room</Text>
                    <Text style={styles.headerSubtitle}>Online - {userName}</Text>
                </View>
                <TouchableOpacity onPress={handleLogout} style={styles.logoutBtn}>
                    <Text style={styles.logoutText}>Keluar</Text>
                </TouchableOpacity>
            </View>

            {/* Daftar Pesan */}
            <FlatList
                data={messages}
                keyExtractor={(item) => item.id}
                renderItem={renderItem}
                contentContainerStyle={styles.messageList}
            />

            {/* Input pesan + tombol upload + send */}
            <View style={styles.inputContainer}>
                <TouchableOpacity onPress={selectImage} style={styles.imageBtn} disabled={uploading}>
                    {uploading ? (
                        <ActivityIndicator color="#2563eb" size="small" />
                    ) : (
                        <Text style={styles.imageBtnText}>📷</Text>
                    )}
                </TouchableOpacity>

                <TextInput
                    style={styles.input}
                    placeholder={uploading ? "Sedang upload..." : "Tulis pesan..."}
                    value={message}
                    onChangeText={setMessage}
                    editable={!uploading}
                    placeholderTextColor="#9ca3af"
                    multiline
                />

                <TouchableOpacity
                    onPress={sendMessage}
                    style={[styles.sendBtn, (!message.trim() || uploading) && styles.sendBtnDisabled]}
                    disabled={!message.trim() || uploading}
                >
                    <Text style={styles.sendBtnText}>➤</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f3f4f6'
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
        backgroundColor: '#2563eb',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 4,
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: 'white'
    },
    headerSubtitle: {
        fontSize: 12,
        color: '#bfdbfe',
        marginTop: 2,
    },
    logoutBtn: {
        backgroundColor: 'rgba(255,255,255,0.2)',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
    },
    logoutText: {
        color: 'white',
        fontWeight: '600',
        fontSize: 14,
    },
    messageList: {
        padding: 16,
        paddingBottom: 20,
    },
    msgBox: {
        padding: 12,
        marginVertical: 6,
        borderRadius: 16,
        maxWidth: "75%",
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 2,
    },
    myMsg: {
        backgroundColor: "#2563eb",
        alignSelf: "flex-end",
        borderBottomRightRadius: 4,
    },
    otherMsg: {
        backgroundColor: "#ffffff",
        alignSelf: "flex-start",
        borderBottomLeftRadius: 4,
    },
    messageHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 6,
    },
    avatar: {
        width: 24,
        height: 24,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 6,
    },
    myAvatar: {
        backgroundColor: 'rgba(255,255,255,0.3)',
    },
    otherAvatar: {
        backgroundColor: '#e0e7ff',
    },
    avatarText: {
        fontSize: 12,
        fontWeight: 'bold',
        color: '#1f2937',
    },
    sender: {
        fontSize: 11,
        fontWeight: "600",
        color: '#6b7280',
    },
    messageText: {
        fontSize: 15,
        color: '#1a222cff',
        lineHeight: 20,
    },
    timestamp: {
        fontSize: 10,
        color: '#9ca3af',
        marginTop: 4,
        alignSelf: 'flex-end',
    },
    chatImage: {
        width: 200,
        height: 150,
        borderRadius: 12,
        resizeMode: 'cover',
        marginTop: 6,
    },
    inputContainer: {
        flexDirection: "row",
        padding: 12,
        backgroundColor: '#ffffff',
        borderTopWidth: 1,
        borderTopColor: '#e5e7eb',
        alignItems: 'center',
    },
    imageBtn: {
        width: 40,
        height: 40,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#f3f4f6',
        borderRadius: 20,
        marginRight: 8,
    },
    imageBtnText: {
        fontSize: 20,
    },
    input: {
        flex: 1,
        backgroundColor: '#f3f4f6',
        borderRadius: 20,
        paddingHorizontal: 16,
        paddingVertical: 10,
        fontSize: 15,
        color: '#1f2937',
        maxHeight: 100,
    },
    sendBtn: {
        width: 40,
        height: 40,
        backgroundColor: '#7fa8ffff',
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        marginLeft: 8,
    },
    sendBtnDisabled: {
        backgroundColor: '#93c5fd',
    },
    sendBtnText: {
        color: 'white',
        fontSize: 18,
        fontWeight: 'bold',
    },
});