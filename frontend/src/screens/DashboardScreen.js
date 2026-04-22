import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, Modal, TextInput, Alert, Image } from 'react-native';
import client, { API_ROOT_URL } from '../api/client';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system';

export default function DashboardScreen({ route, navigation }) {
    const { id, name } = route.params;
    const [raffle, setRaffle] = useState(null);
    const [loading, setLoading] = useState(true);
    const [selectedTicket, setSelectedTicket] = useState(null);
    
    // Modal state
    const [buyerName, setBuyerName] = useState('');
    const [buyerPhone, setBuyerPhone] = useState('');
    const [assigning, setAssigning] = useState(false);

    useEffect(() => {
        navigation.setOptions({ title: name });
        fetchRaffleDetails();
    }, []);

    const fetchRaffleDetails = async () => {
        try {
            setLoading(true);
            const { data } = await client.get(`/raffles/${id}`);
            setRaffle(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleAssign = async () => {
        if (!buyerName || !buyerPhone) {
            return Alert.alert('Error', 'Completa los datos del comprador');
        }
        try {
            setAssigning(true);
            await client.put(`/tickets/${selectedTicket.id}/assign`, {
                buyer_name: buyerName,
                buyer_phone: buyerPhone
            });
            Alert.alert('Éxito', 'Número asignado correctamente.');
            setSelectedTicket(null);
            setBuyerName(''); setBuyerPhone('');
            fetchRaffleDetails(); // Refresh grid
        } catch (error) {
            Alert.alert('Error', 'No se pudo asignar el número');
        } finally {
            setAssigning(false);
        }
    };

    const handleShareTicket = async (ticket) => {
        try {
            Alert.alert('Generando...', 'Preparando imagen de la boleta...');
            const uri = `${API_ROOT_URL}/api/tickets/${ticket.id}/image`;
            const fileUri = FileSystem.documentDirectory + `boleta_${ticket.number}.png`;
            const { uri: localUri } = await FileSystem.downloadAsync(uri, fileUri);
            
            if (!(await Sharing.isAvailableAsync())) {
                Alert.alert('Error', 'Compartir no está disponible en este dispositivo');
                return;
            }
            await Sharing.shareAsync(localUri);
        } catch (error) {
            console.error(error);
            Alert.alert('Error', 'No se pudo compartir la boleta');
        }
    };

    const handleShareDashboard = async () => {
        try {
            Alert.alert('Generando...', 'Preparando imagen del tablero...');
            const uri = `${API_ROOT_URL}/api/raffles/${id}/dashboard-image`;
            const fileUri = FileSystem.documentDirectory + `tablero_${id}.png`;
            const { uri: localUri } = await FileSystem.downloadAsync(uri, fileUri);
            
            if (!(await Sharing.isAvailableAsync())) {
                return;
            }
            await Sharing.shareAsync(localUri);
        } catch (error) {
            console.error(error);
            Alert.alert('Error', 'No se pudo compartir el tablero');
        }
    };

    const renderTicket = ({ item }) => {
        const isAvailable = item.status === 'available';
        return (
            <TouchableOpacity 
                style={[styles.ticketBox, isAvailable ? styles.ticketAvailable : styles.ticketSold]}
                onPress={() => isAvailable ? setSelectedTicket(item) : handleShareTicket(item)}
            >
                <Text style={styles.ticketNumber}>{item.number.toString().padStart(2, '0')}</Text>
            </TouchableOpacity>
        );
    };

    if (loading || !raffle) {
        return <ActivityIndicator size="large" color="#d4af37" style={{ marginTop: 50, backgroundColor: '#0b2413', flex:1 }} />;
    }

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.infoText}>Premio: {raffle.prize}</Text>
                <TouchableOpacity onPress={handleShareDashboard} style={styles.shareBtn}>
                    <Text style={styles.shareBtnText}>📤 Compartir Tablero</Text>
                </TouchableOpacity>
            </View>

            <FlatList
                data={raffle.tickets}
                keyExtractor={(item) => item.id.toString()}
                renderItem={renderTicket}
                numColumns={10}
                contentContainerStyle={styles.grid}
                columnWrapperStyle={{ justifyContent: 'space-between', marginBottom: 5 }}
            />

            <Modal visible={!!selectedTicket} transparent animationType="slide">
                <View style={styles.modalBg}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Asignar Número {selectedTicket?.number.toString().padStart(2, '0')}</Text>
                        
                        <TextInput style={styles.modalInput} placeholder="Nombre" value={buyerName} onChangeText={setBuyerName} />
                        <TextInput style={styles.modalInput} placeholder="Teléfono" keyboardType="phone-pad" value={buyerPhone} onChangeText={setBuyerPhone} />
                        
                        <View style={styles.modalActions}>
                            <TouchableOpacity style={styles.cancelBtn} onPress={() => setSelectedTicket(null)}>
                                <Text style={styles.cancelBtnText}>Cancelar</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.assignBtn} onPress={handleAssign} disabled={assigning}>
                                <Text style={styles.assignBtnText}>{assigning ? '...' : 'Asignar'}</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#0b2413' },
    header: { padding: 15, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    infoText: { color: '#dcf0e2', fontSize: 16 },
    shareBtn: { backgroundColor: '#d4af37', padding: 8, borderRadius: 5 },
    shareBtnText: { color: '#0b2413', fontWeight: 'bold' },
    grid: { padding: 10 },
    ticketBox: {
        width: '9%', // To fit 10 columns
        aspectRatio: 1,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 4,
    },
    ticketAvailable: { backgroundColor: '#2db84d' },
    ticketSold: { backgroundColor: '#a83232' },
    ticketNumber: { color: '#fff', fontWeight: 'bold', fontSize: 12 },
    
    // Modal
    modalBg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center', padding: 20 },
    modalContent: { backgroundColor: '#143d22', padding: 20, borderRadius: 10, borderWidth: 1, borderColor: '#d4af37' },
    modalTitle: { color: '#d4af37', fontSize: 22, fontWeight: 'bold', marginBottom: 20, textAlign: 'center' },
    modalInput: { backgroundColor: '#fff', borderRadius: 5, padding: 10, marginBottom: 15 },
    modalActions: { flexDirection: 'row', justifyContent: 'space-between' },
    cancelBtn: { padding: 15, backgroundColor: '#666', borderRadius: 5, flex: 1, marginRight: 5, alignItems: 'center' },
    assignBtn: { padding: 15, backgroundColor: '#d4af37', borderRadius: 5, flex: 1, marginLeft: 5, alignItems: 'center' },
    cancelBtnText: { color: '#fff', fontWeight: 'bold' },
    assignBtnText: { color: '#0b2413', fontWeight: 'bold' }
});
