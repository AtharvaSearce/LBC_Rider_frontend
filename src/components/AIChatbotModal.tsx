import React, { useState, useRef } from 'react';
import { View, Text, Modal, TouchableOpacity, TextInput, FlatList, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, BorderRadius, Elevation } from '../theme';
import { parseCommand, generateResponse } from '../services/aiParser';
import { useManifest } from '../store/manifestStore';

interface AIChatbotModalProps {
  visible: boolean;
  onClose: () => void;
  onAction?: (action: any) => void;
}

interface ChatMessage {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
}

export function AIChatbotModal({ visible, onClose, onAction }: AIChatbotModalProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: '0', text: "Hi! I'm your AI assistant. Try:\n• \"Prioritize Stop B\"\n• \"Show today's failed orders\"\n• \"How many deliveries left?\"", isUser: false, timestamp: new Date() },
  ]);
  const [input, setInput] = useState('');
  const { state, currentStop } = useManifest();
  const flatListRef = useRef<FlatList>(null);

  const handleSend = () => {
    if (!input.trim()) return;
    const userMsg: ChatMessage = { id: Date.now().toString(), text: input, isUser: true, timestamp: new Date() };
    const intent = parseCommand(input);

    const manifest = state.manifest;
    const context = {
      totalStops: manifest?.totalStops || 0,
      completedStops: manifest?.completedStops || 0,
      failedStops: manifest?.failedStops || 0,
      remainingStops: (manifest?.totalStops || 0) - (manifest?.completedStops || 0) - (manifest?.failedStops || 0),
      totalCodCollected: manifest?.stops.filter(s => s.status === 'completed').reduce((sum, s) => sum + s.codAmount, 0) || 0,
    };

    const responseText = generateResponse(intent, context);
    const botMsg: ChatMessage = { id: (Date.now() + 1).toString(), text: responseText, isUser: false, timestamp: new Date() };

    setMessages(prev => [...prev, userMsg, botMsg]);
    setInput('');

    if (intent.type !== 'UNKNOWN' && onAction) {
      onAction({ intent, action: { tab: intent.type === 'FILTER_HISTORY' ? 'deliveries' : undefined, filters: { date: intent.date, status: intent.status } } });
    }

    setTimeout(() => flatListRef.current?.scrollToEnd(), 100);
  };

  return (
    <Modal visible={visible} transparent animationType="slide">
      <KeyboardAvoidingView style={styles.overlay} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <View style={styles.container}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <MaterialIcons name="auto-awesome" size={24} color={Colors.primary} />
              <Text style={styles.headerTitle}>AI Assistant</Text>
            </View>
            <TouchableOpacity onPress={onClose}><MaterialIcons name="close" size={24} color={Colors.secondary} /></TouchableOpacity>
          </View>

          {/* Messages */}
          <FlatList
            ref={flatListRef}
            data={messages}
            keyExtractor={item => item.id}
            style={styles.messages}
            contentContainerStyle={{ padding: Spacing.md, gap: Spacing.sm }}
            renderItem={({ item }) => (
              <View style={[styles.bubble, item.isUser ? styles.userBubble : styles.botBubble]}>
                <Text style={[styles.bubbleText, item.isUser && styles.userBubbleText]}>{item.text}</Text>
              </View>
            )}
          />

          {/* Input */}
          <View style={styles.inputRow}>
            <TextInput
              style={styles.input}
              placeholder="Ask me anything..."
              placeholderTextColor={Colors.secondary}
              value={input}
              onChangeText={setInput}
              onSubmitEditing={handleSend}
              returnKeyType="send"
            />
            <TouchableOpacity style={styles.sendBtn} onPress={handleSend}>
              <MaterialIcons name="send" size={22} color={Colors.onPrimary} />
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  container: { backgroundColor: Colors.surfaceContainerLowest, borderTopLeftRadius: 24, borderTopRightRadius: 24, maxHeight: '75%', flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: Spacing.md, borderBottomWidth: 1, borderBottomColor: Colors.outlineVariant },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  headerTitle: { ...Typography.headlineMd, color: Colors.onSurface },
  messages: { flex: 1 },
  bubble: { maxWidth: '85%', padding: Spacing.md, borderRadius: BorderRadius.md },
  userBubble: { alignSelf: 'flex-end', backgroundColor: Colors.primary },
  botBubble: { alignSelf: 'flex-start', backgroundColor: Colors.surfaceContainerLow, borderWidth: 1, borderColor: Colors.outlineVariant },
  bubbleText: { ...Typography.bodyMd, color: Colors.onSurface },
  userBubbleText: { color: Colors.onPrimary },
  inputRow: { flexDirection: 'row', alignItems: 'center', padding: Spacing.md, gap: Spacing.sm, borderTopWidth: 1, borderTopColor: Colors.outlineVariant },
  input: { flex: 1, height: 44, borderWidth: 1, borderColor: Colors.outlineVariant, borderRadius: BorderRadius.full, paddingHorizontal: Spacing.md, ...Typography.bodyMd, color: Colors.onSurface },
  sendBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center' },
});
