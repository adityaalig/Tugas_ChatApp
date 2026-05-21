import React, { useState, useEffect, useLayoutEffect } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  FlatList, 
  StyleSheet, 
  KeyboardAvoidingView, 
  Platform,
  SafeAreaView,
  Alert 
} from 'react-native';
import { auth, db } from '../../firebaseConfig';
import { collection, addDoc, query, orderBy, onSnapshot, serverTimestamp, doc, setDoc, updateDoc, deleteDoc } from 'firebase/firestore';
import { signOut } from 'firebase/auth';

export default function ChatScreen({ navigation }) {
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [onlineCount, setOnlineCount] = useState(0);

  const [isEditing, setIsEditing] = useState(false);
  const [selectedMessageId, setSelectedMessageId] = useState(null);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
          <Text style={styles.logoutText}>Keluar</Text>
        </TouchableOpacity>
      ),
      headerBackVisible: false,
      title: 'Ruang Obrolan',
      headerTintColor: '#4E342E',
      headerStyle: { backgroundColor: '#F5EFE6' },
      headerShadowVisible: false,
    });
  }, [navigation]);

  const handleLogout = async () => {
    if (auth.currentUser?.email) {
      const userRef = doc(db, 'users', auth.currentUser.email);
      await setDoc(userRef, { status: 'Offline' }, { merge: true });
    }
    signOut(auth).then(() => {
      navigation.replace('Login');
    });
  };

  useEffect(() => {
    const qChat = query(collection(db, 'chats'), orderBy('createdAt', 'desc'));
    const unsubChat = onSnapshot(qChat, (snapshot) => {
      const chatData = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data()
      }));
      setMessages(chatData);
    });

    if (auth.currentUser?.email) {
      const userRef = doc(db, 'users', auth.currentUser.email);
      setDoc(userRef, { 
        email: auth.currentUser.email, 
        status: 'Online' 
      }, { merge: true });
    }

    const qUsers = query(collection(db, 'users'));
    const unsubUsers = onSnapshot(qUsers, (snapshot) => {
      const activeUsers = snapshot.docs
        .map(d => d.data())
        .filter(u => u.status === 'Online');
      setOnlineCount(activeUsers.length);
    });

    return () => {
      unsubChat();
      unsubUsers();
    };
  }, []);

  const sendMessage = async () => {
    if (inputText.trim() === '') return;
    
    try {
      if (isEditing) {
        const messageRef = doc(db, 'chats', selectedMessageId);
        await updateDoc(messageRef, {
          text: inputText,
          isEdited: true 
        });
        setIsEditing(false);
        setSelectedMessageId(null);
      } else {
        await addDoc(collection(db, 'chats'), {
          text: inputText,
          sender: auth.currentUser?.email,
          createdAt: serverTimestamp(),
        });
      }
      setInputText('');
    } catch (error) {
      console.error("Gagal memproses pesan: ", error);
    }
  };

  const handleEditMessage = (item) => {
    if (item.sender !== auth.currentUser?.email) return;

    setIsEditing(true);
    setSelectedMessageId(item.id);
    setInputText(item.text); 
  };

  const handleLongPressMessage = (messageId, senderObj) => {
    if (senderObj !== auth.currentUser?.email) return;

    Alert.alert(
      'Hapus Pesan',
      'Apakah kamu yakin ingin menghapus pesan ini?',
      [
        { text: 'Batal', style: 'cancel' },
        { 
          text: 'Hapus', 
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteDoc(doc(db, 'chats', messageId));
              if (isEditing && selectedMessageId === messageId) {
                setIsEditing(false);
                setSelectedMessageId(null);
                setInputText('');
              }
            } catch (error) {
              console.error("Gagal menghapus pesan: ", error);
            }
          }
        }
      ]
    );
  };

  const renderMessage = ({ item }) => {
    const isMyMessage = item.sender === auth.currentUser?.email;
    return (
      <TouchableOpacity 
        onPress={() => handleEditMessage(item)}
        onLongPress={() => handleLongPressMessage(item.id, item.sender)}
        activeOpacity={0.85}
        style={[styles.messageBubble, isMyMessage ? styles.myBubble : styles.otherBubble]}
      >
        {!isMyMessage && <Text style={styles.senderName}>{item.sender}</Text>}
        <Text style={[styles.messageText, isMyMessage ? styles.myMessageText : styles.otherMessageText]}>
          {item.text} {item.isEdited && <Text style={{fontSize: 10, fontStyle: 'italic', opacity: 0.6}}>(diedit)</Text>}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#ffffff' }}>
      <KeyboardAvoidingView 
        style={styles.container} 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 33} 
      >
        <View style={styles.bannerContainer}>
          <View style={styles.onlineBanner}>
            <View style={styles.onlineDot} />
            <Text style={styles.onlineText}>{onlineCount} Orang Sedang Online</Text>
          </View>
        </View>

        <FlatList
          data={messages}
          renderItem={renderMessage}
          keyExtractor={(item) => item.id}
          inverted
          style={{ backgroundColor: '#F5EFE6' }} 
          contentContainerStyle={styles.chatList}
        />

        <View style={styles.inputArea}>
          {isEditing && (
            <View style={{flexDirection: 'row', justifyContent: 'space-between', marginBottom: 5, paddingHorizontal: 5}}>
              <Text style={{fontSize: 12, color: '#8D6E63', fontStyle: 'italic'}}>Mode mengedit pesan...</Text>
              <TouchableOpacity onPress={() => { setIsEditing(false); setInputText(''); }}>
                <Text style={{fontSize: 12, color: 'red'}}>Batal</Text>
              </TouchableOpacity>
            </View>
          )}

          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              placeholder="Ketik pesan..."
              placeholderTextColor="#A1887F"
              value={inputText}
              onChangeText={setInputText}
              multiline 
            />
            <TouchableOpacity style={styles.sendButton} onPress={sendMessage}>
              <Text style={styles.sendButtonText}>{isEditing ? 'Simpan' : 'Kirim'}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  logoutButton: { padding: 5 },
  logoutText: { color: '#8D6E63', fontWeight: 'bold', fontSize: 16 },
  
  bannerContainer: {
    position: 'absolute',
    top: 10,
    width: '100%',
    alignItems: 'center',
    zIndex: 10, 
  },
  onlineBanner: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.9)', 
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderRadius: 20,
    alignItems: 'center',
    shadowColor: '#5D4037', 
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  onlineDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#34C759', 
    marginRight: 6,
  },
  onlineText: { color: '#4E342E', fontSize: 12, fontWeight: 'bold' },
  
  chatList: { padding: 15, paddingTop: 55 }, 
  messageBubble: { maxWidth: '80%', padding: 12, borderRadius: 15, marginBottom: 10 },
  myBubble: { backgroundColor: '#6D4C41', alignSelf: 'flex-end', borderBottomRightRadius: 0 },
  otherBubble: { backgroundColor: '#FFFFFF', alignSelf: 'flex-start', borderBottomLeftRadius: 0, shadowColor: '#5D4037', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 3, elevation: 1 },
  senderName: { fontSize: 12, color: '#A1887F', marginBottom: 4 },
  messageText: { fontSize: 15 },
  myMessageText: { color: '#FFFFFF' },
  otherMessageText: { color: '#4E342E' },
  
  inputArea: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 10,
    paddingTop: 10,
    paddingBottom: Platform.OS === 'android' ? 65 : 10,
    borderTopWidth: 1,
    borderTopColor: '#EFEBE9',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end', 
  },
  input: {
    flex: 1,
    backgroundColor: '#FAF3E0',
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 10,
    fontSize: 15,
    color: '#4E342E',
    minHeight: 40,
    maxHeight: 100,
  },
  sendButton: {
    marginLeft: 10,
    backgroundColor: '#6D4C41',
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 20,
    justifyContent: 'center',
    marginBottom: 2, 
  },
  sendButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
});