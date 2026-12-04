export default {
  id: 6,
  imageAlt: 'A long winding road beside a direct bridge that reaches the same destination.',
  intro: `<p>This module covers concise Java: the ternary operator, switch expressions and local type inference with <code>var</code>. It takes about 20 minutes. Afterward, you will be able to express simple decisions in a single expression and decide when shorter code is clearer and when it is not. You will rewrite your Module 2 code without a single <code>if</code> statement.</p>`,
  outcomes: [
    'Write conditional expressions with the ternary operator',
    'Use switch expressions with arrow labels',
    'Use var where the type is obvious from the right-hand side',
  ],
  sections: [
    {
      h: 'Why concise code matters',
      body: [
        `<p>Code is read far more often than it is written. When a decision only chooses between values, a full <code>if</code> block spreads one idea over several lines. Expressions that produce a value directly are shorter and leave less room for mistakes, such as forgetting to assign a variable in one branch.</p>`,
      ],
    },
    {
      h: 'The ternary operator',
      body: [
        `<p><code>condition ? valueIfTrue : valueIfFalse</code> produces one of two values. Ternaries can be chained for a short list of ranges, formatted one per line so each rule stays readable.</p>`,
        { code: String.raw`int items = 3;
String label = items == 1 ? "item" : "items";
System.out.println(items + " " + label);

int speed = 72;
String band = speed > 100 ? "fast"
        : speed > 50 ? "moderate"
        : "slow";
System.out.println(band);`, mode: 'stmt' },
      ],
    },
    {
      h: 'switch expressions',
      body: [
        `<p>A switch expression uses <code>-&gt;</code> labels, never falls through, can list several values per case, and produces a value. The compiler also checks that every possible input is handled, which <code>default</code> covers for strings.</p>`,
        { code: String.raw`String size = "M";
int price = switch (size) {
    case "S" -> 3;
    case "M", "L" -> 4;
    default -> 5;
};
System.out.println(price);`, mode: 'stmt' },
      ],
    },
    {
      h: 'var',
      body: [
        `<p>Since Java 10, <code>var</code> lets the compiler infer a local variable's type from the value on the right. The type is still fixed at compile time; <code>var</code> only saves writing it twice. Use it when the type is obvious, as in <code>var names = new ArrayList&lt;String&gt;();</code>, and write the type out when it helps the reader.</p>`,
        { code: String.raw`var total = 0.0;          // double
var city = "Lagos";       // String
total += 12.5;
System.out.println(city + ": " + total);`, mode: 'stmt' },
        { deeper: `<p>Chaining more than three or four ternaries hurts readability; a switch expression or a small method is usually clearer. Since Java 21, switch also supports pattern matching on types and records, for example <code>case Circle c -&gt; ...</code>.</p>` },
      ],
    },
  ],
  tasks: [
    {
      id: 'concise',
      title: 'Exercise: refactor Module 2 to be shorter',
      brief: `<p>Rewrite your Module 2 logic in <code>ConciseCode</code> <strong>without any if statements</strong>. Use the ternary operator for <code>letterGrade</code> and <code>parity</code>, a switch expression for <code>dayType</code>, and <code>var</code>, a ternary and a switch expression for <code>ticketPrice</code>. The behavior must match Module 2 exactly.</p>`,
      files: ['ConciseCode.java'],
      provided: [],
      test: 'HiddenTests',
      run: 'ConciseCode',
      noIf: true,
      requires: [
        { id: 'ternary-grade', method: 'letterGrade', pattern: String.raw`\?[\s\S]*:`, msg: 'Write letterGrade as a chain of ternaries: condition ? value : next condition ? value : ...' },
        { id: 'ternary-parity', method: 'parity', pattern: String.raw`\?[\s\S]*:`, msg: 'Write parity with a ternary: n % 2 == 0 ? "even" : "odd".' },
        { id: 'switch-day', method: 'dayType', pattern: String.raw`\bswitch\s*\([\s\S]*->`, msg: 'Write dayType with a switch expression using arrow labels: case "SATURDAY", "SUNDAY" -> "Weekend";' },
        { id: 'ticket-tools', method: 'ticketPrice', pattern: String.raw`^(?=[\s\S]*\bvar\s+\w+\s*=)(?=[\s\S]*\?[\s\S]*:)(?=[\s\S]*\bswitch\s*\([\s\S]*->)`, msg: 'In ticketPrice, declare a local variable with var, choose the base price with a ternary, and the day adjustment with a switch expression.' },
      ],
      checks: {
        'ternary-grade': 'letterGrade uses the ternary operator',
        'ternary-parity': 'parity uses the ternary operator',
        'switch-day': 'dayType uses a switch expression with arrows',
        'ticket-tools': 'ticketPrice uses var, a ternary and a switch expression',
        'no-if': 'The code contains no if statements',
        'grade': 'letterGrade matches Module 2, including Invalid',
        'day-type': 'dayType sorts weekends, weekdays and unknown days',
        'parity': 'parity handles zero and negative numbers',
        'ticket': 'ticketPrice matches Module 2',
      },
      hints: [
        'A chain of ternaries reads top to bottom like an else if chain: a ? x : b ? y : z.',
        'For parity, n % 2 == 0 works for negative numbers too. For ticketPrice, compute var base with a ternary chain and var adjustment with a switch expression, then add them.',
        'dayType: return switch (day) { case "SATURDAY", "SUNDAY" -> "Weekend"; case "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY" -> "Weekday"; default -> "Unknown"; };',
      ],
    },
  ],
  quiz: [
    {
      q: 'What does int fee = member ? 0 : 5; do when member is false?',
      options: [
        { t: 'Sets fee to 0', why: 'Not quite. 0 is the value when the condition is true.' },
        { t: 'Sets fee to 5', why: 'Correct.' },
        { t: 'Does not compile, because a ternary needs an if', why: 'Not quite. The ternary is a complete expression on its own.' },
      ],
      answer: 1,
    },
    {
      q: 'How does a switch expression with -> labels differ from a classic switch statement?',
      options: [
        { t: 'It never falls through and can produce a value', why: 'Correct.' },
        { t: 'It only works with numbers', why: 'Not quite. It works with strings, enums and more.' },
        { t: 'It requires break after every case', why: 'Not quite. Arrow labels do not need break.' },
      ],
      answer: 0,
    },
    {
      q: 'After var count = 10;, what is the type of count?',
      options: [
        { t: 'It has no type until the program runs', why: 'Not quite. The compiler fixes the type at compile time.' },
        { t: 'Object', why: 'Not quite. The type comes from the value on the right.' },
        { t: 'int', why: 'Correct. var infers int from the literal 10, and it stays int.' },
      ],
      answer: 2,
    },
    {
      q: 'When is a full if statement still the better choice?',
      options: [
        { t: 'Never; ternaries are always better', why: 'Not quite. Concise is only better when it is also clear.' },
        { t: 'When each branch performs several actions rather than choosing a value', why: 'Correct. Ternaries choose values; statements perform actions.' },
        { t: 'When the condition uses &&', why: 'Not quite. Ternaries can use any boolean condition.' },
      ],
      answer: 1,
    },
  ],
};
