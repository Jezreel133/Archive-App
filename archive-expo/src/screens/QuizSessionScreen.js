import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, TextInput, ScrollView, Alert } from 'react-native';
import { ArrowLeft } from 'lucide-react-native';
import { supabase } from '../lib/supabase';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function QuizSessionScreen({ route, navigation }) {
  const quiz = route.params?.quiz;
  const [currentQIdx, setCurrentQIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!quiz) {
      navigation.replace('QuizList');
    }
  }, [quiz]);

  if (!quiz) return null;

  const questions = quiz.questions || [];
  const currentQ = questions[currentQIdx];

  const handleSelectOption = (option) => {
    setAnswers(prev => ({ ...prev, [currentQIdx]: option }));
  };

  const handleTextAnswer = (text) => {
    setAnswers(prev => ({ ...prev, [currentQIdx]: text }));
  };

  const calculateScore = () => {
    let score = 0;
    questions.forEach((q, idx) => {
      const userAnswer = answers[idx] || '';
      if (userAnswer.toLowerCase() === q.correctAnswer.toLowerCase()) {
        score += 1;
      }
    });
    return score;
  };

  const handleSubmit = async () => {
    if (Object.keys(answers).length < questions.length) {
      Alert.alert("Incomplete", "Please answer all questions before submitting.");
      return;
    }

    setIsSubmitting(true);
    const score = calculateScore();
    const { data: { user } } = await supabase.auth.getUser();

    const { error } = await supabase.from('quiz_history').insert([{
      quiz_id: quiz.id,
      user_id: user.id,
      score: score,
      total_questions: questions.length,
      answers: answers
    }]);

    setIsSubmitting(false);

    if (error) {
      Alert.alert("Error saving results", error.message);
    } else {
      navigation.replace('QuizResults', { id: quiz.id, quiz });
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.iconBtnBorder}>
          <ArrowLeft size={18} color="#0f172a" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>QUIZ</Text>
        <View style={{ width: 36 }} /> 
      </View>

      <View style={styles.progressRow}>
        <Text style={styles.progressText}>Question {currentQIdx + 1} of {questions.length}</Text>
        <View style={styles.progressBarBg}>
          <View style={[styles.progressBarFill, { width: `${((currentQIdx + 1) / questions.length) * 100}%` }]} />
        </View>
      </View>

      <ScrollView style={styles.scrollArea} contentContainerStyle={{ paddingBottom: 40 }}>
        <View style={styles.card}>
          <Text style={styles.questionType}>
            {currentQ.type === 'multiple_choice' ? 'Multiple Choice' : 'Identification'}
          </Text>
          <Text style={styles.questionText}>{currentQ.questionText}</Text>

          {currentQ.type === 'multiple_choice' ? (
            <View style={styles.optionsContainer}>
              {currentQ.options.map((opt, i) => (
                <TouchableOpacity 
                  key={i} 
                  style={[
                    styles.optionBtn, 
                    answers[currentQIdx] === opt && styles.optionBtnSelected
                  ]}
                  onPress={() => handleSelectOption(opt)}
                >
                  <Text style={[
                    styles.optionText,
                    answers[currentQIdx] === opt && styles.optionTextSelected
                  ]}>{opt}</Text>
                </TouchableOpacity>
              ))}
            </View>
          ) : (
            <TextInput
              style={styles.textInput}
              placeholder="Type your answer here..."
              placeholderTextColor="#94a3b8"
              value={answers[currentQIdx] || ''}
              onChangeText={handleTextAnswer}
            />
          )}
        </View>

        <View style={styles.navButtonsRow}>
          <TouchableOpacity 
            style={[styles.navBtn, currentQIdx === 0 && styles.navBtnDisabled]} 
            onPress={() => setCurrentQIdx(prev => prev - 1)}
            disabled={currentQIdx === 0}
          >
            <Text style={[styles.navBtnText, currentQIdx === 0 && styles.navBtnTextDisabled]}>Previous</Text>
          </TouchableOpacity>

          {currentQIdx < questions.length - 1 ? (
            <TouchableOpacity 
              style={[styles.navBtnPrimary, !answers[currentQIdx] && styles.navBtnDisabled]} 
              onPress={() => setCurrentQIdx(prev => prev + 1)}
              disabled={!answers[currentQIdx]}
            >
              <Text style={styles.navBtnPrimaryText}>Next</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity 
              style={[styles.submitBtn, !answers[currentQIdx] && styles.navBtnDisabled]} 
              onPress={handleSubmit}
              disabled={!answers[currentQIdx] || isSubmitting}
            >
              <Text style={styles.navBtnPrimaryText}>{isSubmitting ? 'Submitting...' : 'Submit'}</Text>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa', paddingHorizontal: 20 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginVertical: 20 },
  iconBtnBorder: { borderWidth: 1, borderColor: '#e2e8f0', borderRadius: 20, padding: 8 },
  headerTitle: { fontSize: 18, fontWeight: '800', letterSpacing: 1, color: '#0f172a' },
  progressRow: { marginBottom: 24 },
  progressText: { fontSize: 14, fontWeight: '600', color: '#475569', marginBottom: 12 },
  progressBarBg: { height: 8, backgroundColor: '#e2e8f0', borderRadius: 4, overflow: 'hidden' },
  progressBarFill: { height: '100%', backgroundColor: '#2563eb', borderRadius: 4 },
  scrollArea: { flex: 1 },
  card: { backgroundColor: 'white', padding: 24, borderRadius: 16, marginBottom: 24, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2 },
  questionType: { fontSize: 12, fontWeight: '700', color: '#2563eb', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 12 },
  questionText: { fontSize: 18, fontWeight: '700', color: '#0f172a', lineHeight: 28, marginBottom: 24 },
  optionsContainer: { gap: 12 },
  optionBtn: { padding: 16, borderRadius: 12, borderWidth: 2, borderColor: '#e2e8f0', backgroundColor: 'white' },
  optionBtnSelected: { borderColor: '#2563eb', backgroundColor: '#eff6ff' },
  optionText: { fontSize: 15, fontWeight: '600', color: '#475569' },
  optionTextSelected: { color: '#2563eb' },
  textInput: { borderWidth: 2, borderColor: '#e2e8f0', borderRadius: 12, padding: 16, fontSize: 16, color: '#0f172a', backgroundColor: 'white' },
  navButtonsRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 16 },
  navBtn: { flex: 1, padding: 16, borderRadius: 12, alignItems: 'center', backgroundColor: '#e2e8f0' },
  navBtnDisabled: { opacity: 0.5 },
  navBtnText: { fontSize: 15, fontWeight: '700', color: '#475569' },
  navBtnTextDisabled: { color: '#94a3b8' },
  navBtnPrimary: { flex: 1, padding: 16, borderRadius: 12, alignItems: 'center', backgroundColor: '#2563eb' },
  submitBtn: { flex: 1, padding: 16, borderRadius: 12, alignItems: 'center', backgroundColor: '#16a34a' },
  navBtnPrimaryText: { fontSize: 15, fontWeight: '700', color: 'white' }
});
