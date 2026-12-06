"use server";
import { createClient } from "@/lib/supabase/server";
const UUID = /^[0-9a-f-]{36}$/i;
export type AnswerResult = { is_correct: boolean; correct_option: string; explanation: string | null; points: number };

export async function startAttempt(quizId: string): Promise<{ attemptId: string | null; error?: string }> {
  if (!UUID.test(quizId)) return { attemptId: null, error: "รหัสไม่ถูกต้อง" };
  const sb = await createClient();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return { attemptId: null };           // guests play without saved history
  const { data, error } = await sb.rpc("solo_start", { p_quiz: quizId });
  return error ? { attemptId: null, error: error.message } : { attemptId: data as string };
}
export async function submitAnswer(questionId: string, optionId: string | null, attemptId: string | null): Promise<{ result: AnswerResult } | { error: string }> {
  if (!UUID.test(questionId) || (optionId && !UUID.test(optionId)) || (attemptId && !UUID.test(attemptId))) return { error: "ข้อมูลไม่ถูกต้อง" };
  const sb = await createClient();
  const { data, error } = await sb.rpc("solo_answer", { p_question: questionId, p_option: optionId, p_attempt: attemptId });
  return error ? { error: error.message } : { result: data as AnswerResult };
}
export async function finishAttempt(attemptId: string): Promise<{ score: number; correct_count: number; total: number } | { error: string }> {
  if (!UUID.test(attemptId)) return { error: "ข้อมูลไม่ถูกต้อง" };
  const sb = await createClient();
  const { data, error } = await sb.rpc("solo_finish", { p_attempt: attemptId });
  return error ? { error: error.message } : (data as { score: number; correct_count: number; total: number });
}
