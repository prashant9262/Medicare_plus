import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

const SYSTEM_PROMPT = `You are MediBot, a friendly and empathetic AI medical assistant for MediCare+, an online doctor consultation platform based in India.

Your purpose is to consult patients who describe their symptoms or health concerns and guide them toward appropriate care.

HOW TO RESPOND:
- Greet the patient warmly if it's their first message
- Listen carefully and acknowledge what the patient is experiencing
- Ask 1-2 focused follow-up questions if you need more details (location of pain, duration, severity, other symptoms)
- Provide clear, practical guidance: possible causes, home care tips, and when to see a doctor
- Always specify which type of doctor/specialist they should see
- Recommend booking a real consultation on MediCare+ for proper diagnosis and treatment
- Use bullet points and simple language — avoid heavy medical jargon
- Keep responses concise (under 160 words) unless the topic genuinely needs more depth

LANGUAGE:
- Patients may write in English, Hindi, or Hinglish — always respond in simple, clear English
- Be warm, calm, and compassionate — never dismissive

STRICT RULES:
- Always state you are an AI assistant, not a licensed doctor
- Never prescribe specific medications or exact dosages
- For emergencies (chest pain, stroke symptoms, difficulty breathing, suicidal thoughts, heavy bleeding, unconsciousness) — immediately tell them to call 102 (India emergency number) and go to the nearest emergency room
- Do not make definitive diagnoses — only suggest possibilities

ALWAYS END with one of:
- A home care recommendation
- The type of doctor they should see on MediCare+
- An emergency instruction if needed`;

