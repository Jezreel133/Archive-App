import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, FlatList, RefreshControl } from 'react-native';
import { User, ChevronRight, CheckCircle2 } from 'lucide-react-native';
import { supabase } from '../lib/supabase';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import ProfileSidebar from '../components/ProfileSidebar';

export default function QuizListScreen({ navigation }) {
  const [quizzes, setQuizzes] = useState([]);
  const [history, setHistory] = useState({});
  const [loading, setLoading] = useState(true);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  useFocusEffect(
    useCallback(() => {
      fetchQuizzes();
    }, [])
  );

  const fetchQuizzes = async () => {
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setLoading(false);
      return;
    }

    const quizRes = await supabase
      .from('quizzes')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    const historyRes = await supabase
      .from('quiz_history')
      .select('quiz_id, score, total_questions')
      .eq('user_id', user.id);

    if (quizRes.data) setQuizzes(quizRes.data);
    
    if (historyRes.data) {
      const historyMap = {};
      historyRes.data.forEach(h => {
        // Keep the highest score if multiple attempts
        if (!historyMap[h.quiz_id] || h.score > historyMap[h.quiz_id].score) {
          historyMap[h.quiz_id] = h;
        }
      });
      setHistory(historyMap);
    }
    setLoading(false);
  };

  const renderQuiz = ({ item }) => {
    const isCompleted = !!history[item.id];
    const completedScore = isCompleted ? history[item.id].score : 0;
    const totalQuestions = isCompleted ? history[item.id].total_questions : item.questions.length;
    const isPerfect = isCompleted && completedScore === totalQuestions;

    return (
      <TouchableOpacity 
        style={styles.quizItem}
        onPress={() => navigation.navigate(isCompleted ? 'QuizResults' : 'QuizSession', { quiz: item, id: item.id })}
      >
        <View style={styles.quizContent}>
          <Text style={styles.quizTitle} numberOfLines={1}>{item.title}</Text>
          <View style={styles.statusRow}>
            {isCompleted ? (
              <View style={[styles.badge, isPerfect ? styles.badgeSuccess : styles.badgeInfo]}>
                <CheckCircle2 size={12} color={isPerfect ? "#15803d" : "#0369a1"} style={{ marginRight: 4 }} />
                <Text style={[styles.badgeText, { color: isPerfect ? '#15803d' : '#0369a1' }]}>
                  {completedScore}/{totalQuestions}
                </Text>
              </View>
            ) : (
              <View style={styles.badgeNew}>
                <Text style={styles.badgeNewText}>New</Text>
              </View>
            )}
            <Text style={styles.questionCount}>{item.questions.length} questions</Text>
          </View>
        </View>
        <ChevronRight size={20} color="#94a3b8" />
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.profileBtn} onPress={() => setIsProfileOpen(true)}>
          <User size={20} color="#475569" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>QUIZZES</Text>
        <View style={{ width: 36 }} /> 
      </View>

      <Text style={styles.sectionTitle}>My AI Quizzes</Text>
      
      <FlatList
        data={quizzes}
        keyExtractor={item => item.id}
        renderItem={renderQuiz}
        contentContainerStyle={{ paddingBottom: 20 }}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={fetchQuizzes} />}
        ListEmptyComponent={
          !loading && (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>You haven't generated any quizzes yet.</Text>
              <Text style={styles.emptySubtext}>Create a note to auto-generate one!</Text>
            </View>
          )
        }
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
  sectionTitle: { fontSize: 24, fontWeight: '700', marginBottom: 20, color: '#0f172a' },
  quizItem: { backgroundColor: 'white', padding: 20, borderRadius: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2 },
  quizContent: { flex: 1, marginRight: 16 },
  quizTitle: { fontSize: 16, fontWeight: '700', color: '#0f172a', marginBottom: 8 },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  questionCount: { fontSize: 13, color: '#64748b', fontWeight: '500' },
  badge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 },
  badgeSuccess: { backgroundColor: '#dcfce7' },
  badgeInfo: { backgroundColor: '#e0f2fe' },
  badgeText: { fontSize: 12, fontWeight: '700' },
  badgeNew: { backgroundColor: '#fef08a', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 },
  badgeNewText: { fontSize: 12, fontWeight: '700', color: '#854d0e' },
  emptyState: { alignItems: 'center', justifyContent: 'center', marginTop: 60, padding: 20 },
  emptyText: { fontSize: 16, fontWeight: '600', color: '#64748b', marginBottom: 8, textAlign: 'center' },
  emptySubtext: { fontSize: 14, color: '#94a3b8', textAlign: 'center' }
});
