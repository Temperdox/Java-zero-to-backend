export default {
  id: 3,
  imageAlt: 'A runner mid-stride on an oval running track, with faint copies of the same runner trailing behind along the lane to show earlier laps.',
  intro: `<p>This module covers loops, which repeat work without repeating code. It takes about 35 minutes. Afterward, you will be able to choose between <code>for</code>, <code>while</code> and <code>do-while</code>, walk through arrays, and control a loop with <code>break</code> and <code>continue</code>. You will build FizzBuzz and the logic of a number-guessing game.</p>`,
  outcomes: [
    'Write counting loops with for',
    'Repeat until a condition changes with while and do-while',
    'Loop over arrays and stop early with break',
  ],
  sections: [
    {
      h: 'Why loops exist',
      body: [
        `<p>Printing 100 lines with 100 statements would be slow to write and painful to change. A loop states the work once and how many times, or until when, to repeat it. Almost every useful program loops: over the rows of a file, the items in a cart, or the requests reaching a server.</p>`,
      ],
    },
    {
      h: 'for: when you know how many times',
      body: [
        `<p>A <code>for</code> loop has three parts: a starting value, a condition checked before every repetition, and an update that runs after every repetition.</p>`,
        { code: String.raw`for (int i = 1; i <= 5; i++) {
    System.out.println("Lap " + i);
}`, mode: 'stmt' },
        `<p>An <strong>array</strong> holds a fixed number of values of one type, numbered from 0. The enhanced for loop visits each element in order without managing an index.</p>`,
        { code: String.raw`int[] laps = {62, 59, 61};
int sum = 0;
for (int lap : laps) {
    sum += lap;
}
System.out.println("Average lap: " + (sum / (double) laps.length));
System.out.println("First lap: " + laps[0]);`, mode: 'stmt' },
      ],
    },
    {
      h: 'while and do-while: repeat until something changes',
      body: [
        `<p>A <code>while</code> loop repeats as long as its condition is true, and checks the condition before each pass, so it may run zero times. A <code>do-while</code> loop checks after each pass, so it always runs at least once, which suits "ask, then decide whether to ask again".</p>`,
        { code: String.raw`int balance = 1000;
int years = 0;
while (balance < 2000) {
    balance += balance * 7 / 100;
    years++;
}
System.out.println("Doubled after " + years + " years");

int attempts = 0;
do {
    attempts++;
} while (attempts < 3);
System.out.println("Attempts: " + attempts);`, mode: 'stmt' },
        `<p>Every loop needs a way to end. If the condition can never become false, the program runs forever. If that happens here, the page offers a button that restarts Java.</p>`,
      ],
    },
    {
      h: 'break and continue',
      body: [
        `<p><code>break</code> leaves the loop immediately; <code>continue</code> skips to the next pass. Use them to stop searching once you have found what you need, or to skip values that do not apply.</p>`,
        { code: String.raw`int[] codes = {4, 9, 15, 22};
for (int code : codes) {
    if (code % 2 != 0) {
        continue;            // skip odd codes
    }
    System.out.println("First even code: " + code);
    break;                   // stop after the first match
}`, mode: 'stmt' },
        { deeper: `<p>Inside a method, <code>return</code> ends the loop and the method together, which is often clearer than <code>break</code> followed by a separate return. Building text in a loop with <code>+</code> creates a new String each time; for large outputs, <code>StringBuilder</code> avoids that cost.</p>` },
      ],
    },
  ],
  tasks: [
    {
      id: 'fizzbuzz',
      title: 'Exercise 1: FizzBuzz',
      brief: `<p>FizzBuzz is a classic exercise used in many technical interviews. Complete <code>line(int n)</code>: return "FizzBuzz" when n is divisible by both 3 and 5, "Fizz" when divisible by 3, "Buzz" when divisible by 5, and otherwise the number as text. Then complete <code>upTo(int n)</code>, which returns the lines for 1 to n joined by <code>"\\n"</code>, with no line break after the last line. Use a <code>for</code> loop in <code>upTo</code>: you know exactly how many lines there are.</p>`,
      files: ['FizzBuzz.java'],
      provided: [],
      test: 'FizzBuzzTests',
      run: 'FizzBuzz',
      requires: [
        { id: 'uses-for', method: 'upTo', pattern: String.raw`\bfor\s*\(`, msg: 'Build the lines in upTo with a for loop that counts from 1 to n.' },
      ],
      checks: {
        'uses-for': 'upTo counts with a for loop',
        'plain-number': 'Numbers that are not multiples of 3 or 5 stay numbers',
        'fizz': 'Multiples of 3 become "Fizz"',
        'buzz': 'Multiples of 5 become "Buzz"',
        'fizzbuzz': 'Multiples of 15 become "FizzBuzz"',
        'up-to': 'upTo joins lines with line breaks',
        'up-to-one': 'upTo(1) has no trailing line break',
      },
      hints: [
        'n % 3 == 0 is true when n divides evenly by 3. Check the "both" case before the single cases.',
        'String.valueOf(n) turns a number into text. In upTo, add "\\n" before every line except the first.',
        'In upTo: String result = ""; for (int i = 1; i <= n; i++) { if (i > 1) result = result + "\\n"; result = result + line(i); } return result;',
      ],
    },
    {
      id: 'guess',
      title: 'Exercise 2: number-guessing logic',
      brief: `<p>A guessing game needs two pieces of logic. Complete <code>feedback(secret, guess)</code>, which returns "Too low", "Too high" or "Correct". Then complete two counting methods, one for each kind of loop in this module:</p><ul><li><code>guessesNeeded(secret, guesses)</code>: walk through the guesses with a <code>for</code> loop and return how many it took to reach the secret, including the correct guess. <strong>Stop the loop with <code>break</code></strong> as soon as the secret is found. If no guess matches, return -1.</li><li><code>halvingGuesses(secret, max)</code>: a smart player always guesses the middle of the numbers still possible, from 1 to <code>max</code>. Guess <code>(low + high) / 2</code>; if it is too low, set <code>low = guess + 1</code>; if it is too high, set <code>high = guess - 1</code>; stop when it is correct. Return how many guesses it took: <code>halvingGuesses(42, 100)</code> is 7. <strong>Use a <code>while</code> or <code>do-while</code> loop</strong>, because nobody knows the number of guesses in advance.</li></ul>`,
      files: ['GuessingGame.java'],
      provided: [],
      test: 'GuessTests',
      run: 'GuessingGame',
      requires: [
        { id: 'uses-break', method: 'guessesNeeded', pattern: String.raw`\bfor\s*\([\s\S]*\bbreak\s*;`, msg: 'Stop the loop in guessesNeeded with break as soon as the secret is found.' },
        { id: 'uses-while', method: 'halvingGuesses', pattern: String.raw`\bwhile\s*\(`, msg: 'Repeat the guesses in halvingGuesses with a while or do-while loop.' },
      ],
      checks: {
        'uses-break': 'guessesNeeded stops its loop with break',
        'uses-while': 'halvingGuesses repeats with while or do-while',
        'feedback': 'feedback says "Too low", "Too high" or "Correct"',
        'needed-basic': 'Counts four guesses to reach 42',
        'needed-first': 'A correct first guess counts as 1',
        'needed-stops': 'Stops counting at the first correct guess',
        'needed-never': 'Returns -1 when the secret is never guessed',
        'halving': 'halvingGuesses counts 7 guesses for 42 in 1 to 100',
        'halving-edges': 'halvingGuesses handles the smallest and largest secrets',
      },
      hints: [
        'guessesNeeded: keep a counter that goes up for every guess, and a boolean found. halvingGuesses: keep low, high and a counter, and loop until the guess equals the secret.',
        'After break, the loop is over, so check found to choose between the counter and -1. In halvingGuesses, a do-while fits well: you always make at least one guess.',
        'for (int guess : guesses) { count++; if (guess == secret) { found = true; break; } } if (!found) { return -1; } return count;  and  do { guess = (low + high) / 2; count++; if (guess < secret) low = guess + 1; else if (guess > secret) high = guess - 1; } while (guess != secret);',
      ],
    },
  ],
  quiz: [
    {
      q: 'How many times does the body of for (int i = 0; i < 5; i++) run?',
      options: [
        { t: '4', why: 'Not quite. Count the values: 0, 1, 2, 3, 4.' },
        { t: '5', why: 'Correct. i takes the values 0 through 4.' },
        { t: '6', why: 'Not quite. The loop stops when i reaches 5, before running the body.' },
      ],
      answer: 1,
    },
    {
      q: 'Which loop always runs its body at least once?',
      options: [
        { t: 'for', why: 'Not quite. A for loop checks its condition first and can run zero times.' },
        { t: 'while', why: 'Not quite. A while loop checks its condition first.' },
        { t: 'do-while', why: 'Correct. It checks the condition after each pass.' },
      ],
      answer: 2,
    },
    {
      q: 'What does continue do inside a loop?',
      options: [
        { t: 'Skips the rest of this pass and moves to the next one', why: 'Correct.' },
        { t: 'Leaves the loop completely', why: 'Not quite. That is break.' },
        { t: 'Restarts the loop from the first value', why: 'Not quite. The loop carries on from where it was.' },
      ],
      answer: 0,
    },
    {
      q: 'An array is declared as int[] scores = {7, 3, 9}. What is scores[1]?',
      options: [
        { t: '7', why: 'Not quite. Array positions start at 0, so 7 is scores[0].' },
        { t: '3', why: 'Correct. Positions are 0, 1 and 2.' },
        { t: '9', why: 'Not quite. 9 is at position 2.' },
      ],
      answer: 1,
    },
  ],
};
