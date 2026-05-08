import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, FlatList, Alert } from 'react-native';
import { User, Mic, Plus, ChevronRight } from 'lucide-react-native';
import { supabase } from '../lib/supabase';
import { SafeAreaView } from 'react-native-safe-area-context';
import { generateQuizFromNote } from '../lib/gemini';

export default function LandingScreen({ navigation }) {
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('');
  const [notes, setNotes] = useState([]);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    fetchNotes();
  }, []);

  const fetchNotes = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data, error } = await supabase
      .from('notes')
      .select('*')
      .order('created_at', { ascending: false });
      
    if (data) setNotes(data);
  };

  const handleAddNote = async () => {
    if (title.trim() === '') return;
    if (subject.trim().length < 100) {
      Alert.alert('Hold up', 'Subject must be at least 100 characters long.');
      return;
    }
    
    setIsSaving(true);
    const { data: { user } } = await supabase.auth.getUser();
    
    const { data, error } = await supabase.from('notes').insert([
      { title, subject, user_id: user.id }
    ]).select();

    if (error) {
      Alert.alert("Error", error.message);
    } else if (data) {
      setNotes([data[0], ...notes]);
      setTitle('');
      setSubject('');
      
      // Auto-generate quiz in the background
      try {
        const questions = await generateQuizFromNote(data[0].title, data[0].subject);
        await supabase.from('quizzes').insert([{
          note_id: data[0].id,
          user_id: user.id,
          title: `Quiz: ${data[0].title}`,
          questions: questions
        }]);
      } catch (err) {
        console.error("Failed to auto-generate quiz:", err);
      }
    }
    setIsSaving(false);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  const renderNote = ({ item }) => (
    <TouchableOpacity 
      style={styles.noteItem}
      onPress={() => navigation.navigate('NoteView', { note: item })}
    >
      <Text style={styles.noteTitle} numberOfLines={1}>{item.title}</Text>
      <ChevronRight size={18} color="#94a3b8" />
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.profileBtn} onPress={handleLogout}>
          <User size={20} color="#475569" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>ARCHIVE</Text>
        <View style={{ width: 36 }} /> 
      </View>

      <View style={styles.card}>
        <View style={styles.inputGroup}>
          <TextInput
            style={styles.inputTitle}
            placeholder="Title here"
            placeholderTextColor="#cbd5e1"
            value={title}
            onChangeText={setTitle}
          />
          <Mic size={20} color={title.length > 0 ? "#2563eb" : "#94a3b8"} />
        </View>
        <View style={styles.divider} />
        <View style={styles.subjectGroup}>
          <TextInput
            style={styles.inputSubject}
            placeholder="Subject here"
            placeholderTextColor="#cbd5e1"
            multiline
            value={subject}
            onChangeText={setSubject}
          />
          <View style={styles.subjectBottomRow}>
            <Text style={{ fontSize: 11, color: subject.length >= 100 ? '#22c55e' : '#94a3b8' }}>
              {subject.length}/100
            </Text>
            <Mic size={20} color="#94a3b8" />
          </View>
        </View>
      </View>

      <View style={styles.addButtonWrapper}>
        <TouchableOpacity 
          style={[styles.addButton, (!title || subject.length < 100) && styles.addButtonDisabled]}
          onPress={handleAddNote}
          disabled={!title || subject.length < 100 || isSaving}
        >
          <Plus size={16} color="#0f172a" />
          <Text style={styles.addButtonText}>{isSaving ? 'Saving...' : 'Add notes'}</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.sectionTitle}>My Notes</Text>
      <FlatList
        data={notes}
        keyExtractor={item => item.id}
        renderItem={renderNote}
        contentContainerStyle={{ paddingBottom: 20 }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa', paddingHorizontal: 20 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginVertical: 20 },
  profileBtn: { backgroundColor: '#e2e8f0', padding: 8, borderRadius: 20 },
  headerTitle: { fontSize: 18, fontWeight: '800', letterSpacing: 1, color: '#0f172a' },
  card: { backgroundColor: 'white', borderRadius: 24, padding: 0, overflow: 'hidden', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 12, elevation: 2 },
  inputGroup: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 16 },
  inputTitle: { flex: 1, fontSize: 16, fontWeight: '500', color: '#0f172a' },
  divider: { height: 1, backgroundColor: '#e2e8f0', marginHorizontal: 20 },
  subjectGroup: { height: 140, paddingHorizontal: 20, paddingTop: 16, paddingBottom: 12 },
  inputSubject: { flex: 1, fontSize: 15, color: '#0f172a', textAlignVertical: 'top' },
  subjectBottomRow: { flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', gap: 8, marginTop: 8 },
  addButtonWrapper: { alignItems: 'center', marginTop: -20, zIndex: 10 },
  addButton: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#e2e8f0', paddingHorizontal: 20, paddingVertical: 12, borderRadius: 30, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 3 },
  addButtonDisabled: { opacity: 0.5 },
  addButtonText: { fontSize: 14, fontWeight: '600', color: '#0f172a' },
  sectionTitle: { fontSize: 16, fontWeight: '700', marginTop: 32, marginBottom: 16, color: '#0f172a' },
  noteItem: { backgroundColor: 'white', padding: 16, borderRadius: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.02, shadowRadius: 4, elevation: 1 },
  noteTitle: { fontSize: 14, fontWeight: '600', color: '#0f172a', flex: 1, marginRight: 16 }
});
