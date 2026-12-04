export default {
  id: 4,
  imageAlt: 'A tidy workbench with a row of specialized hand tools, each designed for one job.',
  intro: `<p>This module covers methods: named, reusable blocks of code with inputs and an output. It takes about 30 minutes. Afterward, you will be able to write methods with parameters and return values, reuse them from other methods, and overload one name for different inputs. You will build a small math utility class.</p>`,
  outcomes: [
    'Declare methods with parameters and return types',
    'Call one method from another to avoid repeating logic',
    'Overload a method name for different parameter lists',
  ],
  sections: [
    {
      h: 'Why methods exist',
      body: [
        `<p>As programs grow, the same steps appear in many places. Copying them means fixing every copy when the rules change. A <strong>method</strong> gives a set of steps a name, so you write it once, test it once and call it wherever it is needed. Good method names also make code read like a description of what it does.</p>`,
      ],
    },
    {
      h: 'Parameters and return values',
      body: [
        `<p>A method declaration states its return type, its name and its parameters. <code>void</code> means it returns nothing. <code>return</code> sends a value back to the caller and ends the method.</p>`,
        { code: String.raw`public class Shipping {
    // Two parameters in, one double out.
    static double shippingCost(double weightKg, boolean express) {
        double cost = 4.0 + weightKg * 1.5;
        if (express) {
            cost = cost * 2;
        }
        return cost;
    }

    static void printLabel(String name, double cost) {
        System.out.println(name + ": " + cost);
    }

    public static void main(String[] args) {
        printLabel("Parcel for Hana", shippingCost(2.0, false));
        printLabel("Parcel for Diego", shippingCost(1.0, true));
    }
}`, mode: 'file', file: 'Shipping.java' },
        `<p>Parameters are copies of the values passed in. Changing a parameter inside the method does not change the caller's variable. Variables declared inside a method exist only while it runs; this is called their <strong>scope</strong>.</p>`,
      ],
    },
    {
      h: 'Overloading',
      body: [
        `<p>Several methods can share one name if their parameter lists differ in number or type. The compiler picks the version that matches the arguments. Overloading keeps related operations under one memorable name, as the Java library does with <code>Math.max</code>, which works for <code>int</code>, <code>long</code>, <code>float</code> and <code>double</code>.</p>`,
        { code: String.raw`public class Greeter {
    static String greet(String name) {
        return "Welcome, " + name + ".";
    }

    static String greet(String name, int visits) {
        return "Welcome back, " + name + ". Visit number " + visits + ".";
    }

    public static void main(String[] args) {
        System.out.println(greet("Tariq"));
        System.out.println(greet("Tariq", 3));
    }
}`, mode: 'file', file: 'Greeter.java' },
        { deeper: `<p>The return type alone cannot distinguish overloads, because a call such as <code>greet("Tariq");</code> may ignore the result. The keyword <code>static</code> means the method belongs to the class rather than to an object; Module 5 introduces methods that belong to objects.</p>` },
      ],
    },
  ],
  tasks: [
    {
      id: 'mathutils',
      title: 'Exercise: a math utility class',
      brief: `<p>Complete every method in <code>MathUtils</code>:</p><ul><li><code>max(int, int)</code>, then the overloads <code>max(int, int, int)</code> (reuse the two-argument version) and <code>max(double, double)</code>.</li><li><code>isPrime(n)</code>: true for prime numbers; anything below 2 is not prime.</li><li><code>clamp(value, min, max)</code>: keep the value inside the range.</li><li><code>average(values)</code>: the mean of an array, or 0.0 when it is empty.</li></ul>`,
      files: ['MathUtils.java'],
      provided: [],
      test: 'HiddenTests',
      run: 'MathUtils',
      requires: [
        { id: 'reuses-max', method: 'max', params: 3, pattern: String.raw`(^|[^.\w])max\s*\(`, msg: 'Have max(int, int, int) call your max(int, int), for example max(max(a, b), c), instead of comparing all three again.' },
      ],
      checks: {
        'reuses-max': 'max(a, b, c) reuses max(a, b)',
        'max-two': 'max of two whole numbers',
        'max-three': 'max of three whole numbers',
        'max-double': 'max of two decimals',
        'prime': 'isPrime recognizes primes and non-primes',
        'prime-small': 'Numbers below 2 are not prime',
        'clamp': 'clamp keeps values in range',
        'average': 'average handles normal and empty arrays',
      },
      hints: [
        'max(a, b, c) can be written as max(max(a, b), c). For isPrime, try dividing n by every number from 2 upward.',
        'In isPrime, return false as soon as n % i == 0. You only need to test i while i * i <= n. In average, divide by values.length as a double so the decimal part is kept.',
        'isPrime: if (n < 2) return false; for (int i = 2; i * i <= n; i++) { if (n % i == 0) return false; } return true; average: add up the values in a double sum, then return sum / values.length (after returning 0.0 for an empty array).',
      ],
    },
  ],
  quiz: [
    {
      q: 'What does the return type void mean?',
      options: [
        { t: 'The method returns nothing', why: 'Correct.' },
        { t: 'The method returns an empty String', why: 'Not quite. An empty String is a value; void means no value at all.' },
        { t: 'The method cannot have parameters', why: 'Not quite. void says nothing about parameters.' },
      ],
      answer: 0,
    },
    {
      q: 'Which pair of methods is a valid overload?',
      options: [
        { t: 'int size(String s) and double size(String s)', why: 'Not quite. Only the return types differ, which is not allowed.' },
        { t: 'int size(String s) and int size(String s, int extra)', why: 'Correct. The parameter lists differ.' },
        { t: 'int size(String s) and int size(String text)', why: 'Not quite. Parameter names do not count; the types are identical.' },
      ],
      answer: 1,
    },
    {
      q: 'A method sets its int parameter to 0. What happens to the caller\'s variable?',
      options: [
        { t: 'It also becomes 0', why: 'Not quite. Java passes a copy of the value.' },
        { t: 'It causes a compile error', why: 'Not quite. Assigning to a parameter is allowed.' },
        { t: 'It keeps its original value', why: 'Correct. The method changed only its own copy.' },
      ],
      answer: 2,
    },
    {
      q: 'Why prefer calling max(max(a, b), c) over writing a new comparison?',
      options: [
        { t: 'It runs much faster', why: 'Not quite. The speed is about the same.' },
        { t: 'The logic lives in one tested place, so a fix applies everywhere', why: 'Correct. Reuse is the main reason methods exist.' },
        { t: 'Java requires methods to call each other', why: 'Not quite. It is a design choice, not a rule.' },
      ],
      answer: 1,
    },
  ],
};
