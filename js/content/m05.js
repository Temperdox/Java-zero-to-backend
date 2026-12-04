export default {
  id: 5,
  imageAlt: 'An architect\'s blueprint of a house beside three finished houses built from it.',
  intro: `<p>This module begins the Intermediate level. It covers classes and objects: how Java groups data with the code that protects it. It takes about 40 minutes. Afterward, you will be able to design a class with private fields, a constructor and public methods that enforce rules. You will build a <code>BankAccount</code> class that refuses invalid changes.</p>`,
  outcomes: [
    'Explain the difference between a class and an object',
    'Write fields, constructors and instance methods',
    'Use encapsulation to keep an object\'s data valid',
  ],
  sections: [
    {
      h: 'Why classes exist',
      body: [
        `<p>So far, data and the methods that use it have lived apart. In a real system, a bank balance should never be changed by code that skips the rules. A <strong>class</strong> is a blueprint that bundles data (fields) with behavior (methods). Each <strong>object</strong> built from the class has its own copy of the fields, the way each house built from one blueprint has its own rooms.</p>`,
      ],
    },
    {
      h: 'Fields, constructors and methods',
      body: [
        { code: String.raw`public class Thermostat {
    private final String room;      // fixed once set
    private double target;          // can change, but only through methods

    public Thermostat(String room, double target) {
        this.room = room;           // "this" is the object being built
        this.target = target;
    }

    public double getTarget() {
        return target;
    }

    public void raise(double degrees) {
        if (degrees > 0 && target + degrees <= 30) {
            target += degrees;
        }
    }

    public static void main(String[] args) {
        Thermostat kitchen = new Thermostat("Kitchen", 20.0);
        Thermostat office = new Thermostat("Office", 19.0);
        kitchen.raise(2.5);
        System.out.println(kitchen.getTarget() + " and " + office.getTarget());
    }
}`, mode: 'file', file: 'Thermostat.java' },
        `<p>The <strong>constructor</strong> has the class's name and no return type, and runs once when <code>new</code> creates an object. Methods without <code>static</code> are <strong>instance methods</strong>: they run on one object and see that object's fields.</p>`,
      ],
    },
    {
      h: 'Encapsulation',
      body: [
        `<p>Marking fields <code>private</code> means only the class's own code can touch them. Other code must go through public methods, which can check every change. This is <strong>encapsulation</strong>, and it is why the thermostat above can never be set to 45 degrees. A method that returns a field is often called a getter; one that changes it after checking is often called a setter or, better, named after the action it performs.</p>`,
        { deeper: `<p>Fields marked <code>final</code> can be assigned only once, which makes objects easier to reason about. Classes whose fields are all final and private are <em>immutable</em>; Java's <code>String</code> is one. Java 16 added <code>record</code> classes, which generate an immutable data class from a single line; you will use records in Module 11.</p>` },
      ],
    },
  ],
  tasks: [
    {
      id: 'bankaccount',
      title: 'Exercise: a BankAccount class with rules',
      brief: `<p>Complete <code>BankAccount</code>. Add two <strong>private</strong> fields, one for the owner and one for the balance, set them in the constructor, and complete the getters. <code>deposit</code> and <code>withdraw</code> return <code>true</code> when the change is accepted. Refuse, by returning <code>false</code> and changing nothing, any amount of zero or less, and any withdrawal larger than the balance.</p>`,
      files: ['BankAccount.java'],
      provided: [],
      test: 'HiddenTests',
      run: 'BankAccount',
      checks: {
        'constructor': 'The constructor stores the owner and balance',
        'deposit': 'A valid deposit increases the balance',
        'deposit-refused': 'Deposits of zero or less are refused',
        'withdraw': 'Valid withdrawals reduce the balance, down to zero',
        'withdraw-refused': 'Overdrafts and negative withdrawals are refused',
        'separate-objects': 'Each account keeps its own data',
        'encapsulation': 'Fields are private and not static',
      },
      hints: [
        'Declare the fields at the top of the class, for example: private String owner; and private double balance;',
        'In the constructor, assign this.owner = owner; and this.balance = openingBalance;. In withdraw, refuse when amount <= 0 || amount > balance.',
        'deposit: if (amount <= 0) return false; balance += amount; return true; withdraw: if (amount <= 0 || amount > balance) return false; balance -= amount; return true;',
      ],
    },
  ],
  quiz: [
    {
      q: 'What is the relationship between a class and an object?',
      options: [
        { t: 'A class is a blueprint; an object is one thing built from it', why: 'Correct.' },
        { t: 'They are two names for the same thing', why: 'Not quite. One class can produce many objects, each with its own data.' },
        { t: 'An object is a smaller class', why: 'Not quite. Objects are instances of classes, not classes themselves.' },
      ],
      answer: 0,
    },
    {
      q: 'Why make the balance field private?',
      options: [
        { t: 'Private fields use less memory', why: 'Not quite. Access modifiers do not change memory use.' },
        { t: 'So every change goes through methods that enforce the rules', why: 'Correct. That is encapsulation.' },
        { t: 'Java requires all fields to be private', why: 'Not quite. It is allowed but not required; it is good design.' },
      ],
      answer: 1,
    },
    {
      q: 'What does the keyword this refer to inside a constructor?',
      options: [
        { t: 'The class itself', why: 'Not quite. this refers to one object, not the class.' },
        { t: 'The previous object that was created', why: 'Not quite.' },
        { t: 'The object currently being created', why: 'Correct. this.owner = owner copies the parameter into the new object\'s field.' },
      ],
      answer: 2,
    },
    {
      q: 'Two accounts share a static balance field. What happens when one receives a deposit?',
      options: [
        { t: 'Both accounts show the new balance', why: 'Correct. A static field belongs to the class, so every object shares it. Instance data should not be static.' },
        { t: 'Only the account that received the deposit changes', why: 'Not quite. That would be true for an instance field.' },
        { t: 'The program does not compile', why: 'Not quite. It compiles, which makes this bug hard to spot.' },
      ],
      answer: 0,
    },
  ],
};
