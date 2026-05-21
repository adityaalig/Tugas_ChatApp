import React, { useState } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  StyleSheet, 
  KeyboardAvoidingView, 
  Platform,
  Alert
} from 'react-native';

import { auth } from '../../firebaseConfig';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = () => {
    if (email === '' || password === '') {
      Alert.alert('Email dan kata sandi tidak boleh kosong.');
      return;
    }
    
    signInWithEmailAndPassword(auth, email, password)
      .then((userCredential) => {
        navigation.replace('Chat');
      })
      .catch((error) => {
        Alert.alert('Gagal Masuk', error.message);
      });
  };

  const handleRegister = () => {
    if (email === '' || password === '') {
      Alert.alert('Isi email dan kata sandi untuk mendaftar.');
      return;
    }

    createUserWithEmailAndPassword(auth, email, password)
      .then((userCredential) => {
        Alert.alert('Sukses!', 'Akun berhasil dibuat. Silakan masuk.');
      })
      .catch((error) => {
        Alert.alert('Gagal Menaftar', error.message);
      });
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
      style={styles.container}
    >
      <View style={styles.card}>
        <Text style={styles.title}>Selamat Datang</Text>
        <Text style={styles.subtitle}>Masuk untuk mulai mengobrol</Text>

        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="Alamat Email"
            placeholderTextColor="#A1887F" 
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
          />
        </View>

        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="Kata Sandi"
            placeholderTextColor="#A1887F"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />
        </View>

        <TouchableOpacity style={styles.loginButton} onPress={handleLogin}>
          <Text style={styles.loginButtonText}>Masuk</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.registerButton} onPress={handleRegister}>
          <Text style={styles.registerButtonText}>Buat Akun Baru</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5EFE6', 
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  card: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: '#FFFFFF',
    padding: 30,
    borderRadius: 20,
    shadowColor: '#5D4037', 
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3, 
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#4E342E', 
    marginBottom: 5,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 15,
    color: '#8D6E63', 
    marginBottom: 30,
    textAlign: 'center',
  },
  inputContainer: {
    marginBottom: 15,
  },
  input: {
    backgroundColor: '#FAF3E0',
    borderRadius: 12,
    padding: 15,
    fontSize: 16,
    color: '#4E342E',
  },
  loginButton: {
    backgroundColor: '#6D4C41', 
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 10,
  },
  loginButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  registerButton: {
    padding: 15,
    alignItems: 'center',
    marginTop: 5,
  },
  registerButtonText: {
    color: '#6D4C41', 
    fontSize: 15,
    fontWeight: '600',
  },
});