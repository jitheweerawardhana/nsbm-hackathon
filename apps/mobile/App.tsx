import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import {
  Button,
  FlatList,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View
} from "react-native";

const API_BASE = "http://localhost:8080/api/v1";

interface RequestItem {
  id: string;
  requestCode: string;
  title: string;
  category: string;
  priority: string;
  status: string;
}

export default function App() {
  const [items, setItems] = useState<RequestItem[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("Main Campus");
  const [chatMessage, setChatMessage] = useState("");
  const [chatReply, setChatReply] = useState("");

  async function loadRequests() {
    const res = await fetch(`${API_BASE}/requests`);
    const json = await res.json();
    setItems(json.data || []);
  }

  async function createRequest() {
    await fetch(`${API_BASE}/requests`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        description,
        category: "AUTO",
        priority: "AUTO",
        location,
        timestamp: new Date().toISOString()
      })
    });

    setTitle("");
    setDescription("");
    await loadRequests();
  }

  async function askChat() {
    const res = await fetch(`${API_BASE}/ai/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: chatMessage, userId: "mobile.user", sessionId: "mobile-1" })
    });
    const json = await res.json();
    setChatReply(json?.data?.reply || "No response");
  }

  useEffect(() => {
    loadRequests().catch(console.error);
  }, []);

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.heading}>NSBM Smart Service (Mobile)</Text>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Create Request</Text>
          <TextInput style={styles.input} placeholder="Title" value={title} onChangeText={setTitle} />
          <TextInput
            style={[styles.input, styles.textarea]}
            placeholder="Description"
            multiline
            value={description}
            onChangeText={setDescription}
          />
          <TextInput style={styles.input} placeholder="Location" value={location} onChangeText={setLocation} />
          <Button title="Create (AUTO AI)" onPress={createRequest} />
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>AI Chat Assistant</Text>
          <TextInput style={styles.input} placeholder="Describe your issue" value={chatMessage} onChangeText={setChatMessage} />
          <Button title="Analyze" onPress={askChat} />
          {chatReply ? <Text style={styles.reply}>{chatReply}</Text> : null}
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Requests</Text>
          <Button title="Refresh" onPress={loadRequests} />
          <FlatList
            data={items}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
            renderItem={({ item }) => (
              <View style={styles.row}>
                <Text style={styles.code}>{item.requestCode}</Text>
                <Text>{item.title}</Text>
                <Text>{item.category} | {item.priority} | {item.status}</Text>
              </View>
            )}
          />
        </View>
      </ScrollView>
      <StatusBar style="auto" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#f5f7fb"
  },
  container: {
    padding: 16,
    gap: 12
  },
  heading: {
    fontSize: 24,
    fontWeight: "700"
  },
  card: {
    backgroundColor: "#ffffff",
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#d7e1ee",
    gap: 8
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "600"
  },
  input: {
    borderWidth: 1,
    borderColor: "#c5d2e3",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    backgroundColor: "#fff"
  },
  textarea: {
    minHeight: 80,
    textAlignVertical: "top"
  },
  reply: {
    marginTop: 8,
    backgroundColor: "#eef9ff",
    padding: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#bfe4fb"
  },
  row: {
    borderBottomWidth: 1,
    borderBottomColor: "#e5edf7",
    paddingVertical: 8,
    gap: 2
  },
  code: {
    fontWeight: "700"
  }
});
