import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Alert } from 'react-native';
import { ArrowLeft, User, Mic, Trash2, Edit3, Save, X } from 'lucide-react-native';
import { supabase } from '../lib/supabase';
import { SafeAreaView } from 'react-native-safe-area-context';
import { generateQuizFromNote } from '../lib/gemini';

export default function NoteViewScreen({ route, navigation }) {
  const [currentNote, setCurrentNote] = useState(route.params?.note);
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(currentNote?.title || '');
  const [editSubject, setEditSubject] = useState(currentNote?.subject || '');
  const [isSaving, setIsSaving] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  if (!currentNote) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <Text>Note not found.</Text>
      </View>
    );
  }

  const handleDelete = async () => {
    Alert.alert("Delete Note", "Are you sure you want to delete this note?", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: async () => {
          await supabase.from('notes').delete().eq('id', currentNote.id);
          navigation.goBack();
        }
      }
    ]);
  };

  const handleSaveEdit = async () => {
    if (!editTitle.trim() || editSubject.trim().length < 100) {
      Alert.alert("Error", "Title is required and Subject must be 100 chars.");
      return;
    }

    setIsSaving(true);
    const { error } = await supabase
      .from('notes')
      .update({ title: editTitle, subject: editSubject })
      .eq('id', currentNote.id);
    setIsSaving(false);

    if (error) {
      Alert.alert("Error", error.message);
    } else {
      setCurrentNote({ ...currentNote, title: editTitle, subject: editSubject });
      setIsEditing(false);
    }
  };

  const handleMakeQuiz = async () => {
    setIsGenerating(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      const questions = await generateQuizFromNote(currentNote.title, currentNote.subject);
      
      const { data, error } = await supabase.from('quizzes').insert([{
        note_id: currentNote.id,
        user_id: user.id,
        title: `Quiz: ${currentNote.title}`,
        questions: questions
      }]).select();

      if (error) throw error;
      
      // Navigate to the newly created quiz
      navigation.navigate('QuizSession', { quiz: data[0] });
    } catch (err) {
      console.error("Failed to generate quiz:", err);
      Alert.alert("Error", "Failed to generate quiz. Please check your API key.");
    }
    setIsGenerating(false);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.iconBtnBorder}>
          <ArrowLeft size={18} color="#0f172a" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>ARCHIVE</Text>
        <TouchableOpacity style={styles.profileBtn}>
          <User size={20} color="#475569" />
        </TouchableOpacity>
      </View>

      {isEditing ? (
        <TextInput
          style={styles.editTitleInput}
          value={editTitle}
          onChangeText={setEditTitle}
        />
      ) : (
        <Text style={styles.title}>{currentNote.title}</Text>
      )}

      <View style={styles.card}>
        {isEditing ? (
          <TextInput
            style={styles.editSubjectInput}
            value={editSubject}
            onChangeText={setEditSubject}
            multiline
          />
        ) : (
          <ScrollView style={{ flex: 1 }}>
            <Text style={styles.subjectText}>{currentNote.subject}</Text>
          </ScrollView>
        )}
        {!isEditing && (
          <View style={styles.micBtn}>
            <Mic size={20} color="#475569" />
          </View>
        )}
      </View>

      <View style={styles.bottomRow}>
        {isEditing ? (
          <>
            <TouchableOpacity style={styles.saveBtn} onPress={handleSaveEdit} disabled={isSaving}>
              <Save size={20} color="white" />
              <Text style={styles.saveBtnText}>{isSaving ? 'Saving...' : 'Save Changes'}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.cancelBtn} onPress={() => setIsEditing(false)}>
              <X size={20} color="#0f172a" />
            </TouchableOpacity>
          </>
        ) : (
          <>
            <TouchableOpacity style={styles.quizBtn} onPress={handleMakeQuiz} disabled={isGenerating}>
              <Text style={styles.quizBtnText}>{isGenerating ? 'Generating...' : 'Make a Quiz'}</Text>
            </TouchableOpacity>
            <View style={styles.actionRow}>
              <TouchableOpacity style={styles.editBtn} onPress={() => setIsEditing(true)}>
                <Edit3 size={20} color="#2563eb" />
              </TouchableOpacity>
              <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete}>
                <Trash2 size={20} color="#ef4444" />
              </TouchableOpacity>
            </View>
          </>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa', paddingHorizontal: 20 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginVertical: 20 },
  iconBtnBorder: { borderWidth: 1, borderColor: '#e2e8f0', borderRadius: 20, padding: 8 },
  profileBtn: { backgroundColor: '#e2e8f0', padding: 8, borderRadius: 20 },
  headerTitle: { fontSize: 18, fontWeight: '800', letterSpacing: 1, color: '#0f172a' },
  title: { fontSize: 20, fontWeight: '700', color: '#0f172a', marginBottom: 16, lineHeight: 28 },
  editTitleInput: { fontSize: 20, fontWeight: '700', color: '#0f172a', marginBottom: 16, padding: 12, backgroundColor: 'white', borderRadius: 8, borderWidth: 1, borderColor: '#e2e8f0' },
  card: { flex: 1, backgroundColor: 'white', borderRadius: 16, padding: 20, marginBottom: 24, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2 },
  subjectText: { fontSize: 15, lineHeight: 24, color: '#0f172a' },
  editSubjectInput: { flex: 1, fontSize: 15, lineHeight: 24, color: '#0f172a', textAlignVertical: 'top' },
  micBtn: { alignSelf: 'flex-end', backgroundColor: '#f1f5f9', padding: 10, borderRadius: 20, marginTop: 16 },
  bottomRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, gap: 12 },
  quizBtn: { flex: 1, backgroundColor: '#2563eb', padding: 16, borderRadius: 12, alignItems: 'center' },
  quizBtnText: { color: 'white', fontWeight: '600', fontSize: 15 },
  actionRow: { flexDirection: 'row', gap: 8 },
  editBtn: { backgroundColor: '#e0f2fe', padding: 12, borderRadius: 12 },
  deleteBtn: { backgroundColor: '#fee2e2', padding: 12, borderRadius: 12 },
  saveBtn: { flex: 1, flexDirection: 'row', backgroundColor: '#2563eb', padding: 16, borderRadius: 12, alignItems: 'center', justifyContent: 'center', gap: 8 },
  saveBtnText: { color: 'white', fontWeight: '600', fontSize: 15 },
  cancelBtn: { backgroundColor: '#f1f5f9', padding: 16, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
});