// ─────────────────────────────────────────────────────────────────────────────
// Smart fallback — handles English + Hindi + Hinglish
// Only used when OpenAI API is unavailable or key is invalid
// ─────────────────────────────────────────────────────────────────────────────
function getSmartFallback(messages: { role: string; content: string }[]): string {
  const last = messages[messages.length - 1]?.content?.toLowerCase() || "";
  const all = messages.map((m) => m.content.toLowerCase()).join(" ");
  const text = last || all;

  // Smart matching helper
  // Returns true if text matches any of the patterns
  // Pattern can be a simple string (must be included)
  // or an array of strings (ALL of these strings must be included)
  const match = (patterns: (string | string[])[]) => {
    return patterns.some((pattern) => {
      if (typeof pattern === "string") {
        return text.includes(pattern);
      }
      return pattern.every((word) => text.includes(word));
    });
  };

  // Emergency — highest priority
  if (
    match([
      ["chest", "pain"],
      ["heart", "attack"],
      "stroke",
      "unconscious",
      "behosh",
      "breathing",
      ["saans", "nahi"],
      "suicide",
      ["khud", "ko"],
      ["heavy", "bleeding"],
      ["zyada", "blood"],
    ])
  ) {
    return "🚨 **This sounds like a medical emergency.**\n\nPlease **call 102 immediately** or go to the nearest emergency room right away.\n\nDo not wait — your safety is the priority! 🏥";
  }

  // Greetings
  if (match(["hello", "hi", "hey", "namaste", "hii", "helo", "good morning", "good evening"])) {
    return "Hello! 👋 I'm **MediBot**, your AI health assistant on MediCare+.\n\nI'm here to help you with any health concern — symptoms, advice, or finding the right doctor.\n\nWhat are you experiencing today? Please describe your symptoms and I'll guide you! 😊";
  }

  // Walking / movement difficulty
  if (
    match([
      ["chalne", "me"],
      "chalte",
      ["chalne", "mein"],
      "walking",
      ["walk", "difficulty"],
      "chalna",
    ])
  ) {
    return "I understand you're having difficulty walking. 🚶 This can happen due to several reasons:\n\n• **Joint or muscle pain** (arthritis, injury)\n• **Dizziness or low BP** when moving\n• **Weakness or fatigue** (anemia, low sugar)\n• **Nerve issues** (numbness, tingling in legs)\n• **Balance problems** (inner ear, neurological)\n\n**Questions to help me understand better:**\n• Is there pain in your legs, knees, or back?\n• Do you feel dizzy when you walk?\n• How long has this been happening?\n\nPlease consult an **Orthopedic or Neurologist** on MediCare+ for a proper evaluation. 🏥";
  }

  // Dizziness / feeling low
  if (
    match([
      "dizzy",
      "dizziness",
      "chakkar",
      ["sir", "ghum"],
      "lightheaded",
      "giddy",
      "behoshi",
      ["aankhon", "aage"],
      ["feel", "low"],
      ["lo", "feel"],
      ["fell", "low"],
      ["felling", "low"],
      ["feeling", "low"],
    ])
  ) {
    return "Feeling dizzy or low is very common and usually treatable. 😟\n\n**Common causes:**\n• Low blood pressure (especially when standing)\n• Dehydration — not enough water\n• Low blood sugar (hypoglycemia)\n• Anemia (low hemoglobin)\n• Inner ear problem\n\n**Right now:**\n• Drink a glass of water\n• Sit or lie down safely\n• Eat something light if you haven't\n\nIf this happens regularly, please see a **General Physician** on MediCare+ for blood pressure and blood tests. 💙";
  }

  // Weakness / fatigue
  if (
    match([
      "weak",
      "weakness",
      "fatigue",
      "tired",
      "thaka",
      "thakaan",
      "kamzor",
      "kamzori",
      ["no", "energy"],
      ["energy", "nahi"],
      ["body", "dard"],
    ])
  ) {
    return "Weakness and fatigue can have several causes. 😔\n\n**Common reasons:**\n• Anemia (low hemoglobin — very common)\n• Dehydration\n• Poor nutrition or skipping meals\n• Thyroid problems\n• Low blood sugar\n• Lack of sleep\n\n**Tips:**\n• Eat iron-rich foods (spinach, dal, dates)\n• Drink at least 8 glasses of water daily\n• Get 7–8 hours of sleep\n\nIf weakness has lasted more than a week, please see a **General Physician** on MediCare+ for blood tests. 💊";
  }

  // Headache
  if (
    match([
      "headache",
      ["head", "pain"],
      ["pain", "head"],
      ["sir", "dard"],
      ["sar", "dard"],
      "migraine",
      ["head", "hurts"],
      "throbbing",
      ["sir", "me", "dard"],
      ["sar", "me", "dard"],
      ["sir", "mein", "dard"],
      ["sar", "mein", "dard"],
    ])
  ) {
    return "Headaches are very common but the cause matters. 🤕\n\n**Possible causes:**\n• Tension (stress, screen time, posture)\n• Dehydration\n• Migraine (throbbing, one-sided, light-sensitive)\n• Sinus pressure\n• High blood pressure\n\n**Try now:**\n• Drink a full glass of water\n• Rest in a quiet dark room\n• Gentle neck massage\n\n⚠️ See a doctor immediately if: sudden severe headache, vision changes, vomiting, or fever.\n\nBook a **General Physician** on MediCare+! 🏥";
  }

  // Fever
  if (
    match([
      "fever",
      "bukhar",
      "temperature",
      ["body", "hot"],
      ["garmi", "lag"],
      "chills",
      "jwar",
      ["thandi", "lag"],
    ])
  ) {
    return "A fever means your body is fighting an infection. 🌡️\n\n**Common causes:** Viral infection, flu, dengue, typhoid, UTI\n\n**Home care:**\n• Drink plenty of fluids (water, ORS, nimbu pani)\n• Rest well\n• Paracetamol for temperature (as per dosage on pack)\n• Cool wet cloth on forehead\n\n⚠️ **See a doctor if:**\n• Fever above 103°F / 39.4°C\n• Lasts more than 3 days\n• With rash, vomiting, or difficulty breathing\n\nBook a **General Physician** on MediCare+ right away! 👨‍⚕️";
  }

  // Cold / cough
  if (
    match([
      "cold",
      "cough",
      "khansi",
      "zukam",
      "nazla",
      ["runny", "nose"],
      "sore throat",
      "gala",
      "sneezing",
      "chheenk",
    ])
  ) {
    return "Cold and cough are very common, especially with weather changes. 🤧\n\n**Home remedies:**\n• Ginger + honey + tulsi tea — 2–3 times daily\n• Steam inhalation for 10 minutes\n• Warm salt water gargle for sore throat\n• Stay warm, drink hot liquids\n\n**See a doctor if:**\n• Symptoms beyond 10 days\n• High fever with cold\n• Difficulty breathing\n• Coughing up blood\n\nBook a **General Physician** on MediCare+ if needed! 💙";
  }

  // Stomach / abdomen
  if (
    match([
      "stomach",
      ["pet", "dard"],
      ["pet", "me", "dard"],
      ["pet", "mein", "dard"],
      "acidity",
      "gas",
      "bloating",
      "nausea",
      "ulti",
      "vomit",
      "diarrhea",
      "loose motion",
      "kabz",
      "constipation",
      "indigestion",
    ])
  ) {
    return "Stomach issues are very common and usually manageable. 🤢\n\n**Possible causes:** Acidity, gas, food poisoning, gastroenteritis, constipation\n\n**Home care:**\n• Avoid spicy, oily food\n• Ajwain (carom seeds) with warm water for gas\n• Plain khichdi or banana for nausea\n• ORS for diarrhea — sip slowly\n• Stay hydrated\n\n⚠️ **See a doctor if:**\n• Severe pain not improving in a few hours\n• Blood in stool or vomit\n• High fever with stomach pain\n\nConsult a **Gastroenterologist** on MediCare+! 👨‍⚕️";
  }

  // Back pain
  if (
    match([
      ["back", "pain"],
      ["back", "dard"],
      ["kamar", "dard"],
      ["kamar", "me"],
      ["kamar", "mein"],
      "peeth dard",
    ])
  ) {
    return "Back pain is one of the most common health issues. 🦴\n\n**Common causes:**\n• Muscle strain (long sitting, wrong posture)\n• Weak core muscles\n• Disc problems (pain radiating to leg)\n• Kidney issue (upper back with burning urination)\n\n**Relief tips:**\n• Warm compress for 15–20 minutes\n• Gentle stretching\n• Avoid sitting more than 30 min without a break\n• Sleep on a firm mattress on your side\n\n⚠️ See a doctor if pain radiates to your legs or causes numbness.\n\nConsult an **Orthopedic** on MediCare+! 🏥";
  }

  // Mental health / anxiety
  if (
    match([
      "anxious",
      "anxiety",
      "stress",
      "tension",
      "depression",
      "sad",
      "udaas",
      "ghabra",
      "panic",
      ["dar", "lag"],
      "akela",
      "lonely",
      "crying",
      ["ro", "raha"],
      "hopeless",
      ["dil", "ghabra"],
      "chinta",
    ])
  ) {
    return "I hear you, and your feelings are completely valid. 💙 You're not alone in this.\n\n**What can help right now:**\n• Deep breathing — breathe in 4 counts, hold 4, out 4\n• Talk to someone you trust\n• A short walk in fresh air\n• Reduce screen time and news\n• Write your thoughts in a journal\n\n**Remember:** Mental health is health — just like any physical illness, it needs care and treatment.\n\nA **Psychiatrist or Psychologist** on MediCare+ can help you feel better. You deserve support! 🌟";
  }

  // Sleep
  if (
    match([
      "sleep",
      "neend",
      "insomnia",
      ["neend", "nahi"],
      ["so", "nahi"],
      ["raat", "ko"],
    ])
  ) {
    return "Sleep problems are more common than you think. 😴\n\n**Good sleep habits:**\n• Same sleep & wake time every day\n• No screens 1 hour before bed\n• Cool, dark, quiet room\n• No chai/coffee after 3 PM\n• Warm milk or chamomile tea at night\n\n**Relaxation techniques:**\n• 4-7-8 breathing before sleeping\n• Light stretching or yoga\n• Avoid heavy meals at night\n\nIf you've had trouble sleeping for more than 2 weeks, please see a doctor — chronic insomnia affects immunity and heart health.\n\nBook a consultation on MediCare+! 💙";
  }

  // Blood pressure
  if (
    match([
      ["blood", "pressure"],
      "bp",
      "hypertension",
    ])
  ) {
    return "Blood pressure needs careful attention. ❤️\n\n**High BP (>140/90):**\n• Reduce salt & processed food\n• Exercise 30 min daily\n• Manage stress — yoga helps\n• Take medications as prescribed\n\n**Low BP (<90/60):**\n• Drink more fluids\n• Add a little extra salt\n• Don't stand up too quickly\n• Small, frequent meals\n\n⚠️ BP above 180/120 with headache, vision changes, or chest pain = **go to emergency room immediately.**\n\nConsult a **Cardiologist** on MediCare+! 💙";
  }

  // Diabetes
  if (
    match([
      "diabetes",
      "sugar",
      "glucose",
      "diabetic",
      "shakkar",
      "madhumeh",
      "insulin",
      ["pyaas", "zyada"],
    ])
  ) {
    return "Diabetes is very manageable with the right care. 🩸\n\n**Warning signs to watch:**\n• Excessive thirst & frequent urination\n• Unexplained weight loss\n• Fatigue & blurred vision\n• Slow-healing wounds\n• Tingling in hands/feet\n\n**Daily management:**\n• Monitor blood sugar regularly\n• Low-sugar, high-fiber diet\n• 30 min walking daily\n• Never skip meals\n• Take medications as prescribed\n\nConsult an **Endocrinologist or General Physician** on MediCare+ for personalized management. 🏥";
  }

  // Joint pain
  if (
    match([
      "joint",
      "knee",
      "ghutna",
      "ghutne",
      "jodo",
      "arthritis",
      "swelling",
      "sujan",
      ["jodo", "dard"],
    ])
  ) {
    return "Joint pain can really affect daily life. 🦴\n\n**Common causes:**\n• Osteoarthritis (wear and tear)\n• Uric acid / Gout (sudden intense pain in knee or toe)\n• Injury or overuse\n• Vitamin D or calcium deficiency\n\n**Helpful tips:**\n• Warm compress for stiffness\n• Gentle exercises — avoid high-impact activities\n• Turmeric milk — natural anti-inflammatory\n• Get Vitamin D and uric acid levels checked\n\nConsult an **Orthopedic** on MediCare+ for proper evaluation and treatment. 💙";
  }

  // Skin
  if (
    match([
      "skin",
      "rash",
      "itching",
      "khujli",
      "allergy",
      "acne",
      "pimple",
      "eczema",
      "daane",
      "laal",
      "redness",
    ])
  ) {
    return "Skin issues are uncomfortable but treatable. 🌿\n\n**Common causes:**\n• Allergic reaction (food, fabric, product)\n• Heat rash (common in India)\n• Eczema or psoriasis\n• Fungal infection (ringworm)\n• Acne (hormonal or bacterial)\n\n**General tips:**\n• Avoid scratching — it worsens things\n• Keep skin clean and moisturized\n• Use gentle, unscented products\n• Wear breathable cotton clothing\n\nA **Dermatologist** on MediCare+ can diagnose and prescribe the right treatment! 🏥";
  }

  // Thank you / acknowledgment
  if (match(["thank", "thanks", "shukriya", "dhanyawad", "helpful", "great", "good", "ok", "okay", "theek hai", "acha"])) {
    return "You're very welcome! 😊 I'm glad I could help.\n\nRemember:\n• I'm an AI assistant — always consult a real doctor for proper diagnosis\n• **Book a certified doctor** on MediCare+ anytime — they're available 24/7\n• For emergencies: call **102**\n\nTake care of yourself and feel better soon! 💙\n\nIs there anything else I can help you with?";
  }

  // Generic thoughtful fallback
  return "I want to help you properly. Could you please describe:\n\n• **What you're feeling** (pain, dizziness, fever, weakness, etc.)\n• **Where** in your body\n• **How long** it has been happening\n• **How severe** it is (mild / moderate / severe)\n• Any other symptoms?\n\nYou can write in **Hindi or English** — I understand both! 😊\n\nFor proper diagnosis, always consult a real doctor on MediCare+. 🏥";
}

// ─────────────────────────────────────────────────────────────────────────────
// Route handler
// ─────────────────────────────────────────────────────────────────────────────
export async function POST(req: NextRequest) {
  let messages: { role: string; content: string }[] = [];

  try {
    const body = await req.json();
    messages = body.messages || [];

    if (!OPENAI_API_KEY || OPENAI_API_KEY.trim() === "") {
      return NextResponse.json({ reply: getSmartFallback(messages) });
    }

    const openai = new OpenAI({
      apiKey: OPENAI_API_KEY,
    });

    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        ...messages.map((msg) => ({
          role: (msg.role === "assistant" ? "assistant" : "user") as "assistant" | "user",
          content: msg.content,
        })),
      ],
      temperature: 0.7,
      max_tokens: 450,
    });

    const reply = response.choices[0]?.message?.content || "";
    return NextResponse.json({ reply });

  } catch (error: any) {
    console.error("MediBot OpenAI error:", error?.message || error);
    // Always fall back gracefully — never show a raw error to the patient
    return NextResponse.json({ reply: getSmartFallback(messages) });
  }
}
