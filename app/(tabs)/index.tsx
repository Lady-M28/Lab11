import React, { useState, useEffect, useRef } from 'react';
import { Text, View, Button, Alert, StyleSheet } from 'react-native';
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';

// Config globale des notifs
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export default function HomeScreen() {
  const [permissionGranted, setPermissionGranted] = useState(false);
  const notificationListener = useRef<any>();
  const responseListener = useRef<any>();

  useEffect(() => {
    requestPermission();

    notificationListener.current = Notifications.addNotificationReceivedListener((notif) => {
      console.log('Notif reçue →', notif);
    });

    responseListener.current = Notifications.addNotificationResponseReceivedListener((resp) => {
      console.log('Notif cliquée →', resp);
    });

    return () => {
      notificationListener.current && Notifications.removeNotificationSubscription(notificationListener.current);
      responseListener.current && Notifications.removeNotificationSubscription(responseListener.current);
    };
  }, []);

  const requestPermission = async () => {
    if (!Device.isDevice) {
      Alert.alert('Error');
      return;
    }

    const { status } = await Notifications.getPermissionsAsync();
    let finalStatus = status;

    if (status !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') {
      Alert.alert('Permission denied');
      return;
    }

    setPermissionGranted(true);
  };

  const scheduleWaterReminder = async () => {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: "Drink Water 💧",
        body: '3 minutes  → hydrate yourself!',
        sound: 'default',
      },
      trigger: { seconds: 180, repeats: false }, // 3 minutes
    });

    Alert.alert('Programed reminder!', 'Drink water in 3 minutes');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Reminder to drink water</Text>

      {!permissionGranted ? (
        <Text style={styles.waiting}>Ask the permission...</Text>
      ) : (
        <>
          <Text style={styles.success}>Permission OK !</Text>
          <View style={styles.button}>
            <Button
              title="Reminder in 3 minutes"
              onPress={scheduleWaterReminder}
              color="#0066cc"
            />
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f0f8ff',
    padding: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 50,
    color: '#0066cc',
  },
  success: {
    fontSize: 20,
    color: 'green',
    marginBottom: 40,
    fontWeight: '600',
  },
  waiting: {
    fontSize: 18,
    color: '#e67e22',
  },
  button: {
    width: '80%',
  },
});