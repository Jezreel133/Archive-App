import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { RotateCcw, Home as HomeIcon } from 'lucide-react-native';
import { supabase } from '../lib/supabase';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';

export default function QuizResultsScreen({ route, navigation }) {
  const { id } = route.params;
  const [quizHistory, setQuizHistory] = useState(null);
  const [quiz, setQuiz] = useState(route.params?.quiz);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchResults();
  }, [id]);

  const fetchResults = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return navigation.replace('Login');

    const historyRes = await supabase
      .from('quiz_history')
      .select('*')
      .eq('quiz_id', id)
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(1);

    if (historyRes.data && historyRes.data.length > 0) {
      setQuizHistory(historyRes.data[0]);
    }

    if (!quiz) {
      const quizRes = await supabase.from('quizzes').select('*').eq('id', id).single();
      if (quizRes.data) setQuiz(quizRes.data);
    }
    
    setLoading(false);
  };

  if (loading) return <SafeAreaView style={styles.container}><Text style={{marginTop: 20}}>Loading results...</Text></SafeAreaView>;
  if (!quizHistory || !quiz) return <SafeAreaView style={styles.container}><Text style={{marginTop: 20}}>Results not found.</Text></SafeAreaView>;

  const score = quizHistory.score;
  const total = quizHistory.total_questions;
  const percentage = Math.round((score / total) * 100);
  
  const questions = quiz.questions || [];
  const userAnswers = quizHistory.answers || {};

  // Simple SVG Circle calculation
  const radius = 50;
  const strokeWidth = 12;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>RESULTS</Text>
      </View>

      <ScrollView style={styles.scrollArea} contentContainerStyle={{ paddingBottom: 40 }}>
        
        {/* Score Display */}
        <View style={styles.scoreSection}>
          <View style={styles.circleContainer}>
            <Svg height="120" width="120" viewBox="0 0 120 120">
              <Circle cx="60" cy="60" r={radius} stroke="#e2e8f0" strokeWidth={strokeWidth} fill="transparent" />
              <Circle
                cx="60" cy="60" r={radius} stroke="#0ea5e9" strokeWidth={strokeWidth} fill="transparent"
                strokeDasharray={circumference} strokeDashoffset={strokeDashoffset}
                strokeLinecap="round" rotation="-90" origin="60, 60"
              />
            </Svg>
            <View style={styles.scoreTextContainer}>
              <Text style={styles.scoreNumber}>{score}<Text style={styles.scoreTotal}>/{total}</Text></Text>
              <Text style={styles.scorePercent}>{percentage}%</Text>
            </View>
          </View>

          <View style={styles.scoreLabels}>
            <Text style={styles.scoreHeadline}>{percentage >= 70 ? 'Great job!' : 'Good try!'}</Text>
            <Text style={styles.scoreSubline}>You scored {score} out of{"\n"}{total} correct.</Text>
          </View>
        </View>

        <Text style={styles.historyTitle}>Question History</Text>

        <View style={styles.historyList}>
          {questions.map((q, idx) => {
            const userAnswer = userAnswers[idx];
            const isCorrect = userAnswer && userAnswer.toLowerCase() === q.correctAnswer.toLowerCase();
            
            return (
              <View key={idx} style={styles.historyCard}>
                <View style={styles.historyRow}>
                  <Text style={styles.questionNum}>Q{idx + 1}:</Text>
                  <Text style={styles.questionText}>{q.questionText}</Text>
                </View>
                
                <View style={styles.answerBlock}>
                  <View style={[styles.statusBadge, isCorrect ? styles.statusBadgeCorrect : styles.statusBadgeIncorrect]}>
                    <Text style={styles.statusBadgeText}>{isCorrect ? 'Correct ✓' : 'Incorrect ✕'}</Text>
                  </View>
                  <Text style={styles.userAnswerText}><Text style={{fontWeight: '700'}}>Your Answer:</Text> {userAnswer || 'No answer'}</Text>
                  {!isCorrect && (
                    <Text style={[styles.userAnswerText, { color: '#ef4444', marginTop: 4 }]}><Text style={{fontWeight: '700'}}>Correct Answer:</Text> {q.correctAnswer}</Text>
                  )}
                </View>
              </View>
            );
          })}
        </View>

        <View style={styles.actionButtons}>
          <TouchableOpacity style={styles.retryBtn} onPress={() => navigation.navigate('QuizSession', { quiz })}>
            <RotateCcw size={16} color="white" />
            <Text style={styles.retryBtnText}>Retry Quiz</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.homeBtn} onPress={() => navigation.navigate('MainTabs')}>
            <HomeIcon size={16} color="#2563eb" />
            <Text style={styles.homeBtnText}>Return Home</Text>
          </TouchableOpacity>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc', paddingHorizontal: 20 },
  header: { alignItems: 'center', marginVertical: 20 },
  headerTitle: { fontSize: 14, fontWeight: '700', letterSpacing: 1, color: '#0f172a' },
  scrollArea: { flex: 1 },
  scoreSection: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 24, marginBottom: 40 },
  circleContainer: { width: 120, height: 120, justifyContent: 'center', alignItems: 'center', position: 'relative' },
  scoreTextContainer: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
  scoreNumber: { fontSize: 24, fontWeight: '800', color: '#0f172a' },
  scoreTotal: { fontSize: 14, color: '#64748b' },
  scorePercent: { fontSize: 12, fontWeight: '600', color: '#64748b' },
  scoreLabels: { justifyContent: 'center' },
  scoreHeadline: { fontSize: 20, fontWeight: '700', color: '#0f172a', marginBottom: 4 },
  scoreSubline: { fontSize: 13, color: '#64748b', lineHeight: 20 },
  historyTitle: { fontSize: 18, fontWeight: '700', color: '#0f172a', marginBottom: 16 },
  historyList: { gap: 12 },
  historyCard: { backgroundColor: 'white', padding: 16, borderRadius: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2 },
  historyRow: { flexDirection: 'row', gap: 12, marginBottom: 12 },
  questionNum: { fontSize: 13, fontWeight: '700', color: '#0f172a', width: 28 },
  questionText: { flex: 1, fontSize: 13, color: '#0f172a', lineHeight: 20 },
  answerBlock: { paddingLeft: 40 },
  statusBadge: { alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12, marginBottom: 8 },
  statusBadgeCorrect: { backgroundColor: '#22c55e' },
  statusBadgeIncorrect: { backgroundColor: '#ef4444' },
  statusBadgeText: { color: 'white', fontSize: 11, fontWeight: '700' },
  userAnswerText: { fontSize: 12, color: '#64748b' },
  actionButtons: { flexDirection: 'row', gap: 12, marginTop: 32 },
  retryBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: '#2563eb', padding: 16, borderRadius: 12 },
  retryBtnText: { color: 'white', fontSize: 15, fontWeight: '700' },
  homeBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: '#eff6ff', padding: 16, borderRadius: 12 },
  homeBtnText: { color: '#2563eb', fontSize: 15, fontWeight: '700' }
});
