import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, FlatList, Alert } from 'react-native';
import { User, Mic, Plus, ChevronRight, Square } from 'lucide-react-native';
import { supabase } from '../lib/supabase';
import { SafeAreaView } from 'react-native-safe-area-context';
import { generateQuizFromNote } from '../lib/gemini';
import ProfileSidebar from '../components/ProfileSidebar';
import { Audio } from 'expo-av';
import * as FileSystem from 'expo-file-system/legacy';

export default function LandingScreen({ navigation }) {
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('');
  const [notes, setNotes] = useState([]);
  const [isSaving, setIsSaving] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [recording, setRecording] = useState(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [recordingTarget, setRecordingTarget] = useState(null); // 'title' or 'subject'
  const subjectInputRef = React.useRef(null);

  const startRecording = async (target) => {
    try {
      const permission = await Audio.requestPermissionsAsync();
      if (permission.status !== 'granted') {
        Alert.alert('Permission Denied', 'Please grant microphone permissions to dictate notes.');
        return;
      }

      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      const { recording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );
      
      setRecordingTarget(target);
      setRecording(recording);
      setIsRecording(true);
    } catch (err) {
      console.error('Failed to start recording', err);
      Alert.alert('Error', 'Failed to start recording');
    }
  };

  const stopRecording = async () => {
    if (!recording) return;

    try {
      setIsRecording(false);
      setIsTranscribing(true);
      await recording.stopAndUnloadAsync();
      
      const uri = recording.getURI();
      setRecording(null);

      // Send to Supabase Edge Function using multipart upload
      const response = await FileSystem.uploadAsync(
        `${process.env.EXPO_PUBLIC_SUPABASE_URL}/functions/v1/transcribe-audio`,
        uri,
        {
          httpMethod: 'POST',
          uploadType: FileSystem.FileSystemUploadType.MULTIPART,
          fieldName: 'audio',
          headers: {
            Authorization: `Bearer ${process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY}`,
          },
        }
      );

      if (response.status !== 200) {
        let errorMsg = response.body;
        try {
          const parsed = JSON.parse(response.body);
          if (parsed.error) errorMsg = parsed.error;
        } catch (e) {}
        console.error("Transcription error:", errorMsg);
        Alert.alert("Transcription Failed", errorMsg);
      } else {
        const data = JSON.parse(response.body);
        if (data && data.text) {
          if (recordingTarget === 'title') {
             setTitle((prev) => prev + (prev.length > 0 ? ' ' : '') + data.text);
          } else {
             setSubject((prev) => prev + (prev.length > 0 ? ' ' : '') + data.text);
          }
        }
      }
      
    } catch (err) {
      console.error('Failed to stop/transcribe', err);
      Alert.alert('Error', 'Failed to transcribe audio');
    } finally {
      setIsTranscribing(false);
      setRecordingTarget(null);
    }
  };

  const toggleRecording = (target) => {
    if (isRecording && recordingTarget === target) {
      stopRecording();
    } else if (!isRecording) {
      startRecording(target);
    }
  };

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
        <TouchableOpacity style={styles.profileBtn} onPress={() => setIsProfileOpen(true)}>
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
          {isTranscribing && recordingTarget === 'title' ? (
            <Text style={{ fontSize: 11, color: '#94a3b8', marginRight: 8 }}>Transcribing...</Text>
          ) : null}
          <TouchableOpacity onPress={() => toggleRecording('title')} disabled={isTranscribing && recordingTarget !== 'title'}>
            {isRecording && recordingTarget === 'title' ? (
              <Square size={20} color="#ef4444" fill="#ef4444" />
            ) : (
              <Mic size={20} color={title.length > 0 && !isTranscribing ? "#2563eb" : "#94a3b8"} />
            )}
          </TouchableOpacity>
        </View>
        <View style={styles.divider} />
        <View style={styles.subjectGroup}>
          <TextInput
            ref={subjectInputRef}
            style={styles.inputSubject}
            placeholder="Subject here"
            placeholderTextColor="#cbd5e1"
            multiline
            value={subject}
            onChangeText={setSubject}
          />
          <View style={styles.subjectBottomRow}>
            <Text style={{ fontSize: 11, color: subject.length >= 100 ? '#22c55e' : '#94a3b8' }}>
              {isTranscribing && recordingTarget === 'subject' ? 'Transcribing...' : `${subject.length}/100`}
            </Text>
            <TouchableOpacity onPress={() => toggleRecording('subject')} disabled={isTranscribing && recordingTarget !== 'subject'}>
              {isRecording && recordingTarget === 'subject' ? (
                <Square size={20} color="#ef4444" fill="#ef4444" />
              ) : (
                <Mic size={20} color={isTranscribing && recordingTarget === 'subject' ? "#cbd5e1" : "#94a3b8"} />
              )}
            </TouchableOpacity>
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

      <ProfileSidebar 
        visible={isProfileOpen} 
        onClose={() => setIsProfileOpen(false)} 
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
