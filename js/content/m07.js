export default {
  id: 7,
  imageAlt: 'Neatly organized library shelves beside a wooden card catalog.',
  intro: `<p>This module covers Java's collections framework and the generics that make it type-safe. It takes about 30 minutes. Afterward, you will be able to store data in a <code>List</code>, <code>Map</code> or <code>Set</code>, choose the right one for a job, and sort results. You will build a contact book.</p>`,
  outcomes: [
    'Choose between List, Map and Set',
    'Use generics such as List&lt;String&gt; to let the compiler check element types',
    'Sort and de-duplicate data with the standard library',
  ],
  sections: [
    {
      h: 'Why collections exist',
      body: [
        `<p>Arrays have a fixed size chosen when they are created, but most real data grows and shrinks: contacts are added, orders are cancelled. Collections are ready-made, well-tested data structures that resize themselves and offer operations such as searching, sorting and removing. Using them means you write the logic of your application, not the plumbing.</p>`,
      ],
    },
    {
      h: 'List, Map and Set',
      body: [
        `<ul><li>A <strong>List</strong> keeps items in order and allows duplicates. <code>ArrayList</code> is the usual choice.</li><li>A <strong>Map</strong> links each unique key to a value, like a dictionary: name to phone number. <code>HashMap</code> is the usual choice.</li><li>A <strong>Set</strong> holds unique items, ignoring duplicates. <code>HashSet</code> is the usual choice.</li></ul>`,
        { code: String.raw`List<String> queue = new ArrayList<>();
queue.add("Noor");
queue.add("Ben");
queue.add("Noor");
System.out.println(queue + " size " + queue.size());   // [Noor, Ben, Noor] size 3

Map<String, Integer> stock = new HashMap<>();
stock.put("apples", 12);
stock.put("pears", 4);
stock.put("apples", 10);                     // replaces the old value
System.out.println(stock.get("apples"));     // 10
System.out.println(stock.containsKey("kiwi")); // false

Set<String> visitors = new HashSet<>(queue);
System.out.println(visitors.size());         // 2`, mode: 'stmt' },
      ],
    },
    {
      h: 'Generics',
      body: [
        `<p>The angle brackets in <code>List&lt;String&gt;</code> are <strong>generics</strong>. They tell the compiler what the collection holds, so adding a number to a list of names is a compile error rather than a crash months later. The empty <code>&lt;&gt;</code> on the right, called the diamond, lets Java infer the type from the left.</p>`,
        `<p>Collections hold objects, so whole numbers are stored as <code>Integer</code> rather than <code>int</code>. Java converts between them automatically, which is called autoboxing.</p>`,
      ],
    },
    {
      h: 'Looping and sorting',
      body: [
        { code: String.raw`Map<String, String> capitals = new HashMap<>();
capitals.put("Peru", "Lima");
capitals.put("Kenya", "Nairobi");
capitals.put("Japan", "Tokyo");

List<String> countries = new ArrayList<>(capitals.keySet());
Collections.sort(countries);
for (String country : countries) {
    System.out.println(country + ": " + capitals.get(country));
}`, mode: 'stmt' },
        { deeper: `<p>A <code>HashMap</code> does not keep any particular order. Use <code>LinkedHashMap</code> to keep insertion order or <code>TreeMap</code> to keep keys sorted. Lookups in hash-based collections take roughly constant time regardless of size, while searching a <code>List</code> takes time proportional to its length. <code>List.of(...)</code> creates a list that cannot be changed.</p>` },
      ],
    },
  ],
  tasks: [
    {
      id: 'contacts',
      title: 'Exercise: a contact book',
      brief: `<p>Complete <code>ContactBook</code> using its <code>Map&lt;String, String&gt;</code> of names to phone numbers:</p><ul><li><code>add</code> refuses a name that already exists by returning <code>false</code>.</li><li><code>findPhone</code> returns the number, or <code>null</code> when the name is missing.</li><li><code>remove</code> returns whether a contact was removed; <code>size</code> counts contacts.</li><li><code>sortedNames</code> returns every name in alphabetical order.</li><li><code>countUniquePhones</code> counts distinct numbers with a <code>Set</code>.</li></ul>`,
      files: ['ContactBook.java'],
      provided: [],
      test: 'HiddenTests',
      run: 'ContactBook',
      requires: [
        { id: 'uses-set', method: 'countUniquePhones', pattern: String.raw`\bSet\s*<`, msg: 'Count distinct numbers by putting them in a Set, such as new HashSet<>(contacts.values()), and returning its size.' },
        { id: 'uses-sort', method: 'sortedNames', pattern: String.raw`\bsort\s*\(|\bTreeSet\b|\bsorted\s*\(`, msg: 'Sort the names with the standard library: Collections.sort, List.sort or a TreeSet.' },
      ],
      checks: {
        'uses-set': 'countUniquePhones uses a Set',
        'uses-sort': 'sortedNames sorts with the standard library',
        'add-find': 'Added contacts can be found',
        'find-missing': 'Missing names return null',
        'no-duplicates': 'Duplicate names are refused',
        'remove': 'remove reports whether it removed something',
        'sorted': 'sortedNames is alphabetical',
        'unique-phones': 'Shared phone numbers are counted once',
      },
      hints: [
        'Map has the methods you need: containsKey, put, get, remove and size.',
        'remove(name) on a Map returns the old value, or null if there was none. For sortedNames, copy contacts.keySet() into a new ArrayList and sort it with Collections.sort (add import java.util.Collections;).',
        'countUniquePhones: return new HashSet<>(contacts.values()).size(); add: if (contacts.containsKey(name)) return false; contacts.put(name, phone); return true;',
      ],
    },
  ],
  quiz: [
    {
      q: 'Which collection fits "look up a price by product code"?',
      options: [
        { t: 'List', why: 'Not quite. Finding an item in a list means searching through it.' },
        { t: 'Map', why: 'Correct. A map links each unique key to a value.' },
        { t: 'Set', why: 'Not quite. A set stores unique items but does not link them to values.' },
      ],
      answer: 1,
    },
    {
      q: 'What does a Set do when you add a value it already contains?',
      options: [
        { t: 'Ignores it, and add returns false', why: 'Correct.' },
        { t: 'Stores a second copy', why: 'Not quite. That is what a List does.' },
        { t: 'Throws an exception', why: 'Not quite. Duplicates are quietly ignored.' },
      ],
      answer: 0,
    },
    {
      q: 'What is the benefit of writing List<String> instead of a plain List?',
      options: [
        { t: 'The list becomes faster', why: 'Not quite. Generics do not change speed.' },
        { t: 'The list can no longer change size', why: 'Not quite. Generics say nothing about size.' },
        { t: 'The compiler rejects code that adds anything other than a String', why: 'Correct. Mistakes are caught before the program runs.' },
      ],
      answer: 2,
    },
    {
      q: 'map.put("apples", 10) runs when "apples" is already mapped to 12. What is stored afterward?',
      options: [
        { t: 'Both 12 and 10', why: 'Not quite. A key maps to exactly one value.' },
        { t: '10', why: 'Correct. put replaces the old value and returns it.' },
        { t: '12, because the first value wins', why: 'Not quite. putIfAbsent behaves that way, but put replaces.' },
      ],
      answer: 1,
    },
  ],
};
