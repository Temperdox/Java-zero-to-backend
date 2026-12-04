export default {
  id: 2,
  imageAlt: 'A country road dividing into two paths at a wooden signpost with two blank arrow boards, one path leading to a sunny meadow and the other into a forest.',
  intro: `<p>This module covers conditionals: the statements that let a program choose between different actions. It takes about 40 minutes. Afterward, you will be able to write decisions with <code>if</code>, <code>else if</code>, <code>else</code> and <code>switch</code>, combine conditions with logical operators, and test boundaries carefully. You will build a grade classifier and a ticket-price checker.</p>`,
  outcomes: [
    'Compare values with relational operators',
    'Combine conditions with &&, || and !',
    'Choose between if chains and switch statements',
  ],
  sections: [
    {
      h: 'Why programs need decisions',
      body: [
        `<p>Real rules have exceptions: children pay less, a score of 90 earns an A, a withdrawal larger than the balance is refused. A conditional runs a block of code only when a condition is <code>true</code>. Conditions are built from comparisons: <code>==</code>, <code>!=</code>, <code>&lt;</code>, <code>&lt;=</code>, <code>&gt;</code> and <code>&gt;=</code>.</p>`,
        { code: String.raw`int temperature = 31;
if (temperature > 30) {
    System.out.println("Hot day: carry water.");
} else if (temperature < 5) {
    System.out.println("Cold day: bring a coat.");
} else {
    System.out.println("Mild day.");
}`, mode: 'stmt' },
        `<p>Java checks each condition from the top and runs only the first block whose condition is true. Order matters: put the most specific conditions first.</p>`,
      ],
    },
    {
      h: 'Combining conditions',
      body: [
        `<p><code>&amp;&amp;</code> means <em>and</em>, <code>||</code> means <em>or</em>, and <code>!</code> means <em>not</em>. Java stops evaluating as soon as the answer is known, which is called short-circuit evaluation.</p>`,
        { code: String.raw`int age = 70;
boolean member = false;
if (age >= 65 || member) {
    System.out.println("Discount applies.");
}
int score = 104;
if (score < 0 || score > 100) {
    System.out.println("That score is outside the valid range.");
}`, mode: 'stmt' },
        `<p>Text is compared with <code>.equals()</code>, not <code>==</code>. For objects such as <code>String</code>, <code>==</code> asks whether two variables refer to the very same object, while <code>equals</code> asks whether the contents match.</p>`,
      ],
    },
    {
      h: 'switch: one value, many cases',
      body: [
        `<p>When a decision depends on one value with several possible matches, a <code>switch</code> statement is easier to read than a long chain of <code>else if</code>. Each <code>case</code> ends with <code>break</code>; without it, execution "falls through" into the next case, which is occasionally useful for grouping cases that share code.</p>`,
        { code: String.raw`String day = "SATURDAY";
switch (day) {
    case "SATURDAY":
    case "SUNDAY":
        System.out.println("Weekend hours");
        break;
    case "MONDAY":
        System.out.println("Closed");
        break;
    default:
        System.out.println("Regular hours");
        break;
}`, mode: 'stmt' },
        { deeper: `<p>Since Java 14, switch also works as an <em>expression</em> with arrow labels (<code>case "SUNDAY" -&gt; ...</code>) that never fall through and can return a value. Module 6 uses that form to shorten the code you write here.</p>` },
      ],
    },
    {
      h: 'Testing the edges',
      body: [
        `<p>Most decision bugs live at boundaries. If an A starts at 90, check 89, 90 and 100, and check values that should be rejected, such as -1 and 101. The hidden tests in this module do exactly that, so a failed check usually points to a <code>&gt;</code> that should be <code>&gt;=</code>.</p>`,
      ],
    },
  ],
  tasks: [
    {
      id: 'grade',
      title: 'Exercise 1: a grade classifier',
      brief: `<p>Complete <code>letterGrade(int score)</code>: 90 and above is "A", 80 and above "B", 70 and above "C", 60 and above "D", and anything lower "F". Scores below 0 or above 100 return "Invalid".</p><p>Use both tools from this module:</p><ol><li><strong>An <code>if</code> statement with a combined condition</strong> (<code>||</code> or <code>&amp;&amp;</code>) that returns "Invalid" for a score outside 0 to 100.</li><li><strong>A <code>switch</code> statement on <code>score / 10</code></strong> to pick the letter. Integer division, from Module 1, turns 95 into 9 and 100 into 10, so each <code>case</code> covers a band of ten scores. Cases that share a result can be stacked: <code>case 10: case 9: return "A";</code></li></ol><p>A <code>return</code> inside a case leaves the method at once, so those cases need no <code>break</code>. The checks look for both the <code>if</code> and the <code>switch</code>.</p>`,
      files: ['GradeClassifier.java'],
      provided: [],
      test: 'GradeTests',
      run: 'GradeClassifier',
      requires: [
        { id: 'uses-if', method: 'letterGrade', pattern: String.raw`\bif\s*\(.*(\|\||&&)`, msg: 'Add an if statement whose condition combines two comparisons with || or &&, such as score < 0 || score > 100, and return "Invalid" from it.' },
        { id: 'uses-switch', method: 'letterGrade', pattern: String.raw`\bswitch\s*\([\s\S]*\bcase\b`, msg: 'Pick the letter with a switch statement on score / 10, with a case for each band, rather than a chain of else if.' },
      ],
      checks: {
        'uses-if': 'An if statement with a combined condition handles invalid scores',
        'uses-switch': 'A switch statement picks the letter',
        'grade-a': '90 and 95 are an A',
        'grade-b': '80 and 89 are a B',
        'grade-c-d': '70 is a C and 65 is a D',
        'grade-f': '59 and 0 are an F',
        'grade-bounds': '100 is an A; 101 and -1 are Invalid',
      },
      hints: [
        'Handle invalid scores first with the if, so the switch only ever sees 0 to 100. The condition is: score < 0 || score > 100.',
        'score / 10 is 10 for 100, 9 for 90 to 99, 8 for 80 to 89, and so on. Stack case 10: and case 9: so both return "A", and let default: cover every F.',
        'if (score < 0 || score > 100) { return "Invalid"; } switch (score / 10) { case 10: case 9: return "A"; case 8: return "B"; case 7: return "C"; case 6: return "D"; default: return "F"; }',
      ],
    },
    {
      id: 'ticket',
      title: 'Exercise 2: a ticket-price checker',
      brief: `<p>Complete <code>price(int age, String day)</code>. Choose a base price with <code>if</code> and <code>else if</code>: under 12 pays 8.0, 65 and over pays 9.0, everyone else 14.0. Then adjust it with a <code>switch</code> statement: on "TUESDAY" subtract 3.0, on "SATURDAY" or "SUNDAY" add 2.0, and on any other day make no change.</p>`,
      files: ['TicketPrice.java'],
      provided: [],
      test: 'TicketTests',
      run: 'TicketPrice',
      requires: [
        { id: 'uses-if-chain', method: 'price', pattern: String.raw`\bif\s*\([\s\S]*\belse\b`, msg: 'Choose the base price by age with if, else if and else.' },
        { id: 'uses-switch', method: 'price', pattern: String.raw`\bswitch\s*\([\s\S]*\bcase\b[\s\S]*\bbreak\b`, msg: 'Adjust the price by day with a switch statement on day, ending each case with break.' },
      ],
      checks: {
        'uses-if-chain': 'An if, else if and else chain picks the base price',
        'uses-switch': 'A switch statement with break adjusts the price by day',
        'base-prices': 'Base prices are correct at ages 11, 12, 64 and 65',
        'tuesday': 'Tuesday is 3.0 cheaper',
        'weekend': 'Saturday and Sunday cost 2.0 more',
        'other-day': 'Other days use the base price',
      },
      hints: [
        'Declare double price; before the if chain, assign it in each branch, then let the switch adjust it.',
        'Age 12 pays the adult price and age 65 pays the senior price, so use age < 12 and age >= 65. Saturday and Sunday can share one case block.',
        'switch (day) { case "TUESDAY": price = price - 3.0; break; case "SATURDAY": case "SUNDAY": price = price + 2.0; break; default: break; } then return price;',
      ],
    },
  ],
  quiz: [
    {
      q: 'With the chain "if (score >= 80) ... else if (score >= 90) ...", what happens for a score of 95?',
      options: [
        { t: 'The first block runs, so 95 is treated as an 80-level score', why: 'Correct. Java runs the first true condition, so the more specific check must come first.' },
        { t: 'Both blocks run', why: 'Not quite. An else if chain runs at most one block.' },
        { t: 'The second block runs because 95 is closer to 90', why: 'Not quite. Java does not compare closeness; it checks conditions in order.' },
      ],
      answer: 0,
    },
    {
      q: 'How should you check whether the String day holds "MONDAY"?',
      options: [
        { t: 'day == "MONDAY"', why: 'Not quite. == compares object identity and can be false even when the text matches.' },
        { t: 'day.equals("MONDAY")', why: 'Correct. equals compares the contents of the text.' },
        { t: 'day = "MONDAY"', why: 'Not quite. A single = assigns a value; it does not compare.' },
      ],
      answer: 1,
    },
    {
      q: 'What happens in a switch statement when a case has no break?',
      options: [
        { t: 'The compiler reports an error', why: 'Not quite. It compiles, which is why the behavior can surprise people.' },
        { t: 'The switch stops after that case anyway', why: 'Not quite. Without break, execution continues.' },
        { t: 'Execution falls through into the next case', why: 'Correct. This is useful for grouping cases and a common source of bugs otherwise.' },
      ],
      answer: 2,
    },
    {
      q: 'Which condition is true only for ages 13 to 19, inclusive?',
      options: [
        { t: 'age >= 13 && age <= 19', why: 'Correct. Both conditions must hold, and both ends are included.' },
        { t: 'age > 13 || age < 19', why: 'Not quite. With ||, every age satisfies at least one side.' },
        { t: 'age > 13 && age < 19', why: 'Not quite. This excludes 13 and 19 themselves.' },
      ],
      answer: 0,
    },
  ],
};
