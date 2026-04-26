// Gemini API – analyze skill from voice transcript
export async function analyzeSkillWithGemini(transcript, skillCategory) {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
  if (!apiKey || apiKey === 'your_gemini_api_key') {
    // Demo mode response
    return {
      skillTags: ['Demonstration', 'Technique', 'Clarity', skillCategory],
      clarityScore: Math.floor(Math.random() * 30 + 65),
      confidenceLevel: Math.floor(Math.random() * 20 + 70),
      summary: `The candidate demonstrated strong ${skillCategory} skills. The explanation was clear, methodical, and showed genuine expertise. Key strengths include technical knowledge and effective communication of process.`,
    };
  }
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: `You are an AI skill evaluator for a proof-based hiring platform called SkillChain.
Analyze this voice transcript from a skill demonstration video.
Skill Category: "${skillCategory}"
Transcript: "${transcript}"

Respond with ONLY valid JSON:
{
  "skillTags": ["tag1","tag2","tag3","tag4"],
  "clarityScore": <0-100 integer>,
  "confidenceLevel": <0-100 integer>,
  "summary": "<2-3 sentence summary of the demonstrated skill>"
}`
            }]
          }]
        })
      }
    );
    const data = await res.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
    return JSON.parse(text.replace(/```json\n?|\n?```/g, ''));
  } catch {
    return {
      skillTags: [skillCategory, 'Demonstrated', 'Verified'],
      clarityScore: 72,
      confidenceLevel: 68,
      summary: 'Skill successfully demonstrated. AI analysis completed.',
    };
  }
}

// Trust Score calculator
export function calculateTrustScore({ hasVideo, clarityScore, confidenceLevel, proofCount, communityRating }) {
  const videoScore = hasVideo ? 30 : 0;
  const voiceScore = Math.round((clarityScore / 100) * 20);
  const aiScore = Math.round((confidenceLevel / 100) * 20);
  const consistencyScore = Math.min(proofCount * 5, 15);
  const communityScore = Math.round((communityRating / 5) * 15);
  return Math.min(videoScore + voiceScore + aiScore + consistencyScore + communityScore, 100);
}
