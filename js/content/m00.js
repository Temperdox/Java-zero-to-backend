export default {
  id: 0,
  imageAlt: 'A learner working at a laptop beside a cup of coffee in soft morning light, with abstract code shapes floating above the screen.',
  intro: `<p>This welcome module introduces Java and the Java Virtual Machine. It covers what happens between the moment you press Run and the moment your program prints its first line. It takes about 15 minutes. Afterward, you will be able to explain how Java source code becomes a running program, and you will have edited and run your first Java program in this page.</p>`,
  outcomes: [
    'Describe the path from source code to bytecode to a running program',
    'Explain why the same Java program runs on many kinds of computers',
    'Run, edit and check a Java program in the course editor',
  ],
  sections: [
    {
      h: 'Why Java exists',
      body: [
        `<p>Programs are written for computers, and computers differ: different processors, different operating systems. Before Java, a program usually had to be rebuilt, and often partly rewritten, for each kind of machine. Java was designed in the 1990s to remove that cost. Its promise is often summarized as <em>write once, run anywhere</em>.</p>`,
        `<p>Today Java runs banking systems, Android apps, large websites and scientific tools. It is a strong first language because it is explicit: the code states what kind of data it holds and what each part is allowed to do, which makes mistakes visible early.</p>`,
      ],
    },
    {
      h: 'From source code to a running program',
      body: [
        `<p>Java keeps its promise with two steps. First, the <strong>compiler</strong> (<code>javac</code>) reads your source file, checks it, and translates it into <strong>bytecode</strong>: compact instructions for an imaginary computer. Second, the <strong>Java Virtual Machine</strong> (JVM) runs that bytecode on the real computer. Each platform has its own JVM, so the same bytecode runs everywhere a JVM exists.</p>`,
        `<ol><li>You write <code>Main.java</code>.</li><li><code>javac Main.java</code> produces <code>Main.class</code>, which holds bytecode.</li><li><code>java Main</code> starts a JVM, which loads the class and calls its <code>main</code> method.</li></ol>`,
        `<p>In this course both steps happen inside your browser. The page loads a complete Java 21 runtime built for the web (CheerpJ), compiles your file, and runs it. Nothing is installed on your computer, and your code never leaves it.</p>`,
        { deeper: `<p>The JVM does more than interpret bytecode. A just-in-time (JIT) compiler watches which methods run most often and compiles them to native machine code while the program runs, which is why long-running Java services are fast. The browser runtime used here trades some of that speed for zero installation.</p>` },
      ],
    },
    {
      h: 'Reading your first program',
      body: [
        `<p>Every Java program starts in a <code>main</code> method inside a class. Here is the program you will edit below:</p>`,
        { code: String.raw`public class Main {
    public static void main(String[] args) {
        System.out.println("Hello, World!");
    }
}`, mode: 'file', file: 'Main.java' },
        `<ul><li><code>public class Main</code> declares a class named <code>Main</code>. The file must be named <code>Main.java</code> to match.</li><li><code>public static void main(String[] args)</code> is the entry point: the JVM looks for exactly this method.</li><li><code>System.out.println(...)</code> prints a line of text to the console.</li><li>Each statement ends with a semicolon, and curly braces group code into blocks.</li></ul>`,
        `<p>When the compiler finds a problem, it reports the file, the line number and a description. Those messages are information, not judgment. Reading them carefully is one of the most valuable skills a developer builds, and this course will give you plenty of practice.</p>`,
      ],
    },
  ],
  tasks: [
    {
      id: 'hello',
      title: 'Exercise: Hello, Java',
      brief: `<p>Edit the program so that it prints exactly these two lines, in this order:</p><pre class="sample-out">Hello, Java!
I am ready to build.</pre><p>Press <strong>Run</strong> to see your output, then <strong>Check</strong> to run the hidden tests.</p>`,
      files: ['Main.java'],
      provided: [],
      test: 'HiddenTests',
      run: 'Main',
      checks: {
        'first-line': 'The first line is "Hello, Java!"',
        'second-line': 'The second line is "I am ready to build."',
        'two-lines': 'The program prints exactly two lines',
      },
      hints: [
        'Change the text inside the quotation marks of the existing println statement.',
        'Each println statement prints one line. A second line needs a second System.out.println statement.',
        'Two statements: System.out.println("Hello, Java!"); and then System.out.println("I am ready to build."); Spelling, capitals and the final punctuation must match exactly.',
      ],
    },
  ],
  quiz: [
    {
      q: 'What does the Java compiler (javac) produce from a .java file?',
      options: [
        { t: 'Bytecode in a .class file', why: 'Correct. The compiler translates source code into bytecode, which the JVM runs.' },
        { t: 'Machine code for one specific processor', why: 'Not quite. Producing machine code for one processor is what Java avoids, so the same file can run on many machines.' },
        { t: 'A web page', why: 'Not quite. The compiler produces bytecode. This course happens to run that bytecode inside a web page, but the output itself is a .class file.' },
      ],
      answer: 0,
    },
    {
      q: 'Why can the same Java bytecode run on Windows, macOS and Linux?',
      options: [
        { t: 'Every operating system includes the same processor', why: 'Not quite. Computers use many different processors.' },
        { t: 'Each platform has its own Java Virtual Machine that runs the same bytecode', why: 'Correct. The JVM is the platform-specific part, so the bytecode does not need to be.' },
        { t: 'Java rewrites your source code for each computer', why: 'Not quite. Your source code is compiled once; nothing rewrites it.' },
      ],
      answer: 1,
    },
    {
      q: 'Which method does the JVM call to start a program?',
      options: [
        { t: 'start()', why: 'Not quite. Java has start() methods in other places, such as threads, but programs begin elsewhere.' },
        { t: 'run(String[] args)', why: 'Not quite. The name must be exactly main.' },
        { t: 'public static void main(String[] args)', why: 'Correct. The JVM looks for this exact signature.' },
      ],
      answer: 2,
    },
    {
      q: 'The compiler reports an error on line 3. What is the most useful first step?',
      options: [
        { t: 'Read the message and look at line 3 and the line before it', why: 'Correct. The message names the problem, and a missing semicolon or brace on the previous line is a common cause.' },
        { t: 'Delete the file and start again', why: 'Not quite. The message almost always points to a small, specific fix.' },
        { t: 'Ignore it and press Run again', why: 'Not quite. The program cannot run until the compiler is satisfied, and the message tells you why.' },
      ],
      answer: 0,
    },
  ],
};
