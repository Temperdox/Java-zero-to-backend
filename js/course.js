// Course map: the order, levels and timing follow the course plan exactly.
// Module content (lessons, exercises, quizzes) lives in js/content/mNN.js.

export const COURSE = {
  id: 'java-zero-to-backend',
  title: 'Java: Zero to Backend',
  version: '1.0.0',
  passMark: 70,
  // Weighting for the final grade.
  weights: { modules: 0.6, capstone: 0.4 },
  // Inside a module: exercises count for 70 percent, the quiz for 30 percent.
  moduleWeights: { tasks: 0.7, quiz: 0.3 },
  // Points removed from an exercise for the 1st, 2nd and 3rd hint. Each hint costs more than the last.
  hintCosts: [10, 15, 25],
  // Points removed from the capstone for each hint, in the order they are opened.
  capstoneHintCosts: [3, 4, 5, 6, 7, 8, 9, 10],
  capstoneSubmissions: 3,
  // Replace these when the media are ready. Leave null to show the placeholders.
  media: {
    introVideo: null,          // e.g. 'media/meet-java.mp4'
    introCaptions: null,       // e.g. 'media/meet-java.en.vtt'
    introTranscript: null,     // e.g. 'media/meet-java-transcript.html'
    capstoneDeck: null,        // e.g. 'media/capstone-briefing.pdf' (optional full deck, opens in a new tab)
    // Slides shown inside the capstone briefing (Step 1). Export each slide as an image (PNG, JPG or WebP,
    // 16:9, about 1600x900) into media/, then list them here in order. "text" is read aloud by screen
    // readers and shown under "Slide text", so put everything the slide says in it.
    capstoneSlides: [
      // { src: 'media/capstone-slide-1.webp', title: 'What you will build', text: 'TaskBoard is a small to-do app...' },
      // { src: 'media/capstone-slide-2.webp', title: 'Project requirements', text: 'Your API must...' },
    ],
  },
};

export const LEVELS = ['Beginner', 'Intermediate', 'Expert', 'Capstone'];

export const MODULES = [
  { id: 0, level: 'Beginner', minutes: 15, title: 'Welcome: how Java and the JVM run your code', short: 'Welcome', image: '00-hero', build: 'Watch the intro video, then run and edit Hello World' },
  { id: 1, level: 'Beginner', minutes: 30, title: 'Variables, types, and operators', short: 'Variables', image: '01-variables', build: 'A bill splitter' },
  { id: 2, level: 'Beginner', minutes: 40, title: 'Conditionals: if, else if, switch', short: 'Conditionals', image: '02-conditionals', build: 'A grade classifier and a ticket-price checker' },
  { id: 3, level: 'Beginner', minutes: 35, title: 'Loops: for, while, do-while, break and continue', short: 'Loops', image: '03-loops', build: 'FizzBuzz, then a number-guessing game' },
  { id: 4, level: 'Beginner', minutes: 30, title: 'Methods: parameters, return values, overloading', short: 'Methods', image: '04-methods', build: 'A small math utility class' },
  { id: 5, level: 'Intermediate', minutes: 40, title: 'Classes and objects: fields, constructors, encapsulation', short: 'Classes and objects', image: '05-classes-objects', build: 'A BankAccount class with rules' },
  { id: 6, level: 'Intermediate', minutes: 20, title: 'Ternary operators and concise code (switch expressions, var)', short: 'Concise code', image: '06-ternary-concise', build: 'Refactor Module 2 code to be shorter' },
  { id: 7, level: 'Intermediate', minutes: 30, title: 'Collections and generics: List, Map, Set', short: 'Collections', image: '07-collections', build: 'A contact book' },
  { id: 8, level: 'Intermediate', minutes: 20, title: 'Exceptions and input validation', short: 'Exceptions', image: '08-exceptions', build: 'Make the BankAccount reject bad input' },
  { id: 9, level: 'Intermediate', minutes: 25, title: 'Interfaces, inheritance, and polymorphism', short: 'Interfaces', image: '09-interfaces-polymorphism', build: 'A Shape hierarchy with area()' },
  { id: 10, level: 'Expert', minutes: 35, title: 'Design patterns: factory and builder', short: 'Factory and builder', image: '10-factory-builder', build: 'A NotificationFactory and a User.Builder' },
  { id: 11, level: 'Expert', minutes: 35, title: 'Building APIs: requests, routes, JSON, status codes', short: 'APIs', image: '11-apis', build: 'A router that answers GET and POST' },
  { id: 12, level: 'Expert', minutes: 40, title: 'Security: password hashing, encryption, and JWT', short: 'Security', image: '12-security', build: 'Sign and verify a JWT by hand with HMAC-SHA256' },
  { id: 13, level: 'Capstone', minutes: 60, title: 'Capstone: build the backend for a simulated app', short: 'Capstone', image: '14-capstone', build: 'The TaskBoard backend, graded by hidden tests', capstone: true },
];

export const TOTAL_MINUTES = MODULES.reduce((sum, m) => sum + m.minutes, 0);

export function moduleUrl(id) {
  return id === 13 ? 'capstone.html' : `module.html?m=${id}`;
}

export function pad(id) {
  return String(id).padStart(2, '0');
}

export async function loadContent(id) {
  const mod = await import(`./content/m${pad(id)}.js`);
  return mod.default;
}
