import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Alert } from 'react-native';
import client from '../api/client';

export default function CreateRaffleScreen({ navigation }) {
    const [name, setName] = useState('');
    const [prize, setPrize] = useState('');
    const [ticketPrice, setTicketPrice] = useState('');
    const [drawDate, setDrawDate] = useState('');
    const [drawMethod, setDrawMethod] = useState('');
    const [loading, setLoading] = useState(false);

    const handleCreate = async () => {
        if (!name || !prize || !ticketPrice || !drawDate || !drawMethod) {
            return Alert.alert('Error', 'Todos los campos son obligatorios');
        }

        try {
            setLoading(true);
            await client.post('/raffles', {
                name,
                prize,
                ticket_price: ticketPrice,
                draw_date: drawDate,
                draw_method: drawMethod
            });
            Alert.alert('Éxito', 'Rifa creada exitosamente con 100 números.');
            navigation.navigate('Mis Rifas');
            setName(''); setPrize(''); setTicketPrice(''); setDrawDate(''); setDrawMethod('');
        } catch (error) {
            Alert.alert('Error', 'No se pudo crear la rifa');
        } finally {
            setLoading(false);
        }
    };

    return (
        <ScrollView style={styles.container}>
            <View style={styles.form}>
                <Text style={styles.title}>Crear Nueva Rifa</Text>
                
                <Text style={styles.label}>Nombre de la Rifa</Text>
                <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="Ej: Rifa Navideña" placeholderTextColor="#8fb898" />

                <Text style={styles.label}>Premio</Text>
                <TextInput style={styles.input} value={prize} onChangeText={setPrize} placeholder="Ej: $1.000.000" placeholderTextColor="#8fb898" />

                <Text style={styles.label}>Valor por número ($)</Text>
                <TextInput style={styles.input} value={ticketPrice} onChangeText={setTicketPrice} keyboardType="numeric" placeholder="Ej: 5000" placeholderTextColor="#8fb898" />

                <Text style={styles.label}>Fecha del sorteo (YYYY-MM-DD)</Text>
                <TextInput style={styles.input} value={drawDate} onChangeText={setDrawDate} placeholder="Ej: 2026-12-24" placeholderTextColor="#8fb898" />

                <Text style={styles.label}>Método de Selección</Text>
                <TextInput style={styles.input} value={drawMethod} onChangeText={setDrawMethod} placeholder="Ej: Lotería de Bogotá" placeholderTextColor="#8fb898" />

                <TouchableOpacity style={styles.button} onPress={handleCreate} disabled={loading}>
                    <Text style={styles.buttonText}>{loading ? 'Creando...' : 'Crear Rifa'}</Text>
                </TouchableOpacity>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#0b2413' },
    form: { padding: 20 },
    title: { fontSize: 26, fontWeight: 'bold', color: '#d4af37', marginBottom: 20, textAlign: 'center' },
    label: { color: '#dcf0e2', fontSize: 16, marginBottom: 5 },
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
    buttonText: { color: '#0b2413', fontWeight: 'bold', fontSize: 18 }
});
