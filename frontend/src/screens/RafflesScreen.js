import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import client from '../api/client';
import { useFocusEffect } from '@react-navigation/native';
import * as SecureStore from 'expo-secure-store';

export default function RafflesScreen({ navigation, setAuth }) {
    const [raffles, setRaffles] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchRaffles = async () => {
        try {
            setLoading(true);
            const { data } = await client.get('/raffles');
            setRaffles(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useFocusEffect(
        React.useCallback(() => {
            fetchRaffles();
        }, [])
    );

    const logout = async () => {
        await SecureStore.deleteItemAsync('jwt_token');
        setAuth(false);
    };

    const renderRaffle = ({ item }) => (
        <TouchableOpacity 
            style={styles.card}
            onPress={() => navigation.navigate('Dashboard', { id: item.id, name: item.name })}
        >
            <Text style={styles.cardTitle}>{item.name}</Text>
            <Text style={styles.cardInfo}>🏆 Premio: {item.prize}</Text>
            <Text style={styles.cardInfo}>🎟 Valor: ${item.ticket_price}</Text>
            <Text style={styles.cardDate}>📅 Sorteo: {new Date(item.draw_date).toLocaleDateString()}</Text>
        </TouchableOpacity>
    );

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>Mis Rifas</Text>
                <TouchableOpacity onPress={logout} style={styles.logoutBtn}>
                    <Text style={styles.logoutText}>Salir</Text>
                </TouchableOpacity>
            </View>

            {loading ? (
                <ActivityIndicator size="large" color="#d4af37" style={{marginTop: 50}} />
            ) : raffles.length === 0 ? (
                <View style={styles.emptyContainer}>
                    <Text style={styles.emptyText}>No tienes rifas activas.</Text>
                </View>
            ) : (
                <FlatList
                    data={raffles}
                    keyExtractor={(item) => item.id.toString()}
                    renderItem={renderRaffle}
                    contentContainerStyle={styles.list}
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#0b2413' },
    header: { 
        flexDirection: 'row', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        padding: 20, 
        backgroundColor: '#143d22',
        borderBottomWidth: 1,
        borderBottomColor: '#d4af37'
    },
    title: { fontSize: 24, fontWeight: 'bold', color: '#d4af37' },
    logoutBtn: { padding: 8 },
    logoutText: { color: '#fff', fontSize: 16 },
    list: { padding: 15 },
    card: {
        backgroundColor: '#1c4f2e',
        padding: 20,
        borderRadius: 12,
        marginBottom: 15,
        borderLeftWidth: 5,
        borderLeftColor: '#d4af37'
    },
    cardTitle: { fontSize: 20, fontWeight: 'bold', color: '#fff', marginBottom: 10 },
    cardInfo: { fontSize: 16, color: '#dcf0e2', marginBottom: 5 },
    cardDate: { fontSize: 14, color: '#8fb898', marginTop: 10 },
    emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    emptyText: { color: '#8fb898', fontSize: 18 }
});
