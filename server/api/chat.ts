import { Router } from 'express';
import { getNextCattellQuestion } from '../utils/cattell';
import { coreDB } from '../db/core';

export const chatRouter = Router();

// Concept: In an AI chat, we evaluate the user's message.
// If it fits the context of a pending Cattell question, we inject the question.
chatRouter.post("/message", async (req, res) => {
    const { userId, message, lang = 'en' } = req.body;
    const actualUserId = userId || 'anonymous';
    
    // In a real application, we would use an LLM (like Gemini) here to:
    // 1. Evaluate the user's input `message`
    // 2. Fetch up to 5 pending Cattell questions
    // 3. Decide if the context naturally allows asking one of those 5 questions.
    // 4. Generate a conversation response that smoothly transitions into the question.

    const userLogs = await coreDB.getCattellLogs(actualUserId);
    const nextQuestion = getNextCattellQuestion(userLogs, lang);

    const isFa = lang.startsWith('fa') || /[\u0600-\u06FF]/.test(message);

    // Simulated contextual AI response logic
    let aiResponse = "";
    let injectedQuestion = null;

    // Simulate roughly a 30% chance for the AI to find a "suitable context" to ask a question
    const timeToAsk = Math.random() < 0.3;

    if (timeToAsk && nextQuestion) {
        if (isFa) {
            aiResponse = `کاملاً متوجهم چی می‌گی. این حرفت من رو کنجکاو کرد تا بیشتر درباره شخصیتت بدونم. نظر تو در مورد این چیه؟`;
        } else {
            aiResponse = `I completely understand where you're coming from. It actually makes me curious about your personality. What do you think about this?`;
        }
        injectedQuestion = nextQuestion;
    } else {
         if (isFa) {
            aiResponse = `چه جالب! دوست داری بیشتر در این باره صحبت کنیم؟`;
         } else {
            aiResponse = `That's fascinating! Care to tell me more about it?`;
         }
    }

    res.json({
        response: aiResponse,
        question: injectedQuestion // The UI would render this as a quick-reply or selection box inline
    });
});
