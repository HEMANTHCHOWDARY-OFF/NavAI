import { tpl, mod, tp, st } from './helpers.js';

export const FOUNDATIONS_TEMPLATES = [
  tpl({
    id: 'programming-basics',
    category: 'Foundations',
    title: 'Programming Basics',
    shortTitle: 'Programming Basics',
    description: 'Complete Programming Basics roadmap divided into 3 priority tiers with clean, focused topics and hands-on subtopics.',
    difficulty: 'beginner',
    tags: ['programming', 'fundamentals', 'logic', 'problem-solving', 'debugging'],
    version: 3,
    modules: [
      mod('Tier 1 · Must Master', 'Highest priority coding core: how computers execute code, variables, operators, conditionals, loops, functions, arrays, strings, and debugging.', [
        tp(
          '1. How Programs Work',
          'Hardware vs software, source code, compilation vs interpretation, binary, and setting up an editor.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'EXECUTION BASICS',
          [
            st('Hardware, OS & Programs', 'How CPU, RAM, storage, and the OS cooperate to run a program.', 'left', 'EXECUTION BASICS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Source Code to Machine Code', 'High-level languages, compilers, interpreters, and bytecode.', 'left', 'EXECUTION BASICS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Binary, Hex & ASCII/Unicode', 'How text and numbers are represented in bits and bytes.', 'left', 'EXECUTION BASICS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Editor, Terminal & REPL Setup', 'Running scripts from the terminal and using an IDE or code editor.', 'left', 'EXECUTION BASICS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Run Hello World in Terminal', 'Write, save, and execute your first script from the command line.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Convert Decimal to Binary & Hex', 'Practice manual and programmatic base conversions.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '2. Syntax, Variables & Constants',
          'Statements, expressions, naming conventions, mutability, constants, and lexical scope.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'VARIABLES',
          [
            st('Statements vs Expressions', 'Distinguishing actions (statements) from values (expressions).', 'left', 'VARIABLES', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Variable Declaration & Assignment', 'Binding names to values, re-assignment, and memory mental models.', 'left', 'VARIABLES', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Constants & Immutability', 'Protecting values that should not change after initialization.', 'left', 'VARIABLES', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Naming Conventions & Readability', 'camelCase, snake_case, and choosing self-documenting identifiers.', 'left', 'VARIABLES', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Local vs Global Scope', 'Where variables live and why minimizing global state matters.', 'left', 'VARIABLES', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Variable Swap & Temperature Converter', 'Write clean scripts using constants and descriptive variable names.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Scope Shadowing Trace', 'Predict output of nested blocks with shadowed variable names.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '3. Primitive Data Types & Casting',
          'Integers, floats, booleans, characters, null/undefined, and implicit vs explicit type conversion.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'DATA TYPES',
          [
            st('Integers & Floating-Point Numbers', 'Whole numbers, decimals, and floating-point precision caveats.', 'left', 'DATA TYPES', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Booleans & Truthiness', 'True/false values and truthy/falsy rules across languages.', 'left', 'DATA TYPES', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Characters & Strings', 'Single characters vs immutable text sequences.', 'left', 'DATA TYPES', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Null, None & Undefined', 'Representing missing or uninitialized values safely.', 'left', 'DATA TYPES', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Type Conversion & Casting', 'Parsing strings to numbers and avoiding silent coercion bugs.', 'left', 'DATA TYPES', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Safe Input Parsing Drills', 'Parse user input strings into ints/floats with validation.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Float Precision & Overflow Check', 'Test 0.1 + 0.2 and integer bounds in your language.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '4. Operators & Expressions',
          'Arithmetic, comparison, logical, assignment, short-circuit evaluation, and operator precedence.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'OPERATORS',
          [
            st('Arithmetic & Modulo (%)', 'Addition, division (integer vs float), and remainder arithmetic.', 'left', 'OPERATORS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Comparison Operators', 'Equality, strict equality, and relational comparisons.', 'left', 'OPERATORS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Logical Operators & Short-Circuiting', 'AND, OR, NOT, and how short-circuit evaluation prevents crashes.', 'left', 'OPERATORS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Compound Assignment & Increment', '+=, -=, *=, and pre/post increment semantics.', 'left', 'OPERATORS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Precedence & Parentheses', 'Avoiding ambiguity with explicit grouping.', 'left', 'OPERATORS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Leap Year & Range Validator', 'Combine &&, ||, and % in clean boolean expressions.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Expression Precedence Quiz', 'Evaluate nested arithmetic and logical expressions by hand.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '5. Conditional Branching',
          'if, else-if, else, nested conditions, switch/match, ternary expressions, and guard clauses.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'CONDITIONALS',
          [
            st('if, else-if & else Chains', 'Structuring mutually exclusive decision branches.', 'left', 'CONDITIONALS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('switch / match Statements', 'Clean multi-way dispatch on discrete values.', 'left', 'CONDITIONALS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Ternary Conditional Expressions', 'Concise inline branching without sacrificing readability.', 'left', 'CONDITIONALS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Guard Clauses & Early Returns', 'Flattening deeply nested if-else blocks.', 'left', 'CONDITIONALS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('CLI Grade & Discount Calculator', 'Implement multi-tier rules using guard clauses.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Refactor Nested Conditionals', 'Flatten a 4-level nested if block into early returns.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '6. Loops & Iteration',
          'for, while, do-while, for-each, nested loops, break/continue, and avoiding infinite loops.',
          { difficulty: 'beginner', hours: 3, badge: 'recommended' },
          'LOOPS',
          [
            st('for Loops & Counting', 'Index-based iteration, step sizes, and reverse loops.', 'left', 'LOOPS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('while & do-while Loops', 'Condition-driven iteration when iteration count is unknown.', 'left', 'LOOPS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('For-Each Iteration', 'Iterating directly over elements of lists and collections.', 'left', 'LOOPS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Nested Loops & 2D Grids', 'Row/column traversal and understanding quadratic cost.', 'left', 'LOOPS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('break, continue & Loop Invariants', 'Controlling loop termination and verifying off-by-one bounds.', 'left', 'LOOPS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('FizzBuzz & Multiplication Table', 'Practice loop bounds, modulo, and nested formatting.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Prime Checker & Digit Sum', 'Use while loops and early break for clean termination.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '7. Functions & Decomposition',
          'Parameters, arguments, return values, single responsibility, pure functions, and call stack basics.',
          { difficulty: 'beginner', hours: 3, badge: 'recommended' },
          'FUNCTIONS',
          [
            st('Defining & Calling Functions', 'Breaking large scripts into small, named reusable units.', 'left', 'FUNCTIONS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Parameters, Defaults & Return Values', 'Inputs, outputs, and void/side-effect functions.', 'left', 'FUNCTIONS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Pure Functions vs Side Effects', 'Predictable functions that do not mutate external state.', 'left', 'FUNCTIONS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Call Stack & Execution Frames', 'How function calls push and pop local variables on the stack.', 'left', 'FUNCTIONS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('DRY & Single Responsibility', 'Avoiding copy-paste logic without over-abstracting.', 'left', 'FUNCTIONS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Decompose a Monolithic Script', 'Split a 100-line script into 5 focused, testable functions.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
            st('Trace Call Stack Frames', 'Step through nested function calls in a debugger.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '8. Arrays, Lists & Strings',
          'Indexing, slicing, common operations, string manipulation, immutability, and 2D arrays.',
          { difficulty: 'beginner', hours: 3, badge: 'recommended' },
          'COLLECTIONS',
          [
            st('Indexing, Bounds & Traversal', 'Zero-based indexing, negative/out-of-bounds errors, and iteration.', 'left', 'COLLECTIONS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Insert, Delete, Search & Slice', 'Common list operations and their performance implications.', 'left', 'COLLECTIONS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('String Methods & Formatting', 'Splitting, joining, trimming, searching, and template strings.', 'left', 'COLLECTIONS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('2D Arrays & Matrices', 'Grid representation, row-major indexing, and boundary checks.', 'left', 'COLLECTIONS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Palindrome & Word Frequency', 'Clean text, split tokens, and count occurrences.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Array Min/Max, Reverse & Rotate', 'Manipulate arrays in-place without built-in shortcuts.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '9. Debugging & Error Reading',
          'Reading stack traces, syntax vs runtime vs logic bugs, print debugging, and debugger breakpoints.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'DEBUGGING',
          [
            st('Syntax vs Runtime vs Logic Errors', 'Categorizing bugs by when and how they fail.', 'left', 'DEBUGGING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Reading Stack Traces Top-to-Bottom', 'Locating the exact file, line, and root cause in error output.', 'left', 'DEBUGGING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Breakpoints, Step Over & Watch', 'Using an IDE debugger to inspect live variable state.', 'left', 'DEBUGGING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Hypothesis-Driven Debugging', 'Forming falsifiable hypotheses instead of random edits.', 'left', 'DEBUGGING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Fix 5 Buggy Snippets', 'Diagnose off-by-one, null, and scope bugs using breakpoints.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
            st('Binary Search a Failing Change', 'Isolate which line introduced a regression.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
      ]),
      mod('Tier 2 · Should Master', 'Strong engineering foundation: dictionaries/maps, recursion, error handling, file I/O, modules, unit testing, and algorithmic thinking.', [
        tp(
          '10. Dictionaries, Maps & Sets',
          'Key-value lookups, hash-based uniqueness, frequency counting, and nested structured data.',
          { difficulty: 'beginner', hours: 3, badge: 'recommended' },
          'KEY-VALUE',
          [
            st('Dictionaries / Objects / HashMaps', 'Storing and retrieving data by key in O(1) average time.', 'left', 'KEY-VALUE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Sets & Membership Testing', 'Deduplicating items and fast union/intersection checks.', 'left', 'KEY-VALUE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Iterating Keys, Values & Entries', 'Safe key access, default values, and nested dictionaries.', 'left', 'KEY-VALUE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Contact Book CLI', 'Build an add/search/delete contact manager using a map.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
            st('Group Anagrams / Deduplicate List', 'Use sets and maps to solve frequency problems cleanly.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '11. Value vs Reference Semantics',
          'Stack vs heap mental model, aliasing, shallow vs deep copies, and mutability bugs.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'MEMORY MODEL',
          [
            st('Primitives vs Object References', 'Why assigning a list or object aliases the same underlying data.', 'left', 'MEMORY MODEL', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Shallow Copy vs Deep Copy', 'Preventing accidental nested mutation across functions.', 'left', 'MEMORY MODEL', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Garbage Collection Basics', 'How unreachable objects are reclaimed automatically.', 'left', 'MEMORY MODEL', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Alias Bug Hunt', 'Fix a function that unexpectedly mutates its caller’s array.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Implement Deep Clone for Nested JSON', 'Recursively copy nested arrays and maps.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '12. Recursion Fundamentals',
          'Base cases, recursive step, call stack depth, stack overflow, and recursion vs iteration.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'RECURSION',
          [
            st('Base Case & Recursive Case', 'Designing terminating recursive definitions.', 'left', 'RECURSION', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Tracing the Recursion Tree', 'Visualizing return values bubbling back up the call stack.', 'left', 'RECURSION', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Stack Overflow & Iteration Tradeoffs', 'When to prefer an explicit loop over recursion.', 'left', 'RECURSION', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Factorial, Fibonacci & Power', 'Write recursive and iterative versions and compare.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Recursive Directory / Nested List Sum', 'Traverse arbitrarily nested lists recursively.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          ]
        ),
        tp(
          '13. Error Handling & Exceptions',
          'try/catch/finally, throwing errors, defensive validation, and failing loudly vs gracefully.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'ERROR HANDLING',
          [
            st('Exceptions & try/catch/finally', 'Catching recoverable errors and cleaning up resources.', 'left', 'ERROR HANDLING', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Input Validation & Defensive Checks', 'Validating boundaries at system edges before processing.', 'left', 'ERROR HANDLING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Custom Error Messages & Context', 'Writing actionable error messages without swallowing exceptions.', 'left', 'ERROR HANDLING', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Resilient CSV/Number Parser', 'Handle malformed lines gracefully and report line numbers.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1 }),
            st('Wrap External Input with Validation', 'Ensure invalid arguments raise clear errors.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
          ]
        ),
        tp(
          '14. Files, JSON & Standard I/O',
          'Reading/writing text files, CSV, JSON serialization, paths, and closing file handles.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'FILE I/O',
          [
            st('Reading & Writing Text Files', 'File modes, encodings (UTF-8), and safe resource closing.', 'left', 'FILE I/O', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Paths & Directory Traversal', 'Joining paths portably across Windows, macOS, and Linux.', 'left', 'FILE I/O', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('JSON & CSV Parsing', 'Serializing and deserializing structured data to disk.', 'left', 'FILE I/O', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Todo List with JSON Persistence', 'Save and reload tasks from a local JSON file.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
            st('Log File Error Summarizer', 'Read a log file and count errors by severity.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
          ]
        ),
        tp(
          '15. Modules, Packages & Dependencies',
          'Splitting code across files, imports/exports, package managers, and semantic versioning.',
          { difficulty: 'beginner', hours: 2, badge: null },
          'MODULARITY',
          [
            st('Imports, Exports & Namespaces', 'Organizing code into cohesive modules without circular imports.', 'left', 'MODULARITY', { difficulty: 'beginner', hours: 0.5 }),
            st('Package Managers & Lockfiles', 'Installing third-party libraries reproducibly.', 'left', 'MODULARITY', { difficulty: 'beginner', hours: 0.5 }),
            st('Semantic Versioning (SemVer)', 'Understanding MAJOR.MINOR.PATCH compatibility.', 'left', 'MODULARITY', { difficulty: 'beginner', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Split App into Multi-File Package', 'Separate CLI, storage, and domain logic into modules.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
            st('Add a Third-Party Library', 'Install a formatting or CLI library and pin its version.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
          ]
        ),
        tp(
          '16. Unit Testing & Assertions',
          'Writing automated tests, Arrange-Act-Assert, edge cases, and test-driven habits.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'TESTING',
          [
            st('Assertions & Test Runners', 'Verifying expected outputs automatically after every change.', 'left', 'TESTING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Arrange-Act-Assert Pattern', 'Structuring readable, independent unit tests.', 'left', 'TESTING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Edge Cases & Boundary Testing', 'Testing empty inputs, nulls, duplicates, and extremes.', 'left', 'TESTING', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Write 10 Unit Tests for Utilities', 'Cover normal cases and edge cases with assertions.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
            st('Fix a Bug Using TDD', 'Write a failing test first, then fix the implementation.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
      ]),
      mod('Tier 3 · Good to Know / Advanced', 'Transition to professional engineering: problem-solving patterns, complexity intuition, clean code, CLI tooling, and a capstone.', [
        tp(
          '17. Problem-Solving & Pseudocode',
          'Breaking down unfamiliar problems, writing pseudocode, tracing examples, and incremental implementation.',
          { difficulty: 'intermediate', hours: 2.5, badge: null },
          'PROBLEM SOLVING',
          [
            st('Understand, Plan, Implement, Verify', 'A repeatable 4-step framework for solving coding problems.', 'left', 'PROBLEM SOLVING', { difficulty: 'beginner', hours: 0.5 }),
            st('Pseudocode & Dry Runs', 'Tracing logic on paper before writing syntax.', 'left', 'PROBLEM SOLVING', { difficulty: 'beginner', hours: 0.5 }),
            st('Divide & Conquer Thinking', 'Splitting large problems into smaller independent subproblems.', 'left', 'PROBLEM SOLVING', { difficulty: 'intermediate', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Solve 3 Problems via Pseudocode First', 'Write plain-English steps and dry-run before coding.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1 }),
            st('Refactor Brute Force to Clean Helper', 'Improve readability and edge-case handling.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '18. Time & Space Complexity Intuition',
          'Recognizing O(1), O(log n), O(n), O(n log n), and O(n^2) in everyday loops and lookups.',
          { difficulty: 'intermediate', hours: 2.5, badge: null },
          'COMPLEXITY',
          [
            st('Counting Operations & Scaling', 'Why nested loops slow down dramatically as input grows.', 'left', 'COMPLEXITY', { difficulty: 'intermediate', hours: 0.5 }),
            st('Common Complexity Classes', 'Intuition for constant, linear, logarithmic, and quadratic growth.', 'left', 'COMPLEXITY', { difficulty: 'intermediate', hours: 0.5 }),
            st('Space-Time Tradeoffs', 'Using a hash map to turn O(n^2) search into O(n).', 'left', 'COMPLEXITY', { difficulty: 'intermediate', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Benchmark Linear vs Hash Lookup', 'Time searching 100k items in a list vs a set/map.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
            st('Optimize Two-Sum from O(n^2) to O(n)', 'Replace nested loop with a single-pass hash map.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '19. Clean Code, Formatting & Git Basics',
          'Code formatting, linting, meaningful comments (why, not what), and basic version control.',
          { difficulty: 'beginner', hours: 2, badge: 'optional' },
          'CRAFTSMANSHIP',
          [
            st('Linters & Auto-Formatters', 'Enforcing consistent style automatically.', 'left', 'CRAFTSMANSHIP', { difficulty: 'beginner', hours: 0.5 }),
            st('Comments: Why vs What', 'Writing self-explanatory code and reserving comments for intent.', 'left', 'CRAFTSMANSHIP', { difficulty: 'beginner', hours: 0.5 }),
            st('Git Init, Add, Commit & Diff', 'Saving checkpoints and reviewing changes safely.', 'left', 'CRAFTSMANSHIP', { difficulty: 'beginner', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Set Up Formatter & Linter', 'Configure auto-formatting on save in your editor.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
            st('Commit Project History Cleanly', 'Make 4–5 small, descriptive commits on a mini project.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
          ]
        ),
        tp(
          '20. CLI Capstone Project',
          'Combine loops, functions, collections, file persistence, error handling, and unit tests in one app.',
          { difficulty: 'intermediate', hours: 4, badge: 'recommended' },
          'CAPSTONE',
          [
            st('Designing Commands & Data Model', 'Planning CLI flags, JSON schema, and module boundaries.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Error Handling & User Feedback', 'Handling bad inputs, missing files, and help menus cleanly.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Build Expense Tracker or Flashcard CLI', 'Implement CRUD, JSON save/load, summary stats, and tests.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 2, badge: 'recommended' }),
            st('Write README & Usage Examples', 'Document installation, commands, and sample output.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
          ]
        ),
      ]),
    ],
  }),
  tpl({
    id: 'dsa',
    category: 'Foundations',
    title: 'Data Structures & Algorithms',
    shortTitle: 'DSA',
    description: 'Complete Data Structures & Algorithms roadmap divided into 3 priority tiers from Big-O and arrays to graphs and dynamic programming.',
    difficulty: 'intermediate',
    tags: ['dsa', 'algorithms', 'data-structures', 'big-o', 'interviews', 'dp', 'graphs'],
    version: 3,
    modules: [
      mod('Tier 1 · Must Master', 'Highest priority interview & engineering core: Big-O, arrays, two pointers, sliding window, hashing, linked lists, stacks, queues, binary search, recursion, and trees.', [
        tp(
          '1. Complexity Analysis (Big-O)',
          'Asymptotic notation, time vs space complexity, best/average/worst case, and amortized analysis.',
          { difficulty: 'beginner', hours: 3, badge: 'recommended' },
          'COMPLEXITY',
          [
            st('Big-O, Big-Omega & Big-Theta', 'Upper, lower, and tight bounds on algorithm growth.', 'left', 'COMPLEXITY', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Common Time Complexities', 'O(1), O(log n), O(n), O(n log n), O(n^2), and O(2^n) scaling.', 'left', 'COMPLEXITY', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Space Complexity & Call Stack', 'Auxiliary memory vs input size and recursive stack space.', 'left', 'COMPLEXITY', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Amortized Analysis', 'Why dynamic array append is O(1) amortized despite occasional resizes.', 'left', 'COMPLEXITY', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Recursion Complexity (Master Intuition)', 'Counting nodes and work per level in recursion trees.', 'left', 'COMPLEXITY', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Analyze 10 Loop & Recursive Snippets', 'Determine exact time and space complexity for tricky loops.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Spot Hidden O(n^2) String Concatenation', 'Refactor quadratic string building into O(n).', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '2. Arrays, Prefix Sums & Kadane',
          'Contiguous memory, dynamic arrays, prefix sums, difference arrays, and maximum subarray.',
          { difficulty: 'beginner', hours: 3.5, badge: 'recommended' },
          'ARRAYS',
          [
            st('Static vs Dynamic Arrays', 'Random access O(1), middle insert/delete O(n), resizing.', 'left', 'ARRAYS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Prefix Sums & Range Queries', 'Answering subarray sum queries in O(1) after O(n) precompute.', 'left', 'ARRAYS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('In-Place Array Partitioning', 'Dutch National Flag and cyclic sort index placement.', 'left', 'ARRAYS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Kadane’s Algorithm', 'Finding maximum subarray sum in O(n) time and O(1) space.', 'left', 'ARRAYS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('2D Matrix Traversal & Rotation', 'Spiral order, transpose, and in-place 90-degree rotation.', 'left', 'ARRAYS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Subarray Sum Equals K', 'Combine prefix sums with a hash map.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Product of Array Except Self', 'Compute prefix and suffix products in O(n) without division.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '3. Two Pointers & Sliding Window',
          'Opposite-end pointers, fast/slow pointers, fixed-size windows, and variable-size shrinking windows.',
          { difficulty: 'beginner', hours: 3.5, badge: 'recommended' },
          'PATTERNS',
          [
            st('Opposite-End Two Pointers', 'Sorted pair sum, container with most water, and palindromes.', 'left', 'PATTERNS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Same-Direction Read/Write Pointers', 'In-place deduplication and moving zeroes.', 'left', 'PATTERNS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Fixed-Size Sliding Window', 'Maintaining running sums or counts across k-length windows.', 'left', 'PATTERNS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Variable Sliding Window', 'Expand right, shrink left when constraint is violated.', 'left', 'PATTERNS', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Longest Substring Without Repeating Chars', 'Variable sliding window with character index map.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('3Sum & Trapping Rain Water', 'Master sorted two-pointer deduplication and height bounds.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          ]
        ),
        tp(
          '4. Hashing, Maps & Sets',
          'Hash functions, collision handling, load factor, frequency maps, and set-based O(1) lookups.',
          { difficulty: 'beginner', hours: 3, badge: 'recommended' },
          'HASHING',
          [
            st('Hash Functions & Collisions', 'Chaining vs open addressing and worst-case O(n) caveats.', 'left', 'HASHING', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Load Factor & Rehashing', 'Why hash tables resize to preserve O(1) expected lookups.', 'left', 'HASHING', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Frequency Maps & Anagrams', 'Counting elements and canonicalizing keys.', 'left', 'HASHING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('HashSet for Sequence & Cycle Checks', 'Fast membership testing in O(1) average time.', 'left', 'HASHING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Two Sum & Group Anagrams', 'Use hash maps to eliminate nested loops.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Longest Consecutive Sequence', 'Achieve O(n) using a HashSet and sequence-start checks.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '5. Linked Lists',
          'Singly and doubly linked lists, dummy heads, fast/slow pointers, reversal, and LRU cache.',
          { difficulty: 'intermediate', hours: 3.5, badge: 'recommended' },
          'LINKED LISTS',
          [
            st('Singly vs Doubly Linked Lists', 'Node structure, O(1) head/tail ops, and O(n) indexing.', 'left', 'LINKED LISTS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Dummy Head Technique', 'Eliminating head-null edge cases in insertions and merges.', 'left', 'LINKED LISTS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('In-Place Reversal', 'Iterative prev/curr/next pointer reversal and k-group reversal.', 'left', 'LINKED LISTS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Floyd’s Cycle Detection', 'Fast & slow pointers for midpoint and cycle start.', 'left', 'LINKED LISTS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Merge Two Sorted Lists & Detect Cycle', 'Apply dummy nodes and fast/slow pointers cleanly.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Design LRU Cache (Map + Doubly Linked List)', 'Achieve O(1) get and put with eviction.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          ]
        ),
        tp(
          '6. Stacks, Queues & Monotonic Patterns',
          'LIFO/FIFO ADTs, circular queues, deques, monotonic stacks, and sliding window maximum.',
          { difficulty: 'intermediate', hours: 3.5, badge: 'recommended' },
          'STACKS & QUEUES',
          [
            st('Stack & Queue Implementations', 'Array-backed vs linked-node stacks, queues, and circular buffers.', 'left', 'STACKS & QUEUES', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Valid Parentheses & Expression Parsing', 'Matching brackets and evaluating Reverse Polish Notation.', 'left', 'STACKS & QUEUES', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Monotonic Stack Pattern', 'Next greater/smaller element in O(n) amortized time.', 'left', 'STACKS & QUEUES', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Monotonic Deque', 'Sliding window maximum/minimum in O(n) time.', 'left', 'STACKS & QUEUES', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Min Stack & Daily Temperatures', 'Practice O(1) min tracking and monotonic stacks.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Largest Rectangle in Histogram', 'Classic monotonic stack boundary problem.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '7. Binary Search & Search on Answer',
          'Classic binary search, lower/upper bound, rotated sorted arrays, and binary search on answer space.',
          { difficulty: 'intermediate', hours: 3.5, badge: 'recommended' },
          'BINARY SEARCH',
          [
            st('Loop Invariants & Overflow-Safe Mid', 'lo + (hi - lo) / 2 and inclusive vs exclusive bounds.', 'left', 'BINARY SEARCH', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Lower Bound & Upper Bound', 'Finding first/last occurrence of a target.', 'left', 'BINARY SEARCH', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Rotated & Bitonic Arrays', 'Identifying the sorted half to discard.', 'left', 'BINARY SEARCH', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Binary Search on Answer Space', 'Monotonic feasibility predicates (minimax / capacity problems).', 'left', 'BINARY SEARCH', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Search in Rotated Sorted Array', 'Handle pivot and duplicate edge cases.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Koko Eating Bananas / Ship Capacity', 'Apply binary search on the answer space.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '8. Sorting Algorithms',
          'Merge sort, quick sort, counting/radix sort, stability, and custom comparators.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'SORTING',
          [
            st('Quadratic Sorts (Bubble, Selection, Insertion)', 'Why insertion sort shines on nearly sorted small arrays.', 'left', 'SORTING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Merge Sort (Divide & Conquer)', 'Guaranteed O(n log n) stable sort and inversion counting.', 'left', 'SORTING', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Quick Sort & Quickselect', 'Partitioning, pivot selection, and O(n) average k-th element.', 'left', 'SORTING', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Non-Comparison Sorts & Stability', 'Counting, bucket, and radix sort in O(n + k).', 'left', 'SORTING', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Implement Merge Sort & Quickselect', 'Write both from scratch and verify edge cases.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Merge Intervals & Custom Comparators', 'Sort intervals by start/end and merge overlaps.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '9. Trees & Binary Search Trees',
          'DFS (preorder, inorder, postorder), BFS level-order, BST invariants, LCA, and tree construction.',
          { difficulty: 'intermediate', hours: 4, badge: 'recommended' },
          'TREES',
          [
            st('Tree Terminology & DFS Traversals', 'Preorder, inorder, postorder (recursive and iterative).', 'left', 'TREES', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('BFS Level-Order Traversal', 'Queue-based level grouping and right-side view.', 'left', 'TREES', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Binary Search Tree (BST) Operations', 'Search, insert, delete, and inorder sorted property.', 'left', 'TREES', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Lowest Common Ancestor (LCA)', 'Finding LCA in binary trees and BSTs.', 'left', 'TREES', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Diameter, Depth & Path Sums', 'Bottom-up tree DP returning height/state to parent.', 'left', 'TREES', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Validate BST & Kth Smallest in BST', 'Use inorder traversal and range bounds.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Serialize & Deserialize Binary Tree', 'Reconstruct a tree from preorder/BFS representation.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5, badge: 'recommended' }),
          ]
        ),
      ]),
      mod('Tier 2 · Should Master', 'Core competitive & system-interview toolkit: heaps, backtracking, graphs (BFS/DFS/topo/shortest path), union-find, tries, and dynamic programming.', [
        tp(
          '10. Heaps & Priority Queues',
          'Binary heap array representation, heapify O(n), top-k elements, and two-heap median.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'HEAPS',
          [
            st('Binary Heap Structure & Heapify', 'Parent/child index math, sift-up, sift-down, and O(n) build.', 'left', 'HEAPS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Top-K Elements Pattern', 'Min-heap of size K vs max-heap tradeoffs.', 'left', 'HEAPS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('K-Way Merge & Two-Heap Median', 'Merging sorted streams and tracking running medians.', 'left', 'HEAPS', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Top K Frequent Elements & Merge K Lists', 'Use a priority queue for O(N log K) merging.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Find Median from Data Stream', 'Balance a max-heap and min-heap.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '11. Backtracking & Combinatorial Search',
          'Decision trees, choose-explore-unchoose, subsets, permutations, combinations, and pruning.',
          { difficulty: 'intermediate', hours: 3.5, badge: 'recommended' },
          'BACKTRACKING',
          [
            st('State Space Tree & Choose-Unchoose', 'Building and undoing partial candidates cleanly.', 'left', 'BACKTRACKING', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Subsets, Permutations & Combinations', 'Handling duplicates by sorting and skipping same-level repeats.', 'left', 'BACKTRACKING', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Constraint Pruning', 'Cutting invalid branches early in grid/board searches.', 'left', 'BACKTRACKING', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Combination Sum & Word Search', 'Implement backtracking with visited tracking and pruning.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('N-Queens / Sudoku Solver', 'Track column and diagonal conflicts in O(1).', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5 }),
          ]
        ),
        tp(
          '12. Graph Fundamentals (BFS & DFS)',
          'Adjacency lists vs matrices, connected components, cycle detection, and bipartite checks.',
          { difficulty: 'intermediate', hours: 3.5, badge: 'recommended' },
          'GRAPHS',
          [
            st('Graph Representations', 'Adjacency list, adjacency matrix, and edge list tradeoffs.', 'left', 'GRAPHS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('BFS Shortest Unweighted Path', 'Level-by-level exploration and multi-source BFS.', 'left', 'GRAPHS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('DFS & Cycle Detection', 'Undirected parent tracking vs directed 3-color (visiting/visited).', 'left', 'GRAPHS', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Bipartite Graph Check', '2-coloring with BFS/DFS.', 'left', 'GRAPHS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Number of Islands & Rotting Oranges', 'Practice grid DFS and multi-source BFS.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Clone Graph & Course Cycle Check', 'Deep copy graphs and detect directed cycles.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '13. Topological Sort & Union-Find (DSU)',
          'DAG ordering via Kahn’s BFS/DFS and Disjoint Set Union with path compression & union by rank.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'DAG & DSU',
          [
            st('Kahn’s Algorithm (In-Degree BFS)', 'Ordering dependencies and detecting cycles in DAGs.', 'left', 'DAG & DSU', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('DFS Post-Order Topological Sort', 'Reverse post-order traversal for DAGs.', 'left', 'DAG & DSU', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Union-Find (Path Compression & Rank)', 'Near-O(1) amortized dynamic connectivity.', 'left', 'DAG & DSU', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Course Schedule II', 'Return valid build/course order with Kahn’s algorithm.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Redundant Connection / Accounts Merge', 'Connect components cleanly with Union-Find.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '14. Shortest Paths & Minimum Spanning Tree',
          'Dijkstra, Bellman-Ford, Floyd-Warshall, and Kruskal’s/Prim’s MST algorithms.',
          { difficulty: 'intermediate', hours: 3.5, badge: 'recommended' },
          'WEIGHTED GRAPHS',
          [
            st('Dijkstra’s Algorithm', 'Non-negative weighted shortest paths with a min-heap.', 'left', 'WEIGHTED GRAPHS', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Bellman-Ford & Negative Cycles', 'Edge relaxation V-1 times and detecting negative-weight cycles.', 'left', 'WEIGHTED GRAPHS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Floyd-Warshall All-Pairs Shortest Path', 'O(V^3) dynamic programming for dense small graphs.', 'left', 'WEIGHTED GRAPHS', { difficulty: 'intermediate', hours: 0.5 }),
            st('Minimum Spanning Tree (Kruskal & Prim)', 'Greedy minimum-cost tree connecting all vertices.', 'left', 'WEIGHTED GRAPHS', { difficulty: 'intermediate', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Network Delay Time (Dijkstra)', 'Compute single-source shortest paths with a priority queue.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Min Cost to Connect All Points (MST)', 'Implement Kruskal or Prim on coordinate points.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '15. Tries (Prefix Trees)',
          'Prefix storage, insert/search/startsWith, wildcard matching, and bitwise tries for XOR.',
          { difficulty: 'intermediate', hours: 2.5, badge: null },
          'TRIES',
          [
            st('Trie Node Structure', 'Character children array/map and end-of-word marker.', 'left', 'TRIES', { difficulty: 'intermediate', hours: 0.5 }),
            st('Insert, Search & Prefix Matching', 'O(L) word operations independent of dictionary size.', 'left', 'TRIES', { difficulty: 'intermediate', hours: 0.5 }),
            st('Wildcard & Backtracking on Tries', 'Pruned grid word search using a trie.', 'left', 'TRIES', { difficulty: 'advanced', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Implement Trie (Prefix Tree)', 'Build insert, search, and startsWith from scratch.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
            st('Word Search II', 'Combine trie pruning with DFS on a 2D board.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5 }),
          ]
        ),
        tp(
          '16. 1D Dynamic Programming',
          'Overlapping subproblems, optimal substructure, top-down memoization, bottom-up tabulation, and space optimization.',
          { difficulty: 'intermediate', hours: 4, badge: 'recommended' },
          '1D DP',
          [
            st('Memoization vs Tabulation', 'Converting recursive recurrence relations into iterative tables.', 'left', '1D DP', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('House Robber & Climbing Stairs', 'Linear state transitions dp[i] from previous states.', 'left', '1D DP', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Coin Change & Unbounded Decisions', 'Min-cost and count-ways recurrences.', 'left', '1D DP', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Longest Increasing Subsequence (LIS)', 'O(n^2) DP vs O(n log n) patience sorting.', 'left', '1D DP', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Coin Change & Word Break', 'Formulate state, transition, and base cases cleanly.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Decode Ways & House Robber II', 'Handle circular constraints and zero-digit edge cases.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '17. 2D Dynamic Programming & Knapsack',
          'Grid DP, 0/1 knapsack, subset sum, LCS, edit distance, and rolling-array space optimization.',
          { difficulty: 'advanced', hours: 4, badge: 'recommended' },
          '2D DP',
          [
            st('Grid Path DP', 'Unique paths, minimum path sum, and obstacle grids.', 'left', '2D DP', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('0/1 Knapsack & Subset Sum', 'Include/exclude transitions and 1D reverse-loop optimization.', 'left', '2D DP', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Longest Common Subsequence (LCS)', 'Two-string prefix matching recurrence.', 'left', '2D DP', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Edit Distance (Levenshtein)', 'Insert, delete, and replace transitions on two strings.', 'left', '2D DP', { difficulty: 'advanced', hours: 1, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Partition Equal Subset Sum', 'Reduce subset sum to 1D boolean DP.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Edit Distance & Longest Palindromic Subseq', 'Implement 2D table and optimize to 1D.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '18. Greedy Algorithms & Intervals',
          'Greedy choice property, exchange arguments, activity selection, and interval scheduling.',
          { difficulty: 'intermediate', hours: 3, badge: null },
          'GREEDY',
          [
            st('When Greedy Works vs Fails', 'Verifying greedy choice property and counterexamples.', 'left', 'GREEDY', { difficulty: 'intermediate', hours: 0.5 }),
            st('Interval Scheduling & Merging', 'Sorting by end time vs start time.', 'left', 'GREEDY', { difficulty: 'intermediate', hours: 0.5 }),
            st('Jump Game & Gas Station', 'Tracking reachable frontier and running surplus.', 'left', 'GREEDY', { difficulty: 'intermediate', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Non-Overlapping Intervals & Meeting Rooms II', 'Compare greedy end-time sort with sweep-line heap.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1 }),
            st('Task Scheduler', 'Compute idle slots greedily.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
      ]),
      mod('Tier 3 · Good to Know / Advanced', 'Specialized & competitive edge: bit manipulation, string matching, segment trees, advanced DP, and graph algorithms.', [
        tp(
          '19. Bit Manipulation',
          'Bitwise masks, XOR tricks, Brian Kernighan’s bit count, power-of-two checks, and bitmask DP prep.',
          { difficulty: 'intermediate', hours: 2.5, badge: null },
          'BITWISE',
          [
            st('Bitwise Operators & Masks', 'Get, set, clear, and toggle the i-th bit.', 'left', 'BITWISE', { difficulty: 'intermediate', hours: 0.5 }),
            st('XOR Properties', 'a ^ a = 0, finding unique elements, and missing numbers.', 'left', 'BITWISE', { difficulty: 'intermediate', hours: 0.5 }),
            st('Kernighan’s Algorithm (n & (n - 1))', 'Clearing the lowest set bit in O(set bits).', 'left', 'BITWISE', { difficulty: 'intermediate', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Single Number I/II/III', 'Solve unique element variants in O(1) space.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
            st('Subsets via Bitmasking', 'Enumerate all 2^n subsets iteratively.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '20. String Matching (KMP & Rabin-Karp)',
          'Prefix function (LPS array), linear-time pattern matching, and rolling hashes.',
          { difficulty: 'advanced', hours: 3, badge: 'optional' },
          'STRINGS',
          [
            st('KMP & LPS Prefix Table', 'Avoiding redundant comparisons on mismatch in O(n + m).', 'left', 'STRINGS', { difficulty: 'advanced', hours: 1 }),
            st('Rabin-Karp Rolling Hash', 'Sliding hash window with modular arithmetic.', 'left', 'STRINGS', { difficulty: 'advanced', hours: 1 }),
            st('Z-Algorithm Overview', 'Computing longest common prefix with string start.', 'left', 'STRINGS', { difficulty: 'advanced', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Implement strStr() with KMP', 'Build LPS array and trace pattern matching.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5 }),
            st('Repeated String Match / Rolling Hash', 'Use Rabin-Karp to find duplicate substrings.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5 }),
          ]
        ),
        tp(
          '21. Segment Trees & Fenwick Trees',
          'Range queries and point/range updates in O(log n) using Fenwick (BIT) and Segment Trees.',
          { difficulty: 'advanced', hours: 3.5, badge: 'optional' },
          'RANGE TREES',
          [
            st('Fenwick Tree (Binary Indexed Tree)', 'Lowbit (i & -i) prefix sums and point updates.', 'left', 'RANGE TREES', { difficulty: 'advanced', hours: 1 }),
            st('Segment Tree Build, Query & Update', 'Recursive range min/max/sum queries in O(log n).', 'left', 'RANGE TREES', { difficulty: 'advanced', hours: 1 }),
            st('Lazy Propagation Overview', 'Deferring range updates in O(log n).', 'left', 'RANGE TREES', { difficulty: 'advanced', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Range Sum Query - Mutable', 'Implement with both Fenwick Tree and Segment Tree.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5 }),
            st('Count of Smaller Numbers After Self', 'Coordinate compression + Fenwick Tree.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5 }),
          ]
        ),
        tp(
          '22. Advanced Graph Algorithms',
          'Tarjan’s bridges/articulation points, Kosaraju’s SCCs, Eulerian paths, and A* search.',
          { difficulty: 'advanced', hours: 3, badge: 'optional' },
          'ADV GRAPHS',
          [
            st('Strongly Connected Components (Kosaraju)', 'Two-pass DFS to condense directed graphs into DAGs.', 'left', 'ADV GRAPHS', { difficulty: 'advanced', hours: 1 }),
            st('Bridges & Articulation Points (Tarjan)', 'Discovery time and low-link values.', 'left', 'ADV GRAPHS', { difficulty: 'advanced', hours: 1 }),
            st('A* Heuristic Search', 'Admissible heuristics on weighted grids and graphs.', 'left', 'ADV GRAPHS', { difficulty: 'advanced', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Critical Connections in a Network', 'Find all bridges using Tarjan’s algorithm.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5 }),
            st('Reconstruct Itinerary (Hierholzer)', 'Find Eulerian path in lexicographical order.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5 }),
          ]
        ),
        tp(
          '23. Advanced DP Patterns',
          'Interval DP, state-machine DP, tree DP, and bitmask DP for small N.',
          { difficulty: 'advanced', hours: 3.5, badge: 'optional' },
          'ADV DP',
          [
            st('State-Machine DP', 'Modeling buy/sell/cooldown transitions explicitly.', 'left', 'ADV DP', { difficulty: 'advanced', hours: 0.5 }),
            st('Interval DP', 'Burst balloons and matrix chain multiplication.', 'left', 'ADV DP', { difficulty: 'advanced', hours: 1 }),
            st('Bitmask DP (TSP Pattern)', 'Encoding visited subsets up to N <= 20 in an integer.', 'left', 'ADV DP', { difficulty: 'advanced', hours: 1 }),
          ],
          'PRACTICE',
          [
            st('Best Time to Buy/Sell Stock with Cooldown', 'Model hold/sold/rest states cleanly.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
            st('Burst Balloons / Shortest Path Visiting All Nodes', 'Apply interval DP or BFS + bitmask.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5 }),
          ]
        ),
      ]),
    ],
  }),
  tpl({
    id: 'operating-systems',
    category: 'Foundations',
    title: 'Operating Systems',
    shortTitle: 'Operating Systems',
    description: 'Complete Operating Systems roadmap divided into 3 priority tiers covering processes, threads, scheduling, synchronization, virtual memory, and file systems.',
    difficulty: 'intermediate',
    tags: ['os', 'kernel', 'threads', 'memory', 'scheduling', 'deadlocks', 'filesystems'],
    version: 3,
    modules: [
      mod('Tier 1 · Must Master', 'Highest priority OS core: OS architecture, system calls, processes, threads, CPU scheduling, synchronization, deadlocks, and virtual memory.', [
        tp(
          '1. OS Architecture & System Calls',
          'Role of the OS, kernel vs user mode, dual-mode execution, interrupts, traps, and system call lifecycle.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'OS BASICS',
          [
            st('What an Operating System Does', 'Resource manager, hardware abstraction, and isolation.', 'left', 'OS BASICS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('User Mode vs Kernel Mode', 'Privilege rings, mode bit, and protection boundaries.', 'left', 'OS BASICS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('System Calls & Context Traps', 'How read/write/fork cross from user space into the kernel.', 'left', 'OS BASICS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Interrupts, Traps & Exceptions', 'Hardware interrupts vs software traps and interrupt handlers.', 'left', 'OS BASICS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Monolithic vs Microkernel Design', 'Linux monolithic modules vs microkernel message passing.', 'left', 'OS BASICS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Trace System Calls with strace', 'Inspect open, read, write, and exit calls of a CLI command.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Map User-Kernel Transition Steps', 'Diagram register saving, trap vector lookup, and sysret.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '2. Processes & Process Control Block',
          'Process memory layout, lifecycle states, PCB, context switching, fork/exec, and zombie/orphan processes.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'PROCESSES',
          [
            st('Process Memory Layout', 'Text, data, BSS, heap, and stack segments.', 'left', 'PROCESSES', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Process States & Transitions', 'New, Ready, Running, Waiting/Blocked, and Terminated.', 'left', 'PROCESSES', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Process Control Block (PCB)', 'PID, registers, program counter, page table, and open files.', 'left', 'PROCESSES', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Context Switching Overhead', 'Saving/restoring CPU state and cache/TLB warm-up costs.', 'left', 'PROCESSES', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('fork(), exec(), wait() & Zombies', 'Process creation, replacement, and reaping exit statuses.', 'left', 'PROCESSES', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Build a Mini-Shell with fork/exec', 'Spawn child processes and wait for completion.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Inspect /proc/<pid> Maps & Status', 'Explore live memory segments and state of a running process.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '3. Threads & Multithreading Models',
          'Threads vs processes, shared vs private state, user vs kernel threads, and thread pools.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'THREADS',
          [
            st('Threads vs Processes', 'Shared heap/globals/FDs vs private stack and registers.', 'left', 'THREADS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('User-Level vs Kernel-Level Threads', '1:1, M:1, and M:N threading models and blocking syscalls.', 'left', 'THREADS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Thread Pools & Work Stealing', 'Avoiding thread-creation overhead with bounded worker pools.', 'left', 'THREADS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Thread Safety & TLS', 'Thread-local storage and race-free shared state.', 'left', 'THREADS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Benchmark Process vs Thread Spawn', 'Compare creation time and memory footprint.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Observe Thread Count in htop / ps', 'Inspect multi-threaded server processes.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '4. CPU Scheduling Algorithms',
          'Preemptive vs non-preemptive scheduling, FCFS, SJF, SRTF, Round Robin, Priority, and MLFQ.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'SCHEDULING',
          [
            st('Scheduling Metrics', 'Turnaround time, waiting time, response time, and throughput.', 'left', 'SCHEDULING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('FCFS & SJF / SRTF', 'Convoy effect in FCFS vs optimal average wait in SJF/SRTF.', 'left', 'SCHEDULING', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Round Robin & Time Quantum', 'Balancing responsiveness against context-switch overhead.', 'left', 'SCHEDULING', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Priority Scheduling & Starvation', 'Priority inversion and aging to prevent starvation.', 'left', 'SCHEDULING', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Multi-Level Feedback Queue (MLFQ)', 'Adapting dynamically to interactive vs CPU-bound jobs.', 'left', 'SCHEDULING', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Simulate FCFS, SJF & Round Robin', 'Compute Gantt charts, waiting, and turnaround times.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Compare Quantum Sizes', 'Measure context switches vs response time across quanta.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '5. Synchronization & Critical Sections',
          'Race conditions, critical section requirements, mutexes, semaphores, condition variables, and monitors.',
          { difficulty: 'intermediate', hours: 3.5, badge: 'recommended' },
          'SYNCHRONIZATION',
          [
            st('Race Conditions & Critical Sections', 'Mutual exclusion, progress, and bounded waiting.', 'left', 'SYNCHRONIZATION', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Hardware Atomic Primitives', 'Test-and-Set, Compare-and-Swap (CAS), and spinlocks.', 'left', 'SYNCHRONIZATION', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Mutexes vs Semaphores', 'Binary ownership locks vs counting signaling semaphores.', 'left', 'SYNCHRONIZATION', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Condition Variables & Monitors', 'Wait/signal semantics and spurious wakeup loops.', 'left', 'SYNCHRONIZATION', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Classic Problems', 'Producer-Consumer, Readers-Writers, and Dining Philosophers.', 'left', 'SYNCHRONIZATION', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Implement Bounded Producer-Consumer', 'Use a mutex and two semaphores or condition variables.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Fix a Race Condition with Mutex', 'Reproduce lost updates on a shared counter and fix them.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '6. Deadlocks: Prevention, Avoidance & Recovery',
          'Coffman’s 4 conditions, resource allocation graphs, Banker’s algorithm, detection, and recovery.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'DEADLOCKS',
          [
            st('4 Necessary Conditions (Coffman)', 'Mutual exclusion, hold & wait, no preemption, circular wait.', 'left', 'DEADLOCKS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Deadlock Prevention', 'Breaking circular wait via global lock ordering.', 'left', 'DEADLOCKS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Deadlock Avoidance & Banker’s Algorithm', 'Safe states and checking resource requests before granting.', 'left', 'DEADLOCKS', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Detection & Recovery', 'Cycle detection in wait-for graphs and process termination/rollback.', 'left', 'DEADLOCKS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Trace Banker’s Algorithm Safety Check', 'Compute Need matrix and find a safe execution sequence.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Reproduce & Fix Lock-Order Deadlock', 'Order two locks consistently to eliminate AB-BA deadlock.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '7. Memory Management & Paging',
          'Logical vs physical addresses, contiguous allocation, fragmentation, paging, page tables, and TLB.',
          { difficulty: 'intermediate', hours: 3.5, badge: 'recommended' },
          'MEMORY',
          [
            st('Logical vs Physical Address Space', 'MMU address translation and memory protection.', 'left', 'MEMORY', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Internal vs External Fragmentation', 'First-fit, best-fit, worst-fit, and compaction.', 'left', 'MEMORY', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Paging & Multi-Level Page Tables', 'Page numbers, offsets, frames, and reducing table memory.', 'left', 'MEMORY', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Translation Lookaside Buffer (TLB)', 'TLB hit/miss latency and effective memory access time.', 'left', 'MEMORY', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Virtual-to-Physical Translation Drills', 'Split 32-bit addresses into page number and offset.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Calculate Effective Access Time (EAT)', 'Compute average latency given TLB hit ratio.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '8. Virtual Memory & Page Replacement',
          'Demand paging, page faults, Belady’s anomaly, FIFO, Optimal, LRU, Clock, and thrashing.',
          { difficulty: 'intermediate', hours: 3.5, badge: 'recommended' },
          'VIRTUAL MEMORY',
          [
            st('Demand Paging & Page Fault Handling', 'Trap to OS, disk swap-in, page table update, and restart.', 'left', 'VIRTUAL MEMORY', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Page Replacement (FIFO, Optimal, LRU)', 'Comparing page fault counts and Belady’s anomaly.', 'left', 'VIRTUAL MEMORY', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Clock (Second-Chance) Algorithm', 'Hardware reference bit approximation of LRU.', 'left', 'VIRTUAL MEMORY', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Thrashing & Working Set Model', 'Excessive paging when active working sets exceed RAM.', 'left', 'VIRTUAL MEMORY', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Copy-on-Write (CoW)', 'How fork() shares pages until a write occurs.', 'left', 'VIRTUAL MEMORY', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Simulate FIFO, LRU & Optimal Replacement', 'Count page faults on reference strings of varying frame counts.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Monitor Page Faults with vmstat / ps', 'Observe major vs minor page faults on a live machine.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
      ]),
      mod('Tier 2 · Should Master', 'Strong systems foundation: IPC, file systems, disk scheduling, I/O subsystems, Linux internals, and virtualization.', [
        tp(
          '9. Inter-Process Communication (IPC)',
          'Anonymous/named pipes, message queues, shared memory, signals, and Unix domain sockets.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'IPC',
          [
            st('Pipes & FIFOs', 'Unidirectional byte streams and shell pipeline mechanics.', 'left', 'IPC', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Shared Memory & mmap', 'Zero-copy communication and required synchronization.', 'left', 'IPC', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Signals & Signal Handlers', 'Asynchronous notifications (SIGTERM, SIGKILL, SIGINT).', 'left', 'IPC', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Unix Domain Sockets', 'Bidirectional local IPC without network stack overhead.', 'left', 'IPC', { difficulty: 'intermediate', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Build Parent-Child Pipe Communication', 'Send structured messages over pipe() file descriptors.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Handle SIGINT Gracefully', 'Trap Ctrl+C to flush state before exiting.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '10. File Systems & Inodes',
          'Files, directories, VFS, inodes, hard vs soft links, allocation methods, and journaling.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'FILE SYSTEMS',
          [
            st('Inodes & Directory Entries', 'Separating file metadata/block pointers from filenames.', 'left', 'FILE SYSTEMS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Hard Links vs Symbolic Links', 'Reference counts vs path-based indirection.', 'left', 'FILE SYSTEMS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Block Allocation (Contiguous, Linked, Indexed)', 'ext4 extent trees vs FAT linked blocks.', 'left', 'FILE SYSTEMS', { difficulty: 'intermediate', hours: 0.5 }),
            st('Crash Consistency & Journaling', 'Write-ahead metadata/data journaling and fsck.', 'left', 'FILE SYSTEMS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Inspect Inodes with ls -i & stat', 'Compare hard links and symlinks on disk.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Trace Open File Descriptor Table', 'Follow FD -> Open File Table -> Inode indirection.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '11. I/O Systems, DMA & Disk Scheduling',
          'Polling vs interrupts vs DMA, page cache, buffered vs direct I/O, and SSD/NVMe vs HDD.',
          { difficulty: 'intermediate', hours: 2.5, badge: null },
          'I/O & STORAGE',
          [
            st('Polling, Interrupts & DMA', 'Offloading bulk memory transfers from the CPU.', 'left', 'I/O & STORAGE', { difficulty: 'intermediate', hours: 0.5 }),
            st('Page Cache & Write-Back Buffering', 'Dirty pages, fsync(), and durability tradeoffs.', 'left', 'I/O & STORAGE', { difficulty: 'intermediate', hours: 0.5 }),
            st('HDD Seek vs NVMe Parallel Queues', 'FCFS/SCAN/C-SCAN vs multi-queue NVMe I/O.', 'left', 'I/O & STORAGE', { difficulty: 'intermediate', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Benchmark Buffered vs Unbuffered I/O', 'Measure syscall overhead for 1-byte vs 64KB writes.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
            st('Test fsync Durability Cost', 'Compare write throughput with and without fsync().', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '12. Asynchronous & Non-Blocking I/O',
          'Blocking vs non-blocking I/O, select/poll/epoll, kqueue, and io_uring.',
          { difficulty: 'advanced', hours: 3, badge: 'recommended' },
          'ASYNC I/O',
          [
            st('Blocking vs Non-Blocking Sockets', 'EAGAIN/EWOULDBLOCK and why thread-per-connection hits limits.', 'left', 'ASYNC I/O', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('I/O Multiplexing (select, poll, epoll)', 'O(N) fd scanning vs O(1) readiness notification in epoll.', 'left', 'ASYNC I/O', { difficulty: 'advanced', hours: 1, badge: 'recommended' }),
            st('io_uring Submission/Completion Rings', 'Zero-syscall asynchronous I/O in modern Linux.', 'left', 'ASYNC I/O', { difficulty: 'advanced', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Build an epoll/Event-Loop Echo Server', 'Serve multiple concurrent clients on a single thread.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 1 }),
            st('Compare Thread-Pool vs Event-Loop', 'Analyze memory and context-switch scaling at 10k connections.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '13. Linux Kernel Scheduler & Memory Internals',
          'CFS / EEVDF scheduling, cgroups, namespaces, OOM killer, and huge pages.',
          { difficulty: 'advanced', hours: 2.5, badge: null },
          'LINUX INTERNALS',
          [
            st('CFS & Virtual Runtime (vruntime)', 'Fairness via red-black trees and nice weights.', 'left', 'LINUX INTERNALS', { difficulty: 'advanced', hours: 0.5 }),
            st('Namespaces & cgroups', 'The kernel primitives behind Linux containers.', 'left', 'LINUX INTERNALS', { difficulty: 'intermediate', hours: 0.5 }),
            st('Overcommit & OOM Killer', 'How Linux handles memory exhaustion via oom_score.', 'left', 'LINUX INTERNALS', { difficulty: 'intermediate', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Create Isolated Namespace with unshare', 'Isolate PID and mount namespaces from the CLI.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
            st('Inspect cgroup CPU & Memory Limits', 'Check /sys/fs/cgroup limits on a process.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '14. Virtualization & Hypervisors',
          'Type 1 vs Type 2 hypervisors, hardware-assisted virtualization (VT-x/AMD-V), and VMs vs containers.',
          { difficulty: 'intermediate', hours: 2, badge: null },
          'VIRTUALIZATION',
          [
            st('Type 1 vs Type 2 Hypervisors', 'Bare-metal (KVM/ESXi) vs hosted virtualization.', 'left', 'VIRTUALIZATION', { difficulty: 'beginner', hours: 0.5 }),
            st('CPU & Memory Virtualization', 'Hardware extensions and nested page tables (EPT).', 'left', 'VIRTUALIZATION', { difficulty: 'advanced', hours: 0.5 }),
            st('VMs vs Containers', 'Kernel isolation vs shared-kernel namespace isolation.', 'left', 'VIRTUALIZATION', { difficulty: 'beginner', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Compare VM vs Container Boot & Footprint', 'Measure startup time and RAM overhead.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
            st('Diagram EPT Guest-to-Host Translation', 'Trace guest virtual -> guest physical -> host physical.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
      ]),
      mod('Tier 3 · Good to Know / Advanced', 'Deep systems specialization: lock-free concurrency, security/ASLR, boot process, and distributed OS concepts.', [
        tp(
          '15. OS Security, Capabilities & Sandboxing',
          'DAC/MAC, ASLR, DEP/NX, seccomp-bpf, and Linux capabilities.',
          { difficulty: 'advanced', hours: 2.5, badge: 'optional' },
          'OS SECURITY',
          [
            st('ASLR & NX/DEP Stack Protection', 'Randomizing address layout and blocking stack execution.', 'left', 'OS SECURITY', { difficulty: 'intermediate', hours: 0.5 }),
            st('Least Privilege & Linux Capabilities', 'Splitting root power into granular capabilities.', 'left', 'OS SECURITY', { difficulty: 'advanced', hours: 0.5 }),
            st('seccomp-bpf Syscall Filtering', 'Restricting which syscalls a sandboxed process can invoke.', 'left', 'OS SECURITY', { difficulty: 'advanced', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Inspect Binary Protections with checksec', 'Check ASLR/PIE, NX, and stack canaries.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
            st('Audit Capabilities on System Binaries', 'Use getcap to inspect privileged binaries.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '16. Boot Process & Init Systems',
          'BIOS/UEFI, bootloader (GRUB), kernel decompression, initramfs, and systemd.',
          { difficulty: 'intermediate', hours: 2, badge: 'optional' },
          'BOOT & INIT',
          [
            st('UEFI, Bootloader & Kernel Image', 'Firmware handoff to GRUB and loading vmlinuz.', 'left', 'BOOT & INIT', { difficulty: 'intermediate', hours: 0.5 }),
            st('initramfs & Root Mount', 'Temporary rootfs for loading storage/filesystem drivers.', 'left', 'BOOT & INIT', { difficulty: 'intermediate', hours: 0.5 }),
            st('PID 1 & systemd Services', 'Service dependency graphs, targets, and socket activation.', 'left', 'BOOT & INIT', { difficulty: 'beginner', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Analyze Boot Time with systemd-analyze', 'Identify slow units in the boot critical chain.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
            st('Write a Custom systemd Unit File', 'Configure Restart=always and resource limits.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '17. Lock-Free & SMP Concurrency',
          'Memory barriers, cache coherence (MESI), false sharing, RCU, and ABA problem.',
          { difficulty: 'advanced', hours: 3, badge: 'optional' },
          'SMP CONCURRENCY',
          [
            st('Cache Coherence & False Sharing', 'MESI protocol and cache-line ping-ponging across cores.', 'left', 'SMP CONCURRENCY', { difficulty: 'advanced', hours: 1 }),
            st('Memory Ordering & Fences', 'Compiler/CPU reordering and acquire-release semantics.', 'left', 'SMP CONCURRENCY', { difficulty: 'advanced', hours: 1 }),
            st('Read-Copy-Update (RCU) & ABA', 'Lock-free reads in the kernel and tagged pointers.', 'left', 'SMP CONCURRENCY', { difficulty: 'advanced', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Benchmark False Sharing', 'Compare padded vs unpadded per-thread counters.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5 }),
            st('Implement a Lock-Free Stack with CAS', 'Trace and reason about the ABA hazard.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5 }),
          ]
        ),
        tp(
          '18. Real-Time Operating Systems (RTOS)',
          'Hard vs soft real-time, deterministic latency, Rate Monotonic, and Earliest Deadline First.',
          { difficulty: 'advanced', hours: 2, badge: 'optional' },
          'RTOS',
          [
            st('Hard vs Soft Real-Time Guarantees', 'Bounded worst-case interrupt and scheduling latency.', 'left', 'RTOS', { difficulty: 'intermediate', hours: 0.5 }),
            st('RMS & EDF Scheduling', 'Static-priority rate monotonic vs dynamic earliest deadline first.', 'left', 'RTOS', { difficulty: 'advanced', hours: 0.5 }),
            st('Priority Inheritance Protocol', 'Mitigating unbounded priority inversion on mutexes.', 'left', 'RTOS', { difficulty: 'advanced', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Check RMS Schedulability Bound', 'Verify periodic task sets against utilization bounds.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5 }),
            st('Trace Mars Pathfinder Priority Inversion', 'Study how priority inheritance fixed the reset bug.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
          ]
        ),
        tp(
          '19. Performance Profiling & Observability',
          'perf, eBPF/bpftrace, flame graphs, load averages, and USE method.',
          { difficulty: 'advanced', hours: 2.5, badge: 'optional' },
          'PROFILING',
          [
            st('USE Method (Utilization, Saturation, Errors)', 'Systematic bottleneck triage for CPU, memory, disk, and net.', 'left', 'PROFILING', { difficulty: 'intermediate', hours: 0.5 }),
            st('CPU Flame Graphs & perf', 'Sampling stack traces to locate hot kernel/user paths.', 'left', 'PROFILING', { difficulty: 'advanced', hours: 0.5 }),
            st('eBPF Safe Kernel Tracing', 'Dynamic, low-overhead tracing without kernel modules.', 'left', 'PROFILING', { difficulty: 'advanced', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Run Brendan Gregg’s 60-Second Linux Triage', 'Use uptime, dmesg, vmstat, mpstat, pidstat, iostat, free.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
            st('Generate a CPU Flame Graph', 'Profile a CPU-bound binary and identify the hotspot.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5 }),
          ]
        ),
        tp(
          '20. OS Mini-Projects & Capstone',
          'Synthesize processes, threads, synchronization, and memory management in working simulations.',
          { difficulty: 'advanced', hours: 4, badge: 'recommended' },
          'CAPSTONE',
          [
            st('Custom Thread-Safe Allocator Design', 'Free lists, block coalescing, and mutex/arena locking.', 'left', 'CAPSTONE', { difficulty: 'advanced', hours: 1.5, badge: 'recommended' }),
            st('Multi-Threaded HTTP / Shell Architecture', 'Combining fork/exec, pipes, signals, and worker pools.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Build a Thread-Pool Web Server', 'Serve static files concurrently with bounded queue & graceful shutdown.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 1.5, badge: 'recommended' }),
            st('Write an LRU Page-Fault Simulator', 'Benchmark FIFO, LRU, and Clock on synthetic workloads.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
      ]),
    ],
  }),
  tpl({
    id: 'computer-networks',
    category: 'Foundations',
    title: 'Computer Networks',
    shortTitle: 'Networks',
    description: 'Complete Computer Networks roadmap divided into 3 priority tiers covering OSI/TCP-IP, IPv4/IPv6, routing, TCP/UDP, DNS, HTTP, TLS, and diagnostics.',
    difficulty: 'intermediate',
    tags: ['networks', 'tcp', 'http', 'dns', 'tls', 'routing', 'sockets'],
    version: 3,
    modules: [
      mod('Tier 1 · Must Master', 'Highest priority networking core: OSI & TCP/IP, Ethernet & ARP, IPv4/CIDR, routing, UDP/TCP, DNS, HTTP/HTTPS, and TLS.', [
        tp(
          '1. Network Models (OSI & TCP/IP)',
          '7-layer OSI model, 4/5-layer TCP/IP stack, encapsulation, PDUs, and latency vs bandwidth.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'FOUNDATIONS',
          [
            st('OSI 7 Layers & Responsibilities', 'Physical, Data Link, Network, Transport, Session, Presentation, Application.', 'left', 'FOUNDATIONS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('TCP/IP Stack & Encapsulation', 'Headers, trailers, frames, packets, and segments.', 'left', 'FOUNDATIONS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Latency, Bandwidth & Throughput', 'Propagation, transmission, queuing, and processing delays.', 'left', 'FOUNDATIONS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Circuit vs Packet Switching', 'Statistical multiplexing and why the internet uses packets.', 'left', 'FOUNDATIONS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Trace Packet Encapsulation End-to-End', 'Map headers added/stripped at host, switch, and router.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Measure RTT & Bandwidth', 'Use ping and speed/iperf tests to separate latency from throughput.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '2. Data Link Layer, Ethernet & ARP',
          'MAC addresses, Ethernet frames, switches, VLANs, and Address Resolution Protocol (ARP).',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'DATA LINK',
          [
            st('MAC Addresses & Ethernet Frames', '48-bit hardware addresses, broadcast MAC, and FCS.', 'left', 'DATA LINK', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Switching & MAC Learning Tables', 'Flooding, forwarding, and collision vs broadcast domains.', 'left', 'DATA LINK', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('ARP (Address Resolution Protocol)', 'Resolving local IP to MAC and ARP cache.', 'left', 'DATA LINK', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('VLANs & 802.1Q Tagging', 'Segmenting broadcast domains logically on switches.', 'left', 'DATA LINK', { difficulty: 'intermediate', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Inspect ARP Cache with arp -a / ip neigh', 'Observe IP-to-MAC bindings on your local LAN.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Capture ARP Request/Reply in Wireshark', 'Filter `arp` and inspect broadcast vs unicast frames.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '3. IPv4 Addressing, Subnetting & CIDR',
          'IPv4 structure, private vs public IPs, subnet masks, CIDR notation, VLSM, and NAT.',
          { difficulty: 'beginner', hours: 3.5, badge: 'recommended' },
          'IP & SUBNETTING',
          [
            st('IPv4 Header & Fields', 'TTL, protocol number, source/dest IP, and fragmentation.', 'left', 'IP & SUBNETTING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Subnet Masks & CIDR (/24, /16)', 'Network prefix vs host bits and usable host counts.', 'left', 'IP & SUBNETTING', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
            st('Private Ranges (RFC 1918) & Loopback', '10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16, and 127.0.0.1.', 'left', 'IP & SUBNETTING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('NAT & PAT (Port Address Translation)', 'Sharing one public IP across many LAN devices.', 'left', 'IP & SUBNETTING', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('DHCP DORA Lifecycle', 'Discover, Offer, Request, Acknowledge for automatic IP leases.', 'left', 'IP & SUBNETTING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('CIDR Subnetting Drills', 'Compute network, broadcast, and usable host range for /22–/30.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Inspect Local Routes & Interfaces', 'Run `ip addr` / `ipconfig` and `ip route` / `route print`.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '4. Routing, Forwarding & ICMP',
          'Longest prefix match, static vs dynamic routing, OSPF, BGP, and ICMP diagnostics.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'ROUTING',
          [
            st('Forwarding vs Routing', 'Data-plane longest prefix match vs control-plane path selection.', 'left', 'ROUTING', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Intra-AS Routing (RIP & OSPF)', 'Distance vector vs link-state (Dijkstra) routing.', 'left', 'ROUTING', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Inter-AS Routing (BGP)', 'Autonomous Systems, path-vector announcements, and peering.', 'left', 'ROUTING', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('ICMP (Ping & Traceroute)', 'Echo request/reply and TTL-exceeded hop discovery.', 'left', 'ROUTING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Trace Internet Hops with traceroute / mtr', 'Observe TTL expiry and AS transitions across the web.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Longest Prefix Match Exercises', 'Select the winning route from overlapping CIDR entries.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '5. Transport Layer: UDP & Ports',
          'Port numbers, multiplexing/demultiplexing, UDP header, and when to choose UDP over TCP.',
          { difficulty: 'beginner', hours: 2, badge: 'recommended' },
          'UDP & PORTS',
          [
            st('Ports & 5-Tuple Sockets', 'Well-known ports (0–1023), ephemeral ports, and socket 5-tuples.', 'left', 'UDP & PORTS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('UDP Header & Best-Effort Delivery', '8-byte header, checksum, and zero connection state.', 'left', 'UDP & PORTS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('UDP Use Cases', 'DNS, VoIP/WebRTC, gaming, and QUIC/HTTP/3.', 'left', 'UDP & PORTS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Build a UDP Echo Client & Server', 'Send datagrams and observe packet boundaries.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('List Listening Ports with ss / netstat', 'Identify active TCP and UDP sockets on your host.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '6. TCP Reliability, Flow & Congestion Control',
          '3-way handshake, 4-way teardown, TIME_WAIT, sliding window, and AIMD congestion control.',
          { difficulty: 'intermediate', hours: 4, badge: 'recommended' },
          'TCP',
          [
            st('3-Way Handshake & 4-Way Teardown', 'SYN, SYN-ACK, ACK, FIN, and TIME_WAIT purpose.', 'left', 'TCP', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Sequence Numbers, ACKs & Retransmission', 'Cumulative ACKs, RTO, fast retransmit (3 dup ACKs).', 'left', 'TCP', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Flow Control (rwnd)', 'Receiver advertised window and preventing buffer overflow.', 'left', 'TCP', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Congestion Control (cwnd)', 'Slow start, congestion avoidance (AIMD), and BBR overview.', 'left', 'TCP', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Head-of-Line Blocking', 'Why one lost TCP packet stalls all later stream bytes.', 'left', 'TCP', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Capture TCP Handshake in Wireshark', 'Inspect SYN, seq/ack numbers, window size, and MSS.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Build a Multi-Client TCP Echo Server', 'Observe TIME_WAIT and socket states with `ss -tan`.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '7. DNS (Domain Name System)',
          'Recursive vs authoritative resolvers, root/TLD/NS hierarchy, record types, TTL, and DNS caching.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'DNS',
          [
            st('DNS Resolution Hierarchy', 'Stub resolver -> Recursive resolver -> Root -> TLD -> Authoritative.', 'left', 'DNS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Core Record Types', 'A, AAAA, CNAME, MX, TXT, NS, and SRV records.', 'left', 'DNS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('TTL, Caching & Propagation', 'Why DNS changes take time to expire across caches.', 'left', 'DNS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Anycast & DNS-Based Load Balancing', 'Geo-routing and health-checked DNS responses.', 'left', 'DNS', { difficulty: 'intermediate', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Trace Resolution with dig +trace', 'Follow delegation from root servers to the authoritative NS.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Query A, AAAA, MX & TXT Records', 'Inspect SPF/DKIM TXT records on a real domain.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '8. HTTP/1.1, HTTP/2 & HTTP/3',
          'Methods, status codes, headers, cookies, caching, multiplexing, and QUIC.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'HTTP',
          [
            st('HTTP Request/Response Anatomy', 'Methods, idempotency, status codes (2xx/3xx/4xx/5xx), headers.', 'left', 'HTTP', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Cookies, Sessions & CORS', 'State over stateless HTTP, SameSite, and preflight OPTIONS.', 'left', 'HTTP', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Caching (Cache-Control, ETag)', 'Conditional GETs (304) and CDN edge caching.', 'left', 'HTTP', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('HTTP/1.1 vs HTTP/2 vs HTTP/3', 'Keep-alive, binary framing/multiplexing, and QUIC over UDP.', 'left', 'HTTP', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Inspect Full Exchange with curl -v', 'View TCP connect, headers, redirects, and HTTP/2 frames.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Debug Cache-Control & ETag', 'Test conditional 304 Not Modified responses.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '9. TLS / HTTPS & Public Key Infrastructure',
          'Symmetric vs asymmetric crypto, TLS 1.2 vs 1.3 handshake, X.509 certificates, and CAs.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'TLS & PKI',
          [
            st('Why TLS Uses Hybrid Encryption', 'Asymmetric key exchange (ECDHE) + symmetric AEAD data.', 'left', 'TLS & PKI', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('TLS 1.3 Handshake (1-RTT)', 'Key share, server cert, Finished, and forward secrecy.', 'left', 'TLS & PKI', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Certificates, CAs & Chain of Trust', 'Root CAs, intermediates, SANs, and SNI.', 'left', 'TLS & PKI', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('mTLS (Mutual TLS)', 'Authenticating both client and server in service meshes.', 'left', 'TLS & PKI', { difficulty: 'intermediate', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Inspect Cert Chain with openssl s_client', 'View TLS version, cipher suite, and certificate chain.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Generate Self-Signed Cert & Test HTTPS', 'Serve local HTTPS and verify SAN matching.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
      ]),
      mod('Tier 2 · Should Master', 'Production networking: IPv6, firewalls, load balancers, proxies, WebSockets/gRPC, and packet diagnostics.', [
        tp(
          '10. IPv6 Fundamentals',
          '128-bit addressing, shorthand rules, SLAAC, NDP vs ARP, and dual-stack transitions.',
          { difficulty: 'intermediate', hours: 2.5, badge: null },
          'IPV6',
          [
            st('IPv6 Notation & Address Types', 'Zero compression, ::1, link-local (fe80::), and global unicast.', 'left', 'IPV6', { difficulty: 'beginner', hours: 0.5 }),
            st('NDP & SLAAC', 'Replacing ARP and optional DHCPv6 with Neighbor Discovery.', 'left', 'IPV6', { difficulty: 'intermediate', hours: 0.5 }),
            st('Dual-Stack & Happy Eyeballs', 'Coexisting IPv4/IPv6 without connection stalls.', 'left', 'IPV6', { difficulty: 'intermediate', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Compress & Expand IPv6 Addresses', 'Practice canonical RFC 5952 notation.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
            st('Test IPv6 Connectivity with ping -6 / curl -6', 'Verify AAAA resolution and reachability.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
          ]
        ),
        tp(
          '11. Proxies, Reverse Proxies & Load Balancers',
          'Forward vs reverse proxies, L4 vs L7 load balancing, health checks, and CDNs.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'LOAD BALANCING',
          [
            st('Forward vs Reverse Proxy', 'Client-side anonymity/filtering vs server-side routing/TLS termination.', 'left', 'LOAD BALANCING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('L4 (TCP) vs L7 (HTTP) Load Balancing', 'Packet-level forwarding vs path/header-aware routing.', 'left', 'LOAD BALANCING', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Algorithms & Health Checks', 'Round-robin, least connections, consistent hashing, active probes.', 'left', 'LOAD BALANCING', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('CDNs & Edge Termination', 'Anycast edge POPs reducing TLS and static asset RTT.', 'left', 'LOAD BALANCING', { difficulty: 'intermediate', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Configure Nginx Reverse Proxy', 'Proxy traffic to two local backends with health checks.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Inspect X-Forwarded-For & Via Headers', 'Verify client IP preservation behind proxies.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
          ]
        ),
        tp(
          '12. Firewalls, VPNs & Zero Trust Basics',
          'Stateless vs stateful firewalls, iptables/nftables, WireGuard/IPsec VPNs, and SSH tunneling.',
          { difficulty: 'intermediate', hours: 2.5, badge: null },
          'SECURITY & VPN',
          [
            st('Stateless ACLs vs Stateful Firewalls', 'Connection tracking (conntrack) vs per-packet rules.', 'left', 'SECURITY & VPN', { difficulty: 'intermediate', hours: 0.5 }),
            st('VPNs (WireGuard & IPsec)', 'Encrypted tunnels over untrusted networks.', 'left', 'SECURITY & VPN', { difficulty: 'intermediate', hours: 0.5 }),
            st('SSH Port Forwarding', 'Local (-L), remote (-R), and dynamic (-D) SOCKS tunnels.', 'left', 'SECURITY & VPN', { difficulty: 'intermediate', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Create an SSH Local Port Forward', 'Tunnel a remote localhost service securely.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
            st('Design Subnet Firewall Rules', 'Write least-privilege ingress/egress rules for a 3-tier app.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '13. Real-Time Protocols (WebSockets, SSE, gRPC)',
          'Full-duplex WebSockets, Server-Sent Events, gRPC over HTTP/2, and WebRTC overview.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'REAL-TIME',
          [
            st('HTTP Polling vs SSE vs WebSockets', 'Unidirectional push vs full-duplex binary/text frames.', 'left', 'REAL-TIME', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('WebSocket Upgrade Handshake', '101 Switching Protocols and persistent frame exchange.', 'left', 'REAL-TIME', { difficulty: 'intermediate', hours: 0.5 }),
            st('gRPC & Protocol Buffers', 'Binary RPC over multiplexed HTTP/2 streams.', 'left', 'REAL-TIME', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Inspect WebSocket Upgrade in DevTools', 'Observe 101 status and individual WS frames.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
            st('Compare SSE vs WebSocket Reconnects', 'Test automatic Last-Event-ID recovery in SSE.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '14. Network Diagnostics & Packet Analysis',
          'tcpdump, Wireshark display filters, ss/netstat, DNS/TLS debugging, and reading packet captures.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'DIAGNOSTICS',
          [
            st('Wireshark & tcpdump Filters', 'Capture BPF filters vs display filters (tcp.analysis.flags).', 'left', 'DIAGNOSTICS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Diagnosing Retransmits & Resets', 'Spotting packet loss, RSTs, and zero-window stalls.', 'left', 'DIAGNOSTICS', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('CLI Triage Toolkit', 'ping, traceroute, dig, curl, nc, and ss.', 'left', 'DIAGNOSTICS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Capture & Filter HTTP/TLS with tcpdump', 'Save a `.pcap` and inspect it in Wireshark.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Diagnose a Simulated Connection Refused vs Timeout', 'Contrast RST (port closed) vs silent drop (firewall).', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
      ]),
      mod('Tier 3 · Good to Know / Advanced', 'Specialized networking: wireless/cellular, SD-WAN/SDN, BGP/Anycast deep dive, DoH/DNSSEC, and socket programming.', [
        tp(
          '15. DNSSEC, DoH & DoT',
          'Cryptographic DNS authentication (RRSIG/DNSKEY) and encrypted DNS transport.',
          { difficulty: 'advanced', hours: 2, badge: 'optional' },
          'DNS SECURITY',
          [
            st('DNS Spoofing & Cache Poisoning', 'Why classic UDP port-53 DNS is vulnerable.', 'left', 'DNS SECURITY', { difficulty: 'intermediate', hours: 0.5 }),
            st('DNSSEC Chain of Trust', 'Signing zone records with DNSKEY and DS records.', 'left', 'DNS SECURITY', { difficulty: 'advanced', hours: 0.5 }),
            st('DNS over HTTPS (DoH) & TLS (DoT)', 'Encrypting stub-to-recursive DNS queries.', 'left', 'DNS SECURITY', { difficulty: 'intermediate', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Verify DNSSEC with dig +dnssec', 'Inspect AD flag and RRSIG records.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
            st('Query a DoH Endpoint with curl', 'Send an `application/dns-json` query.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
          ]
        ),
        tp(
          '16. Wireless, Wi-Fi (802.11) & Cellular Basics',
          'CSMA/CA, hidden node problem, 2.4/5/6 GHz bands, WPA3, and 4G/5G core concepts.',
          { difficulty: 'intermediate', hours: 2, badge: 'optional' },
          'WIRELESS',
          [
            st('CSMA/CA & RTS/CTS', 'Why Wi-Fi uses collision avoidance instead of Ethernet CD.', 'left', 'WIRELESS', { difficulty: 'intermediate', hours: 0.5 }),
            st('Spectrum, Channels & WPA3', 'Channel overlap, MIMO, and SAE handshake.', 'left', 'WIRELESS', { difficulty: 'beginner', hours: 0.5 }),
            st('Cellular Handoff & Latency', 'RAN, core network, and mobile IP mobility.', 'left', 'WIRELESS', { difficulty: 'intermediate', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Scan Local Wi-Fi Channels', 'Identify congested 2.4 GHz vs clean 5 GHz channels.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
            st('Compare Wi-Fi vs Wired Jitter', 'Run ping variance tests on both interfaces.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
          ]
        ),
        tp(
          '17. BGP, Peering & Anycast Deep Dive',
          'ASNs, transit vs peering, BGP attributes (AS-PATH, LocalPref), and route hijacking (RPKI).',
          { difficulty: 'advanced', hours: 2.5, badge: 'optional' },
          'BGP & ANYCAST',
          [
            st('Transit vs IXP Peering', 'How ISPs and CDNs exchange traffic economically.', 'left', 'BGP & ANYCAST', { difficulty: 'intermediate', hours: 0.5 }),
            st('BGP Path Selection Attributes', 'LocalPref, AS-PATH length, MED, and hot-potato routing.', 'left', 'BGP & ANYCAST', { difficulty: 'advanced', hours: 0.5 }),
            st('RPKI & Route Hijack Prevention', 'Cryptographic Route Origin Authorizations (ROAs).', 'left', 'BGP & ANYCAST', { difficulty: 'advanced', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Look Up ASN & Prefixes via whois / BGPView', 'Trace which ASN owns a major cloud IP.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
            st('Map Anycast DNS Routing', 'Query 1.1.1.1 or 8.8.8.8 and inspect closest POP.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '18. Software-Defined Networking (SDN) & Overlay Networks',
          'Control/data plane separation, VXLAN overlays, and Kubernetes CNI networking.',
          { difficulty: 'advanced', hours: 2.5, badge: 'optional' },
          'SDN & OVERLAYS',
          [
            st('Control Plane vs Data Plane', 'Centralized programmable controllers vs switch ASICs.', 'left', 'SDN & OVERLAYS', { difficulty: 'intermediate', hours: 0.5 }),
            st('VXLAN & Overlay Tunnels', 'Encapsulating L2 frames inside UDP over L3 fabrics.', 'left', 'SDN & OVERLAYS', { difficulty: 'advanced', hours: 0.5 }),
            st('Container & Pod Networking (CNI)', 'veth pairs, Linux bridges, and eBPF datapaths (Cilium).', 'left', 'SDN & OVERLAYS', { difficulty: 'advanced', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Inspect Docker Bridge & veth Pairs', 'Trace a container packet from eth0 to host eth0.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
            st('Calculate VXLAN MTU Overhead', 'Account for 50-byte outer header encapsulation.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '19. Quality of Service (QoS) & Traffic Shaping',
          'Token bucket, leaky bucket, DSCP marking, and bufferbloat mitigation.',
          { difficulty: 'advanced', hours: 2, badge: 'optional' },
          'QOS',
          [
            st('Token Bucket vs Leaky Bucket', 'Allowing controlled bursts vs smoothing output rate.', 'left', 'QOS', { difficulty: 'intermediate', hours: 0.5 }),
            st('Bufferbloat & CoDel / FQ-CoDel', 'Why oversized router queues spike latency under load.', 'left', 'QOS', { difficulty: 'advanced', hours: 0.5 }),
            st('DSCP & Priority Queuing', 'Marking voice/video packets for low-latency queues.', 'left', 'QOS', { difficulty: 'intermediate', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Simulate Token Bucket Rate Limiter', 'Implement burst + refill rate in 30 lines of code.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
            st('Test Latency Under Load', 'Measure ping RTT during a large upload/download.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
          ]
        ),
        tp(
          '20. Socket Programming & Network Capstone',
          'Raw BSD sockets, framing messages over TCP, timeouts, and building a concurrent network tool.',
          { difficulty: 'intermediate', hours: 4, badge: 'recommended' },
          'CAPSTONE',
          [
            st('TCP Stream Framing', 'Length-prefixing vs delimiter framing (since TCP has no message boundaries).', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Timeouts, Retries & Graceful Close', 'Connect/read timeouts, exponential backoff, and FIN handling.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Build a Multi-User TCP Chat or HTTP/1.1 Server', 'Implement framing, concurrent clients, and clean shutdown.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1.5, badge: 'recommended' }),
            st('Verify Wire Traffic with Wireshark', 'Capture and validate every packet of your server.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
      ]),
    ],
  }),
  tpl({
    id: 'dbms',
    category: 'Foundations',
    title: 'Database Management Systems',
    shortTitle: 'DBMS',
    description: 'Complete 20-phase DBMS roadmap divided into 3 priority tiers: Tier 1 (Must Master), Tier 2 (Strong Understanding), and Tier 3 (Advanced & Production).',
    difficulty: 'intermediate',
    tags: ['dbms', 'sql', 'transactions', 'indexing', 'normalization', 'nosql', 'distributed-db'],
    version: 4,
    modules: [
      mod('Tier 1 · Must Master', 'Highest priority placement & backend core: DBMS fundamentals, ER model, keys & constraints, SQL, joins, subqueries, FDs, normalization, ACID, and indexing.', [
        tp(
          '1. DBMS Fundamentals',
          'Phase 1: Understand what databases are and why we need database management systems.',
          { difficulty: 'beginner', hours: 4, badge: 'recommended' },
          'CORE CONCEPTS',
          [
            st('Introduction to Data', 'What raw data is and how structured data is organized.', 'left', 'CORE CONCEPTS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('What is a Database & DBMS?', 'Definition of a database and Database Management System.', 'left', 'CORE CONCEPTS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Characteristics & Applications of DBMS', 'Self-describing nature, abstraction, multi-user access, and real-world applications.', 'left', 'CORE CONCEPTS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Advantages & Disadvantages of DBMS', 'Benefits over flat files alongside cost, complexity, and overhead tradeoffs.', 'left', 'CORE CONCEPTS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('File System vs DBMS', 'Redundancy, inconsistency, concurrency, atomicity, and security gaps in file systems.', 'left', 'CORE CONCEPTS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('DBMS vs RDBMS', 'Relational tables, keys, and integrity rules vs general DBMS.', 'left', 'CORE CONCEPTS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Database Users & DBA', 'End users, application programmers, designers, and Database Administrator (DBA) duties.', 'left', 'CORE CONCEPTS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Database Languages (DDL, DML, DQL, DCL, TCL)', 'Data Definition, Manipulation, Query, Control, and Transaction Control Languages.', 'left', 'CORE CONCEPTS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE & APPLICATION',
          [
            st('Map File System Failures to DBMS Features', 'Identify how DBMS solves redundancy, concurrent writes, and crash recovery.', 'right', 'PRACTICE & APPLICATION', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Classify Commands into DDL/DML/DQL/DCL/TCL', 'Categorize real SQL statements into their exact language families.', 'right', 'PRACTICE & APPLICATION', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '2. ER Model & ER Diagrams',
          'Phase 3: Conceptual database design using entities, attributes, relationships, cardinalities, and EER modeling.',
          { difficulty: 'beginner', hours: 5, badge: 'recommended' },
          'CORE CONCEPTS',
          [
            st('Introduction to ER Model, Entity & Entity Set', 'Entities, entity types, and entity sets in conceptual modeling.', 'left', 'CORE CONCEPTS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Attributes & Types (Simple, Composite, Multi-Valued, Derived, Key)', 'Simple vs composite, single-valued vs multi-valued, derived, and key attributes.', 'left', 'CORE CONCEPTS', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
            st('Relationships & Degree (Unary, Binary, Ternary)', 'Relationship sets and unary, binary, and ternary relationship degrees.', 'left', 'CORE CONCEPTS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Cardinality Ratios (1:1, 1:N, M:1, M:N)', 'One-to-One, One-to-Many, Many-to-One, and Many-to-Many cardinalities.', 'left', 'CORE CONCEPTS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Participation Constraints (Total & Partial)', 'Mandatory (total) vs optional (partial) entity participation.', 'left', 'CORE CONCEPTS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Strong Entity, Weak Entity & ER Notations', 'Identifying owners, partial keys, double-line/rectangle ER diagram notations.', 'left', 'CORE CONCEPTS', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
            st('Extended ER (Specialization, Generalization, Aggregation)', 'Top-down specialization, bottom-up generalization, and aggregation in EER.', 'left', 'CORE CONCEPTS', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          ],
          'PRACTICE & APPLICATION',
          [
            st('Design Student Management System ER Diagram', 'Model students, courses, departments, enrollments, and weak entities.', 'right', 'PRACTICE & APPLICATION', { difficulty: 'beginner', hours: 1.5, badge: 'recommended' }),
            st('Convert ER Diagram to Relational Tables', 'Translate entities, M:N relationships, and weak entities into SQL schemas.', 'right', 'PRACTICE & APPLICATION', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
          ]
        ),
        tp(
          '3. Keys & Constraints',
          'Phase 5: High-priority interview & SQL topic covering all 9 key types and 9 integrity/column constraints.',
          { difficulty: 'beginner', hours: 4, badge: 'recommended' },
          'CORE CONCEPTS',
          [
            st('Super Key & Candidate Key', 'Super keys and minimal super keys (candidate keys).', 'left', 'CORE CONCEPTS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Primary Key & Alternate Key', 'Choosing the primary key and understanding remaining alternate keys.', 'left', 'CORE CONCEPTS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Foreign Key & Composite Key', 'Cross-table foreign key references and multi-column composite keys.', 'left', 'CORE CONCEPTS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Unique, Surrogate & Natural Keys', 'Unique keys and when to use surrogate vs natural keys.', 'left', 'CORE CONCEPTS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Primary Key vs Unique Key', 'Nullability, count per table, and indexing differences.', 'left', 'CORE CONCEPTS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Domain, Entity & Referential Integrity Constraints', 'Valid value domains, non-null PKs, and FK referential integrity rules.', 'left', 'CORE CONCEPTS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('NOT NULL, UNIQUE, CHECK & DEFAULT Constraints', 'Enforce column and table-level validation rules in SQL DDL.', 'left', 'CORE CONCEPTS', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
          ],
          'PRACTICE & APPLICATION',
          [
            st('Derive All Candidate Keys for Sample Relations', 'Practice identifying super keys, candidate keys, and alternate keys.', 'right', 'PRACTICE & APPLICATION', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Write SQL DDL with PK, FK, CHECK & UNIQUE', 'Enforce entity and referential integrity with ON DELETE/UPDATE actions.', 'right', 'PRACTICE & APPLICATION', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
          ]
        ),
        tp(
          '4. SQL Fundamentals (Intro, Operators, Clauses & Aggregates)',
          'Phase 6.1–6.4: Learn SQL practically using MySQL or PostgreSQL.',
          { difficulty: 'beginner', hours: 5, badge: 'recommended' },
          'CORE CONCEPTS',
          [
            st('What is SQL? & SQL vs MySQL vs PostgreSQL', 'SQL standard vs relational database engines.', 'left', 'CORE CONCEPTS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('SQL Data Types & Commands Classification', 'Numeric, string, date/time types and DDL/DML/DQL/DCL/TCL.', 'left', 'CORE CONCEPTS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Database & Table CRUD (CREATE, INSERT, SELECT, UPDATE, DELETE, DROP)', 'Create databases/tables, insert, retrieve, update, delete, and drop.', 'left', 'CORE CONCEPTS', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
            st('Arithmetic, Comparison & Logical Operators', '+, -, *, /, =, !=, <, >, AND, OR, NOT.', 'left', 'CORE CONCEPTS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('BETWEEN, IN, NOT IN, LIKE, IS NULL, DISTINCT, LIMIT & OFFSET', 'Pattern matching, range checks, null checks, deduplication, and pagination.', 'left', 'CORE CONCEPTS', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
            st('SQL Clauses (SELECT, FROM, WHERE, GROUP BY, HAVING, ORDER BY)', 'Execution order and filtering before vs after grouping.', 'left', 'CORE CONCEPTS', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
            st('Aggregate Functions (COUNT, SUM, AVG, MIN, MAX)', 'Summarize grouped rows and handle NULLs in aggregates.', 'left', 'CORE CONCEPTS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE & APPLICATION',
          [
            st('Set Up MySQL/PostgreSQL & Run CRUD Drills', 'Create tables, insert sample records, and practice filtering/sorting.', 'right', 'PRACTICE & APPLICATION', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
            st('Solve GROUP BY + HAVING + Aggregate Queries', 'Write reporting queries using WHERE, GROUP BY, HAVING, and ORDER BY.', 'right', 'PRACTICE & APPLICATION', { difficulty: 'beginner', hours: 1.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '5. SQL Joins',
          'Phase 6.5: Very important for placements — master all join types and multi-table queries.',
          { difficulty: 'intermediate', hours: 4, badge: 'recommended' },
          'CORE CONCEPTS',
          [
            st('Introduction to Joins & INNER JOIN', 'Combine matching rows across related tables.', 'left', 'CORE CONCEPTS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('LEFT JOIN & RIGHT JOIN', 'Preserve unmatched rows from left or right tables.', 'left', 'CORE CONCEPTS', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
            st('FULL OUTER JOIN & CROSS JOIN', 'Union of left/right unmatched rows and Cartesian products.', 'left', 'CORE CONCEPTS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('SELF JOIN & NATURAL JOIN', 'Hierarchical self-joins (employee-manager) and implicit natural joins.', 'left', 'CORE CONCEPTS', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Joining Multiple Tables & Joins vs Subqueries', 'Chain 3+ tables cleanly and know when joins beat subqueries.', 'left', 'CORE CONCEPTS', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          ],
          'PRACTICE & APPLICATION',
          [
            st('Solve 10 Placement Multi-Table Join Problems', 'Practice INNER, LEFT, SELF, and multi-table joins on realistic schemas.', 'right', 'PRACTICE & APPLICATION', { difficulty: 'intermediate', hours: 2, badge: 'recommended' }),
          ]
        ),
        tp(
          '6. SQL Subqueries',
          'Phase 6.6: Single-row, multi-row, nested, correlated subqueries, EXISTS, ANY, and ALL.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'CORE CONCEPTS',
          [
            st('Introduction, Single-Row & Multiple-Row Subqueries', 'Scalar vs multi-row subqueries in WHERE, SELECT, and FROM.', 'left', 'CORE CONCEPTS', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Nested & Correlated Subqueries', 'Inner queries referencing outer columns row by row.', 'left', 'CORE CONCEPTS', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('EXISTS, NOT EXISTS, ANY, ALL & IN with Subqueries', 'Short-circuit existence checks and quantified comparisons.', 'left', 'CORE CONCEPTS', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          ],
          'PRACTICE & APPLICATION',
          [
            st('Nth Highest Salary & Correlated Filter Drills', 'Solve classic interview subquery problems and compare IN vs EXISTS.', 'right', 'PRACTICE & APPLICATION', { difficulty: 'intermediate', hours: 1.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '7. Functional Dependencies',
          'Phase 7: Essential theory for normalization, candidate key derivation, and minimal covers.',
          { difficulty: 'intermediate', hours: 4, badge: 'recommended' },
          'CORE CONCEPTS',
          [
            st('Introduction & Trivial / Non-Trivial / Completely Non-Trivial FDs', 'Understand X → Y determinant-dependent relationships and triviality.', 'left', 'CORE CONCEPTS', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Full, Partial & Transitive Dependencies', 'Identify partial key dependencies and transitive chains.', 'left', 'CORE CONCEPTS', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Attribute Closure (X+) & Finding Candidate Keys', 'Compute attribute closures to derive all candidate keys.', 'left', 'CORE CONCEPTS', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Armstrong’s Axioms (Reflexivity, Augmentation, Transitivity)', 'Infer all valid FDs using sound and complete inference rules.', 'left', 'CORE CONCEPTS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Minimal Cover & Canonical Cover', 'Remove extraneous attributes and redundant dependencies.', 'left', 'CORE CONCEPTS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE & APPLICATION',
          [
            st('Compute Closure, Candidate Keys & Minimal Cover', 'Solve 5 end-to-end FD problems by hand.', 'right', 'PRACTICE & APPLICATION', { difficulty: 'intermediate', hours: 1.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '8. Normalization & Denormalization',
          'Phase 8: Important for interviews — anomalies, 1NF to 5NF, lossless join, and dependency preservation.',
          { difficulty: 'intermediate', hours: 5, badge: 'recommended' },
          'CORE CONCEPTS',
          [
            st('Problems Without Normalization (Insertion, Update, Deletion Anomalies)', 'Why unnormalized tables corrupt data on inserts, updates, and deletes.', 'left', 'CORE CONCEPTS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('First Normal Form (1NF) & Second Normal Form (2NF)', 'Atomic values and eliminating partial dependencies.', 'left', 'CORE CONCEPTS', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Third Normal Form (3NF) & Boyce-Codd Normal Form (BCNF)', 'Eliminating transitive dependencies and ensuring every determinant is a superkey.', 'left', 'CORE CONCEPTS', { difficulty: 'intermediate', hours: 1.5, badge: 'recommended' }),
            st('Fourth Normal Form (4NF) & Fifth Normal Form (5NF)', 'Multi-valued dependencies (4NF) and join dependencies (5NF).', 'left', 'CORE CONCEPTS', { difficulty: 'advanced', hours: 1, badge: 'recommended' }),
            st('Lossless vs Lossy Decomposition & Dependency Preservation', 'Verify decompositions preserve all tuples and functional dependencies.', 'left', 'CORE CONCEPTS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Normalization vs Denormalization', 'Read-performance vs write-integrity tradeoffs in real systems.', 'left', 'CORE CONCEPTS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE & APPLICATION',
          [
            st('Normalize an E-Commerce Schema to BCNF', 'Decompose an unnormalized order/customer/product schema step by step.', 'right', 'PRACTICE & APPLICATION', { difficulty: 'intermediate', hours: 1.5, badge: 'recommended' }),
            st('Test Lossless Join & Dependency Preservation', 'Verify candidate decompositions with the chase/intersection test.', 'right', 'PRACTICE & APPLICATION', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          ]
        ),
        tp(
          '9. Transactions & ACID Properties',
          'Phase 9: Critical for backend development — states, ACID, schedules, serializability, and recoverability.',
          { difficulty: 'intermediate', hours: 4, badge: 'recommended' },
          'CORE CONCEPTS',
          [
            st('Introduction, Transaction States & Lifecycle', 'Active, Partially Committed, Failed, Aborted, and Committed states.', 'left', 'CORE CONCEPTS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('ACID Properties (Atomicity, Consistency, Isolation, Durability)', 'The four core guarantees of reliable database transactions.', 'left', 'CORE CONCEPTS', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('COMMIT, ROLLBACK & SAVEPOINT', 'Transaction control commands and partial rollbacks.', 'left', 'CORE CONCEPTS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Serial & Non-Serial Schedules', 'Interleaved execution of concurrent transactions.', 'left', 'CORE CONCEPTS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Conflict Serializability & View Serializability', 'Precedence graphs, conflict-equivalent schedules, and blind writes.', 'left', 'CORE CONCEPTS', { difficulty: 'advanced', hours: 1, badge: 'recommended' }),
            st('Recoverable, Cascading Rollback, Cascadeless & Strict Schedules', 'Preventing dirty-read cascading aborts.', 'left', 'CORE CONCEPTS', { difficulty: 'advanced', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE & APPLICATION',
          [
            st('Precedence Graph Serializability Drills', 'Test 5 interleaved schedules for conflict and view serializability.', 'right', 'PRACTICE & APPLICATION', { difficulty: 'intermediate', hours: 1.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '10. Indexing & Hashing',
          'Phase 12: Very important for backend — index structures, B-Trees, hashing, and scan optimization.',
          { difficulty: 'intermediate', hours: 5, badge: 'recommended' },
          'CORE CONCEPTS',
          [
            st('Introduction & Why Indexing is Required', 'Speeding up reads vs write amplification and storage overhead.', 'left', 'CORE CONCEPTS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Primary, Secondary & Clustering Index', 'Ordered key indexes, non-key secondary indexes, and clustering.', 'left', 'CORE CONCEPTS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Dense, Sparse & Multilevel Indexing', 'Entries per record vs per block and multi-level index trees.', 'left', 'CORE CONCEPTS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('B-Tree & B+ Tree', 'Balanced search trees, leaf-level linked lists, and range queries.', 'left', 'CORE CONCEPTS', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Hashing (Static, Dynamic, Extendible, Linear)', 'Hash buckets, overflow chains, and dynamic directory/linear splitting.', 'left', 'CORE CONCEPTS', { difficulty: 'advanced', hours: 1, badge: 'recommended' }),
            st('Composite, Unique, Clustered vs Non-Clustered & Covering Index', 'Leftmost-prefix rule, clustered table order, and index-only scans.', 'left', 'CORE CONCEPTS', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Index Scan vs Full Table Scan & Pros/Cons', 'Selectivity thresholds and when a full scan beats an index.', 'left', 'CORE CONCEPTS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE & APPLICATION',
          [
            st('Fix Slow Full-Table Scans with Composite & Covering Indexes', 'Benchmark query speedup before and after adding proper indexes.', 'right', 'PRACTICE & APPLICATION', { difficulty: 'intermediate', hours: 1.5, badge: 'recommended' }),
          ]
        ),
      ]),
      mod('Tier 2 · Strong Understanding', 'High priority depth & internals: architecture, relational algebra, advanced SQL (CTEs, windows, views, triggers), concurrency, deadlocks, storage, query optimization, and recovery.', [
        tp(
          '1. Database Architecture & Data Models',
          'Phase 2: System tiers, 3-schema architecture, data independence, schema vs instance, and 5 data models.',
          { difficulty: 'beginner', hours: 3, badge: 'alternative' },
          'CORE CONCEPTS',
          [
            st('One-Tier, Two-Tier & Three-Tier Architecture', 'Client-server and multi-tier database system architectures.', 'left', 'CORE CONCEPTS', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
            st('Three-Schema Architecture (External, Conceptual, Internal)', 'View level, logical conceptual level, and physical storage level.', 'left', 'CORE CONCEPTS', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
            st('Data Independence (Logical & Physical) & Abstraction', 'Changing schemas or storage without breaking upper layers.', 'left', 'CORE CONCEPTS', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
            st('Database Schema vs Instance', 'Static structure definition vs snapshot of data at a point in time.', 'left', 'CORE CONCEPTS', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
            st('Data Models (Hierarchical, Network, Relational, Object, Object-Relational)', 'Compare legacy tree/graph models with relational and object models.', 'left', 'CORE CONCEPTS', { difficulty: 'beginner', hours: 1, badge: 'alternative' }),
          ],
          'PRACTICE & APPLICATION',
          [
            st('Trace a Schema Change Across 3 Levels', 'Verify how Logical and Physical Data Independence isolate applications.', 'right', 'PRACTICE & APPLICATION', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '2. Relational Model & Relational Algebra',
          'Phase 4: Formal relational concepts, algebraic operators, derived operations, and relational calculus.',
          { difficulty: 'intermediate', hours: 3.5, badge: 'alternative' },
          'CORE CONCEPTS',
          [
            st('Relation, Tuple, Attribute, Domain, Degree & Cardinality', 'Core terminology of the relational data model.', 'left', 'CORE CONCEPTS', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
            st('Relational Schema, Instance & Relational Integrity', 'Schema constraints and valid relation states.', 'left', 'CORE CONCEPTS', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
            st('Relational Algebra (σ, π, ∪, −, ×, ρ)', 'Selection, Projection, Union, Set Difference, Cartesian Product, Rename.', 'left', 'CORE CONCEPTS', { difficulty: 'intermediate', hours: 1, badge: 'alternative' }),
            st('Derived Operations (Intersection, Join, Natural Join, Division)', 'Expressing joins and universal quantification (division) algebraically.', 'left', 'CORE CONCEPTS', { difficulty: 'intermediate', hours: 1, badge: 'alternative' }),
            st('Relational Calculus (Tuple & Domain)', 'Declarative TRC and DRC query expressions.', 'left', 'CORE CONCEPTS', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE & APPLICATION',
          [
            st('Translate 10 English Queries to Relational Algebra', 'Write σ/π/⋈/÷ expressions and verify equivalent SQL.', 'right', 'PRACTICE & APPLICATION', { difficulty: 'intermediate', hours: 1.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '3. SQL Advanced Concepts (CTEs, Windows, Views & Triggers)',
          'Phase 6.7: Set operations, conditional logic, CTEs, window functions, views, procedures, triggers, and cursors.',
          { difficulty: 'intermediate', hours: 4.5, badge: 'alternative' },
          'CORE CONCEPTS',
          [
            st('UNION, UNION ALL, INTERSECT & EXCEPT / MINUS', 'Combine and diff query result sets.', 'left', 'CORE CONCEPTS', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('CASE Statements, COALESCE & NULLIF', 'Conditional expressions and safe NULL handling in SQL.', 'left', 'CORE CONCEPTS', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Common Table Expressions (CTEs) & Recursive CTEs', 'Readable multi-step queries and hierarchical tree/graph traversal.', 'left', 'CORE CONCEPTS', { difficulty: 'intermediate', hours: 1, badge: 'alternative' }),
            st('Window Functions (ROW_NUMBER, RANK, DENSE_RANK, LEAD, LAG, FIRST/LAST_VALUE, PARTITION BY)', 'Analytics, ranking, and sliding window calculations without collapsing rows.', 'left', 'CORE CONCEPTS', { difficulty: 'intermediate', hours: 1.5, badge: 'alternative' }),
            st('Views, Materialized Views & Temporary Tables', 'Virtual tables, precomputed cached views, and session temp tables.', 'left', 'CORE CONCEPTS', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Stored Procedures, User-Defined Functions, Triggers & Cursors', 'Server-side programmable logic, event triggers, and row-by-row cursors.', 'left', 'CORE CONCEPTS', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE & APPLICATION',
          [
            st('Top-N per Group & Running Totals with Windows', 'Solve classic interview SQL problems using CTEs and Window Functions.', 'right', 'PRACTICE & APPLICATION', { difficulty: 'intermediate', hours: 1.5, badge: 'alternative' }),
            st('Build a Materialized View & Audit Trigger', 'Create a summary view and an automated change-log trigger.', 'right', 'PRACTICE & APPLICATION', { difficulty: 'intermediate', hours: 1, badge: 'alternative' }),
          ]
        ),
        tp(
          '4. Concurrency Control & Isolation Levels',
          'Phase 10: Concurrent transaction anomalies, lock protocols, 2PL, timestamp, OCC, MVCC, and isolation levels.',
          { difficulty: 'advanced', hours: 4.5, badge: 'alternative' },
          'CORE CONCEPTS',
          [
            st('Concurrency Problems (Lost Update, Dirty Read, Non-Repeatable Read, Phantom Read)', 'Understand all 4 classic anomalies under interleaved transactions.', 'left', 'CORE CONCEPTS', { difficulty: 'intermediate', hours: 1, badge: 'alternative' }),
            st('Lock-Based Protocols (Shared & Exclusive Locks)', 'S-locks, X-locks, and lock compatibility matrices.', 'left', 'CORE CONCEPTS', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Two-Phase Locking (2PL, Strict 2PL, Rigorous 2PL)', 'Growing/shrinking phases and why Strict/Rigorous 2PL prevent cascading aborts.', 'left', 'CORE CONCEPTS', { difficulty: 'advanced', hours: 1, badge: 'alternative' }),
            st('Timestamp-Based & Optimistic Concurrency Control', 'Thomas write rule, timestamp ordering, and read-validate-write OCC.', 'left', 'CORE CONCEPTS', { difficulty: 'advanced', hours: 1, badge: 'alternative' }),
            st('Multi-Version Concurrency Control (MVCC)', 'Snapshot isolation where readers never block writers.', 'left', 'CORE CONCEPTS', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
            st('Isolation Levels (Read Uncommitted, Read Committed, Repeatable Read, Serializable)', 'Which anomalies each SQL isolation level permits or prevents.', 'left', 'CORE CONCEPTS', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE & APPLICATION',
          [
            st('Reproduce Lost Update & Apply Optimistic Locking', 'Simulate concurrent updates across 2 sessions under Read Committed vs Serializable.', 'right', 'PRACTICE & APPLICATION', { difficulty: 'advanced', hours: 1.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '5. Deadlocks',
          'Phase 11: Deadlock conditions, wait-for graphs, prevention/avoidance, detection, and recovery.',
          { difficulty: 'intermediate', hours: 3, badge: 'alternative' },
          'CORE CONCEPTS',
          [
            st('Deadlock Conditions & Resource Allocation Graph', 'Mutual exclusion, hold & wait, no preemption, circular wait, and wait-for graphs.', 'left', 'CORE CONCEPTS', { difficulty: 'intermediate', hours: 1, badge: 'alternative' }),
            st('Deadlock Prevention & Avoidance', 'Ordering lock acquisitions and preventing cycles.', 'left', 'CORE CONCEPTS', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Wait-Die & Wound-Wait Schemes', 'Non-preemptive vs preemptive timestamp deadlock prevention.', 'left', 'CORE CONCEPTS', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
            st('Deadlock Detection, Recovery & Timeout-Based Handling', 'Cycle detection, victim selection, rollback, and lock timeouts.', 'left', 'CORE CONCEPTS', { difficulty: 'advanced', hours: 1, badge: 'alternative' }),
          ],
          'PRACTICE & APPLICATION',
          [
            st('Trigger & Resolve a 2-Session SQL Deadlock', 'Reproduce a lock-order inversion deadlock and fix it cleanly.', 'right', 'PRACTICE & APPLICATION', { difficulty: 'intermediate', hours: 1, badge: 'alternative' }),
          ]
        ),
        tp(
          '6. File Organization & Storage',
          'Phase 13: Disk storage, memory hierarchy, blocks/pages, file organizations, and buffer pool management.',
          { difficulty: 'intermediate', hours: 3.5, badge: 'alternative' },
          'CORE CONCEPTS',
          [
            st('Database Storage Architecture, Disk Storage & Memory Hierarchy', 'Cache, RAM, SSD/HDD, and I/O bottlenecks.', 'left', 'CORE CONCEPTS', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Blocks, Pages, Records & Files', 'Slotted pages, fixed vs variable-length records, and block layout.', 'left', 'CORE CONCEPTS', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Heap & Sequential File Organization', 'Unordered heap inserts vs sorted sequential scan performance.', 'left', 'CORE CONCEPTS', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Hash & Clustered File Organization', 'Hash bucket placement and co-locating related records on disk.', 'left', 'CORE CONCEPTS', { difficulty: 'intermediate', hours: 1, badge: 'alternative' }),
            st('Buffer Management, Buffer Pool, Page Replacement & Disk Access Time', 'Pinning pages, dirty flags, LRU/Clock replacement, and seek/rotational latency.', 'left', 'CORE CONCEPTS', { difficulty: 'intermediate', hours: 1, badge: 'alternative' }),
          ],
          'PRACTICE & APPLICATION',
          [
            st('Estimate Disk I/O Cost Across File Organizations', 'Compare scan, equality, and range lookup costs for Heap vs Sequential vs Hash.', 'right', 'PRACTICE & APPLICATION', { difficulty: 'intermediate', hours: 1, badge: 'alternative' }),
          ]
        ),
        tp(
          '7. Query Processing & Optimization',
          'Phase 14: Query pipeline, execution plans, cost-based optimization, join algorithms, and EXPLAIN ANALYZE.',
          { difficulty: 'advanced', hours: 4, badge: 'alternative' },
          'CORE CONCEPTS',
          [
            st('Query Parsing, Translation & Evaluation', 'SQL lexer/parser, relational algebra tree, and evaluation engine.', 'left', 'CORE CONCEPTS', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Query Execution Plans & Cost-Based vs Rule-Based Optimization', 'Heuristic algebraic rewrites vs histogram/cardinality cost estimation.', 'left', 'CORE CONCEPTS', { difficulty: 'advanced', hours: 1, badge: 'alternative' }),
            st('Join Algorithms (Nested Loop, Block Nested Loop, Sort-Merge, Hash Join)', 'Compare I/O and memory tradeoffs of all 4 join execution strategies.', 'left', 'CORE CONCEPTS', { difficulty: 'advanced', hours: 1.5, badge: 'alternative' }),
            st('Selection, Projection, Index Optimization & EXPLAIN / EXPLAIN ANALYZE', 'Pushdown predicates, index-only plans, and reading actual execution timings.', 'left', 'CORE CONCEPTS', { difficulty: 'intermediate', hours: 1, badge: 'alternative' }),
          ],
          'PRACTICE & APPLICATION',
          [
            st('Read `EXPLAIN ANALYZE` & Tune Slow Queries', 'Diagnose sequential scans, bad join orders, and high buffer reads.', 'right', 'PRACTICE & APPLICATION', { difficulty: 'intermediate', hours: 1.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '8. Database Recovery Techniques',
          'Phase 15: Failure classification, log-based recovery, checkpoints, shadow paging, WAL, and backups.',
          { difficulty: 'advanced', hours: 3.5, badge: 'alternative' },
          'CORE CONCEPTS',
          [
            st('Failure Classification (Transaction, System Crash, Disk Failure)', 'Logical errors, power loss/OS crash, and media failure.', 'left', 'CORE CONCEPTS', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Log-Based Recovery (Deferred & Immediate Modification)', 'No-undo/redo deferred updates vs undo/redo immediate updates.', 'left', 'CORE CONCEPTS', { difficulty: 'advanced', hours: 1, badge: 'alternative' }),
            st('Checkpoints & Shadow Paging', 'Bounding recovery log scans with checkpoints and copy-on-write shadow pages.', 'left', 'CORE CONCEPTS', { difficulty: 'advanced', hours: 1, badge: 'alternative' }),
            st('Undo/Redo Operations, Write-Ahead Logging (WAL) & Backup/Restore', 'WAL protocol rules, force/steal policies, and physical/logical backups.', 'left', 'CORE CONCEPTS', { difficulty: 'advanced', hours: 1, badge: 'alternative' }),
          ],
          'PRACTICE & APPLICATION',
          [
            st('Trace Undo & Redo Lists After a Simulated Crash', 'Determine which transactions to Undo and Redo from a WAL log.', 'right', 'PRACTICE & APPLICATION', { difficulty: 'advanced', hours: 1, badge: 'alternative' }),
          ]
        ),
      ]),
      mod('Tier 3 · Advanced Knowledge', 'Later / Scale & Production: distributed databases, CAP theorem, sharding, NoSQL, database security, data warehousing, high availability, and Java/Spring Boot persistence.', [
        tp(
          '1. Distributed Databases',
          'Phase 16: Architecture, fragmentation, replication, 2PC/3PC, CAP theorem, eventual consistency, and sharding.',
          { difficulty: 'advanced', hours: 4, badge: 'learn_anytime' },
          'CORE CONCEPTS',
          [
            st('Centralized vs Distributed DBs & Architecture', 'Shared-nothing, shared-disk, and distributed query coordination.', 'left', 'CORE CONCEPTS', { difficulty: 'advanced', hours: 0.5, badge: 'learn_anytime' }),
            st('Data Fragmentation (Horizontal, Vertical, Hybrid)', 'Partitioning rows and columns across cluster nodes.', 'left', 'CORE CONCEPTS', { difficulty: 'advanced', hours: 0.5, badge: 'learn_anytime' }),
            st('Data Replication & Data Allocation', 'Full, partial, and strategic replica placement.', 'left', 'CORE CONCEPTS', { difficulty: 'advanced', hours: 0.5, badge: 'learn_anytime' }),
            st('Distributed Transactions, Two-Phase Commit (2PC) & Three-Phase Commit (3PC)', 'Coordinator/participant voting and blocking vs non-blocking commit.', 'left', 'CORE CONCEPTS', { difficulty: 'advanced', hours: 1, badge: 'learn_anytime' }),
            st('CAP Theorem, Consistency Models & Eventual Consistency', 'Consistency, Availability, Partition Tolerance, and PACELC tradeoffs.', 'left', 'CORE CONCEPTS', { difficulty: 'advanced', hours: 1, badge: 'learn_anytime' }),
            st('Database Sharding & Replication vs Sharding', 'Range/hash/directory sharding and scaling reads vs writes.', 'left', 'CORE CONCEPTS', { difficulty: 'advanced', hours: 0.5, badge: 'learn_anytime' }),
          ],
          'PRACTICE & APPLICATION',
          [
            st('Design a Sharding & Replication Strategy', 'Choose shard keys and consistency guarantees for a high-traffic app.', 'right', 'PRACTICE & APPLICATION', { difficulty: 'advanced', hours: 1, badge: 'learn_anytime' }),
          ]
        ),
        tp(
          '2. NoSQL Databases',
          'Phase 17: SQL vs NoSQL, 4 NoSQL models, MongoDB, Redis, and NoSQL consistency models.',
          { difficulty: 'intermediate', hours: 4, badge: 'learn_anytime' },
          'CORE CONCEPTS',
          [
            st('Introduction to NoSQL & SQL vs NoSQL', 'Schema flexibility, horizontal scaling, and workload fit.', 'left', 'CORE CONCEPTS', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
            st('Types of NoSQL (Key-Value, Document, Column-Family, Graph)', 'Compare all 4 NoSQL paradigms and their ideal use cases.', 'left', 'CORE CONCEPTS', { difficulty: 'intermediate', hours: 1, badge: 'learn_anytime' }),
            st('MongoDB (Collections, Documents, CRUD, Indexing, Aggregation Pipeline)', 'Document modeling, B-tree indexes, and multi-stage aggregations.', 'left', 'CORE CONCEPTS', { difficulty: 'intermediate', hours: 1, badge: 'learn_anytime' }),
            st('Redis (Data Structures, Caching, Persistence)', 'Strings/Hashes/Lists/Sets/Sorted Sets, TTL caching, and RDB/AOF.', 'left', 'CORE CONCEPTS', { difficulty: 'intermediate', hours: 1, badge: 'learn_anytime' }),
            st('NoSQL Consistency Models', 'BASE, quorum reads/writes (W + R > N), and tunable consistency.', 'left', 'CORE CONCEPTS', { difficulty: 'advanced', hours: 0.5, badge: 'learn_anytime' }),
          ],
          'PRACTICE & APPLICATION',
          [
            st('Build Redis Cache-Aside + MongoDB Aggregation Pipeline', 'Implement TTL caching and a multi-stage MongoDB aggregation.', 'right', 'PRACTICE & APPLICATION', { difficulty: 'intermediate', hours: 1.5, badge: 'learn_anytime' }),
          ]
        ),
        tp(
          '3. Database Security',
          'Phase 18: Authentication, authorization, RBAC, SQL injection prevention, encryption, masking, and auditing.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'learn_anytime' },
          'CORE CONCEPTS',
          [
            st('Authentication, Authorization & User Management', 'Securing database access and least-privilege user accounts.', 'left', 'CORE CONCEPTS', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
            st('Roles, Privileges, GRANT & REVOKE', 'Role-based access control (RBAC) in SQL.', 'left', 'CORE CONCEPTS', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
            st('SQL Injection, Parameterized Queries & Prepared Statements', 'How SQLi works and preventing it with bound parameters.', 'left', 'CORE CONCEPTS', { difficulty: 'intermediate', hours: 1, badge: 'learn_anytime' }),
            st('Encryption, Data Masking, Auditing & Backup Security', 'TLS in transit, TDE at rest, PII masking, and audit logs.', 'left', 'CORE CONCEPTS', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
          ],
          'PRACTICE & APPLICATION',
          [
            st('Patch Vulnerable SQL with Prepared Statements & RBAC', 'Convert string-concatenated queries into parameterized statements.', 'right', 'PRACTICE & APPLICATION', { difficulty: 'intermediate', hours: 1, badge: 'learn_anytime' }),
          ]
        ),
        tp(
          '4. Advanced Database Concepts',
          'Phase 19: OLTP vs OLAP, data warehousing, star/snowflake schemas, partitioning, pooling, HA, and migrations.',
          { difficulty: 'advanced', hours: 4, badge: 'learn_anytime' },
          'CORE CONCEPTS',
          [
            st('OLTP vs OLAP & Data Warehousing', 'Transactional workloads vs analytical reporting warehouses.', 'left', 'CORE CONCEPTS', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
            st('Star Schema, Snowflake Schema, Fact & Dimension Tables', 'Dimensional modeling for analytics and BI.', 'left', 'CORE CONCEPTS', { difficulty: 'advanced', hours: 1, badge: 'learn_anytime' }),
            st('ETL, ELT & Materialized Views', 'Data ingestion pipelines and pre-aggregated query acceleration.', 'left', 'CORE CONCEPTS', { difficulty: 'advanced', hours: 0.5, badge: 'learn_anytime' }),
            st('Database Partitioning & Table Partitioning Strategies', 'Range, list, and hash partitioning for massive tables.', 'left', 'CORE CONCEPTS', { difficulty: 'advanced', hours: 0.5, badge: 'learn_anytime' }),
            st('Connection Pooling, Replication & Read Replicas', 'Managing DB connections and scaling read traffic.', 'left', 'CORE CONCEPTS', { difficulty: 'advanced', hours: 0.5, badge: 'learn_anytime' }),
            st('High Availability, Clustering, Migrations & Schema Versioning', 'Failover clusters and safe zero-downtime schema evolution.', 'left', 'CORE CONCEPTS', { difficulty: 'advanced', hours: 1, badge: 'learn_anytime' }),
          ],
          'PRACTICE & APPLICATION',
          [
            st('Design a Star Schema & Range Partitioning Plan', 'Model an analytics warehouse and partition high-volume event tables.', 'right', 'PRACTICE & APPLICATION', { difficulty: 'advanced', hours: 1, badge: 'learn_anytime' }),
          ]
        ),
        tp(
          '5. Practical Database Development (Java & Spring Boot)',
          'Phase 20: Connect DBMS knowledge with MySQL/PostgreSQL, JDBC, HikariCP, Spring Data JPA, Hibernate, and Flyway.',
          { difficulty: 'advanced', hours: 6, badge: 'learn_anytime' },
          'CORE CONCEPTS',
          [
            st('Install MySQL/PostgreSQL & Real-World Schema Design', 'Tables, relationships, constraints, normalization, indexing & transactions.', 'left', 'CORE CONCEPTS', { difficulty: 'intermediate', hours: 1, badge: 'learn_anytime' }),
            st('JDBC Fundamentals, Connection Management & HikariCP', 'Java Database Connectivity and production connection pooling.', 'left', 'CORE CONCEPTS', { difficulty: 'intermediate', hours: 1, badge: 'learn_anytime' }),
            st('Spring Data JPA & Hibernate ORM', 'Repositories, JPQL, persistence context, and dirty checking.', 'left', 'CORE CONCEPTS', { difficulty: 'advanced', hours: 1, badge: 'learn_anytime' }),
            st('Entity Mappings (1:1, 1:N, M:1, M:N)', 'One-to-One, One-to-Many, Many-to-One, and Many-to-Many mappings.', 'left', 'CORE CONCEPTS', { difficulty: 'advanced', hours: 1, badge: 'learn_anytime' }),
            st('Lazy vs Eager Loading & N+1 Query Problem', 'Diagnose and eliminate N+1 queries with fetch joins & EntityGraph.', 'left', 'CORE CONCEPTS', { difficulty: 'advanced', hours: 1, badge: 'learn_anytime' }),
            st('@Transactional, Locking, Flyway/Liquibase & Monitoring', 'Transaction boundaries, optimistic/pessimistic locks, migrations & metrics.', 'left', 'CORE CONCEPTS', { difficulty: 'advanced', hours: 1, badge: 'learn_anytime' }),
          ],
          'PRACTICE & APPLICATION',
          [
            st('Build Spring Boot + JPA Schema with HikariCP & Flyway', 'Configure pooled PostgreSQL/MySQL, entity mappings, and versioned migrations.', 'right', 'PRACTICE & APPLICATION', { difficulty: 'advanced', hours: 1.5, badge: 'learn_anytime' }),
            st('Fix N+1 Queries & Add @Transactional Locking', 'Resolve Hibernate N+1 issues and test optimistic locking.', 'right', 'PRACTICE & APPLICATION', { difficulty: 'advanced', hours: 1.5, badge: 'learn_anytime' }),
          ]
        ),
      ]),
    ],
  }),
  tpl({
    id: 'computer-architecture',
    category: 'Foundations',
    title: 'Computer Architecture',
    shortTitle: 'Comp. Arch',
    description: 'Complete Computer Architecture roadmap divided into 3 priority tiers covering data representation, digital logic, ISA, pipelining, caches, and parallelism.',
    difficulty: 'intermediate',
    tags: ['architecture', 'cpu', 'cache', 'assembly', 'isa', 'pipelining', 'memory'],
    version: 3,
    modules: [
      mod('Tier 1 · Must Master', 'Highest priority hardware-software interface: number systems, IEEE 754, digital logic, Von Neumann, ISA/assembly, CPU datapath, pipelining, and cache hierarchy.', [
        tp(
          '1. Number Systems & Data Representation',
          'Binary, hexadecimal, two’s complement signed integers, overflow, endianness, and IEEE 754 floats.',
          { difficulty: 'beginner', hours: 3, badge: 'recommended' },
          'DATA REPRESENTATION',
          [
            st('Binary, Octal & Hexadecimal', 'Base conversions and why hex maps cleanly to 4-bit nibbles.', 'left', 'DATA REPRESENTATION', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Signed Integers & Two’s Complement', 'Sign bit, negation (~x + 1), and arithmetic overflow.', 'left', 'DATA REPRESENTATION', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Endianness (Little vs Big Endian)', 'Byte ordering in memory vs network byte order.', 'left', 'DATA REPRESENTATION', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('IEEE 754 Floating-Point', 'Sign, exponent bias, mantissa, NaN, Inf, and precision loss.', 'left', 'DATA REPRESENTATION', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Two’s Complement & Overflow Drills', 'Convert negative numbers and detect signed/unsigned overflow.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Decode IEEE 754 32-Bit Floats', 'Unpack sign, exponent, and fraction bits by hand.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '2. Boolean Algebra & Combinational Logic',
          'Logic gates, truth tables, Karnaugh maps, multiplexers, decoders, and adders (ALU building blocks).',
          { difficulty: 'beginner', hours: 3, badge: 'recommended' },
          'COMBINATIONAL LOGIC',
          [
            st('Logic Gates & Universal Gates', 'AND, OR, NOT, XOR, NAND, NOR, and De Morgan’s laws.', 'left', 'COMBINATIONAL LOGIC', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Multiplexers, Demux & Decoders', 'Routing signals and decoding instruction opcodes.', 'left', 'COMBINATIONAL LOGIC', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Half Adder, Full Adder & Ripple Carry', 'Building binary addition and subtraction in hardware.', 'left', 'COMBINATIONAL LOGIC', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Arithmetic Logic Unit (ALU)', 'Combining add, subtract, bitwise ops, and zero/carry flags.', 'left', 'COMBINATIONAL LOGIC', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Build a 4-Bit Ripple-Carry Adder', 'Simulate or trace full-adder carry propagation.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Simplify Boolean Expressions', 'Reduce 4-variable truth tables using De Morgan / K-maps.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '3. Sequential Logic, Clocks & Registers',
          'SR/D latches, edge-triggered flip-flops, clock cycles, registers, and finite state machines.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'SEQUENTIAL LOGIC',
          [
            st('Latches vs Edge-Triggered Flip-Flops', 'Storing 1 bit of state synchronized to clock edges.', 'left', 'SEQUENTIAL LOGIC', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Registers & Register Files', 'Multi-bit storage, read/write ports, and zero register.', 'left', 'SEQUENTIAL LOGIC', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Clock Frequency, Setup/Hold Time', 'Critical path delay limiting maximum clock speed (GHz).', 'left', 'SEQUENTIAL LOGIC', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Finite State Machines (Mealy & Moore)', 'Hardware control units driven by state transitions.', 'left', 'SEQUENTIAL LOGIC', { difficulty: 'intermediate', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Trace a 4-Bit Shift Register & Counter', 'Follow Q outputs across rising clock edges.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Design a Traffic-Light FSM', 'Map states, transitions, and output logic.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '4. Von Neumann vs Harvard & Fetch-Decode-Execute',
          'Stored-program concept, CPU-memory bus, instruction cycle, and performance equation.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'CPU BASICS',
          [
            st('Von Neumann Architecture & Bottleneck', 'Shared instruction/data memory and bus bandwidth limits.', 'left', 'CPU BASICS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Harvard & Modified Harvard Architecture', 'Separate L1 instruction and data caches in modern CPUs.', 'left', 'CPU BASICS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Fetch-Decode-Execute Cycle', 'PC, IR, MAR, MDR, and control unit orchestration.', 'left', 'CPU BASICS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('CPU Performance Equation', 'Time = Instructions × CPI × Clock Cycle Time.', 'left', 'CPU BASICS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Trace 5 Instructions Through Fetch-Execute', 'Track PC, IR, and register updates step-by-step.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Compute Speedup with Amdahl’s Law', 'Calculate overall speedup when optimizing part of a workload.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '5. Instruction Set Architecture (ISA) & Assembly',
          'RISC vs CISC, RISC-V / ARM64 / x86-64 basics, addressing modes, and calling conventions.',
          { difficulty: 'intermediate', hours: 3.5, badge: 'recommended' },
          'ISA & ASSEMBLY',
          [
            st('RISC vs CISC Design Philosophy', 'Fixed-length load-store (RISC-V/ARM) vs variable-length x86-64.', 'left', 'ISA & ASSEMBLY', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Instruction Formats & Addressing Modes', 'Immediate, register, base+offset, and PC-relative.', 'left', 'ISA & ASSEMBLY', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Branches, Jumps & Loops in Assembly', 'Condition codes, comparisons, and control flow.', 'left', 'ISA & ASSEMBLY', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Procedure Calls & Stack Frames', 'Caller/callee-saved registers, return address, and ABI.', 'left', 'ISA & ASSEMBLY', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Inspect Compiler Output on Godbolt / objdump', 'Compare C/C++ loops against `-O0` vs `-O2` assembly.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Write a Recursive Function in RISC-V/x86', 'Manage stack pointer and return address register.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '6. Single-Cycle vs Pipelined Datapath',
          '5-stage classic pipeline (IF, ID, EX, MEM, WB), throughput vs latency, and speedup limits.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'PIPELINING',
          [
            st('Single-Cycle vs Multi-Cycle Datapath', 'Why worst-case instruction delay limits single-cycle clocks.', 'left', 'PIPELINING', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('5-Stage Pipeline (IF, ID, EX, MEM, WB)', 'Pipeline registers and overlapping instruction execution.', 'left', 'PIPELINING', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Pipeline Throughput vs Latency', 'Achieving ~1 CPI ideal throughput while latency stays 5 stages.', 'left', 'PIPELINING', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Draw 5-Stage Pipeline Timing Diagrams', 'Chart instruction overlap across clock cycles.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Calculate Ideal vs Real Pipeline Speedup', 'Factor in latch overhead and unbalanced stages.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '7. Pipeline Hazards & Branch Prediction',
          'Structural, data (RAW/WAR/WAW), and control hazards, forwarding/bypassing, stalls, and predictors.',
          { difficulty: 'intermediate', hours: 3.5, badge: 'recommended' },
          'HAZARDS',
          [
            st('Structural & Data Hazards (RAW)', 'Resource conflicts and read-after-write dependencies.', 'left', 'HAZARDS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Data Forwarding (Bypassing) & Load-Use Stalls', 'Routing EX/MEM results directly to ALU inputs.', 'left', 'HAZARDS', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Control Hazards & Branch Penalties', 'Why mispredicted branches flush fetched instructions.', 'left', 'HAZARDS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Static & Dynamic Branch Prediction', '2-bit saturating counters, BTB, and TAGE overview.', 'left', 'HAZARDS', { difficulty: 'advanced', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Insert NOPs & Trace Forwarding Paths', 'Resolve RAW and load-use hazards in a 5-stage pipeline.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Benchmark Sorted vs Unsorted Branching', 'Observe branch misprediction cost in a tight loop.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '8. Memory Hierarchy & CPU Caches',
          'SRAM vs DRAM, temporal/spatial locality, direct-mapped vs set-associative caches, and write policies.',
          { difficulty: 'intermediate', hours: 4, badge: 'recommended' },
          'CACHES',
          [
            st('Memory Hierarchy & Locality', 'Registers -> L1/L2/L3 SRAM -> DRAM -> NVMe latency pyramid.', 'left', 'CACHES', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Cache Mapping (Direct, Set-Associative, Full)', 'Tag, index, block offset bits, and conflict misses.', 'left', 'CACHES', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('The 3 Cs of Cache Misses', 'Compulsory, Capacity, and Conflict misses.', 'left', 'CACHES', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Write-Through vs Write-Back & Allocate', 'Dirty bits and memory bandwidth tradeoffs.', 'left', 'CACHES', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Cache-Friendly Data Structures', 'Array-of-Structs (AoS) vs Struct-of-Arrays (SoA) and cache lines.', 'left', 'CACHES', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Benchmark Row-Major vs Column-Major Loops', 'Measure L1/L2 cache miss impact on 2D array traversal.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Decode Cache Tag/Index/Offset Bits', 'Trace hits and misses for a 4-way set-associative cache.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
      ]),
      mod('Tier 2 · Should Master', 'Modern processor & system architecture: superscalar/OoO execution, SIMD, virtual memory hardware, multicore coherence, and I/O buses.', [
        tp(
          '9. Superscalar & Out-of-Order (OoO) Execution',
          'Instruction-level parallelism (ILP), register renaming, Tomasulo’s algorithm, and reorder buffer (ROB).',
          { difficulty: 'advanced', hours: 3, badge: 'recommended' },
          'ILP & OOO',
          [
            st('Superscalar Issue & Execution Ports', 'Fetching and retiring multiple instructions per cycle.', 'left', 'ILP & OOO', { difficulty: 'advanced', hours: 0.5, badge: 'recommended' }),
            st('WAR/WAW Hazards & Register Renaming', 'Eliminating false name dependencies with physical registers.', 'left', 'ILP & OOO', { difficulty: 'advanced', hours: 1, badge: 'recommended' }),
            st('Reservation Stations & Reorder Buffer (ROB)', 'Out-of-order execution with in-order commit for precise exceptions.', 'left', 'ILP & OOO', { difficulty: 'advanced', hours: 1 }),
          ],
          'PRACTICE',
          [
            st('Trace Register Renaming on Short Loop', 'Map architectural registers to physical rename registers.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5 }),
            st('Break Loop-Carried Dependencies', 'Unroll a sum accumulator into 4 independent lanes.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '10. SIMD & Vector Processing',
          'Data-level parallelism, SSE/AVX/NEON vector registers, auto-vectorization, and masking.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'SIMD',
          [
            st('Scalar vs SIMD Vector Execution', 'Operating on 4/8/16 elements in a single instruction.', 'left', 'SIMD', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('x86 AVX2/AVX-512 & ARM NEON/SVE', 'Vector widths, alignment, and lane operations.', 'left', 'SIMD', { difficulty: 'intermediate', hours: 0.5 }),
            st('Compiler Auto-Vectorization Blockers', 'Pointer aliasing, branches, and non-contiguous strides.', 'left', 'SIMD', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Check Auto-Vectorization Reports', 'Use `-O3 -fopt-info-vec` / Godbolt to verify SIMD emission.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Speed Up Dot Product with SIMD Intrinsics', 'Compare scalar vs vectorized throughput.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5 }),
          ]
        ),
        tp(
          '11. Virtual Memory Hardware (MMU & TLB)',
          'Hardware page table walkers, multi-level TLBs, VIPT caches, and huge pages.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'MMU & TLB',
          [
            st('MMU & Hardware Page Walk', 'CR3/TTBR0 root pointer and multi-level radix tree lookup.', 'left', 'MMU & TLB', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('TLB Shootdowns & ASIDs', 'Avoiding full TLB flushes on context switch.', 'left', 'MMU & TLB', { difficulty: 'advanced', hours: 0.5 }),
            st('VIPT Caches & Huge Pages (2MB/1GB)', 'Overlapping TLB lookup with cache indexing and reducing TLB misses.', 'left', 'MMU & TLB', { difficulty: 'advanced', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Measure TLB Miss Cost via Strided Access', 'Benchmark 4KB-stride random walks vs sequential.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
            st('Trace 4-Level x86-64 Page Walk', 'Split a 48-bit virtual address into PML4/PDPT/PD/PT/Offset.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '12. Multicore, Cache Coherence & Memory Models',
          'Snooping vs directory coherence, MESI/MOESI states, store buffers, and sequential vs relaxed consistency.',
          { difficulty: 'advanced', hours: 3, badge: 'recommended' },
          'MULTICORE',
          [
            st('Cache Coherence (MESI Protocol)', 'Modified, Exclusive, Shared, Invalid states and bus snooping.', 'left', 'MULTICORE', { difficulty: 'advanced', hours: 1, badge: 'recommended' }),
            st('False Sharing Across Cores', 'Independent variables sharing one 64-byte cache line.', 'left', 'MULTICORE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Store Buffers & Memory Consistency', 'Why x86 TSO vs ARM relaxed models reorder loads/stores.', 'left', 'MULTICORE', { difficulty: 'advanced', hours: 1 }),
          ],
          'PRACTICE',
          [
            st('Fix False Sharing with Cache-Line Alignment', 'Pad structs to 64 bytes and measure multi-thread speedup.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Trace MESI State Transitions', 'Walk through read/write invalidations across 2 cores.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '13. DRAM Internals, NUMA & Storage Interfaces',
          'DRAM banks/rows/row-buffer hits, memory channels, NUMA topology, and PCIe/NVMe.',
          { difficulty: 'intermediate', hours: 2.5, badge: null },
          'DRAM & BUSES',
          [
            st('DRAM Organization & Row-Buffer Locality', 'Ranks, banks, row activation, and refresh overhead.', 'left', 'DRAM & BUSES', { difficulty: 'intermediate', hours: 0.5 }),
            st('NUMA (Non-Uniform Memory Access)', 'Local vs cross-socket memory latency on multi-socket servers.', 'left', 'DRAM & BUSES', { difficulty: 'intermediate', hours: 0.5 }),
            st('PCIe Lanes & NVMe', 'High-speed serial point-to-point interconnects and DMA.', 'left', 'DRAM & BUSES', { difficulty: 'beginner', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Inspect Cache & NUMA Topology with lstopo / lscpu', 'View L1/L2/L3 sharing and NUMA nodes on your machine.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
            st('Measure Memory Bandwidth with STREAM', 'Compare single-core vs multi-core DRAM saturation.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '14. SMT (Hyper-Threading) & Power/Thermal Limits',
          'Simultaneous multithreading, dynamic voltage/frequency scaling (DVFS), dark silicon, and TDP.',
          { difficulty: 'intermediate', hours: 2, badge: null },
          'POWER & SMT',
          [
            st('SMT / Hyper-Threading', 'Sharing execution ports across two architectural threads per core.', 'left', 'POWER & SMT', { difficulty: 'intermediate', hours: 0.5 }),
            st('Dynamic Power (P = C·V^2·f) & Dark Silicon', 'Why Dennard scaling ended and multicore/accelerators took over.', 'left', 'POWER & SMT', { difficulty: 'intermediate', hours: 0.5 }),
            st('Thermal Throttling & Turbo Boost', 'Power budgets across active core counts.', 'left', 'POWER & SMT', { difficulty: 'beginner', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Compare 1x vs 2x Threads per Physical Core', 'Benchmark CPU-bound vs memory-bound SMT scaling.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
            st('Monitor CPU Frequency & Power Draw', 'Observe turbo boost drop as all cores load up.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
          ]
        ),
      ]),
      mod('Tier 3 · Good to Know / Advanced', 'Domain-specific & cutting-edge hardware: GPU architecture, AI/TPU accelerators, hardware security, and HDL/simulation.', [
        tp(
          '15. GPU Architecture & SIMT Execution',
          'Latency-oriented CPU vs throughput-oriented GPU, warps/wavefronts, shared memory, and coalescing.',
          { difficulty: 'advanced', hours: 3, badge: 'optional' },
          'GPU ARCH',
          [
            st('CPU vs GPU Design Tradeoffs', 'Big caches & OoO control vs thousands of ALUs.', 'left', 'GPU ARCH', { difficulty: 'intermediate', hours: 0.5 }),
            st('SIMT, Warps & Divergence', '32-thread lockstep execution and branch divergence cost.', 'left', 'GPU ARCH', { difficulty: 'advanced', hours: 1 }),
            st('Memory Coalescing & Shared Memory', 'Combining warp memory transactions and avoiding bank conflicts.', 'left', 'GPU ARCH', { difficulty: 'advanced', hours: 1 }),
          ],
          'PRACTICE',
          [
            st('Map Matrix Multiply to Tiled Shared Memory', 'Analyze arithmetic intensity and Roofline bounds.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5 }),
            st('Inspect GPU Specs & Memory Bandwidth', 'Compare FLOPs vs HBM/GDDR bandwidth.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
          ]
        ),
        tp(
          '16. Domain-Specific Accelerators (TPUs & NPUs)',
          'Systolic arrays, tensor cores, low-precision arithmetic (FP16/BF16/INT8), and Roofline model.',
          { difficulty: 'advanced', hours: 2.5, badge: 'optional' },
          'ACCELERATORS',
          [
            st('Systolic Arrays (TPU)', 'Pumping weights and activations across a 2D MAC grid.', 'left', 'ACCELERATORS', { difficulty: 'advanced', hours: 0.5 }),
            st('Mixed Precision (BF16, FP8, INT8)', 'Trading mantissa bits for massive area/energy savings.', 'left', 'ACCELERATORS', { difficulty: 'intermediate', hours: 0.5 }),
            st('The Roofline Performance Model', 'Compute-bound vs memory-bandwidth-bound kernels.', 'left', 'ACCELERATORS', { difficulty: 'intermediate', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Plot a Roofline Chart', 'Compute arithmetic intensity (FLOPs/Byte) for vector add vs GEMM.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
            st('Trace 3x3 Systolic Array MatMul', 'Step data waves through processing elements.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5 }),
          ]
        ),
        tp(
          '17. Hardware Security & Side-Channel Attacks',
          'Speculative execution attacks (Spectre/Meltdown), timing side channels, Rowhammer, and TEEs.',
          { difficulty: 'advanced', hours: 2.5, badge: 'optional' },
          'HW SECURITY',
          [
            st('Spectre & Meltdown', 'Leaking secrets via speculative cache side channels.', 'left', 'HW SECURITY', { difficulty: 'advanced', hours: 1 }),
            st('Constant-Time Cryptography & Cache Timing', 'Why secret-dependent branches/table lookups leak keys.', 'left', 'HW SECURITY', { difficulty: 'advanced', hours: 0.5 }),
            st('TEEs & Enclaves (SGX, SEV, TrustZone)', 'Hardware memory encryption and remote attestation.', 'left', 'HW SECURITY', { difficulty: 'advanced', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Understand Flush+Reload Timing Attack', 'Measure cache hit vs miss cycle counts.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5 }),
            st('Check CPU Vulnerability Mitigations', 'Inspect `/sys/devices/system/cpu/vulnerabilities`.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
          ]
        ),
        tp(
          '18. Hardware Description Languages (Verilog / Chisel)',
          'RTL design, combinational vs clocked always blocks, testbenches, and FPGAs vs ASICs.',
          { difficulty: 'advanced', hours: 2.5, badge: 'optional' },
          'HDL & RTL',
          [
            st('RTL Abstraction & Verilog Basics', 'Wires, regs, modules, and blocking vs non-blocking assignments.', 'left', 'HDL & RTL', { difficulty: 'intermediate', hours: 1 }),
            st('Simulation & Testbenches', 'Generating clock stimuli and inspecting waveforms.', 'left', 'HDL & RTL', { difficulty: 'intermediate', hours: 0.5 }),
            st('FPGAs vs ASICs', 'Look-up tables (LUTs) and reconfigurability vs custom silicon.', 'left', 'HDL & RTL', { difficulty: 'beginner', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Write & Simulate an 8-Bit ALU in Verilog', 'Run with Icarus Verilog / Verilator and view waveforms.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
            st('Synthesize a Counter on an FPGA Simulator', 'Verify timing and resource utilization.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '19. Hardware Performance Counters & Microbenchmarking',
          'PMU events (cycles, instructions, cache-misses, branch-misses) and avoiding microbenchmark traps.',
          { difficulty: 'intermediate', hours: 2, badge: 'optional' },
          'PERF COUNTERS',
          [
            st('IPC & Hardware PMU Counters', 'Measuring instructions-per-cycle, L1/LLC misses, and branch misses.', 'left', 'PERF COUNTERS', { difficulty: 'intermediate', hours: 0.5 }),
            st('Microbenchmarking Pitfalls', 'Dead-code elimination, warmup, frequency scaling, and noise.', 'left', 'PERF COUNTERS', { difficulty: 'intermediate', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Run perf stat on Two Sorting Implementations', 'Compare IPC, branch-misses, and cache-misses.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
            st('Inspect Top-Down Microarchitecture Analysis', 'Classify stalls into Frontend, Backend, Bad Speculation, Retiring.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5 }),
          ]
        ),
        tp(
          '20. Architecture Simulators & Capstone',
          'Build a working CPU/cache simulator or tiny RISC-V emulator to cement hardware-software fluency.',
          { difficulty: 'advanced', hours: 4, badge: 'recommended' },
          'CAPSTONE',
          [
            st('Designing an Instruction Decoder & Register File', 'Parsing opcodes, rs1/rs2/rd, and immediates cleanly.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Modeling a Configurable Cache Simulator', 'Parameterizing size, associativity, and block size.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Build a Tiny RISC-V / LC-3 Emulator', 'Fetch, decode, and execute a Fibonacci binary in your simulator.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 1.5, badge: 'recommended' }),
            st('Write a Cache Hit/Miss Trace Analyzer', 'Evaluate hit rates across 1-way, 4-way, and 8-way caches.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
      ]),
    ],
  }),
  tpl({
    id: 'oop',
    category: 'Foundations',
    title: 'Object-Oriented Programming',
    shortTitle: 'OOP',
    description: 'Complete Object-Oriented Programming roadmap divided into 3 priority tiers covering the 4 pillars, SOLID principles, UML, design patterns, and clean domain modeling.',
    difficulty: 'beginner',
    tags: ['oop', 'solid', 'design-patterns', 'uml', 'architecture', 'clean-code'],
    version: 3,
    modules: [
      mod('Tier 1 · Must Master', 'Highest priority OOP core: classes & objects, constructors, encapsulation, abstraction, inheritance, polymorphism, composition, and SOLID principles.', [
        tp(
          '1. Classes, Objects & State',
          'Blueprints vs instances, identity vs equality, fields, methods, and object lifecycle.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'CLASSES & OBJECTS',
          [
            st('Classes vs Objects', 'State (fields) and behavior (methods) bundled into cohesive types.', 'left', 'CLASSES & OBJECTS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Instance vs Static Members', 'Per-object state vs class-wide shared utilities and constants.', 'left', 'CLASSES & OBJECTS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Identity vs Value Equality', 'Reference equality (==) vs structural equality (equals/hashCode).', 'left', 'CLASSES & OBJECTS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('this / self Reference', 'Disambiguating instance fields and passing current object context.', 'left', 'CLASSES & OBJECTS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Model a BankAccount & Money Class', 'Implement deposit, withdraw, and value equality cleanly.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Fix Mutable Shared Static Bug', 'Replace accidental class-level mutable state with instance state.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '2. Constructors, Initialization & Destructors',
          'Default/parameterized/copy constructors, constructor chaining, RAII/cleanup, and immutability.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'INITIALIZATION',
          [
            st('Constructors & Overloading', 'Enforcing valid object invariants at creation time.', 'left', 'INITIALIZATION', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Constructor Chaining & Builders', 'Avoiding telescoping constructors with fluent builders.', 'left', 'INITIALIZATION', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Resource Cleanup & RAII', 'Deterministic cleanup (try-with-resources / using / destructors).', 'left', 'INITIALIZATION', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Immutable Objects', 'Final/readonly fields and defensive copying of mutable collections.', 'left', 'INITIALIZATION', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Convert Mutable DTO to Immutable', 'Make fields readonly and return unmodifiable copies.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Validate Invariants in Constructor', 'Reject negative prices or empty IDs before object creation.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '3. Encapsulation & Information Hiding',
          'Access modifiers, hiding internal representation, Tell-Don’t-Ask, and avoiding anemic models.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'ENCAPSULATION',
          [
            st('Access Modifiers (public, private, protected)', 'Minimizing visibility to protect internal invariants.', 'left', 'ENCAPSULATION', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Getters/Setters vs Rich Behavior', 'Why blind setters break encapsulation and create anemic models.', 'left', 'ENCAPSULATION', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Tell, Don’t Ask Principle', 'Co-locating behavior with the data it operates on.', 'left', 'ENCAPSULATION', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Law of Demeter', 'Avoiding train-wreck chained calls like a.getB().getC().doX().', 'left', 'ENCAPSULATION', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Refactor Anemic Order Class', 'Move discount and state transition logic inside Order.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Eliminate Train-Wreck Calls', 'Add domain-level delegation methods to honor Law of Demeter.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '4. Abstraction, Interfaces & Abstract Classes',
          'Separating contracts from implementations, abstract classes vs interfaces, and programming to interfaces.',
          { difficulty: 'beginner', hours: 3, badge: 'recommended' },
          'ABSTRACTION',
          [
            st('What Abstraction Solves', 'Exposing essential capabilities while hiding implementation details.', 'left', 'ABSTRACTION', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Interfaces (Pure Contracts)', 'Defining capabilities (Comparable, Serializable, PaymentGateway).', 'left', 'ABSTRACTION', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Abstract Classes (Shared Template)', 'Partial implementations, protected hooks, and shared state.', 'left', 'ABSTRACTION', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Program to an Interface, Not Implementation', 'Decoupling callers from concrete classes for testability.', 'left', 'ABSTRACTION', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Design a NotificationSender Interface', 'Implement Email, SMS, and Push senders behind one contract.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Choose Abstract Class vs Interface', 'Compare 5 domain scenarios and justify the right abstraction.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '5. Inheritance & Its Pitfalls',
          'IS-A relationships, method overriding, super calls, fragile base class problem, and diamond ambiguity.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'INHERITANCE',
          [
            st('IS-A Modeling & Method Overriding', 'Extending base classes and customizing behavior with super.', 'left', 'INHERITANCE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Single vs Multiple Inheritance', 'Why languages restrict class inheritance and allow multiple interfaces.', 'left', 'INHERITANCE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Fragile Base Class Problem', 'How changes to a parent class silently break subclasses.', 'left', 'INHERITANCE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Deep Hierarchy Anti-Pattern', 'Why 4+ levels of inheritance harm readability and reuse.', 'left', 'INHERITANCE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Spot Broken Inheritance (Square-Rectangle)', 'Trace why Square extending Rectangle violates invariants.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Flatten a 4-Level Inheritance Tree', 'Replace deep hierarchy with shallow interfaces.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '6. Polymorphism & Dynamic Dispatch',
          'Compile-time overloading vs runtime overriding, virtual method tables (vtables), and duck typing.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'POLYMORPHISM',
          [
            st('Compile-Time Polymorphism (Overloading)', 'Static dispatch by parameter types and arity.', 'left', 'POLYMORPHISM', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Runtime Polymorphism (Dynamic Dispatch)', 'Invoking overridden methods via base/interface references.', 'left', 'POLYMORPHISM', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('How Virtual Method Tables (vtables) Work', 'Runtime lookup of concrete method pointers.', 'left', 'POLYMORPHISM', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Parametric Polymorphism (Generics)', 'Writing type-safe reusable containers and algorithms.', 'left', 'POLYMORPHISM', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Replace Type-Checking if/switch with Polymorphism', 'Eliminate `instanceof` / `typeof` chains via dynamic dispatch.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Build a Generic Repository<T>', 'Use generics with interface constraints.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '7. Composition, Aggregation & Delegation',
          'HAS-A vs IS-A, association vs aggregation vs composition, and favoring composition over inheritance.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'COMPOSITION',
          [
            st('Association, Aggregation & Composition', 'Independent lifetimes vs owned part-whole lifetimes.', 'left', 'COMPOSITION', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Favor Composition Over Inheritance', 'Swapping behaviors at runtime without subclass explosion.', 'left', 'COMPOSITION', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Forwarding & Delegation', 'Delegating work to an injected collaborator object.', 'left', 'COMPOSITION', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Refactor Inheritance to Composition', 'Convert `InstrumentedHashSet` subclassing into a wrapper.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Model a Car with Swappable Engine', 'Use dependency injection and composition.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '8. SOLID Principles in Practice',
          'Single Responsibility, Open/Closed, Liskov Substitution, Interface Segregation, and Dependency Inversion.',
          { difficulty: 'intermediate', hours: 4, badge: 'recommended' },
          'SOLID',
          [
            st('SRP (Single Responsibility Principle)', 'One cohesive reason to change per class/module.', 'left', 'SOLID', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('OCP (Open/Closed Principle)', 'Open for extension via interfaces, closed for modification.', 'left', 'SOLID', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('LSP (Liskov Substitution Principle)', 'Subtypes must honor parent preconditions, postconditions, invariants.', 'left', 'SOLID', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('ISP (Interface Segregation Principle)', 'Prefer small role-focused interfaces over fat god-interfaces.', 'left', 'SOLID', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('DIP (Dependency Inversion Principle)', 'High-level policies depend on abstractions, not concrete details.', 'left', 'SOLID', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Refactor a God Class Using SRP & DIP', 'Split persistence, formatting, and business logic.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Audit 5 Interfaces for ISP & LSP Violations', 'Split fat interfaces and fix throwing stub methods.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
      ]),
      mod('Tier 2 · Should Master', 'Practical architecture & design: Creational, Structural, and Behavioral GoF patterns, Dependency Injection, UML, and refactoring.', [
        tp(
          '9. Creational Design Patterns',
          'Factory Method, Abstract Factory, Builder, Singleton (and its pitfalls), and Prototype.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'CREATIONAL',
          [
            st('Factory Method & Abstract Factory', 'Decoupling object creation from callers and creating families.', 'left', 'CREATIONAL', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Builder Pattern', 'Constructing complex immutable objects step-by-step.', 'left', 'CREATIONAL', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Singleton & Why It’s Often an Anti-Pattern', 'Global state, hidden dependencies, and thread-safe init.', 'left', 'CREATIONAL', { difficulty: 'intermediate', hours: 0.5 }),
            st('Prototype Pattern', 'Cloning pre-configured objects cleanly.', 'left', 'CREATIONAL', { difficulty: 'intermediate', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Implement a PaymentGatewayFactory', 'Return Stripe/PayPal/Razorpay processors from config.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Build an HttpRequest Builder', 'Support chained headers, timeout, and body validation.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '10. Structural Design Patterns',
          'Adapter, Decorator, Facade, Proxy, and Composite for flexible object composition.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'STRUCTURAL',
          [
            st('Adapter & Facade', 'Translating incompatible interfaces vs simplifying complex subsystems.', 'left', 'STRUCTURAL', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Decorator Pattern', 'Stacking runtime behaviors (logging, caching, retries) transparently.', 'left', 'STRUCTURAL', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Proxy Pattern', 'Controlling access, lazy loading, and rate limiting.', 'left', 'STRUCTURAL', { difficulty: 'intermediate', hours: 0.5 }),
            st('Composite Pattern', 'Treating individual items and trees uniformly (files/folders).', 'left', 'STRUCTURAL', { difficulty: 'intermediate', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Wrap a Service with Caching & Retry Decorators', 'Compose decorators without modifying the core service.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Build a File-System Composite Tree', 'Compute total size uniformly across files and directories.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '11. Behavioral Design Patterns',
          'Strategy, Observer, Command, State, Template Method, and Chain of Responsibility.',
          { difficulty: 'intermediate', hours: 3.5, badge: 'recommended' },
          'BEHAVIORAL',
          [
            st('Strategy Pattern', 'Swapping interchangeable algorithms at runtime.', 'left', 'BEHAVIORAL', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Observer / Pub-Sub', 'Decoupling event producers from multiple subscribers.', 'left', 'BEHAVIORAL', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('State & Command Patterns', 'Encapsulating state transitions and undoable actions.', 'left', 'BEHAVIORAL', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Chain of Responsibility', 'Middleware pipelines for auth, validation, and logging.', 'left', 'BEHAVIORAL', { difficulty: 'intermediate', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Implement Order State Machine', 'Model Pending -> Paid -> Shipped -> Cancelled with State pattern.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Build an Undo/Redo Text Editor Command Stack', 'Execute and undo commands cleanly.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '12. Dependency Injection & Inversion of Control',
          'Constructor injection, IoC containers, composition roots, and mocking dependencies in tests.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'DI & IOC',
          [
            st('Constructor vs Setter vs Field Injection', 'Why constructor injection guarantees valid, testable objects.', 'left', 'DI & IOC', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Composition Root & Lifetimes', 'Wiring dependencies at app startup (singleton, scoped, transient).', 'left', 'DI & IOC', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Unit Testing with Fakes & Mocks', 'Injecting in-memory repositories instead of live DBs.', 'left', 'DI & IOC', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Refactor Hardcoded `new` Calls to DI', 'Inject clock, logger, and repository interfaces.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Write Fast Unit Tests with In-Memory Fake', 'Test business rules without touching disk or network.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '13. UML Class & Sequence Diagrams',
          'Reading and sketching class relationships, multiplicity, and sequence interactions for design docs.',
          { difficulty: 'beginner', hours: 2, badge: null },
          'UML',
          [
            st('Class Diagram Notations', 'Inheritance, realization, composition, aggregation, and multiplicity.', 'left', 'UML', { difficulty: 'beginner', hours: 0.5 }),
            st('Sequence Diagrams', 'Lifelines, synchronous/asynchronous messages, and activation bars.', 'left', 'UML', { difficulty: 'beginner', hours: 0.5 }),
            st('Whiteboard Low-Level Design (LLD)', 'Communicating class boundaries clearly before coding.', 'left', 'UML', { difficulty: 'intermediate', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Draw Class Diagram for Parking Lot', 'Show vehicles, spots, tickets, gates, and payment strategy.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
            st('Sketch Checkout Sequence Diagram', 'Trace Cart -> Order -> Payment -> Inventory -> Notification.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
          ]
        ),
        tp(
          '14. Code Smells, Coupling & Refactoring',
          'High cohesion / low coupling, god classes, feature envy, shotgun surgery, and safe refactoring.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'REFACTORING',
          [
            st('Cohesion vs Coupling', 'Keeping related logic together while minimizing cross-module dependencies.', 'left', 'REFACTORING', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Common OOP Code Smells', 'God class, feature envy, primitive obsession, and data clumps.', 'left', 'REFACTORING', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Safe Refactoring Catalog', 'Extract Class, Replace Primitive with Value Object, Introduce Parameter Object.', 'left', 'REFACTORING', { difficulty: 'intermediate', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Replace Primitive Obsession with Value Objects', 'Create Email, Currency, and DateRange types.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Refactor a Long Method Using Extract Class', 'Keep existing unit tests green throughout.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
      ]),
      mod('Tier 3 · Good to Know / Advanced', 'Domain-Driven Design, concurrency in OOP, functional-OO hybrids, and Low-Level Design (LLD) case studies.', [
        tp(
          '15. Domain-Driven Design (DDD) Tacticals',
          'Entities, Value Objects, Aggregates, Repositories, Domain Events, and Bounded Contexts.',
          { difficulty: 'advanced', hours: 3, badge: 'optional' },
          'DDD',
          [
            st('Entities vs Value Objects', 'Identity-based equality vs attribute-based immutable equality.', 'left', 'DDD', { difficulty: 'intermediate', hours: 0.5 }),
            st('Aggregates & Aggregate Roots', 'Enforcing transactional invariants across related objects.', 'left', 'DDD', { difficulty: 'advanced', hours: 1 }),
            st('Domain Events & Bounded Contexts', 'Decoupling subdomains via explicit event contracts.', 'left', 'DDD', { difficulty: 'advanced', hours: 1 }),
          ],
          'PRACTICE',
          [
            st('Design an Order Aggregate Root', 'Ensure OrderLines can only be modified through Order.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5 }),
            st('Map Bounded Contexts for E-Commerce', 'Separate Catalog, Cart, Billing, and Shipping models.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '16. Concurrency & Thread-Safe Objects',
          'Immutable objects, thread confinement, lock granularity, and actor/message-passing models.',
          { difficulty: 'advanced', hours: 2.5, badge: 'optional' },
          'CONCURRENCY',
          [
            st('Why Shared Mutable State Breaks OOP', 'Invariant tearing under interleaved method calls.', 'left', 'CONCURRENCY', { difficulty: 'intermediate', hours: 0.5 }),
            st('Immutability & Thread Confinement', 'Eliminating locks by never mutating shared instances.', 'left', 'CONCURRENCY', { difficulty: 'intermediate', hours: 0.5 }),
            st('Actor Model Overview', 'Objects communicating exclusively via asynchronous mailboxes.', 'left', 'CONCURRENCY', { difficulty: 'advanced', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Make a Thread-Safe Inventory Counter', 'Prevent negative stock under concurrent purchases.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
            st('Spot Check-Then-Act Race in OOP', 'Fix non-atomic `if (balance >= amt) withdraw(amt)`.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '17. Functional + OOP Hybrid Patterns',
          'Algebraic data types (sealed classes/records), pattern matching, lambdas replacing single-method interfaces.',
          { difficulty: 'intermediate', hours: 2, badge: 'optional' },
          'HYBRID OOP/FP',
          [
            st('Records & Sealed Hierarchies', 'Data-oriented programming with exhaustive pattern matching.', 'left', 'HYBRID OOP/FP', { difficulty: 'intermediate', hours: 0.5 }),
            st('Lambdas vs Strategy Objects', 'When a function type is cleaner than a 1-method class.', 'left', 'HYBRID OOP/FP', { difficulty: 'beginner', hours: 0.5 }),
            st('Result / Option Types vs Nulls', 'Making absence and failure explicit in return types.', 'left', 'HYBRID OOP/FP', { difficulty: 'intermediate', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Model PaymentResult as Sealed Type', 'Handle Success, Declined, and NetworkError exhaustively.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
            st('Replace Verbose Strategy Classes with Lambdas', 'Simplify sorting and filtering predicates.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
          ]
        ),
        tp(
          '18. GRASP & Architectural Boundaries',
          'Information Expert, Creator, Controller, Polymorphism, Pure Fabrication, and Hexagonal Architecture.',
          { difficulty: 'advanced', hours: 2.5, badge: 'optional' },
          'ARCHITECTURE',
          [
            st('GRASP Responsibility Patterns', 'Information Expert, Creator, Low Coupling, High Cohesion.', 'left', 'ARCHITECTURE', { difficulty: 'intermediate', hours: 1 }),
            st('Hexagonal (Ports & Adapters) Architecture', 'Keeping domain objects free of database and framework imports.', 'left', 'ARCHITECTURE', { difficulty: 'advanced', hours: 1 }),
          ],
          'PRACTICE',
          [
            st('Isolate Domain Core from Framework', 'Define Input/Output ports and swap adapters.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5 }),
            st('Assign Responsibilities with GRASP', 'Review a 6-class module and reassign misplaced methods.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '19. Over-Engineering & Pattern Discipline',
          'YAGNI, Rule of Three, avoiding Enterprise FizzBuzz, and knowing when simple functions win.',
          { difficulty: 'intermediate', hours: 2, badge: 'optional' },
          'DISCIPLINE',
          [
            st('YAGNI & Rule of Three', 'Waiting for 3 real variations before introducing an abstraction.', 'left', 'DISCIPLINE', { difficulty: 'beginner', hours: 0.5 }),
            st('Cost of Indirection', 'Balancing extensibility against cognitive load and jump-to-definition.', 'left', 'DISCIPLINE', { difficulty: 'intermediate', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Simplify an Over-Abstracted Module', 'Inline single-implementation interfaces and unused factories.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
            st('Write a Pattern Tradeoff Checklist', 'Document when to use vs skip Strategy, Factory, and Decorator.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
          ]
        ),
        tp(
          '20. Low-Level Design (LLD) Capstone',
          'Design and implement a complete, extensible OOP system with SOLID, patterns, and unit tests.',
          { difficulty: 'intermediate', hours: 4, badge: 'recommended' },
          'CAPSTONE',
          [
            st('Clarifying Requirements & Entities', 'Identifying actors, state transitions, and extension points.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Applying Patterns Where Earned', 'Using Strategy for pricing/rules and State for lifecycle.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Build Parking Lot or Elevator System', 'Implement full classes, concurrency/pricing strategies, and tests.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1.5, badge: 'recommended' }),
            st('Present UML & Design Tradeoffs', 'Document extensibility decisions in a concise README.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
          ]
        ),
      ]),
    ],
  }),
  tpl({
    id: 'compilers',
    category: 'Foundations',
    title: 'Compilers & Interpreters',
    shortTitle: 'Compilers',
    description: 'Complete Compilers & Interpreters roadmap divided into 3 priority tiers covering lexing, parsing, ASTs, type checking, IR/SSA, optimizations, and codegen.',
    difficulty: 'advanced',
    tags: ['compilers', 'interpreters', 'ast', 'parsing', 'llvm', 'ssa', 'bytecode'],
    version: 3,
    modules: [
      mod('Tier 1 · Must Master', 'Highest priority compiler frontend & execution core: compiler pipeline, lexing, grammars, recursive descent, Pratt parsing, ASTs, symbol tables, and tree-walk interpreters.', [
        tp(
          '1. Compiler & Interpreter Architecture',
          'Frontend vs middle-end vs backend, single-pass vs multi-pass, AOT vs JIT vs tree-walk vs bytecode VM.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'ARCHITECTURE',
          [
            st('Compilation Pipeline Stages', 'Lexer -> Parser -> Semantic Analyzer -> IR -> Optimizer -> Codegen.', 'left', 'ARCHITECTURE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Compilers vs Interpreters vs Bytecode VMs', 'Tradeoffs in startup speed, peak throughput, and portability.', 'left', 'ARCHITECTURE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('JIT Compilation Overview', 'Tracing/method JITs, hot-path profiling, and deoptimization.', 'left', 'ARCHITECTURE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Bootstrap & Self-Hosting', 'How a compiler compiles itself (T-diagrams).', 'left', 'ARCHITECTURE', { difficulty: 'intermediate', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Map Passes of GCC / Clang / Python', 'Compare native AOT compilation against CPython bytecode VM.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Inspect Clang AST & LLVM IR Flags', 'Run `clang -Xclang -ast-dump` and `-S -emit-llvm`.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '2. Lexical Analysis (Scanning)',
          'Tokens, lexemes, regular expressions, DFAs, maximal munch, and source span tracking.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'LEXING',
          [
            st('Tokens, Lexemes & Attributes', 'Identifiers, keywords, literals, operators, and EOF tokens.', 'left', 'LEXING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Regex -> NFA -> DFA Pipeline', 'How lexer generators (Flex) compile patterns to state machines.', 'left', 'LEXING', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Maximal Munch & Lookahead', 'Why `>=` matches one token instead of `>` + `=`.', 'left', 'LEXING', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Line/Column Spans & Error Recovery', 'Tracking source locations for clear diagnostics.', 'left', 'LEXING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Build a Hand-Written Lexer', 'Tokenize numbers, strings, identifiers, comments, and operators.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Handle Unterminated Strings & Bad Chars', 'Report exact line/column diagnostics without crashing.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '3. Context-Free Grammars & Ambiguity',
          'BNF/EBNF, derivations, parse trees, ambiguity, operator precedence, and left-recursion.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'GRAMMARS',
          [
            st('BNF & EBNF Notation', 'Terminals, non-terminals, productions, and start symbols.', 'left', 'GRAMMARS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Ambiguity & Dangling Else', 'Why ambiguous grammars produce multiple parse trees.', 'left', 'GRAMMARS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Encoding Precedence & Associativity', 'Stratifying expression rules (factor, term, comparison).', 'left', 'GRAMMARS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Eliminating Left Recursion', 'Rewriting `E -> E + T` so top-down parsers do not infinite-loop.', 'left', 'GRAMMARS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Write an Unambiguous Expression Grammar', 'Encode unary, power (right-assoc), mul/div, and add/sub.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Remove Left Recursion from a Grammar', 'Convert direct left-recursive rules to right-recursive/EBNF.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '4. Top-Down Parsing (Recursive Descent & LL)',
          'LL(1) FIRST/FOLLOW sets, recursive descent parsers, predictive tables, and panic-mode recovery.',
          { difficulty: 'intermediate', hours: 3.5, badge: 'recommended' },
          'TOP-DOWN PARSING',
          [
            st('Recursive Descent Mechanics', 'One function per grammar rule with single-token lookahead.', 'left', 'TOP-DOWN PARSING', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('FIRST & FOLLOW Sets', 'Computing lookahead sets for LL(1) predictive parsing.', 'left', 'TOP-DOWN PARSING', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Pratt Parsing (Top-Down Operator Precedence)', 'Clean prefix/infix binding-power parsing for expressions.', 'left', 'TOP-DOWN PARSING', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Synchronization & Error Recovery', 'Panic-mode skipping to statement boundaries to report multiple errors.', 'left', 'TOP-DOWN PARSING', { difficulty: 'intermediate', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Build a Recursive Descent + Pratt Parser', 'Parse statements, blocks, and nested expressions into an AST.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Compute FIRST/FOLLOW for a 5-Rule Grammar', 'Verify whether the grammar is LL(1).', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '5. Abstract Syntax Trees (ASTs) & Visitors',
          'CST vs AST, tagged unions / class hierarchies, visitor pattern, and pretty-printing.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'AST',
          [
            st('Parse Tree (CST) vs Abstract Syntax Tree', 'Stripping punctuation/parens while preserving program structure.', 'left', 'AST', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Representing AST Nodes', 'Sum types / sealed classes vs OOP node hierarchies.', 'left', 'AST', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Visitor & Pattern-Matching Passes', 'Separating AST data from evaluation, typechecking, and printing passes.', 'left', 'AST', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Write an AST Pretty-Printer', 'Format an AST back into parenthesized or S-expression form.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Implement a Tree-Walk Evaluator', 'Evaluate arithmetic, variables, if/else, and while loops.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '6. Scopes, Environments & Symbol Tables',
          'Lexical vs dynamic scoping, nested hash-map chains, shadowing, closures, and name resolution.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'SEMANTICS',
          [
            st('Lexical Scoping & Environment Chains', 'Parent-pointer scope chains and variable shadowing.', 'left', 'SEMANTICS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Symbol Table Construction', 'Recording declarations, types, and mutability before execution.', 'left', 'SEMANTICS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Closures & Captured Upvalues', 'Capturing lexical environments when functions outlive their creator.', 'left', 'SEMANTICS', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Add Lexical Scopes & Functions to Evaluator', 'Support nested blocks, recursion, and closures.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Detect Undeclared & Duplicate Variables', 'Run a static resolution pass before evaluation.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '7. Type Systems & Type Checking',
          'Static vs dynamic typing, type inference basics, structural vs nominal types, and subtype checking.',
          { difficulty: 'intermediate', hours: 3.5, badge: 'recommended' },
          'TYPE SYSTEMS',
          [
            st('Static vs Dynamic & Strong vs Weak', 'Compile-time safety vs runtime tags and coercion.', 'left', 'TYPE SYSTEMS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Bidirectional Type Checking', 'Synthesizing types bottom-up and checking expected types top-down.', 'left', 'TYPE SYSTEMS', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Nominal vs Structural Typing', 'Name-based compatibility vs shape-based compatibility.', 'left', 'TYPE SYSTEMS', { difficulty: 'intermediate', hours: 0.5 }),
            st('Type Errors with Helpful Diagnostics', 'Reporting expected vs actual types with source spans.', 'left', 'TYPE SYSTEMS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Write a Static Type Checker Pass', 'Validate binary ops, function calls, and return types on your AST.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Add Local `let` Type Inference', 'Infer variable types from initializer expressions.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
      ]),
      mod('Tier 2 · Should Master', 'Compiler middle-end & VM engineering: bottom-up parsing, bytecode VMs, IR/CFG/SSA, dataflow analysis, and core optimizations.', [
        tp(
          '8. Bottom-Up Parsing (LR, LALR & PEG)',
          'Shift-reduce parsing, LR(0)/SLR/LALR(1) tables, shift/reduce conflicts, and PEG/parser combinators.',
          { difficulty: 'advanced', hours: 3, badge: null },
          'LR PARSING',
          [
            st('Shift-Reduce Mechanics', 'Parse stack, lookahead, shift, reduce, and accept actions.', 'left', 'LR PARSING', { difficulty: 'intermediate', hours: 0.5 }),
            st('LR(0), SLR(1) & LALR(1)', 'Item sets, closures, and why Yacc/Bison use LALR(1).', 'left', 'LR PARSING', { difficulty: 'advanced', hours: 1 }),
            st('Shift/Reduce & Reduce/Reduce Conflicts', 'Resolving grammar conflicts with precedence declarations.', 'left', 'LR PARSING', { difficulty: 'advanced', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Trace Shift-Reduce Steps on `id + id * id`', 'Follow stack states through an LR parse table.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
            st('Build a Small Parser Combinator Library', 'Compose `seq`, `alt`, and `many` combinators.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '9. Bytecode Compilation & Stack VMs',
          'Stack-based vs register-based VMs, constant pools, opcodes, call frames, and dispatch loops.',
          { difficulty: 'intermediate', hours: 3.5, badge: 'recommended' },
          'BYTECODE VM',
          [
            st('Stack VM vs Register VM', 'JVM/CPython stack machines vs Lua/Dalvik register VMs.', 'left', 'BYTECODE VM', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Instruction Encoding & Constant Pools', '1-byte opcodes, operand indices, and jump offsets.', 'left', 'BYTECODE VM', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Call Frames & Local Variable Slots', 'Instruction pointer (IP), base pointer, and stack discipline.', 'left', 'BYTECODE VM', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Bytecode Disassembler', 'Printing human-readable bytecode listings for debugging.', 'left', 'BYTECODE VM', { difficulty: 'beginner', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Compile AST to Stack Bytecode', 'Emit PUSH, ADD, JMP, JZ, CALL, and RET instructions.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Implement the Bytecode VM Loop', 'Execute compiled chunks and benchmark against tree-walk.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '10. Intermediate Representation (IR) & CFGs',
          'Three-address code (TAC), basic blocks, Control Flow Graphs (CFGs), and lowering ASTs to IR.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'IR & CFG',
          [
            st('Why Compilers Use IR', 'Decoupling N frontends from M target architectures (N+M).', 'left', 'IR & CFG', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Three-Address Code (TAC)', 'Flattening nested expressions into temporaries and simple ops.', 'left', 'IR & CFG', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Basic Blocks & Control Flow Graphs', 'Single-entry, single-exit blocks connected by branch edges.', 'left', 'IR & CFG', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Lower `if/else` & `while` AST to TAC', 'Generate labels, conditional jumps, and temporaries.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Construct a CFG from TAC', 'Split instructions at leaders/targets and draw basic block edges.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '11. Static Single Assignment (SSA) Form',
          'Single-assignment invariant, dominance frontiers, phi (φ) nodes, and why modern compilers rely on SSA.',
          { difficulty: 'advanced', hours: 3, badge: 'recommended' },
          'SSA',
          [
            st('SSA Invariant (Every Var Assigned Once)', 'Making def-use chains explicit and trivial to analyze.', 'left', 'SSA', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Phi (φ) Functions at Merge Points', 'Selecting values based on predecessor basic block.', 'left', 'SSA', { difficulty: 'advanced', hours: 1, badge: 'recommended' }),
            st('Dominators & Dominance Frontiers', 'Where phi nodes must be inserted in a CFG.', 'left', 'SSA', { difficulty: 'advanced', hours: 1 }),
          ],
          'PRACTICE',
          [
            st('Convert a Small CFG to SSA by Hand', 'Version variables (`x1, x2`) and insert `φ` nodes.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Inspect Clang SSA IR (`mem2reg`)', 'Compare unoptimized alloca IR against SSA register IR.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '12. Dataflow Analysis & Core Optimizations',
          'Constant folding, copy propagation, dead code elimination, liveness analysis, and loop-invariant code motion.',
          { difficulty: 'advanced', hours: 3.5, badge: 'recommended' },
          'OPTIMIZATION',
          [
            st('Local & Peephole Optimizations', 'Constant folding, algebraic identities, strength reduction.', 'left', 'OPTIMIZATION', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Dead Code Elimination (DCE)', 'Removing unreachable blocks and unused pure definitions.', 'left', 'OPTIMIZATION', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Liveness & Reaching Definitions', 'Forward/backward iterative dataflow equations on CFGs.', 'left', 'OPTIMIZATION', { difficulty: 'advanced', hours: 1, badge: 'recommended' }),
            st('Loop Optimizations (LICM & Unrolling)', 'Hoisting loop-invariant expressions out of hot loops.', 'left', 'OPTIMIZATION', { difficulty: 'advanced', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Implement Constant Folding + DCE Pass', 'Iterate until fixed point on your IR.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Compute Live-In / Live-Out Sets', 'Run backward liveness analysis on a 4-block CFG.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5 }),
          ]
        ),
        tp(
          '13. Runtime Memory & Garbage Collection',
          'Stack frames, heap allocators, mark-and-sweep, copying/generational GC, and reference counting.',
          { difficulty: 'intermediate', hours: 3, badge: null },
          'RUNTIME & GC',
          [
            st('Mark-and-Sweep Tracing GC', 'Root sets, object graphs, and stop-the-world pauses.', 'left', 'RUNTIME & GC', { difficulty: 'intermediate', hours: 0.5 }),
            st('Generational Hypothesis & Copying GC', 'Young/old spaces, bump-pointer allocation, and write barriers.', 'left', 'RUNTIME & GC', { difficulty: 'advanced', hours: 1 }),
            st('Reference Counting & Cycle Collectors', 'Deterministic deallocation vs cycle-collection overhead.', 'left', 'RUNTIME & GC', { difficulty: 'intermediate', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Implement a Mark-and-Sweep GC in C/Rust/Go', 'Trace reachable objects from a VM value stack and free the rest.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 1 }),
            st('Observe GC Pause Behavior', 'Compare throughput vs latency in a managed runtime.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
          ]
        ),
      ]),
      mod('Tier 3 · Good to Know / Advanced', 'Backend code generation, register allocation, LLVM, JITs, Hindley-Milner inference, and full compiler capstone.', [
        tp(
          '14. Instruction Selection & Code Generation',
          'Tree-pattern matching, maximal munch on DAGs, calling conventions (ABI), and emitting assembly/ELF.',
          { difficulty: 'advanced', hours: 3, badge: 'optional' },
          'CODEGEN',
          [
            st('Lowering IR to Target Instructions', 'Mapping virtual ops to x86-64 / ARM64 / RISC-V instructions.', 'left', 'CODEGEN', { difficulty: 'advanced', hours: 1 }),
            st('Function Prologue, Epilogue & ABI', 'Stack alignment, argument registers, and callee-saved spills.', 'left', 'CODEGEN', { difficulty: 'advanced', hours: 1 }),
          ],
          'PRACTICE',
          [
            st('Emit x86-64 / RISC-V Assembly for Expressions', 'Compile arithmetic and `if` statements to runnable assembly.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 1 }),
            st('Assemble & Link with gcc/ld', 'Run your compiler’s generated binary natively.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '15. Register Allocation (Graph Coloring & Linear Scan)',
          'Interference graphs, Chaitin-Briggs graph coloring, spilling, and fast linear scan for JITs.',
          { difficulty: 'advanced', hours: 3, badge: 'optional' },
          'REG ALLOC',
          [
            st('Interference Graphs', 'Two live ranges interfere if both are live at the same program point.', 'left', 'REG ALLOC', { difficulty: 'advanced', hours: 1 }),
            st('Graph Coloring & Spilling', 'K-coloring heuristics (simplify, spill, select) for K CPU registers.', 'left', 'REG ALLOC', { difficulty: 'advanced', hours: 1 }),
            st('Linear Scan Allocation', 'O(N) interval-based allocation used in JIT compilers.', 'left', 'REG ALLOC', { difficulty: 'advanced', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Color a 6-Variable Interference Graph', 'Assign 3 registers and choose optimal spill candidate.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5 }),
            st('Implement Linear Scan Allocator', 'Sort live intervals by start point and assign/spill registers.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5 }),
          ]
        ),
        tp(
          '16. LLVM & Modern Compiler Toolchains',
          'LLVM IR, PassManager, opt/llc tools, MLIR multi-level IRs, and targeting WASM.',
          { difficulty: 'advanced', hours: 3, badge: 'optional' },
          'LLVM & MLIR',
          [
            st('LLVM IR Type System & Instructions', 'Typed SSA IR, `getelementptr`, and module/function/block hierarchy.', 'left', 'LLVM & MLIR', { difficulty: 'advanced', hours: 1 }),
            st('LLVM Pass Pipeline (`opt`)', 'Running `mem2reg`, `instcombine`, `gvn`, and `licm`.', 'left', 'LLVM & MLIR', { difficulty: 'advanced', hours: 0.5 }),
            st('MLIR & WebAssembly Targets', 'Dialect lowering for AI/domain compilers and portable WASM.', 'left', 'LLVM & MLIR', { difficulty: 'advanced', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Generate & Optimize LLVM IR', 'Emit `.ll`, run `opt -O2`, and compile with `llc`.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
            st('Compile a Small Language to WebAssembly', 'Emit `.wat` text format and run in Node/browser.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5 }),
          ]
        ),
        tp(
          '17. Type Inference (Hindley-Milner & Unification)',
          'Type variables, substitution, Robinson’s unification, occurs check, and let-polymorphism.',
          { difficulty: 'advanced', hours: 3, badge: 'optional' },
          'TYPE INFERENCE',
          [
            st('Type Constraints & Unification', 'Solving equality constraints between type variables and constructors.', 'left', 'TYPE INFERENCE', { difficulty: 'advanced', hours: 1 }),
            st('Algorithm W & Let-Polymorphism', 'Generalizing and instantiating polymorphic functions automatically.', 'left', 'TYPE INFERENCE', { difficulty: 'advanced', hours: 1 }),
          ],
          'PRACTICE',
          [
            st('Implement Unification with Occurs Check', 'Prevent infinite types like `a = List<a>`.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5 }),
            st('Infer Types for `map` and `compose`', 'Trace Algorithm W on higher-order functions.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5 }),
          ]
        ),
        tp(
          '18. JIT Compilation & Dynamic Optimization',
          'Inline caching, hidden classes/shapes, tiered compilation, and on-stack replacement (OSR).',
          { difficulty: 'advanced', hours: 2.5, badge: 'optional' },
          'JIT',
          [
            st('Monomorphic & Polymorphic Inline Caches', 'Speeding up dynamic property/method dispatch.', 'left', 'JIT', { difficulty: 'advanced', hours: 1 }),
            st('Tiered Compilation & OSR', 'Interpreter -> Baseline JIT -> Optimizing JIT with deopt guards.', 'left', 'JIT', { difficulty: 'advanced', hours: 1 }),
          ],
          'PRACTICE',
          [
            st('Benchmark Megamorphic vs Monomorphic Calls', 'Observe inline-cache performance cliffs in V8/JVM.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
            st('Inspect V8/JVM JIT Logs', 'Use `--trace-opt` or `-XX:+PrintCompilation` on a hot loop.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '19. Language Server Protocol (LSP) & Tooling',
          'Incremental parsing, error recovery, go-to-definition, hover types, and diagnostics.',
          { difficulty: 'intermediate', hours: 2, badge: 'optional' },
          'TOOLING',
          [
            st('Compiler-as-a-Service Architecture', 'Why modern compilers are query-driven instead of batch-only.', 'left', 'TOOLING', { difficulty: 'intermediate', hours: 0.5 }),
            st('LSP Capabilities', 'JSON-RPC messages for diagnostics, completion, and hover.', 'left', 'TOOLING', { difficulty: 'intermediate', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Add Source-Span Error Formatting', 'Render caret (`^^^`) underlines like Rust/Elm diagnostics.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
            st('Implement Symbol Lookup at Cursor', 'Map `(line, col)` to the AST node and its inferred type.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '20. End-to-End Compiler / VM Capstone',
          'Ship a complete small language with lexer, parser, type checker, optimizer, and bytecode VM or native backend.',
          { difficulty: 'advanced', hours: 5, badge: 'recommended' },
          'CAPSTONE',
          [
            st('Language Spec & Test Suite', 'Define syntax, types, functions, and golden-output tests.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1.5, badge: 'recommended' }),
            st('Compiler + VM Integration', 'Wire diagnostics, optimization pass, and execution cleanly.', 'left', 'CAPSTONE', { difficulty: 'advanced', hours: 1.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Compile & Run Recursive Fibonacci + Closures', 'Execute non-trivial programs in your own language.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 1.5, badge: 'recommended' }),
            st('Write Language Tour & Benchmarks', 'Document grammar, IR output, and VM performance.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
      ]),
    ],
  }),
  tpl({
    id: 'theory-of-computation',
    category: 'Foundations',
    title: 'Theory of Computation',
    shortTitle: 'TOC',
    description: 'Complete Theory of Computation roadmap divided into 3 priority tiers covering finite automata, regular/context-free languages, Turing machines, decidability, and P vs NP.',
    difficulty: 'advanced',
    tags: ['toc', 'automata', 'complexity', 'turing-machines', 'np-complete', 'formal-languages'],
    version: 3,
    modules: [
      mod('Tier 1 · Must Master', 'Highest priority formal computation core: alphabets & languages, DFA, NFA, regular expressions, pumping lemma, CFGs, pushdown automata, and Turing machines.', [
        tp(
          '1. Alphabets, Strings & Formal Languages',
          'Symbols, strings, Kleene star, language operations, decision problems, and Chomsky hierarchy overview.',
          { difficulty: 'beginner', hours: 2, badge: 'recommended' },
          'PRELIMINARIES',
          [
            st('Alphabets (Σ), Strings & Languages', 'Empty string (ε), empty language (∅), concatenation, and Σ*.', 'left', 'PRELIMINARIES', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Operations on Languages', 'Union, intersection, complement, concatenation, and Kleene closure.', 'left', 'PRELIMINARIES', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Decision Problems as Languages', 'Encoding yes/no computational questions as string membership.', 'left', 'PRELIMINARIES', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Chomsky Hierarchy Overview', 'Regular -> Context-Free -> Context-Sensitive -> Recursively Enumerable.', 'left', 'PRELIMINARIES', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Language Set Operation Drills', 'Compute L1·L2, L*, and complements for small finite languages.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Encode Graph Problems as Languages', 'Represent reachability and cliques as formal decision languages.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '2. Deterministic Finite Automata (DFA)',
          '5-tuple definition, transition functions, extended transitions, acceptance, and DFA minimization.',
          { difficulty: 'beginner', hours: 3, badge: 'recommended' },
          'DFA',
          [
            st('5-Tuple Definition (Q, Σ, δ, q0, F)', 'States, alphabet, total transition function, start, and accept states.', 'left', 'DFA', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Product Construction', 'Building DFAs for union and intersection of two regular languages.', 'left', 'DFA', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('DFA Complement & Closure', 'Flipping accept/non-accept states on complete DFAs.', 'left', 'DFA', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Myhill-Nerode & DFA Minimization', 'Equivalence classes of distinguishable prefixes and Hopcroft/table-filling.', 'left', 'DFA', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Design DFAs for Divisibility & Patterns', 'Construct DFAs for binary multiples of 3 and substring checks.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Minimize a 7-State DFA', 'Merge indistinguishable states using table-filling.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '3. Non-Deterministic Finite Automata (NFA)',
          'ε-transitions, subset construction (NFA to DFA), and exponential state blowup.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'NFA',
          [
            st('NFA & ε-Transitions', 'Branching computation paths and accepting if any path accepts.', 'left', 'NFA', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Subset Construction (NFA -> DFA)', 'Powerset states and ε-closure proving NFA ≡ DFA in power.', 'left', 'NFA', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('State Complexity Tradeoff', 'Why an n-state NFA can require up to 2^n DFA states.', 'left', 'NFA', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Convert ε-NFA to Equivalent DFA', 'Compute ε-closures and subset transition table step-by-step.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Build an NFA for `n-th from last is 1`', 'Verify the 2^n state lower bound for the equivalent DFA.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '4. Regular Expressions & Equivalence',
          'Formal regex syntax, Thompson’s construction (Regex -> ε-NFA), and Arden’s lemma / state elimination (DFA -> Regex).',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'REGULAR EXPRESSIONS',
          [
            st('Formal Regex Operators', 'Union (+), concatenation, Kleene star (*), and precedence.', 'left', 'REGULAR EXPRESSIONS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Thompson’s Construction (Regex -> NFA)', 'Inductive building blocks for ε, a, R+S, RS, and R*.', 'left', 'REGULAR EXPRESSIONS', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('State Elimination (DFA -> Regex)', 'Converting GNFA transitions into regular expressions.', 'left', 'REGULAR EXPRESSIONS', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Convert `(a+b)*abb` to ε-NFA and DFA', 'Trace Thompson’s construction followed by subset construction.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Extract Regex from a 3-State DFA', 'Eliminate intermediate states cleanly.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '5. Pumping Lemma & Non-Regular Languages',
          'Pigeonhole principle on DFA states, proving languages non-regular, and closure-property proofs.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'PUMPING LEMMA',
          [
            st('Pumping Lemma for Regular Languages', 'xyz decomposition with |xy| <= p, |y| >= 1, and xy^i z in L.', 'left', 'PUMPING LEMMA', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Adversarial Game Framing', 'Choosing s = 0^p 1^p after adversary picks pumping length p.', 'left', 'PUMPING LEMMA', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Proving Non-Regularity via Closure', 'Intersecting with regular languages to reduce to known non-regular sets.', 'left', 'PUMPING LEMMA', { difficulty: 'intermediate', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Prove `{0^n 1^n}` & `{ww}` Non-Regular', 'Write rigorous pumping lemma contradiction proofs.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Spot Invalid Pumping Lemma Proofs', 'Identify common quantifier and string-choice mistakes.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '6. Context-Free Grammars (CFGs) & Normal Forms',
          'Derivations, parse trees, ambiguity, Chomsky Normal Form (CNF), and CYK parsing.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'CFGs',
          [
            st('CFGs, Derivations & Parse Trees', 'Leftmost/rightmost derivations and inherently ambiguous languages.', 'left', 'CFGs', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Chomsky Normal Form (CNF)', 'Eliminating ε, unit, and useless rules so all rules are A->BC or A->a.', 'left', 'CFGs', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('CYK Algorithm (O(n^3) Membership)', 'Bottom-up DP deciding CFG membership using CNF.', 'left', 'CFGs', { difficulty: 'intermediate', hours: 0.5 }),
            st('CFL Pumping Lemma', 'uv^i w x^i y decomposition for proving non-CFLs like {a^n b^n c^n}.', 'left', 'CFGs', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Convert a CFG to Chomsky Normal Form', 'Apply ε-removal, unit-removal, and binarization.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Prove `{a^n b^n c^n}` is Not Context-Free', 'Apply the CFL pumping lemma across all cases.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '7. Pushdown Automata (PDA)',
          'Finite control + unbounded LIFO stack, DPDA vs NPDA, and equivalence with CFGs.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'PDA',
          [
            st('PDA Transitions & Stack Operations', 'Reading input + popping/pushing stack symbols.', 'left', 'PDA', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Deterministic (DPDA) vs Non-Deterministic (NPDA)', 'Why NPDA is strictly more powerful than DPDA (unlike DFA/NFA).', 'left', 'PDA', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('CFG <-> PDA Equivalence', 'Simulating leftmost derivations on a PDA stack.', 'left', 'PDA', { difficulty: 'intermediate', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Design PDAs for Balanced Parens & Palindromes', 'Contrast deterministic `{a^n b^n}` vs non-deterministic `{ww^R}`.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Convert a Simple CFG to an NPDA', 'Map grammar productions onto stack transitions.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '8. Turing Machines & Church-Turing Thesis',
          'Infinite tape, transition function, deciders vs recognizers, TM variants, and Church-Turing thesis.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'TURING MACHINES',
          [
            st('Standard Turing Machine Model', 'Read/write head, infinite tape, accept/reject halting states.', 'left', 'TURING MACHINES', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Deciders (Total) vs Recognizers (RE)', 'Machines that always halt vs machines that may loop forever.', 'left', 'TURING MACHINES', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Multi-Tape & Non-Deterministic TMs', 'Why variants have equal computability power (polynomial/exp slowdown).', 'left', 'TURING MACHINES', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Church-Turing Thesis', 'Intuitive algorithms ≡ Turing machines ≡ lambda calculus.', 'left', 'TURING MACHINES', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Design a TM for `{a^n b^n c^n}`', 'Mark matching symbols across the tape and halt.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Trace a Binary Incrementer TM', 'Simulate head movements on a 4-bit input.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
      ]),
      mod('Tier 2 · Should Master', 'Computability & Complexity core: decidability, Halting Problem, reductions, Rice’s theorem, P, NP, NP-Completeness, and Cook-Levin.', [
        tp(
          '9. Decidability & Closure Properties',
          'Decidable problems for DFAs/CFGs, Recursive vs Recursively Enumerable, and co-RE.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'DECIDABILITY',
          [
            st('Decidable Problems on DFAs & CFGs', 'A_DFA, E_DFA, EQ_DFA, A_CFG, E_CFG (and why EQ_CFG is undecidable).', 'left', 'DECIDABILITY', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('R, RE, and co-RE Classes', 'Theorem: L is decidable iff L is both RE and co-RE.', 'left', 'DECIDABILITY', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Prove EQ_DFA is Decidable', 'Use symmetric difference `(L1 ∩ L2\') ∪ (L1\' ∩ L2)` and E_DFA.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Classify Languages into R / RE / co-RE', 'Practice closure under union, intersection, and complement.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '10. Undecidability & Diagonalization',
          'Countability, Cantor’s diagonalization, Universal TM, A_TM, and the Halting Problem.',
          { difficulty: 'advanced', hours: 3, badge: 'recommended' },
          'UNDECIDABILITY',
          [
            st('Countable vs Uncountable Sets', 'Why there are more languages than Turing machines.', 'left', 'UNDECIDABILITY', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('A_TM & Halting Problem (HALT_TM)', 'Self-referential diagonalization contradiction proofs.', 'left', 'UNDECIDABILITY', { difficulty: 'advanced', hours: 1, badge: 'recommended' }),
            st('Non-RE Languages (Complement of A_TM)', 'Proving ¬A_TM is not even Turing-recognizable.', 'left', 'UNDECIDABILITY', { difficulty: 'advanced', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Walk Through the Halting Paradox', 'Construct the adversarial machine D(M) that flips H(M, M).', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Prove Countability of All Valid TMs', 'Encode TMs as finite binary strings.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
          ]
        ),
        tp(
          '11. Mapping Reductions & Rice’s Theorem',
          'Computable mapping reductions (A ≤_m B), proving undecidability, and Rice’s theorem.',
          { difficulty: 'advanced', hours: 3, badge: 'recommended' },
          'REDUCTIONS',
          [
            st('Mapping Reducibility (A ≤_m B)', 'Transforming instances of A into instances of B preserving membership.', 'left', 'REDUCTIONS', { difficulty: 'advanced', hours: 1, badge: 'recommended' }),
            st('Proving E_TM & EQ_TM Undecidable', 'Reducing A_TM to emptiness and equivalence of Turing machines.', 'left', 'REDUCTIONS', { difficulty: 'advanced', hours: 0.5, badge: 'recommended' }),
            st('Rice’s Theorem', 'Every non-trivial semantic property of a TM’s language is undecidable.', 'left', 'REDUCTIONS', { difficulty: 'advanced', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Reduce A_TM to REGULAR_TM', 'Show deciding whether a TM’s language is regular is undecidable.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5, badge: 'recommended' }),
            st('Apply Rice’s Theorem to 5 Properties', 'Distinguish syntactic (decidable) vs semantic (undecidable) checks.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '12. Time Complexity: P vs NP',
          'Polynomial-time decidability (P), polynomial-time verifiers (NP), NTM view, and P vs NP.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'P VS NP',
          [
            st('Class P (Polynomial-Time Decidable)', 'Robustness across reasonable deterministic machine models.', 'left', 'P VS NP', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Class NP (Polynomial-Time Verifiable)', 'Certificates/witnesses and equivalence with non-deterministic poly-time.', 'left', 'P VS NP', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('co-NP & The P vs NP Question', 'Why verifying a proof is easier than finding one.', 'left', 'P VS NP', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Write Poly-Time Verifiers for Clique & TSP', 'Identify certificate format and verification runtime.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Contrast Path (P) vs Hamiltonian Path (NP)', 'Compare shortest path vs longest simple path.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '13. NP-Completeness & Polynomial Reductions',
          'Poly-time mapping reductions (A ≤_p B), Cook-Levin (SAT), 3-SAT, Clique, Vertex Cover, and Subset Sum.',
          { difficulty: 'advanced', hours: 3.5, badge: 'recommended' },
          'NP-COMPLETE',
          [
            st('NP-Hard vs NP-Complete', 'Hardest problems in NP; solving one in P solves all of NP in P.', 'left', 'NP-COMPLETE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Cook-Levin Theorem Intuition', 'Encoding a polynomial NTM tableau as a Boolean SAT formula.', 'left', 'NP-COMPLETE', { difficulty: 'advanced', hours: 1 }),
            st('Classic Reduction Chain', 'SAT -> 3-SAT -> Clique / Independent Set / Vertex Cover -> Subset Sum.', 'left', 'NP-COMPLETE', { difficulty: 'advanced', hours: 1, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Reduce 3-SAT to Independent Set / Clique', 'Build clause gadgets and conflict edges.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5, badge: 'recommended' }),
            st('Reduce Vertex Cover to Set Cover', 'Practice clean correctness proofs (both directions).', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '14. Space Complexity (PSPACE & Savitch)',
          'L, NL, PSPACE, Savitch’s theorem, TQBF (PSPACE-Complete), and NL = co-NL.',
          { difficulty: 'advanced', hours: 2.5, badge: null },
          'SPACE COMPLEXITY',
          [
            st('Space Hierarchy: L ⊆ NL ⊆ P ⊆ NP ⊆ PSPACE', 'Reusing tape cells makes space strictly more reusable than time.', 'left', 'SPACE COMPLEXITY', { difficulty: 'intermediate', hours: 0.5 }),
            st('Savitch’s Theorem (NSPACE(f) ⊆ DSPACE(f^2))', 'Middle-first recursive reachability.', 'left', 'SPACE COMPLEXITY', { difficulty: 'advanced', hours: 1 }),
            st('TQBF & Game Complexity', 'True Quantified Boolean Formulas and 2-player games.', 'left', 'SPACE COMPLEXITY', { difficulty: 'advanced', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Trace Savitch’s Reachability Algorithm', 'Verify O(log^2 n) space on an n-vertex graph.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5 }),
            st('Show ST-CON is in NL', 'Verify non-deterministic logspace path guessing.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
      ]),
      mod('Tier 3 · Good to Know / Advanced', 'Modern complexity frontiers: randomized classes (BPP/RP), approximation, interactive proofs, PCP, and quantum (BQP).', [
        tp(
          '15. Randomized Complexity (RP, BPP, ZPP)',
          'Monte Carlo vs Las Vegas algorithms, error amplification, and derandomization.',
          { difficulty: 'advanced', hours: 2, badge: 'optional' },
          'RANDOMIZED',
          [
            st('RP, co-RP, BPP & ZPP', 'One-sided vs two-sided bounded error and expected poly-time.', 'left', 'RANDOMIZED', { difficulty: 'advanced', hours: 0.5 }),
            st('Error Amplification (Chernoff Intuition)', 'Repeating trials to drive error exponentially close to zero.', 'left', 'RANDOMIZED', { difficulty: 'advanced', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Analyze Miller-Rabin Primality', 'Classify it into co-RP and compute error after k rounds.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
            st('Convert Las Vegas to Monte Carlo', 'Add a runtime cutoff to ZPP algorithms.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '16. Approximation Algorithms & Hardness',
          'Approximation ratios, 2-approx Vertex Cover, PTAS/FPTAS, and inapproximability.',
          { difficulty: 'advanced', hours: 2.5, badge: 'optional' },
          'APPROXIMATION',
          [
            st('Coping with NP-Completeness', 'Guaranteeing near-optimal solutions in polynomial time.', 'left', 'APPROXIMATION', { difficulty: 'intermediate', hours: 0.5 }),
            st('2-Approx Vertex Cover & Metric TSP', 'Maximal matching and MST doubling.', 'left', 'APPROXIMATION', { difficulty: 'advanced', hours: 1 }),
            st('FPTAS for Knapsack', 'Scaling and rounding item values for (1 - ε) accuracy.', 'left', 'APPROXIMATION', { difficulty: 'advanced', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Prove Maximal Matching Gives 2-Approx VC', 'Show |C| <= 2 * OPT cleanly.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
            st('Implement Greedy Set Cover', 'Verify H_n = O(log n) approximation factor.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '17. Interactive Proofs (IP = PSPACE) & Zero-Knowledge',
          'Prover-verifier protocols, Arthur-Merlin games, graph non-isomorphism, and ZK proofs.',
          { difficulty: 'advanced', hours: 2, badge: 'optional' },
          'INTERACTIVE PROOFS',
          [
            st('Interactive Proof Systems (IP)', 'Adding randomness and interaction strictly expands NP to PSPACE.', 'left', 'INTERACTIVE PROOFS', { difficulty: 'advanced', hours: 0.5 }),
            st('Zero-Knowledge Proofs (Completeness, Soundness, ZK)', 'Proving knowledge without revealing the witness.', 'left', 'INTERACTIVE PROOFS', { difficulty: 'advanced', hours: 1 }),
          ],
          'PRACTICE',
          [
            st('Trace ZK Graph 3-Coloring Protocol', 'Verify why random color permutation hides the coloring.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5 }),
            st('Trace Interactive Graph Non-Isomorphism', 'See how verifier challenges an all-powerful prover.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '18. Parameterized Complexity (FPT) & SAT Solvers',
          'Fixed-parameter tractability (O(f(k)·n^c)), kernelization, and modern CDCL SAT solvers.',
          { difficulty: 'advanced', hours: 2, badge: 'optional' },
          'FPT & SAT',
          [
            st('Fixed-Parameter Tractability (FPT)', 'Isolating exponential blowup to a small parameter k.', 'left', 'FPT & SAT', { difficulty: 'advanced', hours: 0.5 }),
            st('Why Modern SAT Solvers Scale', 'DPLL, CDCL (Conflict-Driven Clause Learning), and watched literals.', 'left', 'FPT & SAT', { difficulty: 'intermediate', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Design an O(2^k · n) Vertex Cover Algorithm', 'Branch on endpoints of an uncovered edge.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
            st('Encode Sudoku or Scheduling into SAT', 'Solve with Z3 / MiniSat.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '19. Lambda Calculus & Quantum Complexity (BQP)',
          'Untyped lambda calculus, Y combinator, and where BQP sits relative to P, NP, and PSPACE.',
          { difficulty: 'advanced', hours: 2, badge: 'optional' },
          'LAMBDA & BQP',
          [
            st('Lambda Calculus & Turing Equivalence', 'α-conversion, β-reduction, Church numerals, and recursion.', 'left', 'LAMBDA & BQP', { difficulty: 'intermediate', hours: 0.5 }),
            st('BQP (Bounded-Error Quantum Poly-Time)', 'P ⊆ BPP ⊆ BQP ⊆ PSPACE and Shor’s/Grover’s bounds.', 'left', 'LAMBDA & BQP', { difficulty: 'advanced', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Evaluate Church Booleans & Addition', 'Perform β-reductions by hand.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
            st('Map Known Complexity Inclusions', 'Draw the complexity zoo diagram from L to EXPTIME.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
          ]
        ),
        tp(
          '20. Automata & TM Simulator Capstone',
          'Build an interactive Regex -> NFA -> DFA engine or a Turing Machine simulator.',
          { difficulty: 'intermediate', hours: 4, badge: 'recommended' },
          'CAPSTONE',
          [
            st('Designing State & Transition Tables', 'Representing ε-closures, powersets, and tape heads cleanly.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Testing Equivalence & Edge Cases', 'Empty strings, cycles, and non-halting step limits.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Build a Regex-to-DFA Engine', 'Implement Thompson + subset construction + Hopcroft minimization.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1.5, badge: 'recommended' }),
            st('Build a Single-Tape TM Simulator', 'Step through tape configurations on `{a^n b^n c^n}`.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
      ]),
    ],
  }),
  tpl({
    id: 'discrete-maths',
    category: 'Foundations',
    title: 'Discrete Mathematics',
    shortTitle: 'Discrete Maths',
    description: 'Complete Discrete Mathematics roadmap divided into 3 priority tiers covering logic, proofs, sets, relations, combinatorics, graph theory, probability, and number theory.',
    difficulty: 'beginner',
    tags: ['math', 'logic', 'proofs', 'graphs', 'combinatorics', 'probability', 'number-theory'],
    version: 3,
    modules: [
      mod('Tier 1 · Must Master', 'Highest priority CS math core: propositional & predicate logic, proof techniques, sets, functions, relations, induction, counting, and basic graph theory.', [
        tp(
          '1. Propositional Logic & Boolean Algebra',
          'Truth tables, logical equivalences, De Morgan’s laws, implications, contrapositives, and SAT.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'LOGIC',
          [
            st('Connectives & Truth Tables', 'Negation, AND, OR, XOR, implication (p -> q), and biconditional.', 'left', 'LOGIC', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Converse, Inverse & Contrapositive', 'Why p -> q is equivalent to ¬q -> ¬p (and NOT q -> p).', 'left', 'LOGIC', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Logical Equivalences & Normal Forms', 'De Morgan’s laws, distributive laws, CNF, and DNF.', 'left', 'LOGIC', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Validity & Satisfiability', 'Tautologies, contradictions, and truth-assignment checks.', 'left', 'LOGIC', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Simplify Boolean Guard Conditions', 'Apply De Morgan’s laws to simplify nested `if` conditions.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Convert Formulas to CNF', 'Translate propositional expressions into conjunctive normal form.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '2. Predicate Logic & Quantifiers',
          'Universal (∀) and existential (∃) quantifiers, nested quantifiers, and negating quantified statements.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'PREDICATES',
          [
            st('Predicates & Domains of Discourse', 'Turning parameterized statements into truth values.', 'left', 'PREDICATES', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Universal (∀) & Existential (∃) Quantifiers', 'Translating English specifications into formal logic.', 'left', 'PREDICATES', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Order of Nested Quantifiers', 'Why ∀x ∃y P(x,y) differs fundamentally from ∃y ∀x P(x,y).', 'left', 'PREDICATES', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Negating Quantifiers', '¬∀x P(x) ≡ ∃x ¬P(x) and ¬∃x P(x) ≡ ∀x ¬P(x).', 'left', 'PREDICATES', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Formalize Array & Loop Invariants', 'Write "array is sorted" and "unique elements" using ∀/∃.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Negate Multi-Quantifier Statements', 'Practice pushing ¬ inward across nested ∀ and ∃.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '3. Proof Techniques',
          'Direct proofs, contrapositive, contradiction, exhaustion/cases, and counterexamples.',
          { difficulty: 'beginner', hours: 3, badge: 'recommended' },
          'PROOFS',
          [
            st('Direct Proof & Rules of Inference', 'Modus ponens, modus tollens, and syllogisms.', 'left', 'PROOFS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Proof by Contrapositive', 'Proving ¬q -> ¬p when p -> q is awkward directly.', 'left', 'PROOFS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Proof by Contradiction', 'Assuming ¬p and deriving a logical impossibility (e.g. √2 irrational).', 'left', 'PROOFS', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Disproving with Counterexamples', 'Why one counterexample falsifies a universal claim.', 'left', 'PROOFS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Prove √2 is Irrational & Infinitely Many Primes', 'Write clean contradiction proofs from scratch.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Spot Fallacies in Broken Proofs', 'Find division-by-zero, circular reasoning, and converse errors.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '4. Sets, Functions & Cardinality',
          'Set operations, power sets, Cartesian products, injective/surjective/bijective functions, and countability.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'SETS & FUNCTIONS',
          [
            st('Set Operations & Power Sets', 'Union, intersection, difference, complement, and |P(S)| = 2^|S|.', 'left', 'SETS & FUNCTIONS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Injective, Surjective & Bijective', 'One-to-one, onto, and invertible mappings.', 'left', 'SETS & FUNCTIONS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Pigeonhole Principle', 'If n+1 pigeons occupy n holes, some hole has >= 2.', 'left', 'SETS & FUNCTIONS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Countable vs Uncountable Sets', 'Bijections with ℕ vs Cantor’s diagonalization on ℝ.', 'left', 'SETS & FUNCTIONS', { difficulty: 'intermediate', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Classify Functions as 1-1 / Onto / Bijection', 'Test functions over ℤ, ℝ, and finite sets.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Solve 5 Pigeonhole Principle Problems', 'Apply pigeonhole to hash collisions and subsequences.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '5. Mathematical & Structural Induction',
          'Weak induction, strong induction, well-ordering principle, and structural induction on trees/lists.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'INDUCTION',
          [
            st('Weak Induction (Base + Inductive Step)', 'Proving P(n) for all n >= n0.', 'left', 'INDUCTION', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Strong Induction', 'Assuming P(k) for all k <= n to prove P(n+1).', 'left', 'INDUCTION', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Structural Induction on Trees & Grammars', 'Proving properties of recursively defined data structures.', 'left', 'INDUCTION', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Loop Invariant Proofs', 'Initialization, maintenance, and termination for algorithm correctness.', 'left', 'INDUCTION', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Prove Binary Search & Insertion Sort Correct', 'Write explicit loop invariants and termination arguments.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Prove Full Binary Tree Leaf-Node Identity', 'Use structural induction on binary trees.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '6. Relations, Partial Orders & Equivalence',
          'Reflexive, symmetric, antisymmetric, transitive, equivalence classes, DAGs, and posets.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'RELATIONS',
          [
            st('Properties of Binary Relations', 'Reflexive, symmetric, antisymmetric, and transitive checks.', 'left', 'RELATIONS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Equivalence Relations & Partitions', 'Partitioning sets into disjoint equivalence classes (e.g. mod m).', 'left', 'RELATIONS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Partial Orders (Posets) & Hasse Diagrams', 'Dependency graphs, topological orderings, and lattices.', 'left', 'RELATIONS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Verify Equivalence Relations & Quotient Sets', 'Test congruence mod n and graph connectivity.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Draw Hasse Diagram for Divisibility on {1..12}', 'Identify minimal, maximal, and comparable elements.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '7. Counting & Combinatorics',
          'Product/sum rules, permutations, combinations, Pascal’s identity, inclusion-exclusion, and stars & bars.',
          { difficulty: 'beginner', hours: 3, badge: 'recommended' },
          'COMBINATORICS',
          [
            st('Permutations & Combinations', 'Ordered vs unordered selections, with and without repetition.', 'left', 'COMBINATORICS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Binomial Theorem & Pascal’s Identity', 'Expanding (x + y)^n and combinatorial proofs.', 'left', 'COMBINATORICS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Stars and Bars', 'Counting non-negative integer solutions to x1 + ... + xk = n.', 'left', 'COMBINATORICS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Inclusion-Exclusion Principle', 'Counting unions of overlapping sets without double counting.', 'left', 'COMBINATORICS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Count Passwords, Paths & Distributions', 'Solve 8 mixed permutation, combination, and stars-and-bars problems.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Count Derangements with Inclusion-Exclusion', 'Compute permutations with no fixed points.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '8. Graph Theory Fundamentals',
          'Vertices, edges, degree sum (handshaking), paths/cycles, trees, bipartite graphs, and Euler/Hamilton.',
          { difficulty: 'beginner', hours: 3, badge: 'recommended' },
          'GRAPH THEORY',
          [
            st('Handshaking Lemma & Degree Sequences', 'Sum of degrees = 2|E| and even number of odd-degree vertices.', 'left', 'GRAPH THEORY', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Trees & Spanning Trees', 'Connected acyclic graphs: |E| = |V| - 1.', 'left', 'GRAPH THEORY', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Bipartite Graphs & Matching', 'Characterization: no odd-length cycles; Hall’s marriage theorem.', 'left', 'GRAPH THEORY', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Eulerian Circuits vs Hamiltonian Cycles', 'Edge-visiting criteria (degrees) vs NP-complete vertex cycles.', 'left', 'GRAPH THEORY', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Verify Degree Sequences with Havel-Hakimi', 'Determine whether a degree sequence forms a simple graph.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Check Eulerian & Bipartite Properties', 'Analyze 5 sample graphs for Eulerian paths and 2-colorability.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
      ]),
      mod('Tier 2 · Should Master', 'CS & algorithm math: recurrences, Master Theorem, discrete probability, expectation, modular arithmetic, and planar/coloring graphs.', [
        tp(
          '9. Recurrence Relations & Master Theorem',
          'Linear homogeneous recurrences, characteristic equations, recursion trees, and Master Theorem.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'RECURRENCES',
          [
            st('Solving Linear Recurrences', 'Characteristic roots for Fibonacci-like recurrences.', 'left', 'RECURRENCES', { difficulty: 'intermediate', hours: 0.5 }),
            st('Recursion Tree Method', 'Summing work across tree levels for divide-and-conquer.', 'left', 'RECURRENCES', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Master Theorem (3 Cases)', 'Solving T(n) = aT(n/b) + f(n) directly.', 'left', 'RECURRENCES', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Solve 10 Divide-and-Conquer Recurrences', 'Apply Master Theorem and substitution method.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Derive Closed Form of Fibonacci / Tower of Hanoi', 'Solve and verify by induction.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '10. Discrete Probability & Bayes’ Theorem',
          'Sample spaces, events, conditional probability, independence, Bayes’ rule, and birthday paradox.',
          { difficulty: 'beginner', hours: 3, badge: 'recommended' },
          'PROBABILITY',
          [
            st('Probability Spaces & Axioms', 'Outcomes, events, union bound, and complement rule.', 'left', 'PROBABILITY', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Conditional Probability & Independence', 'P(A|B), chain rule, and pairwise vs mutual independence.', 'left', 'PROBABILITY', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Bayes’ Theorem & Total Probability', 'Updating posterior beliefs from evidence and base rates.', 'left', 'PROBABILITY', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Birthday Paradox & Hash Collisions', 'Why collisions appear around √N items.', 'left', 'PROBABILITY', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Compute False Positive Rates with Bayes', 'Solve medical/spam-filter base-rate problems.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Simulate Birthday / UUID Collision Odds', 'Calculate collision probability for 32-bit vs 64-bit hashes.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '11. Random Variables, Expectation & Variance',
          'PMF, linearity of expectation, indicator random variables, geometric/binomial distributions, and Markov/Chebyshev.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'EXPECTATION',
          [
            st('Linearity of Expectation', 'E[X + Y] = E[X] + E[Y] even when X and Y are dependent.', 'left', 'EXPECTATION', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Indicator Random Variables', 'Turning counting problems into sums of 0/1 expectations.', 'left', 'EXPECTATION', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Variance, Binomial & Geometric', 'Expected trials until success (1/p) and Coupon Collector.', 'left', 'EXPECTATION', { difficulty: 'intermediate', hours: 1 }),
          ],
          'PRACTICE',
          [
            st('Compute Expected QuickSort Comparisons', 'Use indicator variables and harmonic series.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Solve Hat-Check & Coupon Collector', 'Apply linearity of expectation cleanly.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '12. Modular Arithmetic & Number Theory',
          'Divisibility, Euclidean GCD, Extended Euclidean, modular inverses, Fermat’s Little Theorem, and CRT.',
          { difficulty: 'intermediate', hours: 3.5, badge: 'recommended' },
          'NUMBER THEORY',
          [
            st('Congruences & Modular Operations', 'Addition, multiplication, and fast modular exponentiation.', 'left', 'NUMBER THEORY', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Euclidean & Extended Euclidean Algorithm', 'Finding gcd(a, b) and Bezout coefficients ax + by = gcd.', 'left', 'NUMBER THEORY', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Modular Inverse & Fermat’s Little Theorem', 'a^(p-1) ≡ 1 (mod p) and computing a^(-1) mod m.', 'left', 'NUMBER THEORY', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Chinese Remainder Theorem (CRT)', 'Solving systems of coprime modular congruences.', 'left', 'NUMBER THEORY', { difficulty: 'intermediate', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Implement Modular Exponentiation & Inverse', 'Compute nCr mod 10^9+7 for large n.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Trace RSA Key Generation by Hand', 'Pick small primes p, q and verify m^(ed) ≡ m (mod n).', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '13. Planar Graphs & Graph Coloring',
          'Euler’s formula (V - E + F = 2), Kuratowski’s K5/K3,3, chromatic number, and 4-color theorem.',
          { difficulty: 'intermediate', hours: 2, badge: null },
          'PLANAR & COLORING',
          [
            st('Euler’s Formula & Planar Bounds', 'V - E + F = 2 and E <= 3V - 6 for simple planar graphs.', 'left', 'PLANAR & COLORING', { difficulty: 'intermediate', hours: 0.5 }),
            st('K5 & K3,3 Non-Planarity', 'Proving K5 and K3,3 cannot be drawn without crossings.', 'left', 'PLANAR & COLORING', { difficulty: 'intermediate', hours: 0.5 }),
            st('Graph Coloring & Scheduling', 'Chromatic number, greedy bounds (Δ + 1), and register allocation.', 'left', 'PLANAR & COLORING', { difficulty: 'intermediate', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Prove K5 and K3,3 are Non-Planar', 'Use Euler’s edge-count inequalities.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
            st('Model Exam Scheduling as Graph Coloring', 'Assign conflict-free time slots.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
          ]
        ),
        tp(
          '14. Asymptotics & Summations',
          'Arithmetic, geometric, harmonic sums, bounding sums by integrals, and asymptotic comparisons.',
          { difficulty: 'beginner', hours: 2, badge: null },
          'ASYMPTOTICS',
          [
            st('Arithmetic, Geometric & Harmonic Sums', 'Closed forms and H_n = Θ(log n).', 'left', 'ASYMPTOTICS', { difficulty: 'beginner', hours: 0.5 }),
            st('Stirling’s Approximation', 'log(n!) = Θ(n log n) for comparison-sorting lower bounds.', 'left', 'ASYMPTOTICS', { difficulty: 'intermediate', hours: 0.5 }),
            st('Integral Bounding of Sums', 'Approximating ∑ i^k cleanly.', 'left', 'ASYMPTOTICS', { difficulty: 'intermediate', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Rank 10 Functions by Asymptotic Growth', 'Order log(n!), n^log n, 2^n, √n, and n log n.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
            st('Prove Comparison Sort Ω(n log n) Lower Bound', 'Combine decision tree leaves (n!) with Stirling’s bound.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
      ]),
      mod('Tier 3 · Good to Know / Advanced', 'Deeper discrete structures: generating functions, Markov chains, algebraic structures, coding theory, and game theory.', [
        tp(
          '15. Generating Functions',
          'Ordinary & exponential generating functions for solving recurrences and constrained counting.',
          { difficulty: 'advanced', hours: 2.5, badge: 'optional' },
          'GENERATING FUNCS',
          [
            st('Ordinary Generating Functions (OGFs)', 'Encoding sequences as coefficients of formal power series.', 'left', 'GENERATING FUNCS', { difficulty: 'advanced', hours: 1 }),
            st('Solving Recurrences & Coin Change', 'Using partial fractions and polynomial products.', 'left', 'GENERATING FUNCS', { difficulty: 'advanced', hours: 1 }),
          ],
          'PRACTICE',
          [
            st('Derive Fibonacci Closed Form via OGF', 'Solve A(x) = x / (1 - x - x^2).', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5 }),
            st('Count Dice Sums with Polynomials', 'Multiply generating polynomials for 2 dice.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '16. Markov Chains & Random Walks',
          'Transition matrices, steady-state distributions, absorbing chains, and PageRank intuition.',
          { difficulty: 'advanced', hours: 2.5, badge: 'optional' },
          'MARKOV CHAINS',
          [
            st('Markov Property & Transition Matrices', 'Memoryless state transitions and P^k.', 'left', 'MARKOV CHAINS', { difficulty: 'intermediate', hours: 0.5 }),
            st('Stationary Distributions (πP = π)', 'Ergodic chains, random walks on graphs, and PageRank.', 'left', 'MARKOV CHAINS', { difficulty: 'advanced', hours: 1 }),
          ],
          'PRACTICE',
          [
            st('Compute Stationary Distribution of a 3-State Chain', 'Solve πP = π with ∑π_i = 1.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
            st('Simulate Gambler’s Ruin', 'Verify absorption probabilities empirically.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '17. Groups, Rings & Finite Fields (GF(2^n))',
          'Algebraic groups, Lagrange’s theorem, cyclic groups, and Galois fields used in crypto/ECC/CRC.',
          { difficulty: 'advanced', hours: 2.5, badge: 'optional' },
          'ABSTRACT ALGEBRA',
          [
            st('Groups, Subgroups & Cyclic Groups', 'Closure, associativity, identity, inverses, and generators.', 'left', 'ABSTRACT ALGEBRA', { difficulty: 'intermediate', hours: 1 }),
            st('Finite Fields GF(p) & GF(2^n)', 'Polynomial arithmetic mod irreducible polynomials (AES/CRC).', 'left', 'ABSTRACT ALGEBRA', { difficulty: 'advanced', hours: 1 }),
          ],
          'PRACTICE',
          [
            st('Find Generators of (ℤ_7*, ×)', 'Verify orders of elements divide |G| = 6.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
            st('Trace Diffie-Hellman in a Cyclic Group', 'Verify shared secret g^(ab) mod p.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
          ]
        ),
        tp(
          '18. Error-Correcting Codes & Information Theory',
          'Hamming distance, parity bits, Hamming(7,4) codes, Reed-Solomon, and Shannon entropy.',
          { difficulty: 'advanced', hours: 2.5, badge: 'optional' },
          'CODING THEORY',
          [
            st('Hamming Distance & Error Bounds', 'Detecting d-1 errors and correcting floor((d-1)/2) errors.', 'left', 'CODING THEORY', { difficulty: 'intermediate', hours: 0.5 }),
            st('Hamming(7,4) & Reed-Solomon Overview', 'Syndrome decoding and erasure codes in QR/RAID/storage.', 'left', 'CODING THEORY', { difficulty: 'advanced', hours: 1 }),
            st('Shannon Entropy (H(X))', 'Measuring information content in bits.', 'left', 'CODING THEORY', { difficulty: 'intermediate', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Encode & Correct a 1-Bit Error in Hamming(7,4)', 'Compute syndrome bits to locate the flipped bit.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
            st('Compute Entropy of Biased Coin Flips', 'Compare p=0.5 (1 bit) vs p=0.9.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
          ]
        ),
        tp(
          '19. Combinatorial Game Theory (Nim & Grundy)',
          'Winning/losing positions (N/P), Nim-sum (XOR), and Sprague-Grundy theorem.',
          { difficulty: 'advanced', hours: 2, badge: 'optional' },
          'GAME THEORY',
          [
            st('Impartial Games & P/N Positions', 'Backward induction from terminal states.', 'left', 'GAME THEORY', { difficulty: 'intermediate', hours: 0.5 }),
            st('Nim-Sum (XOR) & Grundy Numbers', 'Reducing impartial games to Nim piles via mex().', 'left', 'GAME THEORY', { difficulty: 'advanced', hours: 1 }),
          ],
          'PRACTICE',
          [
            st('Find Winning Move in 3-Pile Nim', 'Compute XOR sum and pick the pile to zero it out.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
            st('Compute Grundy Values for Subtraction Game', 'Find periodic mex() pattern.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5 }),
          ]
        ),
        tp(
          '20. Discrete Math & Proof Portfolio Capstone',
          'Synthesize logic, induction, combinatorics, probability, and modular math in code & proofs.',
          { difficulty: 'intermediate', hours: 3.5, badge: 'recommended' },
          'CAPSTONE',
          [
            st('Writing Rigorous Proof Notes', 'Structuring theorem-proof-example sheets for core CS results.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Implementing Math Primitives Safely', 'Big-int modular arithmetic, primality testing, and combinatorics.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Build a Toy RSA + Miller-Rabin Demo', 'Generate primes, keys, encrypt, and decrypt messages.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Verify 10 Combinatorial Identities Empirically', 'Cross-check closed forms against brute-force enumerations.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
          ]
        ),
      ]),
    ],
  }),
  tpl({
    id: 'software-engineering',
    category: 'Foundations',
    title: 'Software Engineering',
    shortTitle: 'Software Eng',
    description: 'Complete Software Engineering roadmap divided into 3 priority tiers covering SDLC, requirements, clean design, testing, code review, CI/CD, observability, and reliability.',
    difficulty: 'beginner',
    tags: ['sdlc', 'agile', 'testing', 'architecture', 'ci-cd', 'code-review', 'reliability'],
    version: 3,
    modules: [
      mod('Tier 1 · Must Master', 'Highest priority engineering core: SDLC & agile, requirements & specs, clean code & modularity, testing pyramid, Git workflows, code review, and CI/CD.', [
        tp(
          '1. SDLC & Iterative Delivery (Agile / Scrum / Kanban)',
          'Software lifecycle phases, waterfall vs iterative delivery, Scrum ceremonies, Kanban WIP limits, and scope tradeoffs.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'DELIVERY',
          [
            st('SDLC Phases', 'Discovery, design, implementation, testing, deployment, and maintenance.', 'left', 'DELIVERY', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Waterfall vs Iterative / Agile', 'Feedback loops, reducing risk early, and shipping vertical slices.', 'left', 'DELIVERY', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Scrum vs Kanban', 'Timeboxed sprints vs continuous flow with WIP limits.', 'left', 'DELIVERY', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Estimation & Scope Management', 'Relative sizing, breaking down unknowns, and avoiding death marches.', 'left', 'DELIVERY', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Slice a Feature into Vertical Milestones', 'Break an epic into shippable end-to-end increments.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Run a Sprint Estimation & Risk Check', 'Identify blockers and dependencies before coding.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '2. Requirements, User Stories & Tech Specs',
          'Functional vs non-functional requirements (NFRs), acceptance criteria, RFCs, and ADRs.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'REQUIREMENTS',
          [
            st('Functional vs Non-Functional Requirements', 'Features vs latency, availability, security, and compliance.', 'left', 'REQUIREMENTS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('User Stories & Acceptance Criteria', 'Clear Given/When/Then criteria and edge-case enumeration.', 'left', 'REQUIREMENTS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Design Docs & RFCs', 'Aligning on problem, constraints, options, and tradeoffs before coding.', 'left', 'REQUIREMENTS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Architecture Decision Records (ADRs)', 'Lightweight logs capturing context and why a choice was made.', 'left', 'REQUIREMENTS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Write a 1-Page Tech Spec / RFC', 'Document problem, API contract, data model, and rollout plan.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Author an ADR for a Database Choice', 'Capture context, alternatives considered, and consequences.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '3. Modularity, Clean Code & Maintainability',
          'Cohesion, coupling, naming, small functions, error handling, and managing complexity.',
          { difficulty: 'beginner', hours: 3, badge: 'recommended' },
          'CLEAN CODE',
          [
            st('High Cohesion & Low Coupling', 'Grouping things that change together and hiding internals behind interfaces.', 'left', 'CLEAN CODE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Readable Functions & Shallow Nesting', 'Early returns, clear naming, and single-purpose helpers.', 'left', 'CLEAN CODE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Explicit Error Handling & Fail-Fast', 'Never swallowing errors; validating inputs at boundaries.', 'left', 'CLEAN CODE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Comments: Why Over What', 'Self-documenting code plus concise comments for non-obvious invariants.', 'left', 'CLEAN CODE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Refactor a 150-Line Function', 'Extract cohesive helpers with early returns and clear names.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Eliminate Duplicated Business Logic', 'Consolidate diverging copies into one parameterized helper.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '4. Testing Pyramid & Automated QA',
          'Unit, integration, contract, and E2E tests; test doubles (mocks/stubs/fakes); determinism.',
          { difficulty: 'intermediate', hours: 3.5, badge: 'recommended' },
          'TESTING',
          [
            st('Unit, Integration & E2E Pyramid', 'Balancing fast isolated unit tests with realistic integration/E2E checks.', 'left', 'TESTING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Test Doubles (Stub, Fake, Mock, Spy)', 'Avoiding brittle over-mocking by preferring in-memory fakes.', 'left', 'TESTING', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Eliminating Flaky Tests', 'Controlling clocks, randomness, network, and test isolation.', 'left', 'TESTING', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('TDD & Regression Suites', 'Writing a failing test for every bug before fixing it.', 'left', 'TESTING', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Add Integration Tests with Test DB/Container', 'Verify real SQL queries and API contracts end-to-end.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Fix a Flaky Async Test', 'Replace `sleep(100ms)` with deterministic polling/hooks.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '5. Version Control & Team Git Workflows',
          'Trunk-based development vs GitFlow, atomic commits, small PRs, rebasing, and release tags.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'GIT WORKFLOWS',
          [
            st('Trunk-Based Development & Feature Flags', 'Integrating small changes frequently to main without merge hell.', 'left', 'GIT WORKFLOWS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Atomic Commits & Conventional Messages', 'One logical change per commit with clear why-focused messages.', 'left', 'GIT WORKFLOWS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Small, Focused Pull Requests', 'Keeping PRs under ~300 lines for fast, thorough reviews.', 'left', 'GIT WORKFLOWS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Split a Large Branch into Stacked PRs', 'Separate refactoring from feature behavior changes.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Use `git bisect` to Locate a Regression', 'Binary-search commit history to find the breaking commit.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '6. Code Reviews & Engineering Communication',
          'Giving kind, actionable feedback, distinguishing nitpicks from blockers, and writing clear PR descriptions.',
          { difficulty: 'beginner', hours: 2, badge: 'recommended' },
          'CODE REVIEW',
          [
            st('What Reviewers Should Look For', 'Correctness, edge cases, readability, security, and test coverage.', 'left', 'CODE REVIEW', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Constructive Review Etiquette', 'Critiquing code not people; labeling `[nit]` vs `[blocking]`.', 'left', 'CODE REVIEW', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Automating Style in CI', 'Letting linters/formatters handle formatting so humans focus on logic.', 'left', 'CODE REVIEW', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Review a Sample PR Using a Checklist', 'Spot a subtle race condition, missing test, and unclear name.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Write a PR Template', 'Include summary, testing done, screenshots, and rollback notes.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '7. CI/CD Pipelines & Release Automation',
          'Continuous integration checks, build reproducibility, artifact promotion, and safe deployment strategies.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'CI/CD',
          [
            st('Continuous Integration (CI)', 'Automated lint, typecheck, unit/integration tests on every PR.', 'left', 'CI/CD', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Build Once, Deploy Everywhere', 'Immutable artifacts, environment config separation, and lockfiles.', 'left', 'CI/CD', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Deployment Strategies', 'Rolling updates, Blue-Green, Canary releases, and instant rollbacks.', 'left', 'CI/CD', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Build a GitHub Actions CI Workflow', 'Run lint, tests, and build checks with dependency caching.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Plan a Zero-Downtime DB + App Rollout', 'Sequence expand-and-contract schema migrations safely.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
      ]),
      mod('Tier 2 · Should Master', 'Production software craft: architecture patterns, API design, refactoring legacy code, technical debt, observability, and incident response.', [
        tp(
          '8. Software Architecture & Layering',
          'Monoliths vs modular monoliths vs microservices, layered vs hexagonal architecture, and Conway’s Law.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'ARCHITECTURE',
          [
            st('Modular Monolith First', 'Clean internal module boundaries without distributed-systems tax.', 'left', 'ARCHITECTURE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Layered vs Hexagonal (Ports & Adapters)', 'Isolating core domain rules from HTTP/DB/UI frameworks.', 'left', 'ARCHITECTURE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('When Microservices Make Sense', 'Independent scaling, team autonomy, and organizational boundaries.', 'left', 'ARCHITECTURE', { difficulty: 'intermediate', hours: 0.5 }),
            st('Conway’s Law', 'How team communication structures mirror system architecture.', 'left', 'ARCHITECTURE', { difficulty: 'beginner', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Draw C4 Context & Container Diagrams', 'Map users, services, queues, and databases for a web app.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Enforce Module Boundaries with Lint Rules', 'Prevent UI/DB layers from importing each other directly.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '9. API Contracts, Versioning & Backward Compatibility',
          'Designing stable REST/RPC/event contracts, deprecation policies, and schema evolution.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'API CONTRACTS',
          [
            st('Contract-First Design (OpenAPI / Protobuf)', 'Defining schemas before frontend/backend parallel work.', 'left', 'API CONTRACTS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Backward & Forward Compatibility', 'Additive changes, optional fields, and never breaking existing clients.', 'left', 'API CONTRACTS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Idempotency & Pagination', 'Idempotency keys for retries and cursor-based pagination.', 'left', 'API CONTRACTS', { difficulty: 'intermediate', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Write an OpenAPI Spec for a Resource', 'Define request/response schemas, error codes, and pagination.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Evolve a Schema Without Breaking v1 Clients', 'Add fields and deprecate old ones gracefully.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '10. Working with Legacy Code & Tech Debt',
          'Characterization tests, Strangler Fig pattern, deliberate vs accidental tech debt, and safe refactoring.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'LEGACY & DEBT',
          [
            st('Characterization Tests', 'Pinning down current behavior of untested legacy code before editing.', 'left', 'LEGACY & DEBT', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Strangler Fig Migration Pattern', 'Incrementally replacing legacy modules behind a routing seam.', 'left', 'LEGACY & DEBT', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Managing Technical Debt Deliberately', 'Tracking high-interest hotspots vs low-impact cosmetic debt.', 'left', 'LEGACY & DEBT', { difficulty: 'beginner', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Write Characterization Tests for Untested Code', 'Cover existing branches before refactoring.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Introduce a Seam to Break a Hard Dependency', 'Extract an interface around a static clock or DB call.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '11. Observability (Logs, Metrics & Traces)',
          'Structured JSON logging, RED/USE metrics, distributed tracing (OpenTelemetry), and SLIs/SLOs.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'OBSERVABILITY',
          [
            st('Structured Logging & Correlation IDs', 'Log levels, JSON fields, and request IDs without leaking PII.', 'left', 'OBSERVABILITY', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Metrics (Counters, Gauges, Histograms)', 'Tracking p50/p95/p99 latency, error rates, and saturation.', 'left', 'OBSERVABILITY', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Distributed Tracing (Spans & Context)', 'Following a request across API, worker, and DB with OpenTelemetry.', 'left', 'OBSERVABILITY', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('SLIs, SLOs & Error Budgets', 'Balancing feature velocity against reliability targets.', 'left', 'OBSERVABILITY', { difficulty: 'intermediate', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Add Structured Logging + Request ID Middleware', 'Attach trace/request IDs to every log line.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Define SLIs & SLOs for a Checkout API', 'Pick availability and p99 latency targets with alert thresholds.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '12. Incident Response & Blameless Postmortems',
          'Triage roles, mitigation before root-cause, runbooks, and blameless postmortem culture.',
          { difficulty: 'intermediate', hours: 2, badge: null },
          'INCIDENTS',
          [
            st('Incident Triage & Mitigation First', 'Rolling back or toggling a flag before deep debugging.', 'left', 'INCIDENTS', { difficulty: 'beginner', hours: 0.5 }),
            st('Blameless Postmortems', 'Focusing on systemic gaps rather than blaming individuals.', 'left', 'INCIDENTS', { difficulty: 'beginner', hours: 0.5 }),
            st('Actionable Follow-Ups & Runbooks', 'Preventing recurrence with automated checks and clear playbooks.', 'left', 'INCIDENTS', { difficulty: 'intermediate', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Write a Blameless Postmortem', 'Include timeline, root cause, impact, and 3 concrete action items.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
            st('Draft an On-Call Runbook', 'Document triage steps for high-error-rate and DB-lock alerts.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '13. Secure Coding & Dependency Hygiene',
          'OWASP Top 10 basics, secrets management, least privilege, input validation, and SBOM/dependency audits.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'SECURITY HYGIENE',
          [
            st('Input Validation & Injection Prevention', 'Parameterized queries, output encoding, and schema validation.', 'left', 'SECURITY HYGIENE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Secrets & Config Management', 'Never committing `.env` or API keys; using secret managers.', 'left', 'SECURITY HYGIENE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Dependency Audits & Supply Chain', 'Lockfiles, Dependabot/npm audit, and minimizing transitive deps.', 'left', 'SECURITY HYGIENE', { difficulty: 'intermediate', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Run Security & Secret Scanners in CI', 'Add `npm audit` / `gitleaks` checks to a repo.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Audit an Endpoint for AuthZ & Injection', 'Check IDOR/broken access control and input validation.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
      ]),
      mod('Tier 3 · Good to Know / Advanced', 'Senior engineering & scale: feature flags, chaos/load testing, build/monorepo tooling, licensing, and engineering leadership.', [
        tp(
          '14. Feature Flags & Progressive Delivery',
          'Decoupling deploy from release, percentage rollouts, kill switches, and cleaning up stale flags.',
          { difficulty: 'intermediate', hours: 2, badge: 'optional' },
          'FEATURE FLAGS',
          [
            st('Deploy vs Release Separation', 'Shipping dark code behind flags and enabling gradually.', 'left', 'FEATURE FLAGS', { difficulty: 'beginner', hours: 0.5 }),
            st('Kill Switches & Experimentation', 'Instant degradation of non-critical features under load.', 'left', 'FEATURE FLAGS', { difficulty: 'intermediate', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Wrap a New Feature in a Config Flag', 'Support instant toggle without redeploying.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
            st('Establish a Flag Expiration Policy', 'Track and remove temporary release flags after 100% rollout.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
          ]
        ),
        tp(
          '15. Load Testing, Benchmarking & Capacity Planning',
          'k6/Locust load tests, bottleneck profiling, Little’s Law, and avoiding synthetic benchmark traps.',
          { difficulty: 'advanced', hours: 2.5, badge: 'optional' },
          'PERFORMANCE',
          [
            st('Load, Stress & Soak Testing', 'Finding memory leaks, connection-pool exhaustion, and tail latency.', 'left', 'PERFORMANCE', { difficulty: 'intermediate', hours: 1 }),
            st('Little’s Law & Queueing Intuition', 'L = λ · W: how concurrency grows when latency spikes.', 'left', 'PERFORMANCE', { difficulty: 'intermediate', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Run a k6 Load Test Against a Local API', 'Measure p95/p99 latency as RPS ramps up.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
            st('Profile & Fix an N+1 Query Bottleneck', 'Verify speedup before and after with load tests.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '16. Build Systems, Monorepos & Developer Experience',
          'Monorepo vs polyrepo tradeoffs, task caching (Turborepo/Bazel), devcontainers, and fast feedback loops.',
          { difficulty: 'intermediate', hours: 2, badge: 'optional' },
          'DEVEX',
          [
            st('Monorepo vs Polyrepo Tradeoffs', 'Atomic cross-package refactors vs independent repo permissions.', 'left', 'DEVEX', { difficulty: 'intermediate', hours: 0.5 }),
            st('Incremental Builds & Remote Caching', 'Skipping unchanged test/build targets in CI.', 'left', 'DEVEX', { difficulty: 'intermediate', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Configure Workspace Scripts & Caching', 'Set up fast affected-only test runs in a multi-package repo.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
            st('Measure & Cut Local Test Suite Time', 'Parallelize slow tests and isolate I/O.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '17. Open Source Licensing & Compliance',
          'Permissive (MIT, Apache 2.0) vs copyleft (GPL, AGPL), attribution, and contributor agreements.',
          { difficulty: 'beginner', hours: 1.5, badge: 'optional' },
          'LICENSING',
          [
            st('MIT / Apache 2.0 vs GPL / AGPL', 'Patent grants, derivative work obligations, and SaaS triggers.', 'left', 'LICENSING', { difficulty: 'beginner', hours: 0.5 }),
            st('SBOMs & License Scanning', 'Tracking transitive dependency licenses in commercial products.', 'left', 'LICENSING', { difficulty: 'beginner', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Audit Project Dependency Licenses', 'Generate a license report and flag copyleft conflicts.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
            st('Pick an Appropriate License for a New Repo', 'Add `LICENSE` and `CONTRIBUTING.md`.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
          ]
        ),
        tp(
          '18. Documentation as Code & Knowledge Sharing',
          'READMEs, onboarding guides, runbooks, keeping docs close to code, and preventing doc rot.',
          { difficulty: 'beginner', hours: 1.5, badge: 'optional' },
          'DOCUMENTATION',
          [
            st('Docs-as-Code Workflow', 'Reviewing docs in the same PR as code changes.', 'left', 'DOCUMENTATION', { difficulty: 'beginner', hours: 0.5 }),
            st('Four-Quadrant Docs (Diátaxis)', 'Tutorials, how-to guides, reference, and explanation.', 'left', 'DOCUMENTATION', { difficulty: 'beginner', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Write a 5-Minute Local Setup README', 'Test onboarding steps from a fresh clone.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
            st('Restructure Project Docs with Diátaxis', 'Separate quickstarts from architecture explanations.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
          ]
        ),
        tp(
          '19. Engineering Metrics (DORA) & Team Health',
          'Deployment frequency, lead time, change failure rate, MTTR, and avoiding Goodhart’s Law (LOC traps).',
          { difficulty: 'intermediate', hours: 2, badge: 'optional' },
          'METRICS',
          [
            st('DORA 4 Key Metrics', 'Speed (deploy frequency, lead time) + stability (CFR, MTTR).', 'left', 'METRICS', { difficulty: 'intermediate', hours: 0.5 }),
            st('Goodhart’s Law & Vanity Metrics', 'Why measuring lines of code or raw ticket count backfires.', 'left', 'METRICS', { difficulty: 'beginner', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Assess a Project Against DORA Benchmarks', 'Identify the biggest bottleneck from commit to production.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
            st('Design Healthy Team Retro Prompts', 'Turn friction points into small, measurable experiments.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
          ]
        ),
        tp(
          '20. Production-Grade Team Project Capstone',
          'Deliver a full-lifecycle repository with RFC, ADR, tests, CI/CD, observability, and runbook.',
          { difficulty: 'intermediate', hours: 4, badge: 'recommended' },
          'CAPSTONE',
          [
            st('End-to-End Engineering Rigor', 'Combining clean modular code, testing pyramid, and CI gates.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Operational Readiness Review', 'Logging, health checks, rollback plan, and documentation.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Ship a Repo with RFC + CI + Tests + Runbook', 'Complete the full engineering lifecycle on a real service.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1.5, badge: 'recommended' }),
            st('Conduct a Mock Postmortem & Load Check', 'Verify alerts, rollback, and documentation under simulated failure.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
      ]),
    ],
  }),
  tpl({
    id: 'git',
    category: 'Foundations',
    title: 'Git & Version Control',
    shortTitle: 'Git',
    description: 'Complete Git & Version Control roadmap divided into 3 priority tiers covering staging, branching, merging, rebasing, conflict resolution, recovery, and team workflows.',
    difficulty: 'beginner',
    tags: ['git', 'github', 'version-control', 'branching', 'rebase', 'collaboration'],
    version: 3,
    modules: [
      mod('Tier 1 · Must Master', 'Highest priority daily Git core: repositories, staging & commits, diff/log, branching, merging, conflict resolution, remotes, and pull requests.', [
        tp(
          '1. Version Control & Repository Setup',
          'Why version control exists, distributed vs centralized VCS, git init/clone, config, and .gitignore.',
          { difficulty: 'beginner', hours: 2, badge: 'recommended' },
          'SETUP',
          [
            st('Distributed VCS Mental Model', 'Full local history, offline commits, and snapshots vs diffs.', 'left', 'SETUP', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('git init & git clone', 'Creating a repository or cloning an existing remote.', 'left', 'SETUP', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('git config (user, editor, default branch)', 'Global vs local repo configuration.', 'left', 'SETUP', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('.gitignore Patterns', 'Excluding build artifacts, node_modules, and `.env` secrets.', 'left', 'SETUP', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Initialize a Repo with .gitignore', 'Configure user identity, default branch `main`, and ignore rules.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Verify No Secrets Are Tracked', 'Check `git status --ignored` before your first commit.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '2. The Three Trees: Working Dir, Staging & Commit',
          'Working tree, index (staging area), HEAD, atomic commits, and partial staging (`git add -p`).',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'STAGING & COMMITS',
          [
            st('Working Directory vs Staging Area vs Repo', 'Why Git separates `add` from `commit` for clean history.', 'left', 'STAGING & COMMITS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('git status & git add -p', 'Staging specific hunks interactively for atomic commits.', 'left', 'STAGING & COMMITS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Writing Clear Commit Messages', 'Imperative subject lines (<= 50 chars) and why-focused bodies.', 'left', 'STAGING & COMMITS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('git commit --amend', 'Fixing a typo or adding a forgotten file to the latest local commit.', 'left', 'STAGING & COMMITS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Split Mixed Edits with `git add -p`', 'Stage two unrelated changes into two separate atomic commits.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Amend the Last Commit Cleanly', 'Update a commit message without creating a noisy follow-up commit.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '3. Inspecting History & Diffs',
          'git log, git diff (staged vs unstaged), git show, git blame, and searching commit history.',
          { difficulty: 'beginner', hours: 2, badge: 'recommended' },
          'INSPECTION',
          [
            st('git diff & git diff --staged', 'Comparing working tree vs index vs HEAD.', 'left', 'INSPECTION', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('git log --oneline --graph', 'Visualizing branch topology and commit history.', 'left', 'INSPECTION', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('git show & git blame', 'Inspecting a specific commit or seeing who last touched each line.', 'left', 'INSPECTION', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Searching History (`-S` / `--grep`)', 'Finding when a string or bug was introduced or removed.', 'left', 'INSPECTION', { difficulty: 'intermediate', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Trace a Function’s History with `git log -L`', 'View every commit that modified a specific function.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Find When a Symbol Was Deleted', 'Use `git log -S "symbolName" -p`.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '4. Branching & Switching Safely',
          'Branches as lightweight 40-byte pointers, HEAD, `git switch`, `git branch`, and detached HEAD.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'BRANCHING',
          [
            st('How Branches Work Internally', 'Mutable pointers to commit SHA-1/SHA-256 hashes.', 'left', 'BRANCHING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('git switch -c & git branch', 'Creating, renaming, listing, and deleting branches.', 'left', 'BRANCHING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('HEAD & Detached HEAD', 'Checking out a raw commit vs a branch and rescuing commits.', 'left', 'BRANCHING', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Create Feature Branch & Switch Cleanly', 'Practice `git switch -c feat/login` and merging back.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Rescue a Commit from Detached HEAD', 'Create a branch at a detached commit so it is not lost.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '5. Merging & Resolving Conflicts',
          'Fast-forward vs 3-way merges, merge commits, conflict markers, and aborting/re-running merges.',
          { difficulty: 'beginner', hours: 3, badge: 'recommended' },
          'MERGING',
          [
            st('Fast-Forward vs 3-Way Merge', 'When Git advances a pointer vs creates a two-parent merge commit.', 'left', 'MERGING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Understanding Conflict Markers', 'Reading `<<<<<<<`, `=======`, and `>>>>>>>` sections.', 'left', 'MERGING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Resolving Conflicts & `git merge --abort`', 'Choosing ours, theirs, or combining both sides and testing.', 'left', 'MERGING', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Create & Resolve a 2-Branch Conflict', 'Edit the same lines on two branches, merge, resolve, and commit.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Compare `--no-ff` vs Fast-Forward', 'Inspect the resulting commit graph with `git log --graph`.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '6. Remotes, Fetch, Pull & Push',
          'origin, upstream, tracking branches, `git fetch` vs `git pull`, `--rebase`, and SSH/HTTPS auth.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'REMOTES',
          [
            st('Remote Tracking Branches (`origin/main`)', 'Local read-only bookmarks of remote state.', 'left', 'REMOTES', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('git fetch vs git pull', 'Inspecting remote changes safely before merging/rebasing.', 'left', 'REMOTES', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('git push & Upstream Tracking (`-u`)', 'Publishing local branches and handling non-fast-forward rejections.', 'left', 'REMOTES', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Sync a Fork with `upstream` Remote', 'Add upstream, fetch, and fast-forward/rebase local main.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Configure SSH Keys for GitHub/GitLab', 'Test passwordless `ssh -T git@github.com` auth.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '7. Undoing Mistakes (Restore, Reset & Revert)',
          'Discarding unstaged edits, unstaging files, soft/mixed/hard reset, and safe `git revert` on shared branches.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'UNDO & RECOVERY',
          [
            st('git restore (Working Tree & `--staged`)', 'Modern replacement for ambiguous `git checkout --`.', 'left', 'UNDO & RECOVERY', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('git reset (--soft, --mixed, --hard)', 'Moving branch pointer vs resetting index vs wiping working tree.', 'left', 'UNDO & RECOVERY', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('git revert (Safe Public Undo)', 'Creating a new inverse commit without rewriting shared history.', 'left', 'UNDO & RECOVERY', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Unstage & Discard Unwanted Edits', 'Practice `git restore --staged` and `git restore`.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Revert a Bad Commit on Main', 'Run `git revert` and verify history remains linear and safe.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
      ]),
      mod('Tier 2 · Should Master', 'Clean history & power workflows: rebasing, interactive rebase, stashing, cherry-pick, reflog recovery, bisect, and team PR strategies.', [
        tp(
          '8. Rebasing & Interactive Rebase (`rebase -i`)',
          'Replaying commits onto a new base, squash/fixup/reword/drop, and the Golden Rule of Rebasing.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'REBASE',
          [
            st('Linear History with `git rebase`', 'Replaying feature commits on top of updated `main`.', 'left', 'REBASE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Interactive Rebase (`pick, squash, fixup, reword`)', 'Polishing messy WIP commits before opening a PR.', 'left', 'REBASE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Golden Rule & `--force-with-lease`', 'Never rebase shared branches; use `--force-with-lease` on personal PRs.', 'left', 'REBASE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Squash 4 WIP Commits into 1 Clean Commit', 'Use `git rebase -i HEAD~4` and write a clear message.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Rebase a Feature Branch onto Updated Main', 'Resolve any conflict per commit and continue.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '9. Stashing & Worktrees',
          'Shelving dirty changes with `git stash`, named stashes, and working on two branches simultaneously with `git worktree`.',
          { difficulty: 'intermediate', hours: 2, badge: 'recommended' },
          'STASH & WORKTREE',
          [
            st('git stash push / pop / apply / list', 'Saving WIP edits (including `-u` untracked) before switching branches.', 'left', 'STASH & WORKTREE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('git worktree for Parallel Branches', 'Checking out a hotfix branch in a second folder without stashing.', 'left', 'STASH & WORKTREE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Stash Untracked + Tracked Edits & Pop', 'Test `git stash push -u -m "wip"` and `git stash pop`.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Create & Remove a Linked Worktree', 'Run tests on `main` in one directory while editing a feature in another.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '10. Cherry-Pick & Patch Workflows',
          'Copying specific commits across branches (`git cherry-pick`), `format-patch`, and `git apply`.',
          { difficulty: 'intermediate', hours: 2, badge: null },
          'CHERRY-PICK',
          [
            st('git cherry-pick', 'Applying a single bugfix commit onto a release branch.', 'left', 'CHERRY-PICK', { difficulty: 'intermediate', hours: 0.5 }),
            st('Patches (`format-patch` & `am`)', 'Exporting and applying commits as `.patch` files.', 'left', 'CHERRY-PICK', { difficulty: 'intermediate', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Backport a Bugfix Commit to a Release Branch', 'Use `git cherry-pick -x` to record the source SHA.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
            st('Export & Apply a `.patch` File', 'Share a change without a remote using `git diff > fix.patch`.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
          ]
        ),
        tp(
          '11. Reflog & Disaster Recovery',
          'Recovering from accidental `reset --hard`, deleted branches, or botched rebases using `git reflog`.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'REFLOG',
          [
            st('How `git reflog` Tracks HEAD Moves', '90-day local safety net before `git gc` prunes unreachable objects.', 'left', 'REFLOG', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Recovering Deleted Branches & Hard Resets', 'Jumping back to `HEAD@{n}` or creating a recovery branch.', 'left', 'REFLOG', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('ORIG_HEAD & Rebase Abort', 'Instant undo right after a bad merge or rebase.', 'left', 'REFLOG', { difficulty: 'intermediate', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Recover from an Accidental `git reset --hard`', 'Find the lost commit in `git reflog` and restore the branch.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Restore a Force-Deleted Branch', 'Locate its tip SHA in reflog and recreate it.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '12. Debugging Regressions with `git bisect`',
          'Binary searching commit history manually or automatically with `git bisect run`.',
          { difficulty: 'intermediate', hours: 2, badge: 'recommended' },
          'BISECT',
          [
            st('Manual `git bisect` (good / bad)', 'Finding the exact offending commit in O(log N) steps.', 'left', 'BISECT', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Automated `git bisect run <test-cmd>`', 'Letting a test script locate the regression unattended.', 'left', 'BISECT', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Bisect a 16-Commit Repo Manually', 'Mark good/bad commits and identify the exact breaking commit.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Run `git bisect run` with a Test Script', 'Automate regression detection end-to-end.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '13. Tags, Releases & Team Branching Strategies',
          'Lightweight vs annotated tags, SemVer releases, Trunk-Based vs GitHub Flow vs GitFlow.',
          { difficulty: 'beginner', hours: 2, badge: null },
          'RELEASES',
          [
            st('Annotated Tags & Signed Releases', 'Creating immutable `v1.2.0` release markers.', 'left', 'RELEASES', { difficulty: 'beginner', hours: 0.5 }),
            st('GitHub Flow vs Trunk-Based vs GitFlow', 'Choosing the simplest branching model that fits your release cadence.', 'left', 'RELEASES', { difficulty: 'beginner', hours: 0.5 }),
            st('Squash-Merge vs Rebase-Merge vs Merge Commit', 'Configuring PR merge policies cleanly.', 'left', 'RELEASES', { difficulty: 'intermediate', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Create & Push an Annotated SemVer Tag', 'Tag `v1.0.0` and inspect with `git show v1.0.0`.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
            st('Configure Branch Protection Rules', 'Require PR reviews and passing CI checks on `main`.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
          ]
        ),
      ]),
      mod('Tier 3 · Good to Know / Advanced', 'Git internals & power tools: object model, hooks, submodules/subtrees, LFS, sparse checkout, and signing.', [
        tp(
          '14. Git Internals (Blobs, Trees, Commits & Packfiles)',
          'Content-addressable `.git/objects` store, SHA hashes, refs, and packfile delta compression.',
          { difficulty: 'advanced', hours: 2.5, badge: 'optional' },
          'INTERNALS',
          [
            st('Blobs, Trees, Commits & Tags', 'How Git stores snapshots in `.git/objects` as zlib-compressed objects.', 'left', 'INTERNALS', { difficulty: 'advanced', hours: 1 }),
            st('Refs, HEAD & Packfiles', 'Symbolic refs, packed-refs, and `git gc` delta compression.', 'left', 'INTERNALS', { difficulty: 'advanced', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Inspect Objects with `git cat-file -p`', 'Walk from HEAD -> commit -> tree -> blob manually.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5 }),
            st('Create a Commit Using Plumbing Commands', 'Use `hash-object`, `mktree`, and `commit-tree`.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5 }),
          ]
        ),
        tp(
          '15. Git Hooks & Automation (Pre-Commit / Husky)',
          'Client-side (`pre-commit`, `commit-msg`) vs server-side hooks and enforcing lint/secret checks.',
          { difficulty: 'intermediate', hours: 2, badge: 'optional' },
          'HOOKS',
          [
            st('Client-Side vs Server-Side Hooks', '`.git/hooks/`, `pre-commit` framework, and Husky/Lefthook.', 'left', 'HOOKS', { difficulty: 'intermediate', hours: 0.5 }),
            st('Fast Hooks vs CI Enforcement', 'Keeping local hooks sub-second while CI runs full suites.', 'left', 'HOOKS', { difficulty: 'beginner', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Add a Pre-Commit Formatter & Secret Check', 'Block commits containing lint errors or `.env` keys.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
            st('Enforce Conventional Commits with `commit-msg`', 'Validate commit prefixes automatically.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
          ]
        ),
        tp(
          '16. Submodules, Subtrees & Git LFS',
          'Embedding external repos, tradeoffs vs package managers, and storing large binaries with Git LFS.',
          { difficulty: 'intermediate', hours: 2, badge: 'optional' },
          'SUBMODULES & LFS',
          [
            st('Git Submodules vs Subtrees', 'Pinned external repo pointers vs vendored history.', 'left', 'SUBMODULES & LFS', { difficulty: 'intermediate', hours: 0.5 }),
            st('Git LFS (Large File Storage)', 'Pointer files for assets, models, and binaries without bloating `.git`.', 'left', 'SUBMODULES & LFS', { difficulty: 'intermediate', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Clone & Update a Repo with Submodules', 'Run `git submodule update --init --recursive`.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
            st('Track `.png`/`.bin` Files with Git LFS', 'Configure `.gitattributes` for LFS pointer tracking.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
          ]
        ),
        tp(
          '17. Large Monorepo Scaling (Sparse Checkout & Partial Clone)',
          '`--filter=blob:none`, `git sparse-checkout`, `rerere`, and `git maintenance`.',
          { difficulty: 'advanced', hours: 2, badge: 'optional' },
          'SCALE',
          [
            st('Partial Clones & Shallow Clones', '`--depth 1` for CI vs `--filter=blob:none` for fast dev clones.', 'left', 'SCALE', { difficulty: 'intermediate', hours: 0.5 }),
            st('Sparse Checkout & `git rerere`', 'Checking out only your team’s folder and reusing conflict resolutions.', 'left', 'SCALE', { difficulty: 'advanced', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Enable `rerere.enabled = true`', 'Watch Git remember and auto-apply conflict resolutions.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
            st('Clone a Repo with `--filter=blob:none` + Sparse', 'Check out a single subdirectory of a large repository.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '18. Commit Signing & History Rewriting Safety',
          'SSH/GPG signed commits (`Verified` badge), and purging leaked secrets with `git-filter-repo`.',
          { difficulty: 'intermediate', hours: 2, badge: 'optional' },
          'SECURITY',
          [
            st('Signing Commits with SSH or GPG', 'Proving commit authorship cryptographically.', 'left', 'SECURITY', { difficulty: 'intermediate', hours: 0.5 }),
            st('Purging Leaked Secrets (`git-filter-repo`)', 'Why rotating the secret comes first, then scrubbing history.', 'left', 'SECURITY', { difficulty: 'advanced', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Configure SSH Commit Signing', 'Set `gpg.format = ssh` and sign a commit.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
            st('Scrub a Dummy Secret from Test Repo History', 'Run `git-filter-repo` and verify old SHAs are gone.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5 }),
          ]
        ),
        tp(
          '19. Advanced Diff & Conflict Tools',
          '`diff3` / `zdiff3` conflict style, patience/histogram diff algorithms, and `.gitattributes`.',
          { difficulty: 'intermediate', hours: 1.5, badge: 'optional' },
          'DIFF TOOLS',
          [
            st('zdiff3 Conflict Style', 'Showing the common ancestor (`|||||||`) to make 3-way conflicts obvious.', 'left', 'DIFF TOOLS', { difficulty: 'intermediate', hours: 0.5 }),
            st('Histogram Diff & `.gitattributes`', 'Cleaner diffs on refactored blocks and consistent LF/CRLF line endings.', 'left', 'DIFF TOOLS', { difficulty: 'beginner', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Enable `merge.conflictStyle = zdiff3`', 'Resolve a conflict using the ancestor base view.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
            st('Configure `.gitattributes` for Cross-OS Team', 'Normalize line endings and mark binary files.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
          ]
        ),
        tp(
          '20. Collaborative Git Mastery Capstone',
          'Simulate a full multi-contributor release cycle with feature branches, conflicts, interactive rebase, bisect, and SemVer tags.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'CAPSTONE',
          [
            st('Clean Team History Workflow', 'Combining feature branches, rebase -i, conflict resolution, and tags.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Recovery & Debugging Under Pressure', 'Using reflog, revert, and bisect safely without losing work.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Complete End-to-End Multi-Branch Simulation', 'Branch, conflict, rebase-squash, tag `v1.0.0`, hotfix cherry-pick, and bisect.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Create a Personal `~/.gitconfig` Alias Toolkit', 'Add safe aliases for status, graph log, and force-with-lease.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
          ]
        ),
      ]),
    ],
  }),
];
