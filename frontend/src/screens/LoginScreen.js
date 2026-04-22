import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, SafeAreaView } from 'react-native';
import client from '../api/client';
import * as SecureStore from 'expo-secure-store';

export default function LoginScreen({ navigation, setAuth }) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isRegistering, setIsRegistering] = useState(false);

    const handleAuth = async () => {
        if (!email || !password) {
            return Alert.alert('Error', 'Completa todos los campos');
        }
        
        try {
            const endpoint = isRegistering ? '/auth/register' : '/auth/login';
            const { data } = await client.post(endpoint, { email, password });
            
            await SecureStore.setItemAsync('jwt_token', data.token);
            setAuth(true);
        } catch (error) {
            Alert.alert('Error', error.response?.data?.error || 'Falló la autenticación. Intenta nuevamente.');
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.formContainer}>
                <Text style={styles.title}>🍀 RifaloApp</Text>
                <Text style={styles.subtitle}>{isRegistering ? 'Crear Cuenta' : 'Iniciar Sesión'}</Text>
                
                <TextInput
                    style={styles.input}
                    placeholder="Correo Electrónico"
                    placeholderTextColor="#8a9ea3"
                    autoCapitalize="none"
                    value={email}
                    onChangeText={setEmail}
                />
                <TextInput
                    style={styles.input}
                    placeholder="Contraseña"
                    placeholderTextColor="#8a9ea3"
                    secureTextEntry
                    value={password}
                    onChangeText={setPassword}
                />

                <TouchableOpacity style={styles.button} onPress={handleAuth}>
                    <Text style={styles.buttonText}>{isRegistering ? 'Registrarse' : 'Ingresar'}</Text>
                </TouchableOpacity>

                <TouchableOpacity onPress={() => setIsRegistering(!isRegistering)}>
                    <Text style={styles.switchText}>
                        {isRegistering ? '¿Ya tienes cuenta? Ingresa' : '¿No tienes cuenta? Regístrate'}
                    </Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#0b2413', justifyContent: 'center' },
    formContainer: { padding: 20 },
    title: { fontSize: 40, fontWeight: 'bold', color: '#d4af37', textAlign: 'center', marginBottom: 10 },
    subtitle: { fontSize: 22, color: '#fff', textAlign: 'center', marginBottom: 30 },
    input: {
        backgroundColor: '#143d22',
        color: '#fff',
        borderRadius: 8,
        padding: 15,
        marginBottom: 15,
        borderWidth: 1,
        borderColor: '#215c34',
    },
    button: {
        backgroundColor: '#d4af37',
        padding: 15,
        borderRadius: 8,
        alignItems: 'center',
        marginTop: 10,
    },
    buttonText: { color: '#0b2413', fontWeight: 'bold', fontSize: 18 },
    switchText: { color: '#d4af37', textAlign: 'center', marginTop: 20, fontSize: 16 }
});
