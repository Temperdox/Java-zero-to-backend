export default {
  id: 10,
  imageAlt: 'A modern assembly line where robotic arms put together custom cars.',
  intro: `<p>This module begins the Expert level. It covers two design patterns used throughout professional Java code: the factory and the builder. It takes about 35 minutes. Afterward, you will be able to hide object creation behind a factory method, build objects with many optional settings safely, and recognize both patterns in libraries you use. You will build a <code>NotificationFactory</code> and a <code>User.Builder</code>.</p>`,
  outcomes: [
    'Explain what problem a design pattern solves',
    'Create objects through a factory that returns an interface',
    'Build complex, valid objects with a fluent builder',
  ],
  sections: [
    {
      h: 'Why design patterns exist',
      body: [
        `<p>Developers face the same design problems again and again. A <strong>design pattern</strong> is a named, proven solution to one of them. Knowing the names lets a team discuss designs quickly, and recognizing a pattern in unfamiliar code tells you how it is meant to be used. The two patterns here both deal with creating objects, a task that becomes surprisingly tricky in large systems.</p>`,
      ],
    },
    {
      h: 'The factory pattern',
      body: [
        `<p>When code writes <code>new EmailNotification()</code> directly, it is tied to that class forever. A <strong>factory</strong> is a method that decides which class to create and returns it as an interface type. Callers ask for "an sms notification" and never mention concrete classes, so new types can be added in one place.</p>`,
        { code: String.raw`interface Discount {
    double apply(double price);
}

class NoDiscount implements Discount {
    public double apply(double price) {
        return price;
    }
}

class StudentDiscount implements Discount {
    public double apply(double price) {
        return price * 0.8;
    }
}

public class DiscountFactory {
    static Discount forCustomer(String type) {
        return switch (type) {
            case "student" -> new StudentDiscount();
            case "regular" -> new NoDiscount();
            default -> throw new IllegalArgumentException("Unknown customer type: " + type);
        };
    }

    public static void main(String[] args) {
        System.out.println(forCustomer("student").apply(50.0));
    }
}`, mode: 'file', file: 'DiscountFactory.java' },
      ],
    },
    {
      h: 'The builder pattern',
      body: [
        `<p>A constructor with seven parameters is hard to read: <code>new Order("Ada", 3, true, false, null, 0, "EUR")</code> hides what each value means and invites mistakes. A <strong>builder</strong> sets one named value at a time, allows optional values to be skipped, and checks everything in <code>build()</code> before the object exists. Each setter returns the builder itself, so calls chain fluently.</p>`,
        { code: String.raw`public class Pizza {
    private final String size;
    private final boolean extraCheese;

    private Pizza(Builder b) {
        this.size = b.size;
        this.extraCheese = b.extraCheese;
    }

    static class Builder {
        private String size;
        private boolean extraCheese;

        Builder size(String size) {
            this.size = size;
            return this;
        }

        Builder extraCheese(boolean value) {
            this.extraCheese = value;
            return this;
        }

        Pizza build() {
            if (size == null) {
                throw new IllegalStateException("A size is required.");
            }
            return new Pizza(this);
        }
    }

    public static void main(String[] args) {
        Pizza p = new Pizza.Builder().size("large").extraCheese(true).build();
        System.out.println(p.size + ", extra cheese: " + p.extraCheese);
    }
}`, mode: 'file', file: 'Pizza.java' },
        { deeper: `<p>The private constructor is what makes a builder trustworthy: no code can create a half-initialized object. You will meet both patterns in the standard library and popular frameworks, for example <code>HttpRequest.newBuilder()</code> in <code>java.net.http</code> and <code>List.of(...)</code>, a static factory method. The capstone uses a <code>RepositoryFactory</code> and a <code>Task.Builder</code>.</p>` },
      ],
    },
  ],
  tasks: [
    {
      id: 'factory',
      title: 'Exercise 1: a NotificationFactory',
      brief: `<p>Add <code>SmsNotification</code> and <code>PushNotification</code> classes that implement <code>Notification</code>, following the <code>EmailNotification</code> example. Then complete <code>NotificationFactory.create(type)</code>: return the right notification for "email", "sms" or "push", ignoring upper and lower case, and throw <code>IllegalArgumentException</code> for null or any other type.</p>`,
      files: ['NotificationFactory.java'],
      provided: [],
      test: 'FactoryTests',
      run: 'NotificationFactory',
      checks: {
        'email': 'create("email") sends an email',
        'sms': 'create("sms") sends an SMS',
        'push': 'create("push") sends a push notification',
        'case': 'Type names ignore upper and lower case',
        'unknown': 'Unknown and null types are refused',
      },
      hints: [
        'Copy the EmailNotification class twice and change the class name and the prefix text.',
        'Check for null first, then convert the type with type.toLowerCase() before choosing.',
        'return switch (type.toLowerCase()) { case "email" -> new EmailNotification(); case "sms" -> new SmsNotification(); case "push" -> new PushNotification(); default -> throw new IllegalArgumentException("Unknown type: " + type); };',
      ],
    },
    {
      id: 'builder',
      title: 'Exercise 2: a User.Builder',
      brief: `<p>Complete <code>User.Builder</code>. Each setter stores its value and returns <code>this</code>. <code>build()</code> throws <code>IllegalStateException</code> when the name or email is missing or blank, or when the age is negative; otherwise it returns a new <code>User</code>. Age defaults to 0 and admin to <code>false</code>. Keep the <code>User</code> constructor private.</p>`,
      files: ['User.java'],
      provided: [],
      test: 'BuilderTests',
      run: 'User',
      checks: {
        'full': 'A fully specified user is built correctly',
        'defaults': 'Optional values use their defaults',
        'missing': 'Missing or blank required values are refused',
        'negative-age': 'A negative age is refused',
        'private-constructor': 'User can only be created through the builder',
      },
      hints: [
        'Each setter needs one line before return this; for example this.name = name;',
        'In build(), check name == null || name.isBlank(), then the same for email, then age < 0, throwing IllegalStateException for each.',
        'public Builder email(String email) { this.email = email; return this; } and in build(): if (email == null || email.isBlank()) throw new IllegalStateException("An email is required.");',
      ],
    },
  ],
  quiz: [
    {
      q: 'What is the main benefit of a factory method that returns an interface?',
      options: [
        { t: 'Callers do not depend on concrete classes, so new types can be added in one place', why: 'Correct.' },
        { t: 'Objects are created faster', why: 'Not quite. Speed is not the goal.' },
        { t: 'It removes the need for interfaces', why: 'Not quite. It relies on them.' },
      ],
      answer: 0,
    },
    {
      q: 'Why does each builder setter return this?',
      options: [
        { t: 'Java requires setters to return a value', why: 'Not quite. Setters are often void.' },
        { t: 'So calls can be chained: builder.name(...).email(...).build()', why: 'Correct. This is called a fluent interface.' },
        { t: 'So the builder is copied each time', why: 'Not quite. this is the same builder, not a copy.' },
      ],
      answer: 1,
    },
    {
      q: 'Where should a builder check that required values are present?',
      options: [
        { t: 'In every getter of the finished object', why: 'Not quite. By then an invalid object already exists.' },
        { t: 'Nowhere; callers are responsible', why: 'Not quite. Validation is one of the builder\'s main jobs.' },
        { t: 'In build(), before the object is created', why: 'Correct. An invalid object is never created.' },
      ],
      answer: 2,
    },
    {
      q: 'Which situation suits a builder best?',
      options: [
        { t: 'An object with many optional settings', why: 'Correct.' },
        { t: 'An object with one required value', why: 'Not quite. A constructor is clearer there.' },
        { t: 'Choosing between several classes at run time', why: 'Not quite. That is the factory\'s job.' },
      ],
      answer: 0,
    },
  ],
};
