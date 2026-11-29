export const quiz = [
  { q: "Which practice best protects an account from password guessing?", a: ["Use your birthday", "Enable multi-factor authentication", "Reuse a long password", "Share passwords with a friend"], correct: 1, explain: "MFA adds another verification factor beyond the password." },
  { q: "What does HTTPS primarily provide?", a: ["Faster downloads", "Encrypted communication with the website", "Unlimited storage", "Virus removal"], correct: 1, explain: "HTTPS uses TLS to protect data in transit and authenticate the server." },
  { q: "Which one is a social engineering attack?", a: ["Phishing email", "Disk defragmentation", "Code compilation", "Data compression"], correct: 0, explain: "Phishing tricks people into revealing information or taking unsafe actions." },
  { q: "What is the binary representation of decimal 5?", a: ["101", "110", "111", "100"], correct: 0, explain: "4 + 1 = 5, represented as 101 in base two." },
  { q: "Which structure follows LIFO order?", a: ["Queue", "Tree", "Stack", "Graph"], correct: 2, explain: "A stack removes the most recently added item first." }
];
export const missions = [
  { title: "The Binary Crypt", prompt: "Decode this binary message: 01000011 01010011", answer: "CS", hint: "Convert each 8-bit group to an ASCII character.", points: 100 },
  { title: "Phantom Phishing", prompt: "A message says: “Your account expires in 10 minutes. Click this unknown link and enter your password.” What is the threat?", answer: "phishing", hint: "It uses urgency and a suspicious link to steal credentials.", points: 150 },
  { title: "The Firewall Gate", prompt: "A network filter allows trusted traffic and blocks unauthorized traffic. Name this security control.", answer: "firewall", hint: "It is named after a barrier that slows or stops fire.", points: 150 }
];

export function normalizeAnswer(answer: string) {
  return answer.trim().toLowerCase().replace(/[^a-z0-9]/g, "");
}
