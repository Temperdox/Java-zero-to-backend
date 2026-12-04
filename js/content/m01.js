export default {
  id: 1,
  imageAlt: 'A row of labeled glass jars on a wooden shelf, each holding a different kind of object: marbles, a key, a ribbon, coins and a light bulb.',
  intro: `<p>This module covers variables, Java's basic data types, and the operators that combine them. It takes about 30 minutes. Afterward, you will be able to store values in named variables, choose a suitable type for each value, and calculate new values with arithmetic, which you will use to split a restaurant bill and print a receipt.</p>`,
  outcomes: [
    'Declare variables with int, double, boolean, char and String',
    'Use arithmetic operators and understand integer division',
    'Convert between types with casts',
  ],
  sections: [
    {
      h: 'Why variables exist',
      body: [
        `<p>A program needs to remember things: a price, a name, whether a door is locked. A <strong>variable</strong> is a named place in memory that holds one value. Giving values names lets you write code that works for any input, not only the numbers you thought of while writing it.</p>`,
        `<p>Java requires every variable to have a <strong>type</strong>, which states what kind of value it can hold. The compiler uses types to catch mistakes, such as adding a word to a number, before the program ever runs.</p>`,
        { code: String.raw`int people = 4;                 // whole numbers
double bill = 86.40;            // numbers with a decimal part
boolean paid = false;           // true or false
char initial = 'K';             // a single character, in single quotes
String place = "Riverside Cafe"; // text, in double quotes
System.out.println(place + " for " + people + ": " + bill + ", paid: " + paid);`, mode: 'stmt' },
      ],
    },
    {
      h: 'Operators',
      body: [
        `<p>Arithmetic uses <code>+</code>, <code>-</code>, <code>*</code>, <code>/</code> and <code>%</code> (the remainder after division). Multiplication and division happen before addition and subtraction, and parentheses change the order, as in mathematics.</p>`,
        `<p>One rule surprises many people: when both sides of <code>/</code> are whole numbers, Java performs <strong>integer division</strong> and discards the remainder. <code>7 / 2</code> is <code>3</code>. If either side is a <code>double</code>, the result is a <code>double</code>: <code>7 / 2.0</code> is <code>3.5</code>.</p>`,
        { code: String.raw`int slices = 7;
int friends = 2;
System.out.println(slices / friends);      // 3
System.out.println(slices % friends);      // 1 slice left over
System.out.println(slices / 2.0);          // 3.5
int total = 10;
total += 5;                                 // same as total = total + 5
total++;                                    // adds one
System.out.println(total);                  // 16`, mode: 'stmt' },
        `<p>The <code>+</code> operator also joins text. When either side is a <code>String</code>, Java converts the other side to text and concatenates them.</p>`,
        `<p>Java works left to right, so order matters. <code>"Total: " + 2 + 3</code> is <code>"Total: 23"</code>, because the text comes first. A <code>char</code> is a number underneath, so <code>'$' + 2.5</code> adds and gives <code>38.5</code>. Start with a <code>String</code>, or use parentheses, to say which you mean.</p>`,
      ],
    },
    {
      h: 'Converting between types',
      body: [
        `<p>Java converts automatically when no information can be lost, such as from <code>int</code> to <code>double</code>. Going the other way could lose the decimal part, so Java asks you to say so explicitly with a <strong>cast</strong>: the target type in parentheses.</p>`,
        { code: String.raw`double price = 38.99;
int dollars = (int) price;   // 38: the cast drops the decimal part, it does not round
long rounded = Math.round(price); // 39: rounding is a separate, deliberate step
System.out.println(dollars + " " + rounded);`, mode: 'stmt' },
        { deeper: `<p><code>double</code> stores binary fractions, so values such as 0.1 cannot be represented exactly, and <code>0.1 + 0.2</code> prints <code>0.30000000000000004</code>. That is why the exercise keeps money as whole cents in an <code>int</code>. Real financial systems store money as whole cents in a <code>long</code> or use <code>java.math.BigDecimal</code>.</p>` },
      ],
    },
  ],
  tasks: [
    {
      id: 'split',
      title: 'Exercise: split the bill',
      brief: `<p>Finish <code>receipt</code> in <code>BillSplitter</code>. It works out a shared restaurant bill and returns a one-line receipt. <strong>The receipt line is already written for you</strong> at the bottom of the method. Your job is to create the eight variables it uses, with one or more of each type from this module.</p><p><strong>Every amount of money is in cents, as a whole number.</strong> <code>billCents</code> of 8450 means $84.50. <strong>The tip is a percentage of the bill, not an amount of money:</strong> a <code>tipPercent</code> of 18 means 18 percent of the bill.</p><p>Create these variables above the receipt line, in this order, with exactly this type and name:</p><ol><li><code>int tipCents</code>: the bill times <code>tipPercent</code>, divided by 100 (whole cents)</li><li><code>int totalCents</code>: the bill plus the tip</li><li><code>int eachCents</code>: <code>totalCents</code> shared evenly by <code>people</code></li><li><code>int leftoverCents</code>: the cents left over after sharing</li><li><code>boolean evenSplit</code>: true when nothing is left over</li><li><code>double eachDollars</code>: <code>eachCents</code> in dollars</li><li><code>int dollarsEach</code>: <code>eachDollars</code> without the cents</li><li><code>char currency</code>: the dollar sign</li></ol><p>For <code>receipt("Ada", 8450, 18, 3)</code> the finished receipt reads:</p><p><code>Ada: bill 8450 + tip 1521 = 9971 cents. Each pays $33.23 (33 whole dollars), 2 cents left over, even split: false</code></p><p>Each part comes from one variable: 1521 is <code>tipCents</code>, 9971 is <code>totalCents</code>, $ is <code>currency</code>, 33.23 is <code>eachDollars</code> (made from <code>eachCents</code>), 33 is <code>dollarsEach</code>, 2 is <code>leftoverCents</code> and false is <code>evenSplit</code>.</p><p><strong>Expect errors at first.</strong> Until a variable exists, Java reports <code>cannot find symbol</code> for it when you press Run. Treat that list as your to-do list: it shrinks as you create each variable.</p><p><strong>You can use what is already in the file.</strong> The four parameters, <code>customer</code>, <code>billCents</code>, <code>tipPercent</code> and <code>people</code>, are variables you can read by name, and each variable you create can be used in the lines after it.</p>`,
      files: ['BillSplitter.java'],
      provided: [],
      test: 'HiddenTests',
      run: 'BillSplitter',
      prebuiltLine: true, // the receipt line is in the starter; the learner creates the variables it uses
      variables: [
        ['int', 'tipCents'], ['int', 'totalCents'], ['int', 'eachCents'], ['int', 'leftoverCents'],
        ['boolean', 'evenSplit'], ['double', 'eachDollars'], ['int', 'dollarsEach'], ['char', 'currency'],
      ],
      checks: {
        'declares-variables': 'All eight variables are created with the right type and name',
        'uses-variables': 'Every variable is used after it is created',
        'example': 'receipt("Ada", 8450, 18, 3) matches the example line',
        'even-split': 'A bill that shares evenly reports even split: true',
        'whole-cents': 'The tip keeps whole cents only (999 cents at 15 percent is 149)',
        'leftover': 'A bill that does not share evenly reports the leftover cents and false',
        'no-tip': 'A tipPercent of 0 adds nothing',
      },
      hints: [
        'Build each variable from the ones before it. For example, int totalCents = billCents + tipCents; and the remainder operator gives the leftover: int leftoverCents = totalCents % people;',
        'A comparison is already true or false, so boolean evenSplit = leftoverCents == 0; works. Divide by 100.0, not 100, for eachDollars, or Java performs integer division and drops the cents. A cast, (int) eachDollars, gives dollarsEach.',
        "A char goes in single quotes: char currency = '$'; and the tip keeps whole cents with integer division: int tipCents = billCents * tipPercent / 100; Then eachCents = totalCents / people; feeds eachDollars = eachCents / 100.0;",
      ],
    },
  ],
  quiz: [
    {
      q: 'You are splitting a bill stored in cents. What value does this line give tipCents? int tipCents = 999 * 15 / 100;',
      options: [
        { t: '149.85', why: 'Not quite. Every value is an int, so the result is an int: Java cannot store 149.85 in tipCents.' },
        { t: '149', why: 'Correct. 999 * 15 is 14985, and integer division by 100 drops the remainder. Keeping money in whole cents makes that drop deliberate.' },
        { t: '150', why: 'Not quite. Integer division does not round; it discards the remainder.' },
      ],
      answer: 1,
    },
    {
      q: 'leftoverCents holds what is left after sharing. Which line best records whether the bill split evenly?',
      options: [
        { t: 'String evenSplit = "yes";', why: 'Not quite. Text allows values such as "maybe", and it is not calculated from the bill at all.' },
        { t: 'int evenSplit = leftoverCents;', why: 'Not quite. The number hides the meaning: a reader has to know that 0 means yes.' },
        { t: 'boolean evenSplit = leftoverCents == 0;', why: 'Correct. A comparison is already true or false, so the boolean is calculated from your data and says exactly what it means.' },
      ],
      answer: 2,
    },
    {
      q: 'eachCents is 3323. You want eachDollars to be 33.23. Which line is right?',
      options: [
        { t: 'double eachDollars = eachCents / 100;', why: 'Not quite. Both sides are int, so Java divides first and gets 33, then stores 33.0. The cents are lost before the double sees them.' },
        { t: 'double eachDollars = eachCents / 100.0;', why: 'Correct. One double operand makes the whole division a double, so the cents survive.' },
        { t: 'int eachDollars = eachCents / 100.0;', why: 'Not quite. The result is a double, and Java will not narrow it into an int without a cast, so this does not compile.' },
      ],
      answer: 1,
    },
    {
      q: 'eachDollars is 33.99. A receipt shows the whole dollars each person owes. What does int dollarsEach = (int) eachDollars; store?',
      options: [
        { t: '33', why: 'Correct. A cast to int drops the decimal part; it does not round. Use Math.round when you mean rounding.' },
        { t: '34', why: 'Not quite. That would be rounding, which needs Math.round; a cast truncates.' },
        { t: 'It does not compile', why: 'Not quite. Narrowing from double to int is allowed when you write the cast.' },
      ],
      answer: 0,
    },
    {
      q: 'currency is the char \'$\' and eachDollars is 33.23. What happens with String line = currency + eachDollars + " each";?',
      options: [
        { t: 'line is "$33.23 each"', why: 'Not quite. Java works left to right, and neither of the first two values is a String yet.' },
        { t: 'line starts with a number, not a dollar sign', why: 'Correct. A char is a number underneath, so currency + eachDollars adds 36 (the code for $) to 33.23. Put text first, such as "" + currency + eachDollars, so + joins instead of adds.' },
        { t: 'It does not compile', why: 'Not quite. It compiles, which is what makes this mistake easy to miss.' },
      ],
      answer: 1,
    },
  ],
};
