import { tpl, mod, tp, st } from './helpers.js';

const langTemplate = (id, title, shortTitle, desc, difficulty, tags, coreItems, advItems, projectItems) =>
  tpl({
    id: `lang-${id}`,
    category: 'Languages',
    title,
    shortTitle,
    description: desc,
    difficulty,
    tags: ['language', id, ...tags],
    modules: [
      mod('Language Fundamentals', `Learn core syntax, types, and idiomatic patterns in ${shortTitle}.`, [
        tp(`${shortTitle} Basics & Ecosystem`, `Set up tooling, build commands, and write clean ${shortTitle} programs.`, { difficulty: 'beginner' },
          'CORE SYNTAX', coreItems.slice(0, 3),
          'TOOLING & PRACTICE', coreItems.slice(3)),
      ]),
      mod('Intermediate & Production', `Build reliable, maintainable software using ${shortTitle}.`, [
        tp(`Advanced ${shortTitle} Concepts`, `Master concurrency, error handling, memory/types, and testing.`, { difficulty },
          'ADVANCED TOPICS', advItems,
          'REAL-WORLD PRACTICE', projectItems),
      ]),
    ],
  });

export const LANGUAGES_TEMPLATES = [
  tpl({
    id: 'lang-c',
    category: 'Languages',
    title: 'C Programming',
    shortTitle: 'C',
    description: 'Complete C Programming roadmap divided into 3 priority tiers covering types, pointers, manual memory, structs, preprocessor, POSIX I/O, and systems debugging.',
    difficulty: 'intermediate',
    tags: ['language', 'c', 'systems', 'pointers', 'memory', 'posix'],
    version: 3,
    modules: [
      mod('Tier 1 · Must Master', 'Highest priority C core: compilation pipeline, types & operators, control flow, functions, arrays & strings, pointers, structs, and dynamic memory.', [
        tp(
          '1. Compilation Pipeline & First C Program',
          'Preprocessor, compiler, assembler, linker, GCC/Clang flags, and main(int argc, char **argv).',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'TOOLING & SETUP',
          [
            st('4 Stages of C Compilation', 'Preprocessing (.i), compilation (.s), assembly (.o), linking (executable).', 'left', 'TOOLING & SETUP', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('GCC / Clang Essential Flags', '`-Wall -Wextra -Werror -pedantic -std=c17 -g`.', 'left', 'TOOLING & SETUP', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('main() & Command-Line Args', '`argc`, `argv`, and exit status codes (0 vs non-zero).', 'left', 'TOOLING & SETUP', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Compile Step-by-Step with `-E`, `-S`, `-c`', 'Inspect preprocessed, assembly, and object files.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Write a CLI Argument Echo Tool', 'Parse flags from `argv` cleanly.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '2. Data Types, Sizes & Integer Promotions',
          'char, int, long, float, double, `stdint.h` fixed-width types, `sizeof`, signed vs unsigned, and promotions.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'DATA TYPES',
          [
            st('Primitive Types & `sizeof`', 'Platform-dependent `int`/`long` vs fixed-width `int32_t`/`uint64_t`/`size_t`.', 'left', 'DATA TYPES', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Signed vs Unsigned & Overflow', 'Unsigned wraparound vs signed overflow undefined behavior.', 'left', 'DATA TYPES', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Usual Arithmetic Conversions', 'Implicit integer promotion and signed/unsigned comparison traps.', 'left', 'DATA TYPES', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('printf / scanf Format Specifiers', '`%d`, `%zu`, `%p`, `%s`, and avoiding buffer overflows in `scanf`.', 'left', 'DATA TYPES', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Print Type Ranges & Sizes', 'Use `<limits.h>` and `sizeof` across `stdint.h` types.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Fix Signed/Unsigned Loop Bug', 'Spot why `for (size_t i = n-1; i >= 0; i--)` infinite-loops.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '3. Operators, Bitwise & Control Flow',
          'Arithmetic, relational, bitwise flags/masks, `if/else`, `switch`, and loops.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'CONTROL & BITWISE',
          [
            st('Bitwise Masks & Shifts', '`&`, `|`, `^`, `~`, `<<`, `>>` for flags and hardware registers.', 'left', 'CONTROL & BITWISE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Conditionals & Switch Fallthrough', '`if/else`, `switch/break`, and intentional fallthrough.', 'left', 'CONTROL & BITWISE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Loops (for, while, do-while)', 'Loop bounds, `break`, `continue`, and `goto` for cleanup.', 'left', 'CONTROL & BITWISE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Implement Bit-Flag Permissions', 'Set, clear, toggle, and test READ/WRITE/EXEC bits.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Build a Hex Dump Utility', 'Format bytes in hex + ASCII using loops and bitwise shifts.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '4. Functions, Storage Classes & Stack Frames',
          'Prototypes, header declarations, call-by-value, `static`/`extern`, and stack frame lifetime.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'FUNCTIONS',
          [
            st('Prototypes & Header/Source Split', 'Declaring signatures in `.h` and defining in `.c`.', 'left', 'FUNCTIONS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Storage Classes (`static`, `extern`, `const`)', 'Internal linkage, global visibility, and static local state.', 'left', 'FUNCTIONS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Stack Frames & Dangling Stack Pointers', 'Why returning `&local_var` is catastrophic undefined behavior.', 'left', 'FUNCTIONS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Split a Program into `.h` and `.c` Modules', 'Use include guards (`#ifndef`) and `static` helpers.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Trace Stack Frames in GDB/LLDB', 'Inspect `backtrace`, `frame`, and local variables.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '5. Pointers & Pointer Arithmetic',
          'Addresses (`&`), dereferencing (`*`), `NULL`, pointer arithmetic, `void *`, and `const` pointers.',
          { difficulty: 'intermediate', hours: 4, badge: 'recommended' },
          'POINTERS',
          [
            st('Addresses, Dereferencing & NULL', 'Reading/writing memory through pointers and checking `NULL`.', 'left', 'POINTERS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Pointer Arithmetic & Scaling', 'Why `p + 1` advances by `sizeof(*p)` bytes.', 'left', 'POINTERS', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('const T * vs T * const', 'Read-only pointee vs constant pointer address.', 'left', 'POINTERS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Double Pointers (`T **`) & `void *`', 'Out-parameters, mutating caller pointers, and generic byte pointers.', 'left', 'POINTERS', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Implement `swap` and `minmax` via Pointers', 'Use out-parameters and `const` correctness.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Implement Generic `memcpy` with `void *`', 'Copy raw bytes using `unsigned char *` pointers.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '6. Arrays & Null-Terminated Strings',
          'Array-to-pointer decay, `sizeof(arr)` trap, C strings (`\\0`), and safe `string.h` functions.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'ARRAYS & STRINGS',
          [
            st('Array Decay & Passing Length Explicitly', 'Why `int arr[]` decays to `int *` in function parameters.', 'left', 'ARRAYS & STRINGS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Null-Terminated Strings (`\\0`)', 'String literals in read-only memory vs mutable `char[]` buffers.', 'left', 'ARRAYS & STRINGS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Safe String Ops (`snprintf`, `strnlen`, `strncat`)', 'Avoiding `gets`, `strcpy`, and `sprintf` buffer overflows.', 'left', 'ARRAYS & STRINGS', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Write `my_strlen`, `my_strcmp` & `my_strchr`', 'Implement core string utilities using pointer arithmetic.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Fix a Buffer Overflow in String Parsing', 'Replace unsafe `strcpy`/`sprintf` with bounded `snprintf`.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '7. Structs, Unions, Enums & Padding',
          'User-defined types, `typedef`, struct padding/alignment, `offsetof`, unions, and tagged unions.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'STRUCTS & UNIONS',
          [
            st('Structs, `typedef` & Arrow (`->`)', 'Passing structs by pointer (`const T *`) to avoid copies.', 'left', 'STRUCTS & UNIONS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Memory Alignment & Struct Padding', 'Field ordering to minimize padding bytes and `sizeof` bloat.', 'left', 'STRUCTS & UNIONS', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Enums & Tagged Unions', 'Sum types in C using `enum` tag + `union` payload.', 'left', 'STRUCTS & UNIONS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Reorder Struct Fields to Shrink Size', 'Verify `sizeof` and `offsetof` before and after reordering.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Model an AST / Event with a Tagged Union', 'Dispatch on `enum` tag safely.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '8. Dynamic Memory (`malloc`, `calloc`, `realloc`, `free`)',
          'Heap allocation, ownership conventions, leaks, double-free, use-after-free, and AddressSanitizer.',
          { difficulty: 'intermediate', hours: 4, badge: 'recommended' },
          'HEAP MEMORY',
          [
            st('malloc, calloc, realloc & free', 'Checking `NULL` returns, safe `realloc` temp pointer, zeroing memory.', 'left', 'HEAP MEMORY', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Common Memory Bugs', 'Memory leaks, dangling pointers, use-after-free, and double-free.', 'left', 'HEAP MEMORY', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Sanitizers (`-fsanitize=address,undefined`) & Valgrind', 'Catching out-of-bounds and leaks automatically at runtime.', 'left', 'HEAP MEMORY', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Build a Dynamic Array (`vec_t`)', 'Implement `push`, `pop`, `reserve`, and `free` with ASan clean.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Diagnose & Fix 3 Valgrind/ASan Errors', 'Fix heap-buffer-overflow, leak, and use-after-free.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
      ]),
      mod('Tier 2 · Should Master', 'Practical C engineering: function pointers, preprocessor macros, file I/O, Makefiles/CMake, error handling, and Undefined Behavior.', [
        tp(
          '9. Function Pointers & Callbacks',
          'Function pointer syntax, `typedef` callbacks, `qsort` comparators, and dispatch tables.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'FUNC POINTERS',
          [
            st('Declaring & Calling Function Pointers', 'Reading spiral rule declarations and simplifying with `typedef`.', 'left', 'FUNC POINTERS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Polymorphism via Vtables & Callbacks', 'Strategy pattern in C (`qsort`, event handlers, `void *ctx`).', 'left', 'FUNC POINTERS', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Sort Structs with `qsort` Comparator', 'Write multi-key comparators without UB on subtraction overflow.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Build a Command Dispatch Table', 'Map CLI command strings to handler function pointers.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '10. C Preprocessor & Macros',
          '`#include`, `#define` constants vs `enum`/`const`, function-like macro traps, and conditional compilation.',
          { difficulty: 'intermediate', hours: 2, badge: 'recommended' },
          'PREPROCESSOR',
          [
            st('Include Guards & `#pragma once`', 'Preventing multiple-definition errors across translation units.', 'left', 'PREPROCESSOR', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Macro Pitfalls (Double Eval & Parens)', 'Why `#define SQR(x) ((x)*(x))` fails on `SQR(i++)` vs `static inline`.', 'left', 'PREPROCESSOR', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Conditional Compilation (`#ifdef`, `#if`)', 'Platform guards and debug logging macros.', 'left', 'PREPROCESSOR', { difficulty: 'beginner', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Replace Unsafe Macros with `static inline`', 'Fix operator-precedence and side-effect bugs.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Write an X-Macro Enum-to-String Table', 'Generate enum values and string names from one source list.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '11. File I/O (`stdio.h`) & Binary Streams',
          '`fopen`/`fclose`, `fread`/`fwrite`, `fgets`, `fseek`/`ftell`, buffering, and `errno`/`perror`.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'FILE I/O',
          [
            st('Text vs Binary File Modes', '`fgets` line reading vs `fread`/`fwrite` binary records.', 'left', 'FILE I/O', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Error Checking (`errno`, `perror`, `strerror`)', 'Handling partial reads, `EOF`, and `ferror()`.', 'left', 'FILE I/O', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Buffering (`fflush`, `setvbuf`)', 'Line-buffered stdout vs unbuffered stderr.', 'left', 'FILE I/O', { difficulty: 'intermediate', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Build a Line-Counting & Grep-Lite Tool', 'Stream arbitrarily long files cleanly with `fgets` or `getline`.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Serialize & Load Binary Records', 'Write and read structs with fixed-width fields.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '12. Build Systems (Make & CMake)',
          'Targets, prerequisites, automatic dependency tracking (`-MMD -MP`), static (`.a`) vs shared (`.so`) libraries.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'BUILD SYSTEMS',
          [
            st('Makefiles & Incremental Rebuilds', 'Pattern rules, variables, `.PHONY`, and header dependencies.', 'left', 'BUILD SYSTEMS', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Static vs Dynamic Libraries', 'Archiving `.o` with `ar` vs linking `-shared -fPIC`.', 'left', 'BUILD SYSTEMS', { difficulty: 'intermediate', hours: 0.5 }),
            st('CMake Basics', 'Out-of-source builds, targets, and `target_link_libraries`.', 'left', 'BUILD SYSTEMS', { difficulty: 'intermediate', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Write a Clean Multi-File Makefile', 'Support `all`, `test`, `asan`, and `clean` targets.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Build & Link a Static Library', 'Package math/string helpers into `libutil.a`.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '13. Undefined Behavior & Defensive C',
          'Strict aliasing, uninitialized reads, null deref, signed overflow, and UBSan.',
          { difficulty: 'advanced', hours: 2.5, badge: 'recommended' },
          'SAFETY & UB',
          [
            st('Why UB Breaks Optimizations', 'How compilers assume UB never happens and delete checks.', 'left', 'SAFETY & UB', { difficulty: 'advanced', hours: 1, badge: 'recommended' }),
            st('Strict Aliasing & Type Punning', 'Using `memcpy` or `union` instead of invalid pointer casts.', 'left', 'SAFETY & UB', { difficulty: 'advanced', hours: 0.5 }),
            st('Resource Cleanup with `goto cleanup`', 'Single-exit cleanup pattern for multi-resource functions.', 'left', 'SAFETY & UB', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Run `-fsanitize=undefined` on Edge-Case Code', 'Catch shift overflows, alignment, and signed overflow.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Refactor Nested Error Returns to `goto cleanup`', 'Eliminate memory/FD leaks on error paths.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '14. Data Structures in C (Lists, Hash Tables, Arenas)',
          'Intrusive linked lists, open-addressed hash tables, and arena/bump allocators.',
          { difficulty: 'intermediate', hours: 3, badge: null },
          'C DATA STRUCTURES',
          [
            st('Arena (Bump) Allocators', 'Allocating many objects fast and freeing them all in O(1).', 'left', 'C DATA STRUCTURES', { difficulty: 'intermediate', hours: 1 }),
            st('Flexible Array Members & Intrusive Lists', 'Zero-indirection structs (`T data[]`) and Linux-style `container_of`.', 'left', 'C DATA STRUCTURES', { difficulty: 'advanced', hours: 1 }),
          ],
          'PRACTICE',
          [
            st('Implement a Simple Arena Allocator', 'Back an AST or parser with `arena_alloc` + `arena_destroy`.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
            st('Build a String-Keyed Hash Table', 'Handle collisions, resizing, and clean destruction.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
      ]),
      mod('Tier 3 · Good to Know / Advanced', 'Systems & low-level mastery: POSIX syscalls, pthreads concurrency, sockets, inline assembly/intrinsics, and C capstone.', [
        tp(
          '15. POSIX System Calls & Processes',
          'File descriptors (`open`, `read`, `write`, `close`), `fork`, `exec`, `pipe`, and `mmap`.',
          { difficulty: 'advanced', hours: 3, badge: 'optional' },
          'POSIX',
          [
            st('Low-Level File Descriptors', '`open`, `read`, `write`, `dup2`, and handling `EINTR`.', 'left', 'POSIX', { difficulty: 'intermediate', hours: 1 }),
            st('fork, execve, waitpid & Pipes', 'Spawning child processes and redirecting stdin/stdout.', 'left', 'POSIX', { difficulty: 'advanced', hours: 1 }),
            st('Memory-Mapped Files (`mmap`)', 'Mapping files directly into virtual memory.', 'left', 'POSIX', { difficulty: 'advanced', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Build a Pipe-Capable Mini Shell', 'Support `cmd1 | cmd2` using `pipe`, `fork`, `dup2`, and `execvp`.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 1 }),
            st('Count Lines Fast with `mmap`', 'Compare `mmap` speed against `fgets`.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '16. Concurrency with POSIX Threads (`pthreads`) & C11 Atomics',
          '`pthread_create`, `pthread_mutex_t`, condition variables, and `<stdatomic.h>`.',
          { difficulty: 'advanced', hours: 3, badge: 'optional' },
          'CONCURRENCY',
          [
            st('pthreads Lifecycle & Mutexes', 'Creating, joining, and protecting shared data.', 'left', 'CONCURRENCY', { difficulty: 'intermediate', hours: 1 }),
            st('C11 `<stdatomic.h>` & Memory Orders', 'Atomic counters and lock-free flags without UB.', 'left', 'CONCURRENCY', { difficulty: 'advanced', hours: 1 }),
          ],
          'PRACTICE',
          [
            st('Test with ThreadSanitizer (`-fsanitize=thread`)', 'Detect and fix a data race between 4 pthreads.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
            st('Implement a Thread-Safe Work Queue', 'Use `pthread_mutex_t` and `pthread_cond_t`.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5 }),
          ]
        ),
        tp(
          '17. Network Programming with BSD Sockets',
          '`socket`, `bind`, `listen`, `accept`, `connect`, `getaddrinfo`, and `poll`/`epoll`.',
          { difficulty: 'advanced', hours: 3, badge: 'optional' },
          'SOCKETS',
          [
            st('TCP Server & Client Syscall Flow', '`getaddrinfo`, `htonl`/`ntohs`, `bind`, `listen`, `accept`.', 'left', 'SOCKETS', { difficulty: 'intermediate', hours: 1 }),
            st('Handling Partial `send`/`recv` & `SIGPIPE`', 'Looping until all bytes transfer and ignoring `SIGPIPE`.', 'left', 'SOCKETS', { difficulty: 'advanced', hours: 1 }),
          ],
          'PRACTICE',
          [
            st('Build a `poll()`-Based TCP Chat Server', 'Handle multiple clients without spawning a thread per client.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 1 }),
            st('Write a Minimal HTTP/1.1 GET Client', 'Resolve host, connect, send request, and print response.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '18. C11/C23 Modern Features & Generics',
          '`_Generic`, `_Static_assert`, `constexpr` (C23), `typeof`, and `restrict` aliasing hints.',
          { difficulty: 'intermediate', hours: 2, badge: 'optional' },
          'MODERN C',
          [
            st('`_Static_assert` & `_Generic`', 'Compile-time invariants and type-generic macros.', 'left', 'MODERN C', { difficulty: 'intermediate', hours: 0.5 }),
            st('`restrict` Keyword & Aliasing', 'Telling the compiler pointer parameters do not overlap.', 'left', 'MODERN C', { difficulty: 'advanced', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Write a Type-Generic `print_val(x)` Macro', 'Dispatch `int`, `double`, and `const char *` with `_Generic`.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
            st('Add `_Static_assert` for Struct Sizes', 'Guarantee wire-protocol struct layouts at compile time.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
          ]
        ),
        tp(
          '19. Interfacing C with Other Languages (FFI)',
          'Designing clean C ABI headers (`extern "C"`), opaque handles, and calling C from Python/Rust/JS.',
          { difficulty: 'intermediate', hours: 2, badge: 'optional' },
          'FFI & ABI',
          [
            st('Opaque Pointer Handles (`typedef struct Foo Foo;`)', 'Hiding struct layout across shared-library boundaries.', 'left', 'FFI & ABI', { difficulty: 'intermediate', hours: 0.5 }),
            st('Stable C ABI Rules', 'Explicit allocator/free pairs and error-code returns.', 'left', 'FFI & ABI', { difficulty: 'intermediate', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Expose a Shared Library (`.so`/`.dll`) to Python', 'Call your C function via Python `ctypes`.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
            st('Design an Opaque Context API', 'Provide `ctx_create`, `ctx_step`, and `ctx_destroy`.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '20. Systems C Capstone Project',
          'Build a fast, memory-safe C project verified with `-Wall -Wextra -Werror`, ASan, UBSan, and unit tests.',
          { difficulty: 'advanced', hours: 4, badge: 'recommended' },
          'CAPSTONE',
          [
            st('Architecture & Clean Ownership', 'Clear allocator/arena ownership and zero memory leaks.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Automated Test & Sanitizer CI', 'Running unit tests under ASan + UBSan.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Build a Mini Memory Allocator or Redis-Lite Server', 'Implement `my_malloc`/`my_free` or a RESP TCP key-value store.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 1.5, badge: 'recommended' }),
            st('Verify Zero Leaks Under Valgrind & ASan', 'Run stress tests and fuzz inputs.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
      ]),
    ],
  }),
  tpl({
    id: 'lang-cpp',
    category: 'Languages',
    title: 'C++',
    shortTitle: 'C++',
    description: 'Complete Modern C++ (17/20/23) roadmap divided into 3 priority tiers covering RAII, smart pointers, STL, move semantics, templates, concepts, and concurrency.',
    difficulty: 'intermediate',
    tags: ['language', 'cpp', 'systems', 'oop', 'stl', 'raii', 'templates', 'concurrency'],
    version: 3,
    modules: [
      mod('Tier 1 · Must Master', 'Highest priority Modern C++ core: compilation & CMake, references & const, classes & RAII, smart pointers, STL containers, iterators & algorithms, and lambdas.', [
        tp(
          '1. Modern C++ Setup & Compilation Model',
          'C++17/20/23 standards, headers vs sources, namespaces, CMake, and compiler warnings/sanitizers.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'SETUP',
          [
            st('Translation Units & ODR', 'One Definition Rule, `inline`, and header/source separation.', 'left', 'SETUP', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Namespaces & `auto` Type Deduction', 'Avoiding `using namespace std;` in headers and using `auto` cleanly.', 'left', 'SETUP', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('CMake & Sanitizers', 'Configuring `CMAKE_CXX_STANDARD 20`, `-Wall -Wextra`, and ASan/UBSan.', 'left', 'SETUP', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Set Up a CMake + Ninja Project', 'Build an executable and library target with C++20 enabled.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Enable ASan & UBSan in Debug Builds', 'Catch out-of-bounds `std::vector` access immediately.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '2. References, Value Categories & `const` Correctness',
          'Lvalue references (`T&`), `const T&`, `constexpr`, `std::string_view`, and `std::span`.',
          { difficulty: 'beginner', hours: 3, badge: 'recommended' },
          'REFERENCES & CONST',
          [
            st('Pointers vs References (`T&` / `const T&`)', 'Non-null aliases, avoiding expensive copies, and lifetime rules.', 'left', 'REFERENCES & CONST', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('`const` vs `constexpr`', 'Runtime immutability vs compile-time evaluation.', 'left', 'REFERENCES & CONST', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Non-Owning Views (`string_view` & `span`)', 'Zero-copy slicing without dangling-view lifetime bugs.', 'left', 'REFERENCES & CONST', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Convert Raw C-Strings to `std::string_view`', 'Parse tokens with zero heap allocations.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Spot Dangling `string_view` Bugs', 'Identify temporary string destruction before view use.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '3. Classes, Constructors & RAII',
          'Member initializer lists, Rule of Zero / Three / Five, destructors, and Resource Acquisition Is Initialization.',
          { difficulty: 'intermediate', hours: 3.5, badge: 'recommended' },
          'CLASSES & RAII',
          [
            st('Constructors, `explicit` & Init Lists', 'Preventing accidental implicit conversions and initializing members directly.', 'left', 'CLASSES & RAII', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('RAII (Scope-Bound Resource Management)', 'Tying files, locks, and memory lifetimes to object destructors.', 'left', 'CLASSES & RAII', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Rule of Zero & Rule of Five', 'Letting STL/smart pointers manage resources vs custom copy/move.', 'left', 'CLASSES & RAII', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Write an RAII `FileHandle` / `ScopedTimer`', 'Ensure deterministic cleanup even when exceptions are thrown.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Implement Rule of Five on a Small Buffer', 'Write copy/move constructors, assignments, and destructor.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '4. Smart Pointers & Ownership (`unique_ptr`, `shared_ptr`)',
          'Replacing raw `new`/`delete` with `std::make_unique`, `std::make_shared`, and `std::weak_ptr`.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'SMART POINTERS',
          [
            st('`std::unique_ptr` (Exclusive Ownership)', 'Zero-overhead move-only ownership and custom deleters.', 'left', 'SMART POINTERS', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
            st('`std::shared_ptr` & Control Blocks', 'Reference-counted shared ownership and `make_shared` single allocation.', 'left', 'SMART POINTERS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('`std::weak_ptr` & Breaking Cycles', 'Observing shared objects without creating memory leaks.', 'left', 'SMART POINTERS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Eliminate All `new`/`delete` in a Tree/Graph', 'Use `unique_ptr` for parent->child and raw pointers for back-links.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Break a `shared_ptr` Reference Cycle', 'Replace cyclic parent pointer with `weak_ptr` and `lock()`.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '5. STL Containers & Complexity Guarantees',
          '`vector`, `array`, `deque`, `unordered_map`, `map`, `set`, and `priority_queue`.',
          { difficulty: 'beginner', hours: 3.5, badge: 'recommended' },
          'STL CONTAINERS',
          [
            st('`std::vector` & Iterator Invalidation', '`reserve()`, `emplace_back()`, and why `vector` is the default choice.', 'left', 'STL CONTAINERS', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
            st('Associative (`map`, `set`) vs Hash (`unordered_map`)', 'O(log n) ordered trees vs O(1) average hash tables.', 'left', 'STL CONTAINERS', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
            st('`std::array`, `deque`, `stack`, `priority_queue`', 'Stack-allocated fixed arrays and container adapters.', 'left', 'STL CONTAINERS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Benchmark `vector` vs `list` Traversal', 'Measure cache-locality speedup of contiguous `vector`.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Avoid Iterator Invalidation Crashes', 'Erase elements safely using `std::erase_if` / erase-remove.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '6. STL Algorithms, Iterators & Ranges (C++20)',
          '`sort`, `lower_bound`, `transform`, `accumulate`, erase-remove idiom, and `std::ranges` pipelines.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'ALGORITHMS',
          [
            st('Iterator Categories & Half-Open `[begin, end)`', 'Input, forward, bidirectional, and random-access iterators.', 'left', 'ALGORITHMS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Essential `<algorithm>` & `<numeric>`', '`std::sort`, `binary_search`, `lower_bound`, `find_if`, `reduce`.', 'left', 'ALGORITHMS', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
            st('C++20 `std::ranges` & Views', 'Lazy composable `views::filter | views::transform`.', 'left', 'ALGORITHMS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Replace Raw Loops with `<algorithm>`', 'Rewrite manual search/filter/sum loops cleanly.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Chain Lazy `std::views` Pipelines', 'Filter, transform, and `take(5)` without intermediate vectors.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '7. Lambdas, `std::function` & Callables',
          'Capture lists (`[=]`, `[&]`, init-captures), generic lambdas, `mutable`, and `std::function` overhead.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'LAMBDAS',
          [
            st('Lambda Anatomy & Captures', 'Value vs reference captures, dangling `[&]` traps, and `[ptr = move(p)]`.', 'left', 'LAMBDAS', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Generic Lambdas & Custom Comparators', '`auto` parameters and sorting/hashing custom types.', 'left', 'LAMBDAS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('`std::function` vs Template Callables', 'Type-erasure allocation cost vs zero-cost template parameters.', 'left', 'LAMBDAS', { difficulty: 'intermediate', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Sort Custom Structs with Lambda Comparators', 'Implement multi-field descending/ascending sorts.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Move a `unique_ptr` into a Lambda Capture', 'Use C++14 init-capture `[p = std::move(p)]`.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '8. Inheritance, Polymorphism & Vocabulary Types',
          '`virtual`, `override`, `final`, virtual destructors, `std::optional`, `std::variant`, and `std::expected`.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'OOP & VOCABULARY',
          [
            st('Virtual Functions & Virtual Destructors', 'Always mark base destructors `virtual` (or `protected`).', 'left', 'OOP & VOCABULARY', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('`override`, `final` & Object Slicing', 'Preventing accidental slicing by passing polymorphic types by ref/ptr.', 'left', 'OOP & VOCABULARY', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('`std::optional`, `std::variant` & `std::visit`', 'Value-semantic alternatives to null pointers and inheritance.', 'left', 'OOP & VOCABULARY', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Replace Inheritance Hierarchy with `std::variant`', 'Model shapes or AST nodes with `std::visit` overload.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Use `std::optional` for Safe Lookups', 'Return `std::nullopt` instead of sentinel `-1` or `nullptr`.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
      ]),
      mod('Tier 2 · Should Master', 'Modern C++ depth: move semantics, templates, C++20 concepts, error handling, testing/benchmarking, and concurrency.', [
        tp(
          '9. Move Semantics & Perfect Forwarding',
          'Lvalues vs rvalues, `T&&`, `std::move`, `std::forward`, forwarding references, and RVO/NRVO.',
          { difficulty: 'advanced', hours: 3.5, badge: 'recommended' },
          'MOVE SEMANTICS',
          [
            st('Lvalues, Rvalues & `std::move`', 'Why `std::move` is just a cast to rvalue reference.', 'left', 'MOVE SEMANTICS', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Move Constructors & `noexcept`', 'Why `std::vector` only moves during reallocation if move is `noexcept`.', 'left', 'MOVE SEMANTICS', { difficulty: 'advanced', hours: 1, badge: 'recommended' }),
            st('Universal References & `std::forward`', 'Preserving value categories in factory templates (`make_unique`).', 'left', 'MOVE SEMANTICS', { difficulty: 'advanced', hours: 1 }),
          ],
          'PRACTICE',
          [
            st('Add `noexcept` Move Ops & Measure `vector` Realloc', 'Observe copy vs move count during `push_back`.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Write a Variadic Forwarding Factory', 'Forward args cleanly with `std::forward<Args>(args)...`.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5 }),
          ]
        ),
        tp(
          '10. Templates & Generic Programming',
          'Function/class templates, template specialization, variadic templates, fold expressions, and `if constexpr`.',
          { difficulty: 'intermediate', hours: 3.5, badge: 'recommended' },
          'TEMPLATES',
          [
            st('Function & Class Templates', 'Instantiation, header-only definitions, and `typename` deduction.', 'left', 'TEMPLATES', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Variadic Templates & Fold Expressions', 'Processing arbitrary argument packs with `(args + ...)`.', 'left', 'TEMPLATES', { difficulty: 'advanced', hours: 1 }),
            st('`if constexpr` (Compile-Time Branching)', 'Discarding untaken template branches cleanly without SFINAE.', 'left', 'TEMPLATES', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Build a Type-Safe `print_all(args...)` with Folds', 'Format arbitrary argument types using fold expressions.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Implement a Compile-Time `to_string` Dispatcher', 'Branch on `std::is_arithmetic_v<T>` with `if constexpr`.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '11. C++20 Concepts & Constraints',
          '`concept`, `requires` clauses, constraining templates for readable errors, and standard concepts.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'CONCEPTS',
          [
            st('Defining Custom `concept`s', 'Expressing syntactic and semantic requirements cleanly.', 'left', 'CONCEPTS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('`requires` Clauses & Abbreviated Templates', 'Constraining functions and classes for crisp compiler diagnostics.', 'left', 'CONCEPTS', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Define `Hashable` and `Numeric` Concepts', 'Constrain a generic container/algorithm with C++20 concepts.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Compare Error Messages With vs Without Concepts', 'See how concepts replace 100-line template errors.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
          ]
        ),
        tp(
          '12. Error Handling: Exceptions vs `std::expected`',
          'Exception safety guarantees (basic, strong, nothrow), `noexcept`, error codes, and C++23 `std::expected`.',
          { difficulty: 'intermediate', hours: 2.5, badge: null },
          'ERROR HANDLING',
          [
            st('Exception Safety Guarantees', 'Basic, Strong (commit-or-rollback), and Nothrow guarantees.', 'left', 'ERROR HANDLING', { difficulty: 'intermediate', hours: 0.5 }),
            st('`std::expected<T, E>` & Error Codes', 'Zero-overhead explicit error returns in low-latency/embedded code.', 'left', 'ERROR HANDLING', { difficulty: 'intermediate', hours: 0.5 }),
            st('Never Throw in Destructors', 'Why throwing during stack unwinding calls `std::terminate`.', 'left', 'ERROR HANDLING', { difficulty: 'intermediate', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Refactor Throwing Parser to `std::expected`', 'Propagate parse errors without exceptions.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
            st('Verify Strong Exception Safety in `operator=`', 'Use the copy-and-swap idiom.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '13. Concurrency: Threads, Mutexes & Atomics',
          '`std::jthread`, `scoped_lock`, `condition_variable`, `std::async`/`future`, and `std::atomic`.',
          { difficulty: 'advanced', hours: 3.5, badge: 'recommended' },
          'CONCURRENCY',
          [
            st('`std::jthread` & Cooperative Stop Tokens', 'Automatic joining on destruction and clean cancellation.', 'left', 'CONCURRENCY', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('`std::scoped_lock` & `shared_mutex`', 'Deadlock-free multi-mutex locking and reader-writer locks.', 'left', 'CONCURRENCY', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('`std::atomic` & Memory Ordering', '`seq_cst` vs `acquire`/`release` vs `relaxed` counters.', 'left', 'CONCURRENCY', { difficulty: 'advanced', hours: 1 }),
          ],
          'PRACTICE',
          [
            st('Build a Thread-Safe Bounded Queue', 'Use `mutex`, `condition_variable`, and `stop_token`.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Run ThreadSanitizer on Concurrent Map', 'Verify zero data races under heavy contention.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '14. Testing, Fuzzing & Benchmarking',
          'GoogleTest / Catch2, Google Benchmark, clang-tidy, clang-format, and libFuzzer.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'TESTING & TOOLS',
          [
            st('Unit Testing with GoogleTest / Catch2', 'Fixtures, parameterized tests, and CTest integration.', 'left', 'TESTING & TOOLS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Microbenchmarking with Google Benchmark', '`benchmark::DoNotOptimize` to prevent dead-code elimination.', 'left', 'TESTING & TOOLS', { difficulty: 'intermediate', hours: 0.5 }),
            st('`clang-tidy` & `clang-format`', 'Static analysis for modernize/bugprone checks.', 'left', 'TESTING & TOOLS', { difficulty: 'beginner', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Write a Catch2/GTest Suite with CTest', 'Run tests and sanitizers together via CMake presets.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Benchmark `std::unordered_map` vs Flat Map', 'Measure lookup latency with Google Benchmark.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
      ]),
      mod('Tier 3 · Good to Know / Advanced', 'Systems & performance mastery: C++20 coroutines & modules, custom allocators, CRTP/type erasure, SIMD, and capstone.', [
        tp(
          '15. C++20 Modules & Build Performance',
          'Replacing textual `#include` with `export module` / `import`, PCHs, and Unity builds.',
          { difficulty: 'intermediate', hours: 2, badge: 'optional' },
          'MODULES',
          [
            st('Why `#include` Slows Builds', 'Re-parsing headers across hundreds of translation units.', 'left', 'MODULES', { difficulty: 'beginner', hours: 0.5 }),
            st('`export module` & `import`', 'Explicit module boundaries without macro leakage.', 'left', 'MODULES', { difficulty: 'intermediate', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Convert a Header Library to a C++20 Module', 'Build with CMake module support.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
            st('Measure Compile Time with `-ftime-trace`', 'Find the most expensive headers in a build.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '16. C++20 Coroutines (`co_await`, `co_yield`)',
          'Stackless coroutines, generators, promise_type, and async I/O integration.',
          { difficulty: 'advanced', hours: 2.5, badge: 'optional' },
          'COROUTINES',
          [
            st('Stackless Coroutine Frames', 'Suspending and resuming functions on the heap/elided frame.', 'left', 'COROUTINES', { difficulty: 'advanced', hours: 1 }),
            st('`std::generator` (C++23) & `co_await`', 'Lazy sequence generation and async task composition.', 'left', 'COROUTINES', { difficulty: 'advanced', hours: 1 }),
          ],
          'PRACTICE',
          [
            st('Write a Fibonacci `generator<int>`', 'Yield infinite lazy values cleanly.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
            st('Trace Coroutine `promise_type` Lifecycle', 'Inspect `initial_suspend` and `final_suspend`.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5 }),
          ]
        ),
        tp(
          '17. Polymorphic Allocators (`std::pmr`) & Custom Memory',
          '`std::pmr::monotonic_buffer_resource`, pool allocators, `std::launder`, and placement `new`.',
          { difficulty: 'advanced', hours: 2.5, badge: 'optional' },
          'ALLOCATORS',
          [
            st('`std::pmr` Memory Resources', 'Swapping stack/arena allocators on `pmr::vector` and `pmr::string`.', 'left', 'ALLOCATORS', { difficulty: 'advanced', hours: 1 }),
            st('Placement `new` & Object Lifetimes', 'Constructing objects directly into pre-allocated buffers.', 'left', 'ALLOCATORS', { difficulty: 'advanced', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Back a Parser with `monotonic_buffer_resource`', 'Eliminate per-node `malloc` overhead.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5 }),
            st('Benchmark Default vs PMR Pool Allocator', 'Measure allocation throughput on tree/graph workloads.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '18. CRTP, Type Erasure & Compile-Time Reflection',
          'Static polymorphism (CRTP / deducing `this`), small-buffer type erasure, and `consteval`.',
          { difficulty: 'advanced', hours: 2.5, badge: 'optional' },
          'ADVANCED PATTERNS',
          [
            st('CRTP & C++23 Deducing `this`', 'Zero-overhead static interfaces without vtable indirection.', 'left', 'ADVANCED PATTERNS', { difficulty: 'advanced', hours: 1 }),
            st('Type Erasure with Small Buffer Optimization', 'How `std::any` and `std::move_only_function` avoid heap allocs.', 'left', 'ADVANCED PATTERNS', { difficulty: 'advanced', hours: 1 }),
          ],
          'PRACTICE',
          [
            st('Implement a Mixin Using CRTP / Deducing `this`', 'Add fluent chaining or equality operators automatically.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5 }),
            st('Build a Minimal Type-Erased `Drawable`', 'Store unrelated shapes in one `vector<Drawable>` without inheritance.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5 }),
          ]
        ),
        tp(
          '19. Low-Latency & Cache-Friendly C++',
          'Data-oriented design, branchless code, `[[likely]]`/`[[unlikely]]`, and `std::hardware_destructive_interference_size`.',
          { difficulty: 'advanced', hours: 2.5, badge: 'optional' },
          'LOW LATENCY',
          [
            st('Data-Oriented Design (SoA vs AoS)', 'Packing hot fields together for L1 cache utilization.', 'left', 'LOW LATENCY', { difficulty: 'intermediate', hours: 1 }),
            st('Avoiding Allocations on Hot Paths', 'Pre-allocating buffers, `small_vector`, and string interning.', 'left', 'LOW LATENCY', { difficulty: 'intermediate', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Profile & Optimize a Hot Loop', 'Eliminate hidden `std::string` copies and virtual calls.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
            st('Convert AoS Particle System to SoA', 'Measure FPS/throughput speedup.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '20. Modern C++ Capstone Project',
          'Build a tested, benchmarked, sanitizer-clean C++20 project using CMake, RAII, STL, and concurrency.',
          { difficulty: 'advanced', hours: 4.5, badge: 'recommended' },
          'CAPSTONE',
          [
            st('Clean CMake + GTest + Sanitizer Setup', 'Reproducible build with zero warnings and ASan/TSan clean.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Performance & Memory Discipline', 'Using `string_view`, `unique_ptr`, concepts, and benchmarks.', 'left', 'CAPSTONE', { difficulty: 'advanced', hours: 1.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Build a High-Performance JSON Parser or Thread-Pool Engine', 'Implement streaming/zero-copy parsing or work-stealing pool.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 1.5, badge: 'recommended' }),
            st('Publish Benchmarks & Architecture Notes', 'Document throughput, memory usage, and design tradeoffs.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
      ]),
    ],
  }),
  tpl({
    id: 'lang-java',
    category: 'Languages',
    title: 'Java',
    shortTitle: 'Java',
    description: 'Complete Core Java roadmap divided into 3 priority tiers with clean, focused topics and scannable subtopics.',
    difficulty: 'beginner',
    tags: ['language', 'java', 'jvm', 'oop', 'collections', 'streams', 'concurrency'],
    version: 3,
    modules: [
      mod('Tier 1 · Must Master', 'Highest priority placement & backend core: fundamentals, control flow, arrays & strings, OOP, packages, exceptions, and Collections.', [
        tp(
          '1. Introduction to Java',
          'Java architecture, JDK vs JRE vs JVM, compilation, bytecode, platform independence, IDE setup, and main().',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'INTRODUCTION',
          [
            st('What is Java & Features', 'Object-oriented, robust, secure, portable, and multithreaded features.', 'left', 'INTRODUCTION', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Java Architecture (JDK, JRE, JVM)', 'How JDK, JRE, and JVM work together.', 'left', 'INTRODUCTION', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Compilation & Bytecode', 'javac compilation to .class bytecode and platform independence.', 'left', 'INTRODUCTION', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('JDK & IDE Setup', 'Install JDK and configure IntelliJ IDEA or Eclipse.', 'left', 'INTRODUCTION', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('First Program & main() Method', 'public static void main(String[] args) anatomy.', 'left', 'INTRODUCTION', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Compile & Run via CLI & IDE', 'Compile with javac and run with java in terminal and IDE.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Inspect Bytecode with javap -c', 'Disassemble .class file to see JVM bytecode instructions.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '2. Variables & Data Types',
          'Variables, all 8 primitive types, non-primitives, casting, wrapper classes, autoboxing, and var.',
          { difficulty: 'beginner', hours: 3, badge: 'recommended' },
          'DATA TYPES',
          [
            st('Variables & Initialization', 'Declaration, initialization, and naming rules.', 'left', 'DATA TYPES', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Primitives: byte, short, int, long', 'Integer primitive types, sizes, and ranges.', 'left', 'DATA TYPES', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Primitives: float, double, char, boolean', 'Floating-point, Unicode char, and boolean types.', 'left', 'DATA TYPES', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Non-Primitive Data Types', 'Reference types: Strings, Arrays, Classes, Interfaces.', 'left', 'DATA TYPES', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Type Casting & Conversion', 'Implicit widening vs explicit narrowing casting.', 'left', 'DATA TYPES', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Wrapper Classes & Autoboxing', 'Integer/Double wrappers, autoboxing, unboxing, and var keyword.', 'left', 'DATA TYPES', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Type Casting & Overflow Drills', 'Test widening, narrowing, and integer overflow edge cases.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Wrapper Autoboxing & Caching Test', 'Compare Integer == vs equals() for -128..127 and beyond.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '3. Operators',
          'Arithmetic, relational, logical, assignment, unary, bitwise, shift, ternary, and precedence.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'OPERATORS',
          [
            st('Arithmetic & Unary Operators', '+, -, *, /, %, unary +/-, and increment/decrement (++/--).', 'left', 'OPERATORS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Relational & Logical Operators', '==, !=, <, >, <=, >=, &&, ||, !.', 'left', 'OPERATORS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Assignment & Ternary Operator', '=, +=, -=, *=, /=, and ? : conditional operator.', 'left', 'OPERATORS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Bitwise & Shift Operators', '&, |, ^, ~, <<, >>, >>>.', 'left', 'OPERATORS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Precedence & Associativity', 'Operator evaluation order rules.', 'left', 'OPERATORS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Bitwise Even/Odd & Swap Without Temp', 'Use &, |, ^, and shift operators in small utility methods.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Precedence & Short-Circuit Drills', 'Trace complex expressions with ++, &&, ||, and ternary.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '4. Conditional Statements',
          'Decision making with if, if-else, else-if ladder, nested if, switch, and switch expressions.',
          { difficulty: 'beginner', hours: 2, badge: 'recommended' },
          'CONDITIONALS',
          [
            st('if statement', 'Single-branch conditional execution.', 'left', 'CONDITIONALS', { difficulty: 'beginner', hours: 0.3, badge: 'recommended' }),
            st('if-else statement', 'Two-branch conditional execution.', 'left', 'CONDITIONALS', { difficulty: 'beginner', hours: 0.3, badge: 'recommended' }),
            st('else-if ladder', 'Multi-way conditional branching.', 'left', 'CONDITIONALS', { difficulty: 'beginner', hours: 0.3, badge: 'recommended' }),
            st('Nested if', 'Conditions inside conditional blocks.', 'left', 'CONDITIONALS', { difficulty: 'beginner', hours: 0.3, badge: 'recommended' }),
            st('switch statement', 'Classic case/break/default branching.', 'left', 'CONDITIONALS', { difficulty: 'beginner', hours: 0.4, badge: 'recommended' }),
            st('Switch expressions', 'Modern arrow syntax and yield values.', 'left', 'CONDITIONALS', { difficulty: 'beginner', hours: 0.4, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Menu-Driven CLI Calculator', 'Build a calculator using switch expressions and validation.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Grade & Tax Slab Classifier', 'Implement multi-branch else-if and nested if rules.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '5. Loops',
          'Iteration with for, while, do-while, nested loops, enhanced for, and jump statements.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'LOOPS',
          [
            st('for loop', 'Counter-controlled iteration.', 'left', 'LOOPS', { difficulty: 'beginner', hours: 0.4, badge: 'recommended' }),
            st('while loop', 'Entry-controlled condition loop.', 'left', 'LOOPS', { difficulty: 'beginner', hours: 0.4, badge: 'recommended' }),
            st('do-while loop', 'Exit-controlled loop that runs at least once.', 'left', 'LOOPS', { difficulty: 'beginner', hours: 0.4, badge: 'recommended' }),
            st('Nested loops', '2D iteration and matrix/pattern traversal.', 'left', 'LOOPS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Enhanced for loop', 'Clean for-each iteration over arrays and collections.', 'left', 'LOOPS', { difficulty: 'beginner', hours: 0.4, badge: 'recommended' }),
            st('break, continue & return', 'Controlling loop exit and skipping iterations.', 'left', 'LOOPS', { difficulty: 'beginner', hours: 0.4, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Number & Star Pattern Printing', 'Print pyramids, diamonds, and number triangles with nested loops.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Prime, Palindrome & Reverse Number', 'Use while/for loops, break, and continue cleanly.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '6. Methods',
          'Method declaration, parameters, return types, overloading, pass by value, recursion, and varargs.',
          { difficulty: 'beginner', hours: 3, badge: 'recommended' },
          'METHODS',
          [
            st('Declaration, Definition & Calling', 'Method signatures, bodies, and invocation.', 'left', 'METHODS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Parameters & Return Types', 'Passing inputs and returning values or void.', 'left', 'METHODS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Method Overloading', 'Same method name with different parameter lists.', 'left', 'METHODS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Pass by Value', 'How Java passes primitive values and object references by value.', 'left', 'METHODS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Recursion', 'Base cases, recursive calls, and call stack frames.', 'left', 'METHODS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Varargs & Static vs Instance', 'Variable arguments (T...) and static vs instance methods.', 'left', 'METHODS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Recursion: Factorial, Fibonacci & Binary Search', 'Write base cases and trace recursive stack frames.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Overloaded Math & Varargs Helper', 'Build overloaded area/sum methods using T... varargs.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '7. Arrays',
          '1D, multidimensional, jagged, and anonymous arrays, searching, sorting, and Arrays utility.',
          { difficulty: 'beginner', hours: 3.5, badge: 'recommended' },
          'ARRAYS',
          [
            st('Declaration & Initialization', 'Allocating fixed-size 1D arrays.', 'left', 'ARRAYS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Traversing, Insertion & Deletion', 'Iterating and shifting elements in arrays.', 'left', 'ARRAYS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Searching & Sorting', 'Linear/binary search and sorting algorithms.', 'left', 'ARRAYS', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
            st('Copying & Arrays Utility Class', 'Arrays.copyOf, sort, binarySearch, equals, fill.', 'left', 'ARRAYS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Multidimensional & Jagged Arrays', '2D matrices and variable-length rows.', 'left', 'ARRAYS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Anonymous Arrays', 'Inline new int[]{...} array arguments.', 'left', 'ARRAYS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Two-Pointer Reverse, Rotate & Merge', 'Manipulate 1D arrays in-place without extra space.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
            st('2D Matrix Transpose & Spiral Traversal', 'Work with multidimensional and jagged arrays.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '8. Strings',
          'String pool, immutability, == vs equals(), StringBuilder, StringBuffer, formatting, and regex.',
          { difficulty: 'beginner', hours: 3.5, badge: 'recommended' },
          'STRINGS',
          [
            st('String Creation & String Pool', 'Literals in the String pool vs new String() on heap.', 'left', 'STRINGS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('String Immutability', 'Why Strings are immutable and thread/security benefits.', 'left', 'STRINGS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Comparison: == vs equals()', 'Reference equality vs content equality.', 'left', 'STRINGS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Common Methods & Concatenation', 'substring, split, trim, charAt, indexOf, + vs concat.', 'left', 'STRINGS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('String vs StringBuilder vs StringBuffer', 'Immutability vs mutable single-thread vs synchronized buffer.', 'left', 'STRINGS', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Formatting, Regex & Tokenization', 'String.format, Pattern/Matcher, and StringTokenizer.', 'left', 'STRINGS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Palindrome, Anagram & Word Frequency', 'Solve string problems efficiently with StringBuilder.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
            st('Email & Password Validator with Regex', 'Validate input patterns using Pattern and Matcher.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '9. Classes, Objects & Constructors',
          'OOP basics, classes, objects, variable scopes, constructors, overloading, chaining, and this().',
          { difficulty: 'beginner', hours: 3.5, badge: 'recommended' },
          'CLASSES & CONSTRUCTORS',
          [
            st('Classes, Objects & References', 'Defining classes, instantiating objects, and heap references.', 'left', 'CLASSES & CONSTRUCTORS', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
            st('Instance, Local & Static Variables', 'Variable scope, defaults, and memory lifetimes.', 'left', 'CLASSES & CONSTRUCTORS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Default & No-Arg Constructors', 'Compiler-supplied default vs explicit no-arg constructors.', 'left', 'CLASSES & CONSTRUCTORS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Parameterized & Overloaded Constructors', 'Initializing objects with multiple constructor signatures.', 'left', 'CLASSES & CONSTRUCTORS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Constructor Chaining: this & this()', 'Disambiguating fields and chaining constructors.', 'left', 'CLASSES & CONSTRUCTORS', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Model a BankAccount Class', 'Use constructor chaining, this(), and static account counters.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Build a Student & Course Registry', 'Practice object creation, references, and overloaded constructors.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '10. Four Pillars of OOP',
          'Encapsulation, Inheritance, Polymorphism (overloading/overriding/dynamic dispatch), and Abstraction.',
          { difficulty: 'intermediate', hours: 4.5, badge: 'recommended' },
          'OOP PILLARS',
          [
            st('Encapsulation', 'Private fields with controlled getters and setters.', 'left', 'OOP PILLARS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Inheritance', 'Single, multilevel, and hierarchical extends relationships.', 'left', 'OOP PILLARS', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
            st('Compile-Time Polymorphism', 'Method overloading resolved at compile time.', 'left', 'OOP PILLARS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Runtime Polymorphism & Dynamic Dispatch', 'Method overriding and parent reference to child object.', 'left', 'OOP PILLARS', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Abstract Classes & Methods', 'Partial abstraction with abstract classes.', 'left', 'OOP PILLARS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Interfaces', '100% abstraction contracts and multiple interface implementation.', 'left', 'OOP PILLARS', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Design a Payment Gateway Hierarchy', 'Apply interfaces, abstract classes, and runtime polymorphism.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Shape & Vehicle Inheritance Lab', 'Practice method overriding and dynamic method dispatch.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '11. Advanced OOP Concepts',
          'super, static, final, init blocks, Object class methods, shallow vs deep copy, and IS-A / HAS-A.',
          { difficulty: 'intermediate', hours: 4, badge: 'recommended' },
          'ADVANCED OOP',
          [
            st('this, super, static & final Keywords', 'Parent access, class-level members, and immutability.', 'left', 'ADVANCED OOP', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Static & Instance Init Blocks', 'Execution order of static blocks, instance blocks, and constructors.', 'left', 'ADVANCED OOP', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Object Class: toString, equals, hashCode, getClass', 'Core java.lang.Object methods and contracts.', 'left', 'ADVANCED OOP', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Shallow Copy vs Deep Copy', 'Copying primitives vs cloning nested mutable objects.', 'left', 'ADVANCED OOP', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Composition, Aggregation & Association', 'HAS-A vs IS-A relationships and favoring composition.', 'left', 'ADVANCED OOP', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Override equals(), hashCode() & toString()', 'Implement value equality and verify HashSet behavior.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Implement Shallow vs Deep Copy', 'Clone nested mutable objects safely without shared references.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '12. Packages & Access Modifiers',
          'Built-in & user-defined packages, imports, static imports, and private/default/protected/public.',
          { difficulty: 'beginner', hours: 2, badge: 'recommended' },
          'PACKAGES & MODIFIERS',
          [
            st('Built-in & User-Defined Packages', 'Organizing classes and reverse-domain naming conventions.', 'left', 'PACKAGES & MODIFIERS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Import & Static Import Statements', 'Importing classes, wildcards, and static members.', 'left', 'PACKAGES & MODIFIERS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('private & default Modifiers', 'Class-only vs package-private visibility.', 'left', 'PACKAGES & MODIFIERS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('protected & public Modifiers', 'Package + subclass visibility vs global access.', 'left', 'PACKAGES & MODIFIERS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Structure a Multi-Package App', 'Separate model, service, and util packages with modifiers.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Test Cross-Package Visibility Rules', 'Verify protected vs default access across subclasses.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '13. Exception Handling',
          'Errors vs exceptions, hierarchy, checked/unchecked, try-catch-finally, throw/throws, and try-with-resources.',
          { difficulty: 'intermediate', hours: 3.5, badge: 'recommended' },
          'EXCEPTIONS',
          [
            st('Errors vs Exceptions & Hierarchy', 'Throwable, Error, Exception, Checked vs Unchecked.', 'left', 'EXCEPTIONS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('try, catch, Multiple Catch & finally', 'Handling exceptions and guaranteed cleanup blocks.', 'left', 'EXCEPTIONS', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
            st('throw, throws & Propagation', 'Throwing exceptions and propagating across call stacks.', 'left', 'EXCEPTIONS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Custom Exceptions & Nested try-catch', 'Creating domain-specific checked and unchecked exceptions.', 'left', 'EXCEPTIONS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Try-with-Resources & Best Practices', 'AutoCloseable resources and avoiding swallowed errors.', 'left', 'EXCEPTIONS', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Build Custom Business Exceptions', 'Implement InsufficientFundsException and InvalidInputException.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('AutoCloseable Reader with Try-with-Resources', 'Practice guaranteed cleanup and exception propagation.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '14. Collections Fundamentals & List',
          'Collection vs Collections, Iterable, Iterator, List, ArrayList, LinkedList, Vector, Stack.',
          { difficulty: 'intermediate', hours: 3.5, badge: 'recommended' },
          'LISTS & CORE',
          [
            st('Collection vs Collections & Iterable', 'Framework hierarchy, Iterable, and Iterator.', 'left', 'LISTS & CORE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('List, Set, Queue, Deque & Map Overview', 'Core collection interfaces and when to use each.', 'left', 'LISTS & CORE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('ArrayList & Internal Working', 'Dynamic array resizing, O(1) get, O(n) middle insert.', 'left', 'LISTS & CORE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('LinkedList & ArrayList vs LinkedList', 'Doubly-linked nodes vs contiguous array performance.', 'left', 'LISTS & CORE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Vector & Stack', 'Legacy synchronized Vector and LIFO Stack.', 'left', 'LISTS & CORE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Balanced Parentheses with Stack', 'Use Stack/ArrayDeque to validate bracket expressions.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Benchmark ArrayList vs LinkedList', 'Compare random get() vs head/middle insertions.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '15. Set, Queue & Map Implementations',
          'HashSet, LinkedHashSet, TreeSet, PriorityQueue, ArrayDeque, HashMap internals, and equals/hashCode.',
          { difficulty: 'intermediate', hours: 4.5, badge: 'recommended' },
          'SET, QUEUE & MAP',
          [
            st('HashSet, LinkedHashSet & TreeSet', 'Duplicate handling, insertion order, sorted sets & HashSet internals.', 'left', 'SET, QUEUE & MAP', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('PriorityQueue & ArrayDeque', 'Min/Max heap with PriorityQueue, ArrayDeque, and LinkedList as Queue.', 'left', 'SET, QUEUE & MAP', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('HashMap, LinkedHashMap & TreeMap', 'Key-value maps, insertion order, and Red-Black tree sorting.', 'left', 'SET, QUEUE & MAP', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Hashtable vs HashMap & ConcurrentHashMap', 'Null keys, legacy synchronization, and concurrent buckets.', 'left', 'SET, QUEUE & MAP', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('HashMap Internals, Collisions & equals/hashCode', 'Hashing, bucket linked-lists/trees, and key contracts.', 'left', 'SET, QUEUE & MAP', { difficulty: 'advanced', hours: 1, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Word Frequency & Two-Sum with HashMap', 'Solve classic O(n) lookup problems using HashMap.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Top-K Elements with PriorityQueue & LRU Cache', 'Use Min/Max heaps and LinkedHashMap accessOrder.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          ]
        ),
      ]),
      mod('Tier 2 · Strong Understanding', 'High priority depth: advanced collections, Generics, Java 8+ Lambdas, Streams & Modern APIs, File I/O & NIO, and Multithreading/Concurrency.', [
        tp(
          '1. Collections Advanced Concepts',
          'Comparable vs Comparator, ListIterator, fail-fast vs fail-safe, immutable & synchronized collections.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'alternative' },
          'ADVANCED COLLECTIONS',
          [
            st('Comparable & Comparator', 'Natural ordering vs custom multi-field sorting.', 'left', 'ADVANCED COLLECTIONS', { difficulty: 'intermediate', hours: 1, badge: 'alternative' }),
            st('Iterator vs ListIterator', 'Forward-only vs bidirectional list traversal.', 'left', 'ADVANCED COLLECTIONS', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Fail-Fast vs Fail-Safe Behaviour', 'ConcurrentModificationException vs snapshot iterators.', 'left', 'ADVANCED COLLECTIONS', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Immutable, Synchronized & Unmodifiable', 'List.of/Map.of vs Collections wrappers.', 'left', 'ADVANCED COLLECTIONS', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Multi-Field Employee Sorting', 'Chain Comparators by department, salary, and name.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Safe Removal & Fail-Fast Demo', 'Compare Iterator.remove() vs CopyOnWriteArrayList.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '2. Generics',
          'Generic classes/methods/interfaces, bounded types, wildcards, type erasure, and PECS.',
          { difficulty: 'intermediate', hours: 3, badge: 'alternative' },
          'GENERICS',
          [
            st('Generic Classes, Methods & Interfaces', 'Type parameters for compile-time type safety.', 'left', 'GENERICS', { difficulty: 'intermediate', hours: 1, badge: 'alternative' }),
            st('Bounded Type Parameters & Multiple Bounds', '<T extends Number & Comparable<T>> constraints.', 'left', 'GENERICS', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Wildcards (Upper & Lower Bounded)', '? extends T and ? super T wildcards.', 'left', 'GENERICS', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
            st('PECS Principle & Type Erasure', 'Producer Extends Consumer Super and runtime type erasure.', 'left', 'GENERICS', { difficulty: 'advanced', hours: 1, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Build a Generic Repository<T, ID>', 'Create a type-safe in-memory CRUD store.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Generic Copy Utility Using PECS', 'Implement copy(List<? super T> dest, List<? extends T> src).', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '3. Lambda Expressions & Functional Interfaces',
          'Lambda syntax, @FunctionalInterface, Predicate, Function, Consumer, Supplier, and method references.',
          { difficulty: 'intermediate', hours: 3, badge: 'alternative' },
          'LAMBDAS',
          [
            st('Functional Programming & Lambda Syntax', 'Single abstract method interfaces and concise lambdas.', 'left', 'LAMBDAS', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Predicate, Function, Consumer & Supplier', 'Core built-in functional interfaces in java.util.function.', 'left', 'LAMBDAS', { difficulty: 'intermediate', hours: 1, badge: 'alternative' }),
            st('BiPredicate, BiFunction & BiConsumer', 'Two-argument functional interfaces.', 'left', 'LAMBDAS', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Method & Constructor References', 'Static, instance, and Class::new references.', 'left', 'LAMBDAS', { difficulty: 'intermediate', hours: 1, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Refactor Callbacks to Lambdas', 'Replace anonymous Comparator/Runnable classes with lambdas.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Compose Predicate & Function Pipelines', 'Chain and(), or(), andThen(), and method references.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '4. Stream API',
          'Creating streams, intermediate ops, terminal ops, Collectors, grouping, and parallel streams.',
          { difficulty: 'intermediate', hours: 4, badge: 'alternative' },
          'STREAM API',
          [
            st('Creating Streams', 'Streams from collections, arrays, and Stream.of.', 'left', 'STREAM API', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('filter(), map() & flatMap()', 'Filtering, transforming, and flattening nested streams.', 'left', 'STREAM API', { difficulty: 'intermediate', hours: 1, badge: 'alternative' }),
            st('sorted(), distinct(), limit() & skip()', 'Ordering, deduplicating, and slicing streams.', 'left', 'STREAM API', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('collect(), forEach(), reduce() & count()', 'Terminal reductions and materializing collections.', 'left', 'STREAM API', { difficulty: 'intermediate', hours: 1, badge: 'alternative' }),
            st('min/max, findFirst/Any & *Match', 'Short-circuiting terminal operations.', 'left', 'STREAM API', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Collectors, Grouping & Parallel Streams', 'groupingBy, partitioningBy, and parallel stream caveats.', 'left', 'STREAM API', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Employee & Order Stream Analytics', 'Compute department averages, top-N salaries, and flatMap tags.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1, badge: 'alternative' }),
            st('Group & Partition Data with Collectors', 'Use groupingBy, partitioningBy, and counting().', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '5. Other Modern Java 8+ Features',
          'Optional, interface default/static methods, Date/Time API, Records, Sealed Classes, and Pattern Matching.',
          { difficulty: 'intermediate', hours: 3, badge: 'alternative' },
          'MODERN JAVA',
          [
            st('Optional Class', 'Null-safe chaining with orElse, orElseThrow, map, flatMap.', 'left', 'MODERN JAVA', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Default & Static Interface Methods', 'Backward-compatible interface evolution.', 'left', 'MODERN JAVA', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Date & Time API (LocalDate, LocalTime, ZonedDateTime)', 'Immutable java.time types replacing legacy Date.', 'left', 'MODERN JAVA', { difficulty: 'intermediate', hours: 1, badge: 'alternative' }),
            st('Records & Sealed Classes', 'Concise data carriers and restricted inheritance.', 'left', 'MODERN JAVA', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Pattern Matching, Switch & Text Blocks', 'Modern Java syntax improvements.', 'left', 'MODERN JAVA', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Model DTOs with Records & Sealed Types', 'Replace boilerplate POJOs with Records and pattern matching.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Null-Safe Pipelines with Optional & java.time', 'Chain Optional.flatMap and calculate age/durations.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '6. File Handling, I/O & NIO',
          'Byte/character streams, buffered I/O, serialization, and NIO Path/Files/Channels/ByteBuffer.',
          { difficulty: 'intermediate', hours: 3.5, badge: 'alternative' },
          'FILE I/O & NIO',
          [
            st('File, FileReader/Writer & Buffered I/O', 'Character streams and buffered reading/writing.', 'left', 'FILE I/O & NIO', { difficulty: 'intermediate', hours: 1, badge: 'alternative' }),
            st('FileInputStream, FileOutputStream & Byte Streams', 'Binary file I/O with byte streams.', 'left', 'FILE I/O & NIO', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Serialization & Deserialization', 'ObjectInputStream, ObjectOutputStream, and serialVersionUID.', 'left', 'FILE I/O & NIO', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('NIO: Path, Paths & Files', 'Modern file and directory handling API.', 'left', 'FILE I/O & NIO', { difficulty: 'intermediate', hours: 1, badge: 'alternative' }),
            st('Channels, Buffers & ByteBuffer', 'High-throughput NIO channel-buffer transfers.', 'left', 'FILE I/O & NIO', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Build a Log File Analyzer with NIO', 'Stream and filter large log files using Files.lines().', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Serialize & Deserialize User State', 'Save and restore object graphs with ObjectOutputStream.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '7. Multithreading Fundamentals',
          'Process vs thread, thread lifecycle, Thread/Runnable/Callable, start() vs run(), and daemon threads.',
          { difficulty: 'intermediate', hours: 3, badge: 'alternative' },
          'MULTITHREADING',
          [
            st('Process vs Thread & Lifecycle', 'NEW, RUNNABLE, BLOCKED, WAITING, TIMED_WAITING, TERMINATED.', 'left', 'MULTITHREADING', { difficulty: 'intermediate', hours: 1, badge: 'alternative' }),
            st('Thread, Runnable & Callable', 'Three ways to define and run concurrent tasks.', 'left', 'MULTITHREADING', { difficulty: 'intermediate', hours: 1, badge: 'alternative' }),
            st('start() vs run(), sleep(), join(), yield()', 'Thread execution, pausing, and joining.', 'left', 'MULTITHREADING', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Thread Priorities & Daemon Threads', 'Background daemon lifecycles and scheduling hints.', 'left', 'MULTITHREADING', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Coordinate Worker Threads with join()', 'Launch parallel Runnable/Callable tasks and await completion.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Daemon Background Heartbeat Thread', 'Observe daemon thread termination when main exits.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '8. Synchronization & Concurrency Utilities',
          'Race conditions, synchronized, deadlocks, wait/notify, ExecutorService, CompletableFuture, Locks & Atomics.',
          { difficulty: 'advanced', hours: 5, badge: 'alternative' },
          'CONCURRENCY',
          [
            st('Race Conditions & Synchronized Blocks/Methods', 'Intrinsic monitor locks and mutual exclusion.', 'left', 'CONCURRENCY', { difficulty: 'intermediate', hours: 1, badge: 'alternative' }),
            st('Deadlocks & wait() / notify() / notifyAll()', 'Inter-thread communication and avoiding circular lock waits.', 'left', 'CONCURRENCY', { difficulty: 'advanced', hours: 1, badge: 'alternative' }),
            st('ExecutorService, Thread Pools & Future', 'Managed thread pools and async task submission.', 'left', 'CONCURRENCY', { difficulty: 'advanced', hours: 1, badge: 'alternative' }),
            st('CompletableFuture', 'Composable non-blocking async pipelines.', 'left', 'CONCURRENCY', { difficulty: 'advanced', hours: 1, badge: 'alternative' }),
            st('ReentrantLock, Semaphore, CountDownLatch & CyclicBarrier', 'Explicit locks and thread coordination primitives.', 'left', 'CONCURRENCY', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
            st('Atomic Variables, Concurrent Collections & volatile', 'CAS lock-free atomics and memory visibility.', 'left', 'CONCURRENCY', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Producer-Consumer with wait/notify & Locks', 'Build a thread-safe bounded queue.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 1, badge: 'alternative' }),
            st('Async Pipeline with CompletableFuture', 'Combine parallel tasks with thenCombine and allOf.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 1, badge: 'alternative' }),
          ]
        ),
      ]),
      mod('Tier 3 · Advanced Knowledge', 'Later / Internals & Mastery: JVM architecture & GC, Reflection API, Annotations, Enums/Nested Classes, JDBC, and Mini Projects.', [
        tp(
          '1. JVM, JRE & JDK Internals',
          'JVM architecture, ClassLoader, linking/initialization, Heap/Stack/Method Area, GC, OOM, and JIT.',
          { difficulty: 'advanced', hours: 4.5, badge: 'learn_anytime' },
          'JVM INTERNALS',
          [
            st('JVM Architecture & ClassLoader', 'Bootstrap, Platform, and Application ClassLoaders.', 'left', 'JVM INTERNALS', { difficulty: 'advanced', hours: 1, badge: 'learn_anytime' }),
            st('Class Loading: Loading, Linking & Initialization', 'Verification, preparation, resolution, and static init.', 'left', 'JVM INTERNALS', { difficulty: 'advanced', hours: 0.5, badge: 'learn_anytime' }),
            st('Runtime Data Areas (Heap, Stack, Method Area)', 'Heap, Stack frames, Method Area, PC Register, Native Stack.', 'left', 'JVM INTERNALS', { difficulty: 'advanced', hours: 1, badge: 'learn_anytime' }),
            st('Garbage Collection & GC Algorithms', 'Mark-Sweep, Generational, G1, and ZGC basics.', 'left', 'JVM INTERNALS', { difficulty: 'advanced', hours: 1, badge: 'learn_anytime' }),
            st('Memory Leaks, StackOverflowError & OutOfMemoryError', 'Diagnosing unclosed references and heap exhaustion.', 'left', 'JVM INTERNALS', { difficulty: 'advanced', hours: 0.5, badge: 'learn_anytime' }),
            st('JIT Compiler & JVM Tuning Basics', 'HotSpot C1/C2 compilation and -Xms/-Xmx flags.', 'left', 'JVM INTERNALS', { difficulty: 'advanced', hours: 0.5, badge: 'learn_anytime' }),
          ],
          'PRACTICE',
          [
            st('Profile Heap & Trigger/Fix a Memory Leak', 'Inspect GC logs and heap dumps with VisualVM.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 1, badge: 'learn_anytime' }),
            st('Compare G1GC vs ZGC with JVM Flags', 'Run allocation benchmarks with -Xms, -Xmx, and -Xlog:gc.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5, badge: 'learn_anytime' }),
          ]
        ),
        tp(
          '2. Reflection API',
          'Class object, inspecting metadata, invoking methods/fields, and dynamic instantiation.',
          { difficulty: 'advanced', hours: 2.5, badge: 'learn_anytime' },
          'REFLECTION',
          [
            st('Reflection Intro & Class Object', 'Class.forName(), .class literal, and getClass().', 'left', 'REFLECTION', { difficulty: 'advanced', hours: 0.5, badge: 'learn_anytime' }),
            st('Inspecting Metadata, Methods & Fields', 'getDeclaredMethods(), getDeclaredFields(), setAccessible().', 'left', 'REFLECTION', { difficulty: 'advanced', hours: 1, badge: 'learn_anytime' }),
            st('Dynamic Object Creation & Annotations', 'Constructor.newInstance() and reading runtime annotations.', 'left', 'REFLECTION', { difficulty: 'advanced', hours: 1, badge: 'learn_anytime' }),
          ],
          'PRACTICE',
          [
            st('Build a Mini Dependency Injector', 'Scan @Inject fields and instantiate objects dynamically.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5, badge: 'learn_anytime' }),
            st('Inspect Private Fields & Invoke Methods', 'Use getDeclaredFields() and setAccessible(true) in a test.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5, badge: 'learn_anytime' }),
          ]
        ),
        tp(
          '3. Annotations & Advanced Core Concepts',
          'Built-in/custom annotations, meta-annotations, Enums, nested classes, assertions, Cloneable, and JDBC.',
          { difficulty: 'intermediate', hours: 4, badge: 'learn_anytime' },
          'ADVANCED CORE',
          [
            st('Built-in, Custom & Meta-Annotations', '@Retention, @Target, and annotation processing basics.', 'left', 'ADVANCED CORE', { difficulty: 'intermediate', hours: 1, badge: 'learn_anytime' }),
            st('Enum', 'Type-safe enumerations with fields and methods.', 'left', 'ADVANCED CORE', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
            st('Nested, Inner, Static, Anonymous & Local Classes', 'All 4 nested class types and their enclosing scopes.', 'left', 'ADVANCED CORE', { difficulty: 'intermediate', hours: 1, badge: 'learn_anytime' }),
            st('Assertions, Cloneable & Comparable Recap', 'assert checks, cloning contracts, and ordering recap.', 'left', 'ADVANCED CORE', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
            st('JDBC Fundamentals', 'DriverManager, Connection, PreparedStatement, ResultSet.', 'left', 'ADVANCED CORE', { difficulty: 'intermediate', hours: 1, badge: 'learn_anytime' }),
          ],
          'PRACTICE',
          [
            st('Custom Validation Annotations', 'Validate @NotEmpty/@Range POJO fields via reflection.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1, badge: 'learn_anytime' }),
            st('Mini JDBC CRUD with PreparedStatement', 'Connect to MySQL/PostgreSQL and execute safe parameterized SQL.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
          ]
        ),
        tp(
          '4. Problem Solving & Mini Projects',
          'Consolidate Core Java with DSA drills and end-to-end console, concurrent, and JDBC mini projects.',
          { difficulty: 'intermediate', hours: 6, badge: 'learn_anytime' },
          'PROJECTS',
          [
            st('Arrays, Strings, Collections & Streams Drills', 'Interview problems using HashMap, PriorityQueue & Streams.', 'left', 'PROJECTS', { difficulty: 'intermediate', hours: 2, badge: 'learn_anytime' }),
            st('OOP + Exceptions + File I/O Design', 'Layered package architecture with custom exceptions.', 'left', 'PROJECTS', { difficulty: 'intermediate', hours: 1, badge: 'learn_anytime' }),
          ],
          'PRACTICE',
          [
            st('CLI Banking / Library Management System', 'Combine OOP, Collections, Exceptions & NIO persistence.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1.5, badge: 'learn_anytime' }),
            st('Concurrent Task Processor + JDBC App', 'Combine ExecutorService, CompletableFuture & JDBC.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 1.5, badge: 'learn_anytime' }),
          ]
        ),
      ]),
    ],
  }),
  tpl({
    id: 'lang-python',
    category: 'Languages',
    title: 'Python',
    shortTitle: 'Python',
    description: 'Complete Python roadmap divided into 3 priority tiers covering Pythonic data structures, functions, OOP, typing, virtual environments, asyncio, testing, and packaging.',
    difficulty: 'beginner',
    tags: ['language', 'python', 'scripting', 'ai', 'backend', 'asyncio', 'pytest'],
    version: 3,
    modules: [
      mod('Tier 1 · Must Master', 'Highest priority Python core: setup & uv/venv, data types & strings, control flow, lists/tuples/dicts/sets, comprehensions, functions, exceptions, file I/O, and OOP.', [
        tp(
          '1. Python Setup, REPL & Virtual Environments',
          'CPython runtime, `uv` / `venv` virtual environments, `pip`, `pyproject.toml`, and Ruff formatting.',
          { difficulty: 'beginner', hours: 2, badge: 'recommended' },
          'SETUP',
          [
            st('CPython, REPL & Scripts', 'Running Python interactively and via `python -m` modules.', 'left', 'SETUP', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Virtual Environments (`venv` / `uv`)', 'Isolating project dependencies from global system Python.', 'left', 'SETUP', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('`pyproject.toml` & Ruff', 'Modern dependency metadata, linting, and formatting.', 'left', 'SETUP', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Create an Isolated Project with `uv` / `venv`', 'Install a package and freeze/sync dependencies cleanly.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Run `ruff check` & `ruff format`', 'Configure auto-linting and formatting in your editor.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '2. Variables, Types & Strings',
          'Dynamic strong typing, object references, `int`/`float`/`bool`/`None`, f-strings, and slicing.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'TYPES & STRINGS',
          [
            st('Dynamic & Strong Typing (`is` vs `==`)', 'Names bound to objects; identity (`is None`) vs value equality.', 'left', 'TYPES & STRINGS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Strings, Slicing & F-Strings', 'Immutable `str`, slice syntax `[start:stop:step]`, and format specs.', 'left', 'TYPES & STRINGS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Truthiness & `None` Handling', 'Empty collections, `0`, `""`, and explicit `if x is None:`.', 'left', 'TYPES & STRINGS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Format Reports with F-Strings', 'Align columns, format currencies, and debug with `f"{x=}"`.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Parse & Clean Messy Text', 'Use `strip`, `split`, `join`, and slicing.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '3. Control Flow & Pythonic Iteration',
          '`if/elif/else`, `match/case`, `for`/`while`, `enumerate`, `zip`, `any`/`all`, and `break`/`else`.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'CONTROL FLOW',
          [
            st('Conditionals & Structural `match/case`', 'Pattern matching on tuples, dicts, and class attributes.', 'left', 'CONTROL FLOW', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Pythonic Loops (`enumerate`, `zip`)', 'Avoiding `range(len(arr))` anti-patterns.', 'left', 'CONTROL FLOW', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('`any()`, `all()` & Ternary Expressions', 'Concise predicate checks over iterables.', 'left', 'CONTROL FLOW', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Refactor Index Loops to `enumerate` & `zip`', 'Pair parallel lists and track indices cleanly.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Parse Command Tuples with `match/case`', 'Dispatch CLI actions using structural pattern matching.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '4. Lists, Tuples, Dicts & Sets',
          'Mutable vs immutable sequences, unpacking (`*rest`), hashable keys, `defaultdict`, `Counter`, and `set` ops.',
          { difficulty: 'beginner', hours: 3, badge: 'recommended' },
          'DATA STRUCTURES',
          [
            st('Lists vs Tuples & Unpacking', 'Dynamic arrays vs immutable records and tuple unpacking (`a, *b = seq`).', 'left', 'DATA STRUCTURES', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Dictionaries (`get`, `setdefault`, `items`)', 'O(1) key-value lookups, merging (`|`), and hashable key rules.', 'left', 'DATA STRUCTURES', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
            st('Sets & `collections` (`Counter`, `deque`)', 'Fast membership, set algebra, frequency counting, and O(1) queues.', 'left', 'DATA STRUCTURES', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Word Frequency & Top-K with `Counter`', 'Count tokens and extract top-k entries cleanly.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Group Records with `defaultdict(list)`', 'Aggregate transactions by category without key checks.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '5. Comprehensions & Generator Expressions',
          'List, dict, and set comprehensions, conditional filtering, and lazy generator expressions.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'COMPREHENSIONS',
          [
            st('List, Dict & Set Comprehensions', 'Concise transformations and filtering without unreadable nesting.', 'left', 'COMPREHENSIONS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Generator Expressions (`(x for x in ...)`)', 'Lazy evaluation with O(1) memory in `sum()`/`any()`/`max()`.', 'left', 'COMPREHENSIONS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Readability Limits', 'When a regular `for` loop beats a 3-level nested comprehension.', 'left', 'COMPREHENSIONS', { difficulty: 'beginner', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Invert a Dictionary & Filter Matrix', 'Write clean dict and list comprehensions.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Sum a 10M-Line File Lazily', 'Use a generator expression instead of loading a list into RAM.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '6. Functions, `*args`/`**kwargs` & Scope (LEGB)',
          'Default mutable argument trap, keyword-only args, `*args`/`**kwargs`, closures, and LEGB resolution.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'FUNCTIONS',
          [
            st('Positional, Keyword & `*args`/`**kwargs`', 'Flexible APIs and enforcing keyword-only args with `*`.', 'left', 'FUNCTIONS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Mutable Default Argument Trap', 'Why `def f(x=[]):` shares state across calls vs `x=None`.', 'left', 'FUNCTIONS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('LEGB Scope & Closures', 'Local, Enclosing, Global, Built-in, `nonlocal`, and factory functions.', 'left', 'FUNCTIONS', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Fix a Mutable Default Bug', 'Replace `items=[]` with `None` and add a regression test.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Build a Configurable Rate-Limiter Closure', 'Capture state cleanly inside an enclosing function.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '7. Exceptions & Context Managers (`with`)',
          '`try/except/else/finally`, custom exceptions, EAFP vs LBYL, and `with` resource safety.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'ERRORS & WITH',
          [
            st('`try / except / else / finally` & Chaining', 'Catching specific exceptions and `raise NewErr from err`.', 'left', 'ERRORS & WITH', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('EAFP vs LBYL Idioms', 'Easier to Ask for Forgiveness than Permission in Python.', 'left', 'ERRORS & WITH', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Context Managers (`with` & `contextlib`)', 'Guaranteeing cleanup of files, locks, and DB connections.', 'left', 'ERRORS & WITH', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Write a `@contextmanager` Timer & Temp-Dir', 'Use `try/yield/finally` for deterministic cleanup.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Create Custom Domain Exceptions', 'Define an exception hierarchy for an API client.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
          ]
        ),
        tp(
          '8. Files, `pathlib`, JSON & CSV',
          'Modern `pathlib.Path` API, UTF-8 text/binary files, `json`, `csv`, and `os.environ`.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'FILES & DATA',
          [
            st('`pathlib.Path` Over `os.path`', 'Object-oriented paths (`Path.cwd() / "data" / "file.json"`), `glob`, `rglob`.', 'left', 'FILES & DATA', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('JSON & CSV Standard Library', '`json.loads`/`dumps`, `csv.DictReader`, and streaming large files.', 'left', 'FILES & DATA', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Build a Recursive File Organizer with `pathlib`', 'Group files by extension and output a JSON summary.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Transform CSV Records to Filtered JSON', 'Use `csv.DictReader` and `json.dump` with UTF-8.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
          ]
        ),
        tp(
          '9. OOP, Dataclasses & Dunder Methods',
          'Classes, `__init__`, `@dataclass(frozen=True)`, `@property`, inheritance vs composition, and magic methods.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'OOP & DATACLASSES',
          [
            st('Classes, `self` & `@property`', 'Clean attributes, computed properties, and encapsulation.', 'left', 'OOP & DATACLASSES', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('`@dataclass` & Immutability (`frozen=True`, `slots=True`)', 'Eliminating boilerplate `__init__`/`__repr__`/`__eq__`.', 'left', 'OOP & DATACLASSES', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
            st('Dunder Methods (`__str__`, `__repr__`, `__len__`, `__iter__`)', 'Integrating custom objects into Python’s data model.', 'left', 'OOP & DATACLASSES', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Model Domain Entities with Frozen Dataclasses', 'Use `field(default_factory=...)` and custom validation.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Implement a Custom `Vector` with Dunders', 'Support `+`, `==`, `len`, and `repr`.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
      ]),
      mod('Tier 2 · Should Master', 'Production Python: type hints & mypy/pyright, decorators, generators & itertools, pytest, packaging, and asyncio.', [
        tp(
          '10. Type Hints, Protocols & Pydantic',
          'Static typing (`|`, `list[str]`, `TypedDict`, `Protocol`, `Generic`), mypy/pyright, and runtime validation.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'TYPING',
          [
            st('Modern Type Annotations (3.10+)', '`int | None`, `list[str]`, `dict[str, Any]`, `Callable`, `Literal`.', 'left', 'TYPING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Structural Subtyping with `Protocol`', 'Duck typing checked statically by mypy/pyright.', 'left', 'TYPING', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Runtime Validation with Pydantic v2', 'Parsing untrusted JSON into typed models.', 'left', 'TYPING', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Type-Check a Module with `mypy --strict`', 'Add annotations and fix all type errors.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Validate API Payloads with Pydantic', 'Reject malformed inputs with clear field errors.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '11. Decorators & `functools`',
          'Higher-order functions, `@functools.wraps`, parameterized decorators, `@lru_cache`, and `partial`.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'DECORATORS',
          [
            st('How Decorators Work (`@dec`)', 'Syntactic sugar for `fn = dec(fn)` and preserving metadata with `@wraps`.', 'left', 'DECORATORS', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Parameterized Decorators', '3-level factories like `@retry(max_attempts=3)`.', 'left', 'DECORATORS', { difficulty: 'intermediate', hours: 0.5 }),
            st('`functools.lru_cache` & `partial`', 'Memoizing pure functions and fixing arguments.', 'left', 'DECORATORS', { difficulty: 'beginner', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Build a `@retry(times=3)` & `@timer` Decorator', 'Preserve `__name__` and `__doc__` with `@functools.wraps`.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Memoize Recursive DP with `@cache`', 'Compare runtime with and without `@functools.cache`.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
          ]
        ),
        tp(
          '12. Iterators, Generators & `itertools`',
          'Iterator protocol (`__iter__`, `__next__`), `yield`, `yield from`, and streaming pipelines with `itertools`.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'GENERATORS',
          [
            st('Iterator Protocol & `yield`', 'Pausing execution frame-by-frame to stream data lazily.', 'left', 'GENERATORS', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('`itertools` Power Tools', '`chain`, `islice`, `groupby`, `batched`, `product`, `combinations`.', 'left', 'GENERATORS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Build a Streaming Log-Processing Pipeline', 'Chain generator functions to filter and aggregate GB-scale logs.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Implement a Custom Paginator Iterator', 'Fetch API pages lazily on demand.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '13. Testing with `pytest`',
          'Test discovery, fixtures, `@pytest.mark.parametrize`, `monkeypatch`, mocking, and coverage.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'TESTING',
          [
            st('Fixtures & Dependency Injection', 'Reusable setup/teardown (`tmp_path`, `capsys`, yield fixtures).', 'left', 'TESTING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Parametrized Tests & Exceptions', '`@pytest.mark.parametrize` and `pytest.raises(...)`.', 'left', 'TESTING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Mocking & `monkeypatch`', 'Stubbing HTTP/env/clock without brittle over-mocking.', 'left', 'TESTING', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Write a Parametrized `pytest` Suite', 'Cover edge cases, exceptions, and `tmp_path` file ops.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Mock External API Calls in Tests', 'Use `monkeypatch` or `respx`/`responses` cleanly.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '14. Concurrency: `asyncio`, Threads & Multiprocessing',
          'The GIL (and free-threaded 3.13+ overview), `asyncio` event loop, `TaskGroup`, `ThreadPoolExecutor`, and `ProcessPoolExecutor`.',
          { difficulty: 'advanced', hours: 3.5, badge: 'recommended' },
          'CONCURRENCY',
          [
            st('I/O-Bound vs CPU-Bound & The GIL', 'Why threads/asyncio shine for I/O while multiprocessing/C-exts scale CPU.', 'left', 'CONCURRENCY', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('`asyncio` (`async`/`await`, `gather`, `TaskGroup`)', 'Cooperative multitasking, timeouts, and avoiding blocking calls in the loop.', 'left', 'CONCURRENCY', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('`concurrent.futures` Pools', '`ThreadPoolExecutor` and `ProcessPoolExecutor` `map`/`as_completed`.', 'left', 'CONCURRENCY', { difficulty: 'intermediate', hours: 1 }),
          ],
          'PRACTICE',
          [
            st('Fetch 50 URLs Concurrently with `asyncio` + `httpx`', 'Limit concurrency with `asyncio.Semaphore`.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Parallelize CPU Hashing with `ProcessPoolExecutor`', 'Compare single-process vs multi-process runtime.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '15. Modules, Packages & Publishing',
          '`__init__.py`, relative vs absolute imports, `if __name__ == "__main__":`, CLI entrypoints, and wheels.',
          { difficulty: 'beginner', hours: 2, badge: null },
          'PACKAGING',
          [
            st('`src/` Layout & Imports', 'Preventing `sys.path` import surprises and circular imports.', 'left', 'PACKAGING', { difficulty: 'beginner', hours: 0.5 }),
            st('`[project.scripts]` CLI Entrypoints', 'Installing Python packages as shell commands.', 'left', 'PACKAGING', { difficulty: 'beginner', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Structure a `src/` Package with `pyproject.toml`', 'Install it editable (`pip install -e .` / `uv sync`).', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
            st('Build a CLI with `argparse` or `typer`', 'Expose subcommands via `[project.scripts]`.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
          ]
        ),
      ]),
      mod('Tier 3 · Good to Know / Advanced', 'Python internals, performance, C-extensions, descriptors/metaclasses, and production capstone.', [
        tp(
          '16. Python Data Model, Descriptors & Metaclasses',
          'Attribute lookup (`__getattribute__`), descriptor protocol (`__get__`/`__set__`), and `__init_subclass__`.',
          { difficulty: 'advanced', hours: 2.5, badge: 'optional' },
          'METAPROGRAMMING',
          [
            st('Descriptor Protocol', 'How `@property`, methods, and ORM fields work under the hood.', 'left', 'METAPROGRAMMING', { difficulty: 'advanced', hours: 1 }),
            st('`__init_subclass__` vs Metaclasses', 'Registering plugins and validating subclasses without complex metaclasses.', 'left', 'METAPROGRAMMING', { difficulty: 'advanced', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Build a Validated Field Descriptor', 'Enforce positive numbers or non-empty strings on assignment.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5 }),
            st('Auto-Register Subclasses via `__init_subclass__`', 'Build a plugin registry dictionary automatically.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '17. Memory Management & CPython Internals',
          'Reference counting, cyclic GC, `sys.getsizeof`, `__slots__`, weakrefs, and bytecode (`dis`).',
          { difficulty: 'advanced', hours: 2.5, badge: 'optional' },
          'INTERNALS',
          [
            st('Refcounting + Generational Cycle GC', 'Immediate deallocation on 0 refs plus cycle collection.', 'left', 'INTERNALS', { difficulty: 'intermediate', hours: 0.5 }),
            st('`__slots__` & Memory Footprint', 'Eliminating per-instance `__dict__` for millions of objects.', 'left', 'INTERNALS', { difficulty: 'intermediate', hours: 0.5 }),
            st('Inspecting Bytecode with `dis`', 'Understanding `LOAD_FAST`, `LOAD_GLOBAL`, and specialization.', 'left', 'INTERNALS', { difficulty: 'advanced', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Compare Memory of 1M Objects With vs Without `__slots__`', 'Measure RSS savings cleanly.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
            st('Disassemble Functions with `dis.dis()`', 'Inspect local vs global lookup bytecode.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '18. Profiling & High-Performance Python',
          '`cProfile`, `py-spy`, `line_profiler`, NumPy vectorization, and Rust/Cython FFI (PyO3).',
          { difficulty: 'intermediate', hours: 2.5, badge: 'optional' },
          'PERFORMANCE',
          [
            st('CPU & Memory Profiling', 'Finding real bottlenecks with `cProfile` and `py-spy` flame graphs.', 'left', 'PERFORMANCE', { difficulty: 'intermediate', hours: 0.5 }),
            st('Vectorization & Native Extensions', 'Moving tight numeric loops to NumPy or PyO3/Cython.', 'left', 'PERFORMANCE', { difficulty: 'intermediate', hours: 1 }),
          ],
          'PRACTICE',
          [
            st('Profile & Optimize a Slow Script 10x', 'Replace quadratic list lookups and Python loops.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
            st('Benchmark Python Loop vs NumPy Array Ops', 'Measure 10M-element math speedup.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
          ]
        ),
        tp(
          '19. Web APIs & Automation Ecosystem',
          'FastAPI / Flask / Django overview, SQLAlchemy/SQLModel, `httpx`, and structured logging.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'ECOSYSTEM',
          [
            st('FastAPI & Pydantic API Design', 'Typed endpoints, dependency injection, and OpenAPI docs.', 'left', 'ECOSYSTEM', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Database Access & Migrations', 'SQLAlchemy 2.0 async/sync sessions and Alembic migrations.', 'left', 'ECOSYSTEM', { difficulty: 'intermediate', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Build a Typed FastAPI CRUD Service', 'Include Pydantic validation, `pytest` `TestClient`, and Ruff.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          ]
        ),
        tp(
          '20. Python Production Capstone',
          'Ship a typed, tested, packaged Python CLI or async FastAPI service with CI checks.',
          { difficulty: 'intermediate', hours: 4, badge: 'recommended' },
          'CAPSTONE',
          [
            st('Project Layout, Typing & Linting', '`src/` layout, `pyproject.toml`, `ruff`, and `mypy --strict`.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Tests, Error Handling & Docs', 'Full `pytest` coverage and clear usage README.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Ship an Async Web Scraper or FastAPI Microservice', 'Combine `asyncio`, Pydantic, `pytest`, and clean CLI/API.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1.5, badge: 'recommended' }),
            st('Add GitHub Actions CI for Ruff + Mypy + Pytest', 'Automate all quality gates on push.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
          ]
        ),
      ]),
    ],
  }),
  tpl({
    id: 'lang-javascript',
    category: 'Languages',
    title: 'JavaScript',
    shortTitle: 'JavaScript',
    description: 'Complete Modern JavaScript (ES6+) roadmap divided into 3 priority tiers covering scope & closures, `this`, prototypes, event loop, async/await, DOM, and Node/tooling.',
    difficulty: 'beginner',
    tags: ['language', 'javascript', 'web', 'js', 'async', 'dom', 'event-loop'],
    version: 3,
    modules: [
      mod('Tier 1 · Must Master', 'Highest priority JS core: execution & types, coercion, functions & closures, arrays & objects, destructuring/spread, `this` & classes, DOM, and Promises/async-await.', [
        tp(
          '1. Runtime, Variables & Data Types',
          'Browser vs Node runtimes, `let`/`const` vs `var`, 7 primitives + objects, `typeof`, and strict equality (`===`).',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'FUNDAMENTALS',
          [
            st('`const`, `let` & `var` (TDZ)', 'Block scoping vs function scoping and Temporal Dead Zone.', 'left', 'FUNDAMENTALS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('7 Primitives & Reference Objects', '`string`, `number`, `bigint`, `boolean`, `undefined`, `null`, `symbol`.', 'left', 'FUNDAMENTALS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('`===` vs `==` & Type Coercion', 'Avoiding implicit coercion traps and `NaN` (`Number.isNaN`).', 'left', 'FUNDAMENTALS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Spot Coercion & TDZ Edge Cases', 'Predict outputs of tricky `==`, `+`, and `typeof null` expressions.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Use Template Literals & Optional Chaining (`?.`)', 'Safely read nested properties with `??` nullish coalescing.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '2. Control Flow, Loops & Error Handling',
          'Truthiness, short-circuiting (`&&`, `||`, `??`), `for..of` vs `for..in`, and `try/catch/finally`.',
          { difficulty: 'beginner', hours: 2, badge: 'recommended' },
          'CONTROL FLOW',
          [
            st('Falsy Values & Nullish Coalescing (`??`)', 'Why `0 ?? 10` is `0` while `0 || 10` is `10`.', 'left', 'CONTROL FLOW', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('`for..of` vs `for..in`', 'Iterating values of iterables vs enumerable keys of objects.', 'left', 'CONTROL FLOW', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('`Error` Objects & `try/catch/finally`', 'Throwing `new Error(...)` and preserving `cause`.', 'left', 'CONTROL FLOW', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Fix `||` Default Bug on `0` and `""`', 'Replace `||` with `??` in config parsing.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Wrap JSON.parse in Safe Error Helper', 'Return structured parse errors without crashing.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
          ]
        ),
        tp(
          '3. Functions, Hoisting & Closures',
          'Declarations vs expressions vs arrow functions, lexical scope, hoisting, and closures.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'FUNCTIONS & CLOSURES',
          [
            st('Function Forms & Arrow Functions', 'Implicit return, no own `this`/`arguments`, and default parameters.', 'left', 'FUNCTIONS & CLOSURES', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Hoisting & Execution Context', 'Why function declarations hoist while `let`/`const` hit TDZ.', 'left', 'FUNCTIONS & CLOSURES', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Closures & Lexical Environments', 'Functions remembering outer variables after the outer call returns.', 'left', 'FUNCTIONS & CLOSURES', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Implement `once(fn)` & `memoize(fn)`', 'Use closures to cache or guard function calls.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Fix Classic `var` Loop Closure Bug', 'Understand why `let` creates a fresh binding per iteration.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '4. Arrays & Higher-Order Methods',
          '`map`, `filter`, `reduce`, `find`, `some`, `every`, `flatMap`, and immutable updates (`toSorted`).',
          { difficulty: 'beginner', hours: 3, badge: 'recommended' },
          'ARRAYS',
          [
            st('`map`, `filter`, `reduce`, `find`', 'Transforming, filtering, and aggregating arrays declaratively.', 'left', 'ARRAYS', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
            st('Immutability (`toSorted`, `toReversed`, Spread)', 'Avoiding accidental in-place mutation of React/shared state.', 'left', 'ARRAYS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('`Set` & `Map` Built-Ins', 'O(1) deduplication and non-string key maps.', 'left', 'ARRAYS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Group & Aggregate Orders with `reduce` / `Object.groupBy`', 'Compute totals by category cleanly.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Deduplicate Array of Objects by ID', 'Use `Map` in O(n) time.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '5. Objects, Destructuring & Spread/Rest',
          'Object literals, computed keys, destructuring with defaults/renaming, shallow vs `structuredClone`.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'OBJECTS',
          [
            st('Object Destructuring & Rest/Spread', 'Extracting nested fields, renaming, and immutable shallow copies.', 'left', 'OBJECTS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('`Object.keys` / `values` / `entries`', 'Iterating and transforming objects cleanly with `Object.fromEntries`.', 'left', 'OBJECTS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Shallow Copy vs `structuredClone()`', 'Avoiding shared nested-object mutation bugs.', 'left', 'OBJECTS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Merge Nested Configs Immutably', 'Update nested fields without mutating the original object.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Transform Object Values with `entries` + `fromEntries`', 'Filter and map dictionary entries cleanly.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
          ]
        ),
        tp(
          '6. `this`, Prototypes & ES6 Classes',
          '4 rules of `this` binding, `call`/`apply`/`bind`, prototype chain, and `class`/`extends`/`super`.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'THIS & PROTOTYPES',
          [
            st('How `this` Is Bound at Call Time', 'Implicit, explicit (`call`/`apply`/`bind`), `new`, and arrow lexical `this`.', 'left', 'THIS & PROTOTYPES', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Prototype Chain & `__proto__`', 'Property lookup delegation along `Object.getPrototypeOf`.', 'left', 'THIS & PROTOTYPES', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('ES6 Classes & Private Fields (`#field`)', 'Clean syntax over prototypes, `static`, and `#private` encapsulation.', 'left', 'THIS & PROTOTYPES', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Fix Detached Method `this` Loss', 'Preserve `this` with `.bind()` or wrapper arrow functions.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Trace Property Lookup on a Prototype Chain', 'Verify `hasOwn` vs inherited properties.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '7. Promises & `async` / `await`',
          'Promise states, chaining, `Promise.all` / `allSettled` / `race` / `any`, `async`/`await`, and `try/catch`.',
          { difficulty: 'intermediate', hours: 3.5, badge: 'recommended' },
          'ASYNC JS',
          [
            st('Promise States & Chaining', 'Pending, fulfilled, rejected, `.then`/`.catch`/`.finally`.', 'left', 'ASYNC JS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('`async` / `await` & Sequential vs Parallel', 'Avoiding accidental sequential `await` waterfalls with `Promise.all`.', 'left', 'ASYNC JS', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Promise Combinators (`all`, `allSettled`, `race`, `any`)', 'Fail-fast vs partial-success handling and timeouts.', 'left', 'ASYNC JS', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Implement `retryWithBackoff(fn, retries)`', 'Retry failed async calls with exponential backoff.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Parallelize Independent `fetch` Calls', 'Convert sequential awaits to `Promise.allSettled`.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '8. DOM Manipulation, Events & Fetch API',
          '`querySelector`, creating/updating nodes safely (`textContent`), event bubbling/delegation, and `fetch` + `AbortController`.',
          { difficulty: 'beginner', hours: 3, badge: 'recommended' },
          'DOM & WEB APIS',
          [
            st('Querying & Updating the DOM Safely', '`textContent` vs `innerHTML` (XSS risk), `classList`, `dataset`.', 'left', 'DOM & WEB APIS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Event Bubbling, Capturing & Delegation', 'Handling dynamic lists with a single parent listener.', 'left', 'DOM & WEB APIS', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('`fetch` API & `AbortController`', 'Checking `res.ok` (fetch does not reject on 404/500!) and canceling requests.', 'left', 'DOM & WEB APIS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Build a Live Search Input with Debounce + Abort', 'Cancel stale `fetch` requests when the user types.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Implement Event Delegation on a Todo List', 'Handle toggle/delete clicks on the `<ul>` container.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
      ]),
      mod('Tier 2 · Should Master', 'Deep JS & ecosystem: Event Loop & microtasks, ES Modules, testing (Vitest), storage/CORS, and debouncing/throttling.', [
        tp(
          '9. The Event Loop, Microtasks & Macrotasks',
          'Call stack, Web APIs, task queue (`setTimeout`), microtask queue (`Promise.then`), and render frames.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'EVENT LOOP',
          [
            st('Call Stack, Heap & Web APIs', 'Single-threaded JS execution with non-blocking host I/O.', 'left', 'EVENT LOOP', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Microtasks vs Macrotasks', 'Why `Promise.then` and `queueMicrotask` run before `setTimeout(fn, 0)`.', 'left', 'EVENT LOOP', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Starving the Main Thread', 'Why tight loops freeze UI rendering and how to chunk/offload.', 'left', 'EVENT LOOP', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Predict Execution Order of 8 Mixed Async Snippets', 'Trace sync, microtask, and timer queues.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Yield Long Work with `requestAnimationFrame` / Chunking', 'Keep 60fps UI responsive during heavy processing.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '10. ES Modules (ESM) & Package Ecosystem',
          '`import`/`export`, named vs default exports, dynamic `import()`, CommonJS interop, and `package.json`.',
          { difficulty: 'beginner', hours: 2, badge: 'recommended' },
          'MODULES',
          [
            st('Named vs Default Exports', 'Tree-shaking benefits of named exports and barrel-file pitfalls.', 'left', 'MODULES', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('ESM vs CommonJS (`require`)', 'Static async ESM graphs vs synchronous CJS.', 'left', 'MODULES', { difficulty: 'intermediate', hours: 0.5 }),
            st('Dynamic `import()` & Code Splitting', 'Lazy-loading heavy modules on demand.', 'left', 'MODULES', { difficulty: 'intermediate', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Split a Browser App into ES Modules', 'Use `<script type="module">` or Vite.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Lazy-Load a Feature with Dynamic `import()`', 'Load a chart/markdown module only when clicked.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '11. Debounce, Throttle & Async Patterns',
          'Implementing `debounce` and `throttle` from scratch, `Promise` concurrency limits, and `AsyncIterator`.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'UTILITY PATTERNS',
          [
            st('Debounce vs Throttle', 'Waiting for pause (search) vs capping rate (scroll/resize).', 'left', 'UTILITY PATTERNS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Concurrency Pool (`p-limit` Pattern)', 'Running at most N async tasks concurrently.', 'left', 'UTILITY PATTERNS', { difficulty: 'intermediate', hours: 1 }),
          ],
          'PRACTICE',
          [
            st('Implement `debounce` and `throttle`', 'Preserve `this`, arguments, and cancelation.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Build an Async Concurrency Limiter', 'Process 100 URLs with max 5 in-flight requests.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '12. Browser Storage, Cookies & Security Basics',
          '`localStorage`, `sessionStorage`, `IndexedDB`, `HttpOnly` cookies, XSS, and CSRF awareness.',
          { difficulty: 'intermediate', hours: 2.5, badge: null },
          'STORAGE & SECURITY',
          [
            st('`localStorage` vs `sessionStorage` vs `IndexedDB`', 'Size limits, synchronous blocking vs async structured storage.', 'left', 'STORAGE & SECURITY', { difficulty: 'beginner', hours: 0.5 }),
            st('XSS & Token Storage', 'Why `HttpOnly` cookies protect auth tokens from XSS.', 'left', 'STORAGE & SECURITY', { difficulty: 'intermediate', hours: 0.5 }),
            st('CORS Preflight & Credentials', 'Understanding browser same-origin enforcement.', 'left', 'STORAGE & SECURITY', { difficulty: 'intermediate', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Build a Safe `localStorage` JSON Wrapper', 'Handle quota errors and corrupt JSON gracefully.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
            st('Audit a Snippet for DOM XSS', 'Replace unsafe `innerHTML` with `createElement` + `textContent`.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '13. Testing with Vitest / Jest',
          'Unit tests, fake timers (`vi.useFakeTimers`), mocking `fetch`, and DOM testing with Testing Library.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'TESTING',
          [
            st('Assertions, Describe/It & Fake Timers', 'Testing `debounce`, retries, and timeouts deterministically.', 'left', 'TESTING', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Mocking Network & Modules', 'Testing async UI states (loading, success, error).', 'left', 'TESTING', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Test `debounce` & `retryWithBackoff` with Fake Timers', 'Advance virtual clock without real waiting.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Write Unit Tests for Pure Data Helpers', 'Achieve clean coverage on edge cases.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
          ]
        ),
        tp(
          '14. Node.js Core & CLI Scripting',
          '`fs/promises`, `path`, `process.env`, streams, and writing fast Node automation scripts.',
          { difficulty: 'intermediate', hours: 2.5, badge: null },
          'NODE.JS',
          [
            st('`node:fs/promises` & `node:path`', 'Reading/writing files and resolving paths portably.', 'left', 'NODE.JS', { difficulty: 'beginner', hours: 0.5 }),
            st('Node Streams & `pipeline`', 'Streaming large files without buffering in memory.', 'left', 'NODE.JS', { difficulty: 'intermediate', hours: 1 }),
          ],
          'PRACTICE',
          [
            st('Write a Node File-Watcher or JSON Transformer CLI', 'Use native `node:fs` and `process.argv`.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
            st('Stream-Process a Large CSV with `readline`', 'Count rows with constant memory usage.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
      ]),
      mod('Tier 3 · Good to Know / Advanced', 'Senior JS mastery: memory leaks & GC, Proxies & Reflect, Iterators/Generators, Web Workers, and capstone.', [
        tp(
          '15. Memory Management, GC & Leak Hunting',
          'Mark-and-sweep GC, detached DOM nodes, forgotten timers/listeners, `WeakMap`/`WeakSet`, and DevTools Heap Snapshots.',
          { difficulty: 'advanced', hours: 2.5, badge: 'optional' },
          'MEMORY & GC',
          [
            st('Common JS Memory Leaks', 'Forgotten `setInterval`, unremoved event listeners, and closure captures.', 'left', 'MEMORY & GC', { difficulty: 'intermediate', hours: 1 }),
            st('`WeakMap`, `WeakSet` & `WeakRef`', 'Associating metadata with objects without preventing garbage collection.', 'left', 'MEMORY & GC', { difficulty: 'advanced', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Find a Detached DOM Leak in Chrome DevTools', 'Compare two Heap Snapshots to locate retained nodes.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5 }),
            st('Use `WeakMap` for Private Object Caching', 'Cache computed results keyed by object reference.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '16. Iterators, Generators & Async Iterators',
          '`Symbol.iterator`, `function*`, `yield`, and `for await...of` for paginated/streaming APIs.',
          { difficulty: 'intermediate', hours: 2, badge: 'optional' },
          'ITERATORS',
          [
            st('Custom Iterables (`[Symbol.iterator]`)', 'Making any object work with `for..of` and spread `[...obj]`.', 'left', 'ITERATORS', { difficulty: 'intermediate', hours: 0.5 }),
            st('Async Generators (`async function*`)', 'Streaming paginated APIs or SSE chunks with `for await...of`.', 'left', 'ITERATORS', { difficulty: 'advanced', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Build a Paginated API `async function*` Fetcher', 'Yield pages lazily until `nextCursor` is null.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
            st('Implement a `range(start, end)` Generator', 'Generate lazy numeric ranges.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
          ]
        ),
        tp(
          '17. Proxy, Reflect & Metaprogramming',
          'Intercepting property get/set/has with `Proxy`, `Reflect` forwarding, and reactive state intuition.',
          { difficulty: 'advanced', hours: 2, badge: 'optional' },
          'PROXY & REFLECT',
          [
            st('`Proxy` Traps (`get`, `set`, `has`)', 'How Vue 3 reactivity and validation proxies work.', 'left', 'PROXY & REFLECT', { difficulty: 'advanced', hours: 1 }),
            st('`Reflect` API', 'Safely forwarding default trap behavior with proper `receiver`.', 'left', 'PROXY & REFLECT', { difficulty: 'advanced', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Build a Mini Reactive Observable with `Proxy`', 'Notify subscribers whenever any nested property mutates.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5 }),
          ]
        ),
        tp(
          '18. Web Workers & Off-Main-Thread Compute',
          'Dedicated Web Workers, `postMessage` structured clone, Transferable `ArrayBuffer`s, and Comlink.',
          { difficulty: 'intermediate', hours: 2, badge: 'optional' },
          'WEB WORKERS',
          [
            st('Web Worker Message Passing', 'Running heavy parsing/image/crypto work without freezing UI.', 'left', 'WEB WORKERS', { difficulty: 'intermediate', hours: 0.5 }),
            st('Transferable Objects (`ArrayBuffer`)', 'Zero-copy ownership transfer between main thread and worker.', 'left', 'WEB WORKERS', { difficulty: 'advanced', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Offload Heavy Prime Search or CSV Parse to a Worker', 'Keep a CSS animation smooth at 60fps while computing.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1 }),
          ]
        ),
        tp(
          '19. V8 Engine & Performance Intuition',
          'Hidden classes (shapes), inline caches, monomorphic functions, and profiling with DevTools Performance.',
          { difficulty: 'advanced', hours: 2, badge: 'optional' },
          'ENGINE & PERF',
          [
            st('Hidden Classes (Shapes) & Inline Caches', 'Initializing all object properties in consistent order in constructors.', 'left', 'ENGINE & PERF', { difficulty: 'advanced', hours: 0.5 }),
            st('Chrome DevTools Flame Charts', 'Recording and diagnosing long tasks (>50ms) and layout thrashing.', 'left', 'ENGINE & PERF', { difficulty: 'intermediate', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Profile a Slow Render in DevTools Performance Tab', 'Eliminate forced synchronous layouts and long tasks.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
            st('Benchmark Consistent vs Dynamic Object Shapes', 'Measure property-access speed in tight loops.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '20. Modern JavaScript Capstone',
          'Build a tested, modular JS web app or async utility library with ESM, Vitest, debounce/abort, and clean DOM/API handling.',
          { difficulty: 'intermediate', hours: 4, badge: 'recommended' },
          'CAPSTONE',
          [
            st('Clean Modular Architecture', 'Separating state, API client, and DOM rendering with ES Modules.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Resilient Async & Error States', 'Loading spinners, AbortController cancellation, retries, and tests.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Build a Live Search & Bookmarking Web App', 'Integrate real API, debounce + abort, localStorage, and Vitest tests.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1.5, badge: 'recommended' }),
            st('Audit Lighthouse & Console Zero-Errors', 'Verify accessibility, keyboard nav, and clean bundle.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
          ]
        ),
      ]),
    ],
  }),
  tpl({
    id: 'lang-typescript',
    category: 'Languages',
    title: 'TypeScript',
    shortTitle: 'TypeScript',
    description: 'Complete TypeScript roadmap divided into 3 priority tiers covering structural typing, narrowing, discriminated unions, generics, utility/mapped types, and Zod validation.',
    difficulty: 'intermediate',
    tags: ['language', 'typescript', 'web', 'ts', 'types', 'generics', 'zod'],
    version: 3,
    modules: [
      mod('Tier 1 · Must Master', 'Highest priority TypeScript core: tsconfig strict mode, primitives & inference, interfaces vs types, unions & narrowing, discriminated unions, functions, and generics.', [
        tp(
          '1. Compiler Setup & `tsconfig.json` Strict Mode',
          'How `tsc` type-checks and erases types, `strict: true`, `noUncheckedIndexedAccess`, and bundler/ESM settings.',
          { difficulty: 'beginner', hours: 2, badge: 'recommended' },
          'SETUP',
          [
            st('Type Erasure & Structural Typing', 'Zero runtime overhead; compatibility by shape rather than nominal name.', 'left', 'SETUP', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('`strict: true` & Compiler Flags', '`strictNullChecks`, `noImplicitAny`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`.', 'left', 'SETUP', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('`moduleResolution` & `isolatedModules`', 'Modern `bundler`/`nodenext` resolution for Vite, Next.js, and Node.', 'left', 'SETUP', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Configure a Strict `tsconfig.json`', 'Enable `strict` and `noUncheckedIndexedAccess` and fix resulting errors.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Run `tsc --noEmit` in CI', 'Separate fast bundling (Vite/esbuild) from full type checking.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '2. Primitives, Inference, `unknown`, `never` & `any`',
          'Type inference, avoiding `any`, safely handling `unknown`, `void` vs `never`, and `as const`.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'CORE TYPES',
          [
            st('Inference vs Explicit Annotations', 'Annotating function boundaries while letting local variables infer.', 'left', 'CORE TYPES', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('`unknown` vs `any`', 'Why `unknown` forces narrowing before use while `any` disables checks.', 'left', 'CORE TYPES', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('`never` & `void`', 'Unreachable code, exhaustive checks, and functions that throw/loop.', 'left', 'CORE TYPES', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Literal Types, `as const` & `satisfies`', 'Preserving narrow literal types while validating against a schema.', 'left', 'CORE TYPES', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Eliminate `any` in a JSON Handler', 'Replace `any` with `unknown` + narrowing.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Use `as const satisfies` for Config Maps', 'Preserve literal keys while checking value shapes.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '3. Objects, `interface` vs `type` & Readonly',
          'Object shapes, optional/readonly properties, index signatures, `Record`, and `interface` vs `type` tradeoffs.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'OBJECTS & INTERFACES',
          [
            st('`interface` vs `type` Alias', 'Declaration merging and `extends` vs unions, intersections, and tuples.', 'left', 'OBJECTS & INTERFACES', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('`readonly`, `ReadonlyArray<T>` & Tuples', 'Preventing accidental mutation at compile time.', 'left', 'OBJECTS & INTERFACES', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Index Signatures & `Record<K, V>`', 'Typing dynamic dictionaries safely with `undefined` awareness.', 'left', 'OBJECTS & INTERFACES', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Model Immutable App State', 'Mark nested arrays and objects `readonly` cleanly.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Replace Loose `object` with `Record` & Interfaces', 'Catch missing keys at compile time.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
          ]
        ),
        tp(
          '4. Union Types, Intersections & Type Narrowing',
          '`typeof`, `in`, `instanceof`, truthiness, control-flow analysis, and custom type predicates (`x is T`).',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'NARROWING',
          [
            st('Union (`|`) & Intersection (`&`) Types', 'Combining types cleanly without impossible `never` intersections.', 'left', 'NARROWING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Built-In Narrowing (`typeof`, `in`, `instanceof`)', 'How TypeScript narrows unions through `if`/`switch` control flow.', 'left', 'NARROWING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('User-Defined Type Guards (`val is T`)', 'Writing reusable narrowing predicates and `asserts val is T`.', 'left', 'NARROWING', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Write a Type Guard for API Error Shapes', 'Narrow `unknown` caught errors with `isApiError(err)`.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Filter Nulls Safely with Type Predicate', 'Narrow `(User | null)[]` to `User[]`.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '5. Discriminated Unions & Exhaustiveness',
          'Modeling state machines and API responses with literal `kind`/`status` tags and `never` exhaustiveness.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'DISCRIMINATED UNIONS',
          [
            st('Tagged Unions Over Optional Bags', 'Replacing `{ loading?: boolean; data?: T; error?: string }` with explicit states.', 'left', 'DISCRIMINATED UNIONS', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Exhaustive `switch` with `never`', 'Forcing compile errors whenever a new union variant is added.', 'left', 'DISCRIMINATED UNIONS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Model Async Request State as Discriminated Union', 'Create `Idle | Loading | Success<T> | Failure` states.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Add `assertNever(x: never)` Helper', 'Verify compile-time failure when adding a new event variant.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '6. Functions, Overloads & Async Types',
          'Function type expressions, optional/default params, overloads, `Promise<T>`, and `Awaited<T>`.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'FUNCTIONS',
          [
            st('Function Signatures & Callbacks', 'Parameter/return typing and why union params are contravariant.', 'left', 'FUNCTIONS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Function Overloads vs Union Return Types', 'When overloads clarify input-to-output type relationships.', 'left', 'FUNCTIONS', { difficulty: 'intermediate', hours: 0.5 }),
            st('`Promise<T>` & `Awaited<T>`', 'Typing `async` functions and unwrapping nested promises.', 'left', 'FUNCTIONS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Type a Generic `fetchJson<T>(url)` Wrapper', 'Return `Promise<T>` with proper `RequestInit` options.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Replace Unnecessary Overloads with Generics', 'Simplify over-verbose overload signatures.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '7. Generics & Constraints (`extends`, `keyof`)',
          'Generic functions/interfaces/classes, `T extends U`, `keyof T`, default type params, and `infer` intuition.',
          { difficulty: 'intermediate', hours: 3.5, badge: 'recommended' },
          'GENERICS',
          [
            st('Generic Functions & Data Structures', 'Preserving caller types through containers and helpers.', 'left', 'GENERICS', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Generic Constraints (`<T extends ...>`)', 'Requiring properties like `{ id: string }` or `keyof T`.', 'left', 'GENERICS', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Indexed Access (`T[K]`) & `keyof`', 'Type-safe property getters `getProp<T, K extends keyof T>(obj: T, key: K)`.', 'left', 'GENERICS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Implement Type-Safe `pick(obj, keys)` & `groupBy`', 'Return exact narrowed object/record types.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Build a Generic `Result<T, E>` Type', 'Model typed success/error returns without throwing.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
      ]),
      mod('Tier 2 · Should Master', 'Advanced type-level programming & runtime safety: utility types, mapped/conditional types, template literals, Zod validation, and React/Node TS.', [
        tp(
          '8. Built-In Utility Types',
          '`Partial`, `Required`, `Readonly`, `Pick`, `Omit`, `Record`, `Exclude`, `Extract`, `ReturnType`, `Parameters`.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'UTILITY TYPES',
          [
            st('Object Transformers (`Pick`, `Omit`, `Partial`, `Required`)', 'Deriving Create/Update DTOs from a single domain entity.', 'left', 'UTILITY TYPES', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Union Filters (`Exclude`, `Extract`, `NonNullable`)', 'Manipulating union members cleanly.', 'left', 'UTILITY TYPES', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Function Introspection (`ReturnType`, `Parameters`)', 'Deriving types from existing library functions.', 'left', 'UTILITY TYPES', { difficulty: 'intermediate', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Derive `CreateUserInput` & `PatchUserInput`', 'Use `Omit` and `Partial` from a single `User` source of truth.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Extract Action Payloads with `Extract`', 'Pull specific variants from a union type.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '9. Mapped Types & Key Remapping',
          '`{ [K in keyof T]: ... }`, modifiers (`+readonly`, `-?`), and `as` key remapping.',
          { difficulty: 'advanced', hours: 2.5, badge: 'recommended' },
          'MAPPED TYPES',
          [
            st('Mapped Type Syntax', 'Transforming every property of an object type uniformly.', 'left', 'MAPPED TYPES', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Key Remapping (`as`) & Filtering', 'Renaming keys (`get${Capitalize<K>}`) or dropping keys via `never`.', 'left', 'MAPPED TYPES', { difficulty: 'advanced', hours: 1 }),
          ],
          'PRACTICE',
          [
            st('Implement Your Own `MyPick` & `MyReadonly`', 'Rebuild standard utility types from scratch.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Create a `Getters<T>` Mapped Type', 'Transform `{ name: string }` into `{ getName: () => string }`.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5 }),
          ]
        ),
        tp(
          '10. Conditional Types & `infer`',
          '`T extends U ? X : Y`, distributive conditional types over unions, and pattern matching with `infer`.',
          { difficulty: 'advanced', hours: 3, badge: 'recommended' },
          'CONDITIONAL TYPES',
          [
            st('Conditional Types & Distributivity', 'How `T extends U ? A : B` distributes over naked union type params.', 'left', 'CONDITIONAL TYPES', { difficulty: 'advanced', hours: 1, badge: 'recommended' }),
            st('Extracting Inner Types with `infer`', 'Pulling element types from arrays/promises/functions.', 'left', 'CONDITIONAL TYPES', { difficulty: 'advanced', hours: 1, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Implement `UnpackPromise<T>` & `ElementType<T>`', 'Use `infer` to unwrap nested types.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5, badge: 'recommended' }),
            st('Build `DeepReadonly<T>`', 'Recursively apply `readonly` to nested objects and arrays.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5 }),
          ]
        ),
        tp(
          '11. Template Literal Types',
          'String pattern types (`/${string}`, `on${Capitalize<Event>}`), `Uppercase`/`Lowercase`, and typed route/event keys.',
          { difficulty: 'intermediate', hours: 2, badge: null },
          'TEMPLATE LITERALS',
          [
            st('String Union Combinations', 'Generating typed CSS units, event names, and API routes.', 'left', 'TEMPLATE LITERALS', { difficulty: 'intermediate', hours: 0.5 }),
            st('Pattern Matching Strings with `infer`', 'Extracting route params (`:id`) at the type level.', 'left', 'TEMPLATE LITERALS', { difficulty: 'advanced', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Type an Event Emitter `on(event, cb)`', 'Derive `"userCreated" -> "onUserCreated"` keys automatically.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
            st('Validate API Path Prefixes at Compile Time', 'Require `/api/${string}` on client helper.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
          ]
        ),
        tp(
          '12. Runtime Validation with Zod / Valibot',
          'Bridging compile-time types and untrusted runtime JSON (`z.infer`), parsing APIs, and `env` validation.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'RUNTIME VALIDATION',
          [
            st('Why TS Types Disappear at Runtime', 'Validating API responses, forms, and `process.env` at boundaries.', 'left', 'RUNTIME VALIDATION', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Zod Schemas & `z.infer<typeof Schema>`', 'Single source of truth for both runtime parsing and static types.', 'left', 'RUNTIME VALIDATION', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Validate `process.env` on Startup with Zod', 'Fail fast with clear missing-variable errors.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Parse & Type an External REST Response', 'Combine `fetch` + `Schema.safeParse`.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '13. Declaration Files (`.d.ts`) & Module Augmentation',
          'Writing `.d.ts` ambient declarations, `@types/*`, and augmenting Express/Window/library modules.',
          { difficulty: 'intermediate', hours: 2, badge: null },
          'DECLARATIONS',
          [
            st('Anatomy of `.d.ts` Files', '`declare module`, `declare global`, and shipping types for npm packages.', 'left', 'DECLARATIONS', { difficulty: 'intermediate', hours: 0.5 }),
            st('Module Augmentation', 'Adding `userId` to `Express.Request` or custom theme fields.', 'left', 'DECLARATIONS', { difficulty: 'intermediate', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Write a `.d.ts` File for an Untyped JS Module', 'Type an existing JS utility without rewriting it.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
            st('Augment `Window` or `Request` Cleanly', 'Add typed custom properties without `as any`.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '14. TypeScript in React & Full-Stack Apps',
          'Typing props, `useState`/`useRef`, generic components, event handlers, and end-to-end API type sharing.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'FULL-STACK TS',
          [
            st('Typing React Props, Events & Refs', '`React.ComponentProps`, `useRef<HTMLInputElement>(null)`, and children.', 'left', 'FULL-STACK TS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Generic Components & Polymorphic Props', 'Building reusable `<Table<T> rows={...} />` components.', 'left', 'FULL-STACK TS', { difficulty: 'intermediate', hours: 1 }),
          ],
          'PRACTICE',
          [
            st('Build a Generic Typed `<Select<T>>` Component', 'Preserve item value type in `onChange`.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Share Monorepo Types Between API & Client', 'Eliminate duplicated DTO interfaces.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
      ]),
      mod('Tier 3 · Good to Know / Advanced', 'Mastery & tooling: type-level testing, variance annotations, branded types, JS-to-TS migration, and capstone.', [
        tp(
          '15. Branded (Nominal) Types',
          'Simulating nominal typing in TS (`UserId`, `OrderId`, `Cents`) to prevent mixing same-primitive IDs.',
          { difficulty: 'intermediate', hours: 1.5, badge: 'optional' },
          'BRANDED TYPES',
          [
            st('Structural Collision Problem', 'Why `getUser(orderId)` compiles when both are `string`.', 'left', 'BRANDED TYPES', { difficulty: 'beginner', hours: 0.5 }),
            st('Unique Symbol Brand Pattern', 'Zero-runtime-cost `Brand<string, "UserId">` wrappers.', 'left', 'BRANDED TYPES', { difficulty: 'intermediate', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Brand `UserId` and `PostId` Types', 'Verify compile error when swapping them in function calls.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '16. Variance (`in` / `out`), Covariance & Contravariance',
          'Why `Dog[]` vs `Animal[]`, `strictFunctionTypes`, and explicit `in`/`out` generic annotations.',
          { difficulty: 'advanced', hours: 2, badge: 'optional' },
          'VARIANCE',
          [
            st('Covariance (`out`) vs Contravariance (`in`)', 'Producer return types vs consumer parameter types.', 'left', 'VARIANCE', { difficulty: 'advanced', hours: 1 }),
            st('`in` / `out` Annotations (TS 4.7+)', 'Speeding up type checking and catching accidental variance flips.', 'left', 'VARIANCE', { difficulty: 'advanced', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Annotate `Producer<out T>` & `Consumer<in T>`', 'Test assignability across base and derived types.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5 }),
          ]
        ),
        tp(
          '17. Testing Types (`expectTypeOf`) & Compiler Perf',
          'Unit-testing complex generic types with Vitest `expectTypeOf` and diagnosing slow `tsc` builds.',
          { difficulty: 'intermediate', hours: 2, badge: 'optional' },
          'TYPE TESTING',
          [
            st('Type-Level Unit Tests', 'Asserting inferred types with `expectTypeOf` / `tsd`.', 'left', 'TYPE TESTING', { difficulty: 'intermediate', hours: 0.5 }),
            st('`tsc --generateTrace` & Project References', 'Finding expensive union/conditional types and speeding up monorepos.', 'left', 'TYPE TESTING', { difficulty: 'advanced', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Write 5 `expectTypeOf` Tests for Utility Types', 'Verify positive and `@ts-expect-error` negative cases.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
            st('Profile `tsc` with `--diagnostics`', 'Measure check time and memory.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
          ]
        ),
        tp(
          '18. Migrating Large JS Codebases to Strict TS',
          'Incremental `allowJs`/`checkJs`, `// @ts-expect-error` over `@ts-ignore`, and ratcheting strictness.',
          { difficulty: 'intermediate', hours: 2, badge: 'optional' },
          'MIGRATION',
          [
            st('Incremental Migration Strategy', 'Leaf-first typing, `checkJs`, and strictness ratchets.', 'left', 'MIGRATION', { difficulty: 'intermediate', hours: 0.5 }),
            st('`@ts-expect-error` vs `@ts-ignore`', 'Automatically catching dead suppressions once types are fixed.', 'left', 'MIGRATION', { difficulty: 'beginner', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Migrate a 5-File JS Module to Strict TS', 'Start with `allowJs`, add `.ts`, and remove all `any`.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1 }),
          ]
        ),
        tp(
          '19. Decorators & Metadata (TC39 Stage 3)',
          'Standard ES decorators in TS 5+ vs legacy `experimentalDecorators` used in NestJS/TypeORM.',
          { difficulty: 'intermediate', hours: 1.5, badge: 'optional' },
          'DECORATORS',
          [
            st('Standard TS 5+ Decorators', 'Method, accessor, and class decorators without `experimentalDecorators`.', 'left', 'DECORATORS', { difficulty: 'intermediate', hours: 0.5 }),
            st('Legacy Decorators & `reflect-metadata`', 'Understanding NestJS/Angular DI annotations.', 'left', 'DECORATORS', { difficulty: 'intermediate', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Write a `@logged` Method Decorator in TS 5', 'Log arguments and return values cleanly.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '20. Strict TypeScript Capstone',
          'Build an end-to-end type-safe API client + schema validator or typed state library with zero `any` and full tests.',
          { difficulty: 'intermediate', hours: 4, badge: 'recommended' },
          'CAPSTONE',
          [
            st('Strict `tsconfig` + ESLint + Zod', 'Zero `any`, `noUncheckedIndexedAccess`, and runtime validation.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Generic DX & Type Tests', 'Ergonomic inference and `expectTypeOf` verification.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Build a Type-Safe REST/RPC Client Library', 'Infer route params, query, body, and response types from a schema.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1.5, badge: 'recommended' }),
            st('Verify with `tsc --noEmit` & Vitest', 'Run both runtime and type-level test suites.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
          ]
        ),
      ]),
    ],
  }),
  tpl({
    id: 'lang-go',
    category: 'Languages',
    title: 'Go (Golang)',
    shortTitle: 'Go',
    description: 'Complete Go (Golang) roadmap divided into 3 priority tiers covering slices/maps, structs, interfaces, error handling, goroutines, channels, context, and HTTP services.',
    difficulty: 'beginner',
    tags: ['language', 'go', 'golang', 'cloud', 'backend', 'concurrency', 'microservices'],
    version: 3,
    modules: [
      mod('Tier 1 · Must Master', 'Highest priority Go core: Go toolchain & modules, types & zero values, slices & maps, structs & methods, interfaces, explicit errors, and table-driven tests.', [
        tp(
          '1. Go Toolchain, Modules & Formatting',
          '`go mod init`, `go run`, `go build`, `gofmt`, `go vet`, and standard project layout.',
          { difficulty: 'beginner', hours: 2, badge: 'recommended' },
          'SETUP',
          [
            st('Go Modules (`go.mod` & `go.sum`)', 'Managing dependencies reproducibly without virtual environments.', 'left', 'SETUP', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('`gofmt`, `go vet` & `golangci-lint`', 'Opinionated formatting and static bug checks.', 'left', 'SETUP', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Packages & Exported Identifiers', 'Uppercase = exported, lowercase = package-private.', 'left', 'SETUP', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Initialize a Go Module & Multi-Package CLI', 'Organize `cmd/` and `internal/` packages cleanly.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Run `go vet` & `gofmt -w .`', 'Verify zero lint warnings.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '2. Variables, Zero Values & Control Flow',
          '`:=` short declaration, zero values, constants/`iota`, `for` (the only loop), `if` init, and `switch`.',
          { difficulty: 'beginner', hours: 2, badge: 'recommended' },
          'BASICS',
          [
            st('Zero Values & Short Declarations (`:=`)', 'Useful defaults (`0`, `""`, `false`, `nil`) without uninitialized garbage.', 'left', 'BASICS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('`for` Loops & `range`', 'C-style, while-style, infinite loops, and `for i, v := range`.', 'left', 'BASICS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('`switch` Without `break` & `defer`', 'Clean switch cases and `defer` LIFO cleanup.', 'left', 'BASICS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Use `defer` for Deterministic File Closing', 'Observe LIFO execution order of multiple defers.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Define Typed Enum Constants with `iota`', 'Implement `String()` on an enum type.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
          ]
        ),
        tp(
          '3. Arrays, Slices & Maps',
          'Slice header internals (ptr, len, cap), `append` reallocation gotchas, `make`, and `map` comma-ok.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'SLICES & MAPS',
          [
            st('Slice Internals (`len`, `cap`, Backing Array)', 'Why slicing shares underlying memory and how `append` reallocates.', 'left', 'SLICES & MAPS', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Pre-Allocating with `make([]T, 0, cap)`', 'Avoiding repeated reallocations and full-slice expression `s[a:b:c]`.', 'left', 'SLICES & MAPS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Maps & Comma-Ok Idiom', 'Checking `v, ok := m[k]`, nil-map write panic, and randomized iteration.', 'left', 'SLICES & MAPS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Fix a Slice Aliasing Bug', 'Use `copy()` or 3-index slice `s[:2:2]` to prevent overwrites.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Count Word Frequencies with `map[string]int`', 'Sort keys deterministically with `slices.Sort`.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '4. Pointers, Structs & Methods',
          'Pointers (`*T`, `&x`), value vs pointer receivers, struct embedding (composition), and JSON tags.',
          { difficulty: 'beginner', hours: 3, badge: 'recommended' },
          'STRUCTS & METHODS',
          [
            st('Pointers Without Pointer Arithmetic', 'Passing large structs or mutating state via `*T`.', 'left', 'STRUCTS & METHODS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Value vs Pointer Receivers', 'When a method mutates state or needs receiver consistency.', 'left', 'STRUCTS & METHODS', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Struct Embedding & Struct Tags', 'Composition over inheritance and `json:"user_id,omitempty"` tags.', 'left', 'STRUCTS & METHODS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Model Domain Structs with JSON Marshaling', 'Marshal/unmarshal nested structs with custom tags.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Compose Behavior with Embedded Structs', 'Embed a `Logger` or `Timestamps` struct cleanly.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
          ]
        ),
        tp(
          '5. Interfaces & Implicit Satisfaction',
          'Duck-typed interfaces, small interfaces (`io.Reader`, `io.Writer`), `any`, type assertions, and nil-interface trap.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'INTERFACES',
          [
            st('Implicit Interface Satisfaction', 'Accept interfaces, return structs; no `implements` keyword.', 'left', 'INTERFACES', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Standard Library Interfaces (`io.Reader`, `Writer`, `error`)', 'Composing streams, buffers, HTTP bodies, and files.', 'left', 'INTERFACES', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Type Assertions, Type Switches & Typed-Nil Trap', 'Why a nil concrete pointer inside an interface is `!= nil`.', 'left', 'INTERFACES', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Implement `io.Writer` for a Custom Sink', 'Plug your type directly into `fmt.Fprintf` and `json.NewEncoder`.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Reproduce & Fix Typed-Nil Error Bug', 'Always return literal `nil` instead of `var err *MyErr = nil`.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '6. Idiomatic Error Handling',
          'Errors as values, `errors.New`, `fmt.Errorf("%w", err)`, `errors.Is`, `errors.As`, and panic/recover.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'ERROR HANDLING',
          [
            st('Errors as Values (`if err != nil`)', 'Handling failures explicitly at the point they occur.', 'left', 'ERROR HANDLING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Wrapping & Inspecting (`%w`, `errors.Is`, `errors.As`)', 'Adding context while preserving sentinel and typed errors.', 'left', 'ERROR HANDLING', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('When to `panic` vs Return `error`', 'Reserving `panic` for truly unrecoverable programmer bugs.', 'left', 'ERROR HANDLING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Wrap Errors Across 3 Call Layers', 'Verify `errors.Is(err, ErrNotFound)` still matches.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Create a Custom Error Type with `errors.As`', 'Extract HTTP status code from a wrapped domain error.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '7. Testing & Table-Driven Tests (`go test`)',
          '`testing.T`, table-driven tests with `t.Run`, `t.Helper()`, `httptest`, and benchmarks.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'TESTING',
          [
            st('Table-Driven Tests & Subtests (`t.Run`)', 'Testing many input/output cases cleanly in one slice.', 'left', 'TESTING', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
            st('`t.Helper()`, `t.TempDir()` & `t.Cleanup()`', 'Writing clean test utilities without external frameworks.', 'left', 'TESTING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Testing HTTP Handlers with `httptest`', 'Using `httptest.NewRecorder()` without binding a real port.', 'left', 'TESTING', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Write Table-Driven Tests for a Parser', 'Cover valid, empty, and malformed edge cases.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Run `go test -race -cover ./...`', 'Check test coverage and race conditions together.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
      ]),
      mod('Tier 2 · Should Master', 'Go’s signature strengths: goroutines, channels, select, sync primitives, context cancellation, generics, and production HTTP APIs.', [
        tp(
          '8. Goroutines & Race Detector',
          'Lightweight M:N goroutines, closure loop capture, `sync.WaitGroup`, and `go test -race`.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'GOROUTINES',
          [
            st('M:N Scheduler & Goroutine Stack Growth', 'Spawning thousands of ~2KB goroutines cheaply.', 'left', 'GOROUTINES', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('`sync.WaitGroup` & `errgroup`', 'Waiting for worker goroutines cleanly and propagating first error.', 'left', 'GOROUTINES', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Race Detector (`-race`)', 'Catching unsynchronized concurrent memory access.', 'left', 'GOROUTINES', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Fetch 20 URLs Concurrently with `errgroup`', 'Cap concurrency and collect results safely.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Fix a Map Concurrent-Write Panic with `-race`', 'Reproduce and resolve a data race.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '9. Channels & `select` Multiplexing',
          'Unbuffered vs buffered channels, directional channels, closing rules, `select`, and timeouts.',
          { difficulty: 'intermediate', hours: 3.5, badge: 'recommended' },
          'CHANNELS',
          [
            st('Unbuffered vs Buffered Channels', 'Synchronous handoff vs bounded async queue.', 'left', 'CHANNELS', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Closing Channels & `range`', 'Only senders close; reading closed channel yields zero value + `ok=false`.', 'left', 'CHANNELS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('`select` Statement & Timeouts', 'Multiplexing multiple channels, `default` non-blocking, and `time.After`.', 'left', 'CHANNELS', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Build a Fan-Out / Fan-In Worker Pool', 'Distribute jobs across N workers and close results cleanly.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Prevent a Goroutine Leak on Early Return', 'Use buffered channel or `select` with `ctx.Done()`.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '10. `sync` Package & Atomics',
          '`sync.Mutex`, `RWMutex`, `sync.Once`, `sync.Pool`, `atomic.Int64`, and when mutex beats channel.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'SYNC',
          [
            st('Mutex vs Channel Rule of Thumb', 'Channels for ownership/orchestration; Mutexes for protecting shared state.', 'left', 'SYNC', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('`sync.RWMutex` & `sync.Once`', 'Read-heavy caches and thread-safe lazy initialization.', 'left', 'SYNC', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('`sync/atomic` & `sync.Pool`', 'Lock-free counters and reusing temporary allocations.', 'left', 'SYNC', { difficulty: 'advanced', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Implement a Thread-Safe In-Memory Cache', 'Use `sync.RWMutex` and verify under `go test -race`.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Benchmark Mutex vs Atomic Counter', 'Measure contention across 8 goroutines.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '11. `context` Package (Cancellation & Timeouts)',
          '`context.Background()`, `WithCancel`, `WithTimeout`, `WithDeadline`, propagating `ctx`, and graceful shutdown.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'CONTEXT',
          [
            st('Propagating `ctx` as First Parameter', 'Canceling downstream DB queries and HTTP calls when clients disconnect.', 'left', 'CONTEXT', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('`WithTimeout` & `signal.NotifyContext`', 'Enforcing request deadlines and graceful SIGINT/SIGTERM shutdown.', 'left', 'CONTEXT', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Add Request Timeout & Graceful Shutdown to Server', 'Drain active connections on SIGTERM with `server.Shutdown(ctx)`.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Cancel a Worker Pipeline on First Error', 'Propagate `WithCancel` across 3 stages.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '12. Building HTTP Services (`net/http`)',
          'Go 1.22+ `ServeMux` method/path routing, middleware chains, JSON encoding/decoding, and `http.Client` timeouts.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'HTTP SERVICES',
          [
            st('Go 1.22+ `http.ServeMux` Routing', '`GET /users/{id}`, `r.PathValue("id")`, and handler composition.', 'left', 'HTTP SERVICES', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Middleware Pattern', 'Wrapping `http.Handler` for logging, auth, panic recovery, and CORS.', 'left', 'HTTP SERVICES', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Safe `http.Client` & `http.Server` Timeouts', 'Never use `http.DefaultClient` (no timeout!); set `ReadHeaderTimeout`.', 'left', 'HTTP SERVICES', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Build a REST API with `net/http` + Middleware', 'Implement CRUD, structured JSON errors, and `httptest` suite.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          ]
        ),
        tp(
          '13. Generics in Go (1.18+)',
          'Type parameters `[T any]`, type constraints (`comparable`, `~int`), `slices`/`maps` packages, and restraint.',
          { difficulty: 'intermediate', hours: 2, badge: null },
          'GENERICS',
          [
            st('Type Parameters & Constraints', '`comparable`, union constraints (`int64 | float64`), and `~` underlying types.', 'left', 'GENERICS', { difficulty: 'intermediate', hours: 0.5 }),
            st('Standard `slices` & `maps` Packages', 'Using built-in generic helpers instead of reinventing them.', 'left', 'GENERICS', { difficulty: 'beginner', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Write a Generic `Set[T comparable]` or `Filter[T]`', 'Keep signatures clean and idiomatic.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
            st('Refactor Duplicate Int/String Helpers', 'Unify with a single generic constraint.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
          ]
        ),
      ]),
      mod('Tier 3 · Good to Know / Advanced', 'Production Go & internals: pprof profiling, escape analysis, SQL/Postgres (`pgx`/`sqlc`), structured logging, and capstone.', [
        tp(
          '14. Profiling (`pprof`) & Benchmarking',
          '`go test -bench=. -benchmem`, CPU/heap/goroutine `pprof` profiles, and trace visualization.',
          { difficulty: 'advanced', hours: 2.5, badge: 'optional' },
          'PROFILING',
          [
            st('Allocation & CPU Benchmarks', 'Reading `ns/op`, `B/op`, and `allocs/op` in `go test -bench`.', 'left', 'PROFILING', { difficulty: 'intermediate', hours: 0.5 }),
            st('`net/http/pprof` Flame Graphs', 'Diagnosing CPU spikes, heap leaks, and blocked goroutines in production.', 'left', 'PROFILING', { difficulty: 'advanced', hours: 1 }),
          ],
          'PRACTICE',
          [
            st('Cut Allocations in Half on a Hot Function', 'Use `strings.Builder` / pre-allocated slices and compare `benchstat`.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
            st('Capture a CPU `pprof` Profile', 'Inspect top hotspots with `go tool pprof -http=:8081`.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '15. Escape Analysis, GC & Memory Tuning',
          'Stack vs heap allocation (`-gcflags="-m"`), pointer-heavy structs, `GOMEMLIMIT`, and GC pacing.',
          { difficulty: 'advanced', hours: 2, badge: 'optional' },
          'MEMORY & GC',
          [
            st('Stack vs Heap Escape Analysis', 'Why returning pointers or boxing into `any` causes heap escapes.', 'left', 'MEMORY & GC', { difficulty: 'advanced', hours: 1 }),
            st('Go GC & `GOMEMLIMIT`', 'Tri-color concurrent mark-sweep and tuning container memory limits.', 'left', 'MEMORY & GC', { difficulty: 'advanced', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Inspect Escapes with `go build -gcflags="-m"`', 'Refactor a hot helper to stay stack-allocated.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5 }),
          ]
        ),
        tp(
          '16. Databases in Go (`database/sql`, `pgx`, `sqlc`)',
          'Connection pooling, parameterized queries, transactions, `sqlc` type-safe SQL codegen, and migrations.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'DATABASES',
          [
            st('`database/sql` & Connection Pool Tuning', '`SetMaxOpenConns`, `SetMaxIdleConns`, and closing `rows.Close()`.', 'left', 'DATABASES', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('`sqlc` & `pgx`', 'Generating type-safe Go methods directly from `.sql` queries.', 'left', 'DATABASES', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Generate Typed Queries with `sqlc`', 'Write SQL queries and run transactions cleanly in Go.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          ]
        ),
        tp(
          '17. Structured Logging (`log/slog`) & OpenTelemetry',
          'Standard library `log/slog` JSON logs, request-scoped loggers, Prometheus metrics, and tracing.',
          { difficulty: 'intermediate', hours: 2, badge: 'optional' },
          'OBSERVABILITY',
          [
            st('`log/slog` Structured Logging', 'Key-value attributes, log levels, and redacting sensitive fields.', 'left', 'OBSERVABILITY', { difficulty: 'beginner', hours: 0.5 }),
            st('Health Checks & Metrics', '`/healthz`, `/readyz`, and Prometheus HTTP latency histograms.', 'left', 'OBSERVABILITY', { difficulty: 'intermediate', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Add `slog` Request Logging Middleware', 'Log method, path, status, duration, and request ID.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
            st('Expose `/metrics` Endpoint', 'Track request count and duration histograms.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '18. Fuzzing, Reflection & Code Generation',
          'Built-in `go test -fuzz`, `reflect` tradeoffs, `//go:generate`, and `embed` (`//go:embed`).',
          { difficulty: 'intermediate', hours: 2, badge: 'optional' },
          'TOOLING',
          [
            st('Native Fuzz Testing (`FuzzXxx`)', 'Discovering panics and edge cases in parsers automatically.', 'left', 'TOOLING', { difficulty: 'intermediate', hours: 0.5 }),
            st('`//go:embed` & `//go:generate`', 'Embedding static assets/migrations into a single Go binary.', 'left', 'TOOLING', { difficulty: 'beginner', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Fuzz a Custom Parser with `go test -fuzz`', 'Verify zero panics on random byte inputs.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
            st('Embed SQL Migrations with `//go:embed`', 'Ship a self-contained single-binary service.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
          ]
        ),
        tp(
          '19. Cross-Compilation & Minimal Docker Images',
          '`GOOS`/`GOARCH`, `CGO_ENABLED=0`, static binaries, and multi-stage `scratch`/`distroless` containers.',
          { difficulty: 'beginner', hours: 1.5, badge: 'optional' },
          'DEPLOYMENT',
          [
            st('Static Cross-Compilation', 'Building Linux/ARM64 binaries from Windows/macOS in one command.', 'left', 'DEPLOYMENT', { difficulty: 'beginner', hours: 0.5 }),
            st('Distroless Multi-Stage Dockerfiles', 'Shipping ~15MB production containers.', 'left', 'DEPLOYMENT', { difficulty: 'beginner', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Build a <20MB Distroless Go Container', 'Compile with `CGO_ENABLED=0` and run locally.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
          ]
        ),
        tp(
          '20. Production Go Capstone',
          'Build a concurrent worker pool or production REST/gRPC microservice with `context`, `slog`, `httptest`, `-race`, and graceful shutdown.',
          { difficulty: 'intermediate', hours: 4, badge: 'recommended' },
          'CAPSTONE',
          [
            st('Concurrent, Context-Aware Design', 'Clean worker orchestration, timeouts, and zero goroutine leaks.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Production Hygiene', '`slog`, `net/http` timeouts, table-driven tests, and graceful shutdown.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Build a Concurrent Job Queue API or URL Health Checker', 'Pass `go test -race ./...` and `go vet ./...`.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1.5, badge: 'recommended' }),
            st('Containerize & Load Test Locally', 'Verify memory stability and graceful SIGTERM drain.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
      ]),
    ],
  }),
  tpl({
    id: 'lang-rust',
    category: 'Languages',
    title: 'Rust',
    shortTitle: 'Rust',
    description: 'Complete Rust roadmap divided into 3 priority tiers covering ownership, borrowing, lifetimes, enums, pattern matching, traits, Result/Option, and Tokio async.',
    difficulty: 'advanced',
    tags: ['language', 'rust', 'systems', 'wasm', 'memory-safety', 'cargo', 'tokio'],
    version: 3,
    modules: [
      mod('Tier 1 · Must Master', 'Highest priority Rust core: Cargo & tooling, variables & types, ownership & moves, borrowing & slices, structs, enums & pattern matching, error handling, and collections.', [
        tp(
          '1. Cargo, Rustup & Tooling Ecosystem',
          'Managing toolchains (`rustup`), `Cargo.toml`, `cargo check`/`clippy`/`fmt`, and crates.',
          { difficulty: 'beginner', hours: 2, badge: 'recommended' },
          'TOOLING',
          [
            st('`cargo new`, `build`, `run`, `check`, `test`', 'Fast type-checking with `cargo check` and workspaces.', 'left', 'TOOLING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('`rustfmt` & `clippy`', 'Idiomatic formatting and catching non-idiomatic patterns early.', 'left', 'TOOLING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Modules, Crates & `pub` Visibility', 'Separating `lib.rs`, `main.rs`, and `mod` hierarchies.', 'left', 'TOOLING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Scaffold a Cargo Library + Binary Crate', 'Run `cargo clippy -- -D warnings` cleanly.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Write Doc Comments with `cargo test` Doctests', 'Test code examples embedded directly in `///` docs.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
          ]
        ),
        tp(
          '2. Variables, Mutability & Scalar/Compound Types',
          'Immutable by default (`let` vs `let mut`), shadowing, integers/floats, tuples, arrays, and expressions.',
          { difficulty: 'beginner', hours: 2, badge: 'recommended' },
          'BASICS',
          [
            st('Immutability by Default & Shadowing', 'Explicit `mut` and rebinding types cleanly with `let`.', 'left', 'BASICS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Expression-Oriented Syntax', 'Blocks, `if`, and `match` returning values without semicolons.', 'left', 'BASICS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Overflow Checks & Checked Arithmetic', 'Debug panics vs release wrap, `checked_add`, `saturating_add`.', 'left', 'BASICS', { difficulty: 'intermediate', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Convert Loops to Expression-Returning Blocks', 'Use `loop { break val; }` and `if/else` expressions.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '3. Ownership, Moves & `Copy` vs `Clone`',
          'The 3 ownership rules, stack `Copy` vs heap move semantics, `Drop`, and zero-cost RAII.',
          { difficulty: 'intermediate', hours: 3.5, badge: 'recommended' },
          'OWNERSHIP',
          [
            st('Single Owner & Deterministic `Drop`', 'Automatic memory/resource cleanup at scope exit without a GC.', 'left', 'OWNERSHIP', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Move Semantics vs `Copy`', 'Why assigning a `String` moves ownership while `i32` copies.', 'left', 'OWNERSHIP', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Explicit `.clone()` Cost Awareness', 'Making deep heap copies visible in source code.', 'left', 'OWNERSHIP', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Diagnose & Fix 5 Use-After-Move Errors', 'Understand whether to borrow, return ownership, or clone.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Implement `Drop` on a Custom Guard Struct', 'Observe deterministic destructor ordering.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
          ]
        ),
        tp(
          '4. Borrowing, References & Slices',
          'Shared (`&T`) vs exclusive mutable (`&mut T`) references, aliasing XOR mutability, NLL, and `&str`/`&[T]` slices.',
          { difficulty: 'intermediate', hours: 4, badge: 'recommended' },
          'BORROWING',
          [
            st('Aliasing XOR Mutability Rule', 'Many `&T` readers OR one `&mut T` writer at a time (compile-time race freedom).', 'left', 'BORROWING', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Non-Lexical Lifetimes (NLL)', 'How borrow scopes end at the last use of a reference.', 'left', 'BORROWING', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('String Slices (`&str`) & Array Slices (`&[T]`)', 'Accepting `&str` and `&[T]` in APIs instead of `&String` / `&Vec<T>`.', 'left', 'BORROWING', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Write a First-Word / Line-Splitter Returning `&str`', 'Return zero-copy slices tied to input lifetime.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Resolve Simultaneous `&` and `&mut` Borrow Conflicts', 'Reorder uses or split struct borrows cleanly.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          ]
        ),
        tp(
          '5. Structs, Methods & `impl` Blocks',
          'Named/tuple/unit structs, `#[derive(Debug, Clone, PartialEq)]`, `impl` methods (`&self`, `&mut self`, `self`).',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'STRUCTS',
          [
            st('Struct Definitions & Field Init Shorthand', 'Struct update syntax (`..other`) and tuple structs (newtypes).', 'left', 'STRUCTS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Methods & Associated Functions (`Self::new`)', 'Distinguishing `&self`, `&mut self`, and consuming `self` builders.', 'left', 'STRUCTS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('`#[derive(...)]` Standard Traits', 'Auto-generating `Debug`, `Clone`, `PartialEq`, `Eq`, `Default`.', 'left', 'STRUCTS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Build a Newtype Wrapper (`struct UserId(u64)`)', 'Enforce domain type safety with zero runtime overhead.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Implement a Fluent Builder Consuming `self`', 'Validate required fields on `.build()`.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '6. Enums & Exhaustive Pattern Matching',
          'Algebraic data types (enums with data), `Option<T>`, `match`, `if let`, `let else`, and destructuring.',
          { difficulty: 'beginner', hours: 3, badge: 'recommended' },
          'ENUMS & MATCH',
          [
            st('Rich Enums (Tagged Unions)', 'Variants holding tuples, structs, or unit payloads.', 'left', 'ENUMS & MATCH', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('`Option<T>` Instead of Null', 'Forcing explicit handling of `Some(v)` and `None`.', 'left', 'ENUMS & MATCH', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Exhaustive `match`, `if let` & `let ... else`', 'Guards, `@` bindings, and early-return `let Some(x) = opt else { return; }`.', 'left', 'ENUMS & MATCH', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Model an AST or Protocol Message as an Enum', 'Evaluate or serialize every variant exhaustively.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Flatten Nested `match` with `let ... else`', 'Refactor pyramid-of-doom Option checks.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '7. Error Handling (`Result`, `?` Operator & `thiserror`/`anyhow`)',
          '`Result<T, E>`, propagating with `?`, `From` conversions, `thiserror` for libraries, and `anyhow` for apps.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'ERROR HANDLING',
          [
            st('`Result<T, E>` & The `?` Operator', 'Clean early error propagation without `unwrap()` in production.', 'left', 'ERROR HANDLING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('`unwrap` / `expect` vs Proper Propagation', 'Reserving `.expect("reason")` for provable invariants and tests.', 'left', 'ERROR HANDLING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('`thiserror` (Libraries) vs `anyhow` (Applications)', 'Structured typed errors vs ergonomic contextual error chains.', 'left', 'ERROR HANDLING', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Build a Config Parser Using `thiserror`', 'Convert `io::Error` and `serde_json::Error` via `#[from]`.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Add `.context(...)` Chains with `anyhow`', 'Produce actionable multi-line CLI error reports.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
          ]
        ),
        tp(
          '8. Collections, Strings & Iterators',
          '`Vec<T>`, `HashMap`, `String` vs `&str` (UTF-8), `Entry` API, and zero-cost iterator chains.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'COLLECTIONS & ITER',
          [
            st('`String` (UTF-8) vs `&str` & `.chars()`', 'Why Rust forbids `s[0]` indexing and how UTF-8 slicing works.', 'left', 'COLLECTIONS & ITER', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('`HashMap` & The `entry()` API', '`map.entry(key).or_insert(0)` without double hashing.', 'left', 'COLLECTIONS & ITER', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Zero-Cost Iterators (`.iter()`, `.map()`, `.filter()`, `.collect()`)', 'Lazy adapters compiling down to tight loops.', 'left', 'COLLECTIONS & ITER', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Process CSV/Log Lines with Iterator Chains', 'Use `filter_map`, `fold`, and `collect::<Result<Vec<_>, _>>()`.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Word Counter with `HashMap::entry`', 'Count frequencies without cloning keys unnecessarily.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
      ]),
      mod('Tier 2 · Should Master', 'Idiomatic & systems Rust: generics, traits, lifetimes, smart pointers, closures, testing, and fearless concurrency.', [
        tp(
          '9. Traits, Generics & Trait Bounds',
          'Defining traits, default methods, `impl Trait` vs `dyn Trait` (static vs dynamic dispatch), and standard traits (`From`, `Display`, `Iterator`).',
          { difficulty: 'intermediate', hours: 3.5, badge: 'recommended' },
          'TRAITS & GENERICS',
          [
            st('Defining & Implementing Traits', 'Coherence (orphan rule), `where` clauses, and blanket impls.', 'left', 'TRAITS & GENERICS', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Static (`impl Trait` / `<T: Trait>`) vs Dynamic (`dyn Trait`)', 'Monomorphization speed vs heterogeneous `Vec<Box<dyn Trait>>`.', 'left', 'TRAITS & GENERICS', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Essential Std Traits (`From`/`Into`, `Display`, `AsRef`)', 'Making types ergonomic across the Rust ecosystem.', 'left', 'TRAITS & GENERICS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Implement `Iterator` & `Display` for a Custom Type', 'Integrate your struct with `for` loops and `println!("{}")`.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Build a Plugin Registry with `Box<dyn Plugin>`', 'Store heterogeneous handlers in one `Vec`.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '10. Lifetimes (`\'a`) & Elision Rules',
          'Why lifetimes exist, explicit `\'a` annotations on functions/structs, 3 elision rules, and `\'static`.',
          { difficulty: 'advanced', hours: 3, badge: 'recommended' },
          'LIFETIMES',
          [
            st('Lifetimes as Borrow-Scope Relationships', 'Connecting output reference lifetimes to input references.', 'left', 'LIFETIMES', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('3 Lifetime Elision Rules & Struct Lifetimes', 'When the compiler infers `\'a` vs when structs hold `&\'a str`.', 'left', 'LIFETIMES', { difficulty: 'advanced', hours: 1, badge: 'recommended' }),
            st('`\'static` Misconceptions', '`T: \'static` means "contains no non-static borrows", not "lives forever".', 'left', 'LIFETIMES', { difficulty: 'advanced', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Write a Zero-Copy `LineParser<\'a>` Struct', 'Store borrowed `&\'a str` slices into an input buffer.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Annotate `longest_with_an_announcement`', 'Combine generic type params, traits, and lifetimes.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '11. Smart Pointers & Interior Mutability',
          '`Box<T>`, `Rc<T>`, `Arc<T>`, `RefCell<T>`, `Mutex<T>`, `Cow<\'a, T>`, and `Deref` coercion.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'SMART POINTERS',
          [
            st('`Box<T>` for Recursive Types & Trait Objects', 'Heap-allocating fixed-size indirection.', 'left', 'SMART POINTERS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('`Rc<T>` (Single-Thread) vs `Arc<T>` (Thread-Safe)', 'Shared ownership with `Weak<T>` cycle breaking.', 'left', 'SMART POINTERS', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Interior Mutability (`RefCell`, `Cell`, `Mutex`)', 'Runtime borrow checking vs compile-time checks.', 'left', 'SMART POINTERS', { difficulty: 'advanced', hours: 1 }),
          ],
          'PRACTICE',
          [
            st('Implement a Recursive Cons List or Binary Tree with `Box`', 'Handle `Option<Box<Node<T>>>` cleanly.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Share Read-Only Config Across Threads with `Arc`', 'Combine `Arc<RwLock<State>>` safely.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '12. Closures (`Fn`, `FnMut`, `FnOnce`) & `move`',
          'How Rust infers closure traits, capturing by ref vs mut vs `move`, and returning closures.',
          { difficulty: 'intermediate', hours: 2, badge: null },
          'CLOSURES',
          [
            st('`Fn`, `FnMut` & `FnOnce` Hierarchy', 'Why every `Fn` implements `FnMut` and `FnOnce`.', 'left', 'CLOSURES', { difficulty: 'intermediate', hours: 0.5 }),
            st('`move` Closures for Threads', 'Transferring ownership into spawned threads or `' + "'" + 'static` tasks.', 'left', 'CLOSURES', { difficulty: 'intermediate', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Write a Higher-Order `retry` Accepting `FnMut`', 'Return `Result<T, E>` cleanly.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
            st('Spawn Threads Moving Owned Buffers', 'Use `move ||` to transfer ownership safely.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
          ]
        ),
        tp(
          '13. Fearless Concurrency (Threads, Channels & `Send`/`Sync`)',
          '`std::thread::scope`, `mpsc` channels, `Mutex`/`RwLock`, and how `Send`/`Sync` prevent data races at compile time.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'CONCURRENCY',
          [
            st('`Send` & `Sync` Marker Traits', 'Why `Rc` is not `Send` and `RefCell` is not `Sync`.', 'left', 'CONCURRENCY', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Scoped Threads (`thread::scope`)', 'Borrowing stack data safely across worker threads without `Arc`.', 'left', 'CONCURRENCY', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Channels (`mpsc`) & `Rayon` Data Parallelism', 'Message passing vs `par_iter()` parallel iterators.', 'left', 'CONCURRENCY', { difficulty: 'intermediate', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Parallelize File Hashing with `thread::scope` / `rayon`', 'Compare single-thread vs multi-core speed.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Build a Multi-Producer Worker Channel', 'Aggregate results cleanly with `std::sync::mpsc`.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '14. Testing, Benchmarks & Property Testing',
          '`#[cfg(test)]`, integration tests in `tests/`, `assert_eq!`, `criterion` benchmarks, and `proptest`.',
          { difficulty: 'beginner', hours: 2, badge: 'recommended' },
          'TESTING',
          [
            st('Unit Tests (`#[cfg(test)]`) & Integration Tests', 'Testing private helpers vs public crate APIs.', 'left', 'TESTING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Criterion Benchmarks & `proptest`', 'Statistical microbenchmarking and property-based fuzzing.', 'left', 'TESTING', { difficulty: 'intermediate', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Write Unit + Integration Tests for a Crate', 'Test error variants with `matches!`.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Add a `proptest` Round-Trip Serialization Test', 'Verify `decode(encode(x)) == x` on random inputs.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
      ]),
      mod('Tier 3 · Good to Know / Advanced', 'Async Rust (Tokio), macros, unsafe/FFI, WebAssembly, and systems Rust capstone.', [
        tp(
          '15. Async Rust & Tokio (`async`/`await`)',
          '`Future` trait, polling, `tokio::spawn`, `select!`, `JoinSet`, and avoiding blocking in async.',
          { difficulty: 'advanced', hours: 3.5, badge: 'recommended' },
          'ASYNC RUST',
          [
            st('Futures, Pinning & Executors', 'Why Rust futures are lazy state machines until polled.', 'left', 'ASYNC RUST', { difficulty: 'advanced', hours: 1, badge: 'recommended' }),
            st('Tokio (`spawn`, `select!`, `mpsc`, `spawn_blocking`)', 'Concurrent tasks, cancellation, and offloading blocking/CPU work.', 'left', 'ASYNC RUST', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Build a Concurrent Tokio TCP or Axum HTTP Service', 'Handle graceful shutdown with `tokio::signal::ctrl_c`.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Fix a `std::sync::Mutex` Held Across `.await`', 'Replace with `tokio::sync::Mutex` or scope the guard.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '16. Macros (`macro_rules!` & Procedural Macros)',
          'Declarative pattern-matching macros vs derive/attribute proc-macros (`syn`, `quote`).',
          { difficulty: 'advanced', hours: 2.5, badge: 'optional' },
          'MACROS',
          [
            st('Declarative `macro_rules!`', 'Token trees, repetition `$(...)*`, and hygiene.', 'left', 'MACROS', { difficulty: 'intermediate', hours: 1 }),
            st('Procedural Macros Overview', 'How `#[derive(Serialize)]` generates Rust ASTs at compile time.', 'left', 'MACROS', { difficulty: 'advanced', hours: 1 }),
          ],
          'PRACTICE',
          [
            st('Write a `hashmap!{ k => v }` Declarative Macro', 'Support trailing commas and arbitrary entry counts.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '17. `unsafe` Rust, Raw Pointers & FFI',
          '5 `unsafe` superpowers, invariants & `// SAFETY:` comments, `#[repr(C)]`, `bindgen`, and Miri.',
          { difficulty: 'advanced', hours: 2.5, badge: 'optional' },
          'UNSAFE & FFI',
          [
            st('Minimal `unsafe` Abstractions', 'Encapsulating unsafe blocks behind safe public APIs with `// SAFETY:`.', 'left', 'UNSAFE & FFI', { difficulty: 'advanced', hours: 1 }),
            st('C FFI (`extern "C"`, `#[repr(C)]`) & Miri', 'Calling C libraries and checking UB with `cargo miri test`.', 'left', 'UNSAFE & FFI', { difficulty: 'advanced', hours: 1 }),
          ],
          'PRACTICE',
          [
            st('Call a C Function from Rust via FFI', 'Pass `CStr`/`CString` safely across the boundary.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5 }),
          ]
        ),
        tp(
          '18. Serde, CLI (`clap`) & Ecosystem Crates',
          '`serde` zero-copy/custom serialization, `clap` derive CLIs, and `tracing` structured diagnostics.',
          { difficulty: 'beginner', hours: 2, badge: 'recommended' },
          'ECOSYSTEM',
          [
            st('`serde` Derive & Attributes', '`#[serde(rename_all = "camelCase", tag = "type")]`.', 'left', 'ECOSYSTEM', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('`clap` & `tracing`', 'Subcommands, env vars, and async-aware spans.', 'left', 'ECOSYSTEM', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Build a Typed JSON/TOML CLI with `clap` + `serde`', 'Parse config files and emit formatted output.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
          ]
        ),
        tp(
          '19. WebAssembly (`wasm32`) & Embedded (`no_std`)',
          'Compiling Rust to WASM (`wasm-bindgen`) and running without heap/OS in `no_std`.',
          { difficulty: 'advanced', hours: 2, badge: 'optional' },
          'WASM & NO_STD',
          [
            st('Rust to WebAssembly', 'Exporting fast Rust functions to JS/browsers with `wasm-pack`.', 'left', 'WASM & NO_STD', { difficulty: 'intermediate', hours: 0.5 }),
            st('`#![no_std]` Fundamentals', 'Using `core` instead of `std` for kernels and microcontrollers.', 'left', 'WASM & NO_STD', { difficulty: 'advanced', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Compile a Rust Parser/Image Filter to WASM', 'Call it from a browser JS module.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1 }),
          ]
        ),
        tp(
          '20. Production Rust Capstone',
          'Build a fast CLI tool (ripgrep-style) or concurrent Tokio/Axum service with zero `unwrap()`, full `clippy`, and tests.',
          { difficulty: 'intermediate', hours: 4.5, badge: 'recommended' },
          'CAPSTONE',
          [
            st('Zero-Copy & Clean Error Architecture', 'Borrowed slices, `thiserror`/`anyhow`, and `clippy` clean.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1.5, badge: 'recommended' }),
            st('Concurrency, Benchmarks & Tests', 'Rayon/Tokio concurrency with unit, integration, and bench suites.', 'left', 'CAPSTONE', { difficulty: 'advanced', hours: 1, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Ship a Parallel File Search CLI or Axum API', 'Pass `cargo test`, `cargo clippy -- -D warnings`, and benchmarks.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1.5, badge: 'recommended' }),
            st('Document Performance & Safety Invariants', 'Write README with benchmark numbers.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
          ]
        ),
      ]),
    ],
  }),
  tpl({
    id: 'lang-csharp',
    category: 'Languages',
    title: 'C# & .NET',
    shortTitle: 'C#',
    description: 'Complete C# & .NET roadmap divided into 3 priority tiers covering modern C# syntax, records, pattern matching, LINQ, async/await, DI, ASP.NET Core, and EF Core.',
    difficulty: 'beginner',
    tags: ['language', 'csharp', 'dotnet', 'backend', 'linq', 'aspnet', 'efcore'],
    version: 3,
    modules: [
      mod('Tier 1 · Must Master', 'Highest priority C# core: .NET CLI & SDK, types & nullability, OOP & records, pattern matching, collections, LINQ, exceptions, and async/await.', [
        tp(
          '1. .NET SDK, CLI & Project Structure',
          'CLR/JIT, `dotnet new/build/run/test`, `.csproj`, NuGet packages, and solution files.',
          { difficulty: 'beginner', hours: 2, badge: 'recommended' },
          'SETUP',
          [
            st('.NET Runtime, SDK & `dotnet` CLI', 'Creating console, library, webapi, and xUnit projects.', 'left', 'SETUP', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('SDK-Style `.csproj` & NuGet', 'Implicit usings, target frameworks (`net8.0`/`net9.0`), and `PackageReference`.', 'left', 'SETUP', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('File-Scoped Namespaces & Top-Level Statements', 'Clean modern C# syntax without excessive indentation.', 'left', 'SETUP', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Create a Multi-Project `.sln` (App + Lib + Tests)', 'Wire project references and run `dotnet test`.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '2. Value Types, Reference Types & Nullable Reference Types',
          '`struct` vs `class`, stack vs heap, `Nullable` (`<Nullable>enable</Nullable>`), `??`, `?.`, and `string` interpolation.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'TYPES & NULLABILITY',
          [
            st('Value (`struct`, `int`, `enum`) vs Reference (`class`, `string`)', 'Copy-by-value vs reference semantics and boxing.', 'left', 'TYPES & NULLABILITY', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Nullable Reference Types (`string?` vs `string`)', 'Compile-time null-safety warnings and `ArgumentNullException.ThrowIfNull`.', 'left', 'TYPES & NULLABILITY', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
            st('Raw String Literals & Interpolation', '`$"..."` and `"""..."""` multi-line strings.', 'left', 'TYPES & NULLABILITY', { difficulty: 'beginner', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Enable `<Nullable>enable</Nullable>` & Fix Warnings', 'Eliminate null-reference risks using `is not null` and `??`.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '3. Classes, Records, Properties & Primary Constructors',
          '`init`-only properties, `required` members, `record` value equality, `with` expressions, and `interface`s.',
          { difficulty: 'beginner', hours: 3, badge: 'recommended' },
          'OOP & RECORDS',
          [
            st('Properties, `init` & `required`', 'Immutable-by-default DTOs without verbose constructors.', 'left', 'OOP & RECORDS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('`record` & `record struct`', 'Concise immutable types with structural equality and `with` cloning.', 'left', 'OOP & RECORDS', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
            st('Interfaces, Abstract Classes & Primary Constructors', 'Clean dependency injection via C# 12 primary constructors.', 'left', 'OOP & RECORDS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Model Domain Entities with `record` & `required`', 'Test value equality and non-destructive `with` mutation.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Refactor Constructor Boilerplate to Primary Constructors', 'Simplify service classes cleanly.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
          ]
        ),
        tp(
          '4. Modern Pattern Matching & Switch Expressions',
          '`switch` expressions, type/property/relational/list patterns, and `is not null`.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'PATTERN MATCHING',
          [
            st('Switch Expressions & Property Patterns', 'Matching object shapes and nested fields concisely.', 'left', 'PATTERN MATCHING', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
            st('Relational (`> 0 and < 100`) & List Patterns', 'Declarative range checks and `[first, ..var rest, last]`.', 'left', 'PATTERN MATCHING', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Write a Pricing / Tax Calculator with Switch Expressions', 'Combine type, property, and relational patterns.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Parse Command Tokens with List Patterns', 'Match `[ "get", var key ]` cleanly.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '5. Collections, Generics & Collection Expressions',
          '`List<T>`, `Dictionary<K, V>`, `HashSet<T>`, `IReadOnlyList<T>`, generic constraints, and `[1, 2, 3]` syntax.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'COLLECTIONS',
          [
            st('Core Generic Collections', '`List<T>`, `Dictionary<K, V>` (`TryGetValue`), `HashSet<T>`, `Queue<T>`.', 'left', 'COLLECTIONS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Read-Only Interfaces & Collection Expressions', 'Returning `IReadOnlyList<T>` / `IReadOnlyDictionary<K, V>` and `[..a, ..b]`.', 'left', 'COLLECTIONS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Generic Constraints (`where T : class, new()`)', 'Writing reusable, type-safe generic utilities.', 'left', 'COLLECTIONS', { difficulty: 'intermediate', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Use `TryGetValue` & `CollectionsMarshal` Safely', 'Build a fast frequency counter without double dictionary lookups.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Return Defensive `IReadOnlyList<T>` from Services', 'Prevent callers from mutating internal lists.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
          ]
        ),
        tp(
          '6. LINQ & Deferred Execution',
          '`Where`, `Select`, `GroupBy`, `OrderBy`, `Any`/`All`, `FirstOrDefault`, `SelectMany`, and deferred vs immediate execution.',
          { difficulty: 'intermediate', hours: 3.5, badge: 'recommended' },
          'LINQ',
          [
            st('Deferred Execution & Multiple Enumeration Trap', 'Why `IEnumerable<T>` re-runs queries until `.ToList()`/`.ToArray()`.', 'left', 'LINQ', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Essential LINQ Operators', '`Where`, `Select`, `SelectMany`, `GroupBy`, `Join`, `Aggregate`, `Chunk`.', 'left', 'LINQ', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
            st('`IEnumerable<T>` vs `IQueryable<T>`', 'In-memory delegates vs SQL expression trees in EF Core.', 'left', 'LINQ', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Solve 8 Data Aggregation Queries with LINQ', 'Group, sort, flatten, and summarize sales/log records.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Fix a Multiple-Enumeration Bug', 'Materialize once with `.ToList()` and verify single execution.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '7. `async` / `await`, `Task` & `CancellationToken`',
          'Task-based async pattern, `Task.WhenAll`, `CancellationToken`, `ConfigureAwait`, and avoiding `async void` / `.Result`.',
          { difficulty: 'intermediate', hours: 3.5, badge: 'recommended' },
          'ASYNC / AWAIT',
          [
            st('`Task`, `Task<T>` & `ValueTask<T>`', 'Non-blocking I/O state machines without tying up thread-pool threads.', 'left', 'ASYNC / AWAIT', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Avoiding Deadlocks (`.Result` / `.Wait()` & `async void`)', 'Async all the way down; `async void` only for UI event handlers.', 'left', 'ASYNC / AWAIT', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('`CancellationToken` & `Task.WhenAll`', 'Propagating timeouts/disconnects and running I/O concurrently.', 'left', 'ASYNC / AWAIT', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Fetch Multiple APIs with `Task.WhenAll` + Timeout', 'Pass `CancellationTokenSource(TimeSpan.FromSeconds(3))`.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Refactor Blocking `.Result` Calls to `await`', 'Eliminate thread-pool starvation.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
      ]),
      mod('Tier 2 · Should Master', 'Production .NET engineering: Dependency Injection, ASP.NET Core Web APIs, EF Core, xUnit testing, configuration, and logging.', [
        tp(
          '8. Dependency Injection & Lifetimes',
          '`IServiceCollection`, `Transient`, `Scoped`, `Singleton`, captive dependency trap, and `IOptions<T>`.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'DI & CONFIG',
          [
            st('Transient vs Scoped vs Singleton', 'Choosing lifetimes and avoiding captive dependencies (Scoped inside Singleton).', 'left', 'DI & CONFIG', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('`IConfiguration` & `IOptions<T>`', 'Strongly-typed `appsettings.json` + env var binding with validation.', 'left', 'DI & CONFIG', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Wire Services with Keyed DI & `IOptions` Validation', 'Fail fast at startup if required config is missing.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Spot & Fix a Captive Dependency', 'Enable `ValidateScopes` in development.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '9. ASP.NET Core Minimal APIs & Controllers',
          'Routing, model binding, middleware pipeline, `Results.Ok`/`Problem`, validation, and OpenAPI/Swagger.',
          { difficulty: 'intermediate', hours: 3.5, badge: 'recommended' },
          'ASP.NET CORE',
          [
            st('Middleware Pipeline Order', 'Exception handling, HTTPS, CORS, auth, rate limiting, endpoints.', 'left', 'ASP.NET CORE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Minimal APIs vs Controllers', 'Route groups, typed `Results<Ok<T>, NotFound>`, and `ProblemDetails`.', 'left', 'ASP.NET CORE', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
            st('`HttpClientFactory` & Resilience', 'Avoiding socket exhaustion and adding Polly retries/timeouts.', 'left', 'ASP.NET CORE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Build a REST API with Minimal APIs + `ProblemDetails`', 'Include route groups, OpenAPI, and global exception handler.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          ]
        ),
        tp(
          '10. Entity Framework Core (EF Core)',
          '`DbContext`, migrations, change tracking vs `AsNoTracking()`, N+1 prevention, and raw SQL / Dapper.',
          { difficulty: 'intermediate', hours: 3.5, badge: 'recommended' },
          'EF CORE',
          [
            st('`DbContext`, Fluent Config & Migrations', 'Defining relationships, indexes, and schema migrations cleanly.', 'left', 'EF CORE', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
            st('`AsNoTracking()` & Projection (`Select`)', 'Fast read queries without loading full entities into change tracker.', 'left', 'EF CORE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('N+1 Queries & Split Queries', '`Include` vs projection and inspecting generated SQL.', 'left', 'EF CORE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Build an EF Core Repository with Migrations', 'Use `AsNoTracking()` for reads and inspect SQL logs.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          ]
        ),
        tp(
          '11. Testing with xUnit, NSubstitute & `WebApplicationFactory`',
          'Unit tests (`[Fact]`, `[Theory]`), mocking interfaces, and full in-memory HTTP integration tests.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'TESTING',
          [
            st('xUnit (`[Fact]`, `[Theory]`, `IClassFixture`)', 'Parameterized tests and shared test fixtures.', 'left', 'TESTING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Integration Testing with `WebApplicationFactory<T>`', 'Testing middleware, DI, and endpoints end-to-end.', 'left', 'TESTING', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Write `WebApplicationFactory` Integration Tests', 'Test POST/GET/404/400 flows against a test DB.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Mock External Clients with NSubstitute', 'Verify retry/fallback behavior cleanly.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
          ]
        ),
        tp(
          '12. Delegates, Events & `IDisposable` / `IAsyncDisposable`',
          '`Func<>`, `Action<>`, `event`, memory leak risks of unsubscribed events, and `await using`.',
          { difficulty: 'intermediate', hours: 2, badge: null },
          'DELEGATES & DISPOSE',
          [
            st('`Func<>`, `Action<>` & Events', 'Type-safe callbacks and publisher-subscriber event patterns.', 'left', 'DELEGATES & DISPOSE', { difficulty: 'beginner', hours: 0.5 }),
            st('`IDisposable` & `IAsyncDisposable` (`await using`)', 'Deterministic cleanup of unmanaged handles and async streams.', 'left', 'DELEGATES & DISPOSE', { difficulty: 'intermediate', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Implement `IAsyncDisposable` on a Resource Client', 'Ensure `await using` flushes and closes cleanly.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
            st('Unsubscribe Event Handlers on Dispose', 'Prevent publisher-held memory leaks.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '13. Structured Logging (`ILogger` / Serilog) & OpenTelemetry',
          'Message templates (`LogInformation("Order {OrderId}", id)`), source-generated `[LoggerMessage]`, and OTel.',
          { difficulty: 'intermediate', hours: 2, badge: null },
          'OBSERVABILITY',
          [
            st('Structured Message Templates', 'Never use `$""` string interpolation inside `ILogger` calls.', 'left', 'OBSERVABILITY', { difficulty: 'beginner', hours: 0.5 }),
            st('`[LoggerMessage]` Source Gen & OpenTelemetry', 'Zero-allocation logging and distributed traces/metrics.', 'left', 'OBSERVABILITY', { difficulty: 'intermediate', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Add `[LoggerMessage]` High-Perf Logs', 'Replace interpolated `ILogger` calls with structured templates.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
            st('Wire OpenTelemetry Console/OTLP Exporter', 'Trace HTTP requests and EF Core DB queries.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
      ]),
      mod('Tier 3 · Good to Know / Advanced', 'High-performance .NET & architecture: `Span<T>`/`Memory<T>`, Channels, Source Generators, Native AOT, and capstone.', [
        tp(
          '14. High-Performance C# (`Span<T>`, `Memory<T>`, `ArrayPool`)',
          'Zero-allocation slicing on stack/heap, `stackalloc`, `ref struct`, and `System.Text.Json` source gen.',
          { difficulty: 'advanced', hours: 3, badge: 'optional' },
          'HIGH PERF',
          [
            st('`Span<T>` & `ReadOnlySpan<char>`', 'Slicing strings and arrays with zero heap allocations.', 'left', 'HIGH PERF', { difficulty: 'advanced', hours: 1 }),
            st('`ArrayPool<T>` & `Memory<T>`', 'Renting/returning buffers for async I/O pipelines.', 'left', 'HIGH PERF', { difficulty: 'advanced', hours: 1 }),
          ],
          'PRACTICE',
          [
            st('Parse CSV Lines with `ReadOnlySpan<char>`', 'Benchmark allocations against `string.Split` using BenchmarkDotNet.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 1 }),
          ]
        ),
        tp(
          '15. `System.Threading.Channels` & Background Services',
          'Producer-consumer `Channel<T>`, `IHostedService`, `BackgroundService`, and backpressure.',
          { difficulty: 'intermediate', hours: 2, badge: 'optional' },
          'CHANNELS & WORKERS',
          [
            st('Bounded `Channel<T>` Backpressure', 'Async producer-consumer queues inside a .NET worker.', 'left', 'CHANNELS & WORKERS', { difficulty: 'intermediate', hours: 0.5 }),
            st('`BackgroundService` & Graceful Stop', 'Processing queued jobs cleanly in ASP.NET Core.', 'left', 'CHANNELS & WORKERS', { difficulty: 'intermediate', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Build an In-Process Email/Job Queue Worker', 'Enqueue from Minimal API and process in `BackgroundService`.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1 }),
          ]
        ),
        tp(
          '16. Source Generators & Reflection Alternatives',
          'Compile-time code generation (`System.Text.Json`, Regex `[GeneratedRegex]`) vs slow runtime reflection.',
          { difficulty: 'advanced', hours: 2, badge: 'optional' },
          'SOURCE GEN',
          [
            st('Built-In .NET Source Generators', '`[GeneratedRegex]`, `JsonSerializerContext`, `[LoggerMessage]`.', 'left', 'SOURCE GEN', { difficulty: 'intermediate', hours: 0.5 }),
            st('`IIncrementalGenerator` Overview', 'How Roslyn analyzers and generators emit C# at compile time.', 'left', 'SOURCE GEN', { difficulty: 'advanced', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Switch `System.Text.Json` to Source-Gen Context', 'Eliminate reflection startup cost.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
            st('Replace `new Regex(...)` with `[GeneratedRegex]`', 'Inspect the generated C# state machine.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
          ]
        ),
        tp(
          '17. Native AOT & Trimming',
          'Publishing self-contained Native AOT binaries (`<PublishAot>true</PublishAot>`) for sub-10ms serverless startup.',
          { difficulty: 'advanced', hours: 2, badge: 'optional' },
          'NATIVE AOT',
          [
            st('JIT vs Native AOT Tradeoffs', 'Instant startup & low memory vs trim-safety constraints.', 'left', 'NATIVE AOT', { difficulty: 'intermediate', hours: 0.5 }),
            st('Trim-Safe & AOT-Compatible Patterns', 'Avoiding dynamic reflection/emit in AOT apps.', 'left', 'NATIVE AOT', { difficulty: 'advanced', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Publish a Native AOT Minimal API / CLI', 'Measure binary size and cold-start latency.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1 }),
          ]
        ),
        tp(
          '18. SignalR, gRPC & Real-Time .NET',
          'Building real-time WebSockets with SignalR and high-throughput typed RPC with gRPC.',
          { difficulty: 'intermediate', hours: 2, badge: 'optional' },
          'REAL-TIME',
          [
            st('SignalR Hubs & Groups', 'Broadcasting live updates to connected clients.', 'left', 'REAL-TIME', { difficulty: 'intermediate', hours: 0.5 }),
            st('gRPC in ASP.NET Core', '`.proto` contracts, streaming, and HTTP/2 performance.', 'left', 'REAL-TIME', { difficulty: 'intermediate', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Build a Live Notifications Hub with SignalR', 'Push updates from a background worker to clients.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1 }),
          ]
        ),
        tp(
          '19. GC Internals & BenchmarkDotNet',
          'Gen 0/1/2, Large Object Heap (LOH), Server vs Workstation GC, and BenchmarkDotNet memory diagnosers.',
          { difficulty: 'advanced', hours: 2, badge: 'optional' },
          'GC & BENCHMARKING',
          [
            st('Generational GC & LOH (>= 85KB)', 'Why large short-lived arrays hurt throughput and how `ArrayPool` helps.', 'left', 'GC & BENCHMARKING', { difficulty: 'advanced', hours: 1 }),
            st('BenchmarkDotNet (`[MemoryDiagnoser]`)', 'Measuring mean time and allocated bytes accurately.', 'left', 'GC & BENCHMARKING', { difficulty: 'intermediate', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Profile a Service with `dotnet-counters` & `dotnet-gcdump`', 'Inspect Gen0/1/2 collections under load.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '20. ASP.NET Core Production Capstone',
          'Deliver a clean, tested ASP.NET Core + EF Core Web API with DI, ProblemDetails, OpenAPI, Channel worker, and xUnit integration tests.',
          { difficulty: 'intermediate', hours: 4.5, badge: 'recommended' },
          'CAPSTONE',
          [
            st('Clean Architecture & EF Core', 'Minimal APIs, `IOptions`, `AsNoTracking`, and migrations.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1.5, badge: 'recommended' }),
            st('Observability & Integration Tests', '`ILogger` templates, health checks, and `WebApplicationFactory`.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Build an Order / Task API with Async Background Worker', 'Include Postgres/SQLite EF Core, OpenAPI, and full xUnit suite.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1.5, badge: 'recommended' }),
            st('Containerize with Official .NET Chiseled Image', 'Verify health checks and graceful shutdown.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
          ]
        ),
      ]),
    ],
  }),
  tpl({
    id: 'lang-kotlin',
    category: 'Languages',
    title: 'Kotlin',
    shortTitle: 'Kotlin',
    description: 'Complete Kotlin roadmap divided into 3 priority tiers covering null safety, data & sealed classes, lambdas, collections, coroutines, Flow, Ktor/Android, and KMP.',
    difficulty: 'beginner',
    tags: ['language', 'kotlin', 'android', 'jvm', 'coroutines', 'flow', 'ktor'],
    version: 3,
    modules: [
      mod('Tier 1 · Must Master', 'Highest priority Kotlin core: val/var & expressions, null safety, functions & lambdas, classes/data/sealed classes, collections, scope functions, and generics.', [
        tp(
          '1. Kotlin Setup, `val`/`var` & Expression Syntax',
          'JVM bytecode, Gradle Kotlin DSL (`build.gradle.kts`), `val` vs `var`, string templates, and `if`/`when` expressions.',
          { difficulty: 'beginner', hours: 2, badge: 'recommended' },
          'BASICS',
          [
            st('`val` (Read-Only) vs `var` & Type Inference', 'Preferring `val` by default and expression bodies `fun add(a: Int, b: Int) = a + b`.', 'left', 'BASICS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('`when` Expressions & Ranges', 'Exhaustive `when` over enums, sealed types, and `1..10` ranges.', 'left', 'BASICS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Gradle Kotlin DSL & ktlint/detekt', 'Configuring dependencies and static checks in `build.gradle.kts`.', 'left', 'BASICS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Set Up a Gradle Kotlin Project', 'Configure `kotlin("jvm")` and JUnit 5.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '2. Null Safety & Smart Casts',
          'Nullable types (`String?`), safe call (`?.`), Elvis (`?:`), `let`, avoiding `!!`, and smart casting.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'NULL SAFETY',
          [
            st('Non-Null vs Nullable Types (`T` vs `T?`)', 'Eliminating `NullPointerException` at compile time.', 'left', 'NULL SAFETY', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('`?.`, `?:` (Elvis) & `as?` Safe Casts', 'Providing fallbacks or early returns (`x ?: return`).', 'left', 'NULL SAFETY', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Smart Casts & Platform Types (`T!`)', 'Automatic narrowing after `is` / `!= null` and Java interop boundaries.', 'left', 'NULL SAFETY', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Eliminate `!!` from a Sample Module', 'Replace force-unwraps with `?.`, `?:`, and `requireNotNull`.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Handle Nullable Java Interop Safely', 'Annotate or wrap Java return types explicitly.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '3. Functions, Default Args & Extension Functions',
          'Named/default arguments, top-level functions, extension functions/properties, and `infix`.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'FUNCTIONS',
          [
            st('Default & Named Arguments', 'Replacing overloaded Java methods and builders cleanly.', 'left', 'FUNCTIONS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Extension Functions & Properties', 'Adding methods to existing types (`String.toSlug()`) without inheritance.', 'left', 'FUNCTIONS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('`require`, `check` & `error` Preconditions', 'Standard library contract checks that also smart-cast.', 'left', 'FUNCTIONS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Write Domain Extension Functions', 'Add `Money` and `LocalDate` formatting extensions cleanly.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Validate Inputs with `require` & `check`', 'Guard constructor invariants idiomatically.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
          ]
        ),
        tp(
          '4. Classes, Data Classes & Sealed Hierarchies',
          'Primary constructors, `init`, `data class` (`copy`, destructuring), `enum`, `sealed class`/`interface`, and `object`.',
          { difficulty: 'beginner', hours: 3, badge: 'recommended' },
          'CLASSES & SEALED',
          [
            st('`data class` & Structural Equality', 'Auto-generated `equals`, `hashCode`, `toString`, `copy`, and `componentN`.', 'left', 'CLASSES & SEALED', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('`sealed class` & `sealed interface`', 'Closed hierarchies enabling exhaustive `when` without `else`.', 'left', 'CLASSES & SEALED', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('`object` Singletons & `companion object`', 'Thread-safe singletons and factory methods.', 'left', 'CLASSES & SEALED', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Model API State with `sealed interface UiState<out T>`', 'Represent `Loading`, `Success`, and `Error` exhaustively.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Use `data class` `.copy()` for Immutable Updates', 'Update nested state cleanly.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
          ]
        ),
        tp(
          '5. Collections, Sequences & Functional Ops',
          'Read-only `List`/`Set`/`Map` vs `MutableList`, `map`/`filter`/`groupBy`/`associateBy`, and lazy `Sequence`.',
          { difficulty: 'beginner', hours: 3, badge: 'recommended' },
          'COLLECTIONS',
          [
            st('Read-Only vs Mutable Interfaces', 'Why `List<T>` is read-only (not guaranteed immutable) and `toList()` defense.', 'left', 'COLLECTIONS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Rich Collection Transformations', '`map`, `filter`, `flatMap`, `groupBy`, `associateBy`, `partition`, `chunked`.', 'left', 'COLLECTIONS', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
            st('Eager `Iterable` vs Lazy `Sequence` (`asSequence()`)', 'Avoiding intermediate lists on large multi-step pipelines.', 'left', 'COLLECTIONS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Aggregate Orders with `groupBy` & `associateBy`', 'Transform flat lists into indexed maps in 3 lines.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Benchmark `List` vs `Sequence` on 1M Items', 'Observe intermediate allocation savings.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '6. Lambdas, Higher-Order Functions & `inline`',
          'Trailing lambda syntax, `it`, function types `(A) -> B`, `inline`/`noinline`/`crossinline`, and SAM conversions.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'LAMBDAS',
          [
            st('Trailing Lambdas & Function Types', 'Clean DSL-like APIs and explicit lambda params over `it` in nested blocks.', 'left', 'LAMBDAS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('`inline` Functions & `reified` Types', 'Eliminating lambda object allocation and preserving `T::class` on the JVM.', 'left', 'LAMBDAS', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Write an `inline fun <reified T> parseJson(...)`', 'Use `reified` to avoid passing `Class<T>` manually.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Measure Execution Time with an `inline` Helper', 'Wrap blocks cleanly with `measureTimedValue`.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
          ]
        ),
        tp(
          '7. Scope Functions (`let`, `apply`, `also`, `run`, `with`)',
          '`this` vs `it` receiver, return value (context vs lambda result), and choosing the right one without hurting readability.',
          { difficulty: 'beginner', hours: 2, badge: 'recommended' },
          'SCOPE FUNCTIONS',
          [
            st('The 5 Scope Functions Matrix', '`apply`/`also` return receiver; `let`/`run`/`with` return lambda result.', 'left', 'SCOPE FUNCTIONS', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
            st('Idiomatic Usage & Anti-Patterns', 'Using `apply` for object config, `let` for null checks, avoiding chained abuse.', 'left', 'SCOPE FUNCTIONS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Refactor Java-Style Setters with `apply`', 'Configure builders and log side effects with `also`.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
      ]),
      mod('Tier 2 · Should Master', 'Concurrency & modern Kotlin engineering: Coroutines, Structured Concurrency, Kotlin Flow, Generics & Variance, Delegation, and Testing.', [
        tp(
          '8. Coroutines Fundamentals (`suspend`, `launch`, `async`)',
          'Suspension vs blocking, `CoroutineScope`, `launch` vs `async`/`await`, and `Dispatchers` (`Main`, `IO`, `Default`).',
          { difficulty: 'intermediate', hours: 3.5, badge: 'recommended' },
          'COROUTINES',
          [
            st('`suspend` Functions & Continuation State Machines', 'Non-blocking suspension without blocking OS threads.', 'left', 'COROUTINES', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('`launch` (Fire-and-Forget) vs `async` (Deferred<T>)', 'Running concurrent requests with `coroutineScope { async {} }`.', 'left', 'COROUTINES', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Dispatchers (`Main`, `IO`, `Default`) & `withContext`', 'Switching between UI, blocking I/O, and CPU pools safely.', 'left', 'COROUTINES', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Fetch User + Orders Concurrently with `async`', 'Combine two `suspend` calls in parallel inside `coroutineScope`.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Wrap Blocking File I/O in `withContext(Dispatchers.IO)`', 'Verify main thread remains unblocked.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '9. Structured Concurrency, Cancellation & Exceptions',
          '`Job` hierarchy, `SupervisorJob`, cooperative cancellation (`ensureActive`), `CancellationException` trap, and `Mutex`.',
          { difficulty: 'advanced', hours: 3, badge: 'recommended' },
          'STRUCTURED CONCURRENCY',
          [
            st('Structured Concurrency Guarantees', 'Parent scopes wait for children; canceling parent cancels all children.', 'left', 'STRUCTURED CONCURRENCY', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Cooperative Cancellation & `CancellationException`', 'Never swallow `CancellationException` in `catch (e: Exception)`.', 'left', 'STRUCTURED CONCURRENCY', { difficulty: 'advanced', hours: 1, badge: 'recommended' }),
            st('`SupervisorJob` vs `Job`', 'Isolating sibling failures in UI/service scopes.', 'left', 'STRUCTURED CONCURRENCY', { difficulty: 'intermediate', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Fix a Swallowed `CancellationException` Bug', 'Rethrow cancellation in `runCatching` / `try-catch`.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '10. Kotlin `Flow`, `StateFlow` & `SharedFlow`',
          'Cold `Flow` streams vs hot `StateFlow`/`SharedFlow`, operators (`map`, `flatMapLatest`, `debounce`), and `flowOn`.',
          { difficulty: 'intermediate', hours: 3.5, badge: 'recommended' },
          'KOTLIN FLOW',
          [
            st('Cold `Flow` Builders & Backpressure', '`flow { emit(...) }`, `collect`, and upstream `flowOn(Dispatchers.IO)`.', 'left', 'KOTLIN FLOW', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Operators (`debounce`, `distinctUntilChanged`, `flatMapLatest`)', 'Building reactive search & event pipelines.', 'left', 'KOTLIN FLOW', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Hot Flows (`StateFlow` & `SharedFlow`)', 'Holding UI state vs one-shot events.', 'left', 'KOTLIN FLOW', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Build a Debounced Search Pipeline with `Flow`', 'Combine `debounce(300)`, `distinctUntilChanged`, and `flatMapLatest`.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Test a `StateFlow` ViewModel with Turbine', 'Assert emitted states cleanly.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          ]
        ),
        tp(
          '11. Generics, Variance (`out`/`in`) & Star Projections',
          'Declaration-site variance (`out T`, `in T`), use-site projections, and type erasure.',
          { difficulty: 'intermediate', hours: 2.5, badge: null },
          'GENERICS',
          [
            st('Declaration-Site Variance (`out` & `in`)', 'Producers (`out`) vs consumers (`in`) without Java wildcards.', 'left', 'GENERICS', { difficulty: 'intermediate', hours: 1 }),
            st('Star Projections (`List<*>`) & Upper Bounds', 'Safe generic bounds with `where T : Comparable<T>, T : Serializable`.', 'left', 'GENERICS', { difficulty: 'intermediate', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Design a Generic `Mapper<in I, out O>` Interface', 'Verify covariant return and contravariant input.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
            st('Implement a Generic `Result<out T>` Wrapper', 'Support `Success<T>` and `Failure` cleanly.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
          ]
        ),
        tp(
          '12. Delegation (`by`) & DSL Builders',
          'Interface delegation (`class Repo(...) : Cache by memCache`), `by lazy`, `observable`, and type-safe builders.',
          { difficulty: 'intermediate', hours: 2.5, badge: null },
          'DELEGATION & DSL',
          [
            st('Class Delegation (`by`)', 'Zero-boilerplate decorator/forwarding pattern.', 'left', 'DELEGATION & DSL', { difficulty: 'intermediate', hours: 0.5 }),
            st('Property Delegates (`lazy`, `vetoable`)', 'Lazy thread-safe initialization and custom `ReadWriteProperty`.', 'left', 'DELEGATION & DSL', { difficulty: 'beginner', hours: 0.5 }),
            st('Lambdas with Receivers (`T.() -> Unit`)', 'Building Kotlin HTML/SQL/Gradle-style DSLs.', 'left', 'DELEGATION & DSL', { difficulty: 'intermediate', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Build a Type-Safe Config or HTML DSL', 'Use `T.() -> Unit` and `@DslMarker`.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
            st('Wrap a Repository with `by` Delegation Logging', 'Override only the methods you want to intercept.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
          ]
        ),
        tp(
          '13. Testing Kotlin (JUnit 5, MockK & `runTest`)',
          'JUnit 5 + Kotest assertions, MockK (`coEvery`, `coVerify`), and `kotlinx-coroutines-test` virtual time.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'TESTING',
          [
            st('MockK for `suspend` Functions', '`coEvery`, `coVerify`, and `slot` argument capture.', 'left', 'TESTING', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Testing Coroutines with `runTest`', 'Virtual time skipping (`advanceTimeBy`) for fast deterministic tests.', 'left', 'TESTING', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Test a Retry/Debounce Coroutine with `runTest`', 'Verify delays without real wall-clock waiting.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Write Parameterized JUnit 5 Tests', 'Use `@ParameterizedTest` + `@MethodSource` or Kotest.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
          ]
        ),
      ]),
      mod('Tier 3 · Good to Know / Advanced', 'Ecosystem & multiplatform mastery: Ktor backend, Jetpack Compose/Android, KMP, value classes, and capstone.', [
        tp(
          '14. Value Classes (`@JvmInline`) & Type Safety',
          'Zero-overhead inline wrappers (`value class UserId(val raw: String)`) without boxing.',
          { difficulty: 'intermediate', hours: 1.5, badge: 'optional' },
          'VALUE CLASSES',
          [
            st('`@JvmInline value class` Mechanics', 'Compile-time type safety with primitive/string runtime representation.', 'left', 'VALUE CLASSES', { difficulty: 'intermediate', hours: 0.5 }),
            st('When Boxing Still Occurs', 'Nullable `UserId?`, generics, and interface implementations.', 'left', 'VALUE CLASSES', { difficulty: 'advanced', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Replace Raw `String` IDs with `value class`es', 'Prevent swapping `UserId` and `OrderId` parameters.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
          ]
        ),
        tp(
          '15. Ktor Backend & `kotlinx.serialization`',
          'Building async HTTP servers/clients with Ktor, routing, content negotiation, and `kotlinx.serialization`.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'KTOR & SERIALIZATION',
          [
            st('Ktor Server Routing & Plugins', 'StatusPages, CallLogging, ContentNegotiation, and Auth.', 'left', 'KTOR & SERIALIZATION', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('`kotlinx.serialization` (Compile-Time)', 'Reflection-free `@Serializable` JSON/Protobuf encoding.', 'left', 'KTOR & SERIALIZATION', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Build a Ktor REST API with `testApplication`', 'Test routes in-memory with `kotlinx.serialization`.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '16. Jetpack Compose & Android Kotlin Patterns',
          'Declarative `@Composable` functions, state hoisting, `remember`, `LaunchedEffect`, and `ViewModel` + `StateFlow`.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'optional' },
          'COMPOSE & ANDROID',
          [
            st('`@Composable` & Unidirectional Data Flow', 'State hoisting and `collectAsStateWithLifecycle()`.', 'left', 'COMPOSE & ANDROID', { difficulty: 'intermediate', hours: 1 }),
            st('Side Effects (`LaunchedEffect`, `DisposableEffect`)', 'Running coroutines safely tied to composition lifecycle.', 'left', 'COMPOSE & ANDROID', { difficulty: 'intermediate', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Build a Search Screen in Compose', 'Connect a `StateFlow` ViewModel to a `LazyColumn`.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1 }),
          ]
        ),
        tp(
          '17. Kotlin Multiplatform (KMP)',
          'Sharing domain/network/DB logic across Android, iOS, Desktop, and Web with `expect`/`actual`.',
          { difficulty: 'advanced', hours: 2.5, badge: 'optional' },
          'MULTIPLATFORM',
          [
            st('`commonMain` & `expect` / `actual`', 'Writing pure Kotlin business logic and abstracting platform APIs.', 'left', 'MULTIPLATFORM', { difficulty: 'intermediate', hours: 1 }),
            st('KMP Ecosystem (Ktor Client, SQLDelight, Koin)', 'Cross-platform networking, SQL, and DI.', 'left', 'MULTIPLATFORM', { difficulty: 'intermediate', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Share a Domain + Ktor Client Module Across JVM & JS/Native', 'Test `commonTest` across targets.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 1 }),
          ]
        ),
        tp(
          '18. Java Interoperability & Migration',
          '`@JvmStatic`, `@JvmOverloads`, `@JvmName`, nullability annotations (`@Nullable`/`@NotNull`), and SAM.',
          { difficulty: 'intermediate', hours: 2, badge: 'optional' },
          'JAVA INTEROP',
          [
            st('Calling Java from Kotlin & Vice Versa', 'Handling platform types, checked exceptions (`@Throws`), and getters.', 'left', 'JAVA INTEROP', { difficulty: 'intermediate', hours: 0.5 }),
            st('`@JvmOverloads` & `@JvmStatic`', 'Making Kotlin APIs ergonomic for Java callers.', 'left', 'JAVA INTEROP', { difficulty: 'intermediate', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Convert a Java Utility Class to Idiomatic Kotlin', 'Replace static helpers and builders with extensions and defaults.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 1 }),
          ]
        ),
        tp(
          '19. Arrow-kt & Functional Error Modeling',
          '`Either<E, A>`, typed error accumulation (`Raise<E>`), and avoiding exception-driven control flow.',
          { difficulty: 'advanced', hours: 2, badge: 'optional' },
          'FUNCTIONAL KOTLIN',
          [
            st('Typed Errors (`Either` / `Raise` DSL)', 'Composing fallible operations with explicit error types.', 'left', 'FUNCTIONAL KOTLIN', { difficulty: 'advanced', hours: 1 }),
            st('Accumulating Validation Errors', 'Collecting all field errors instead of failing on the first one.', 'left', 'FUNCTIONAL KOTLIN', { difficulty: 'advanced', hours: 0.5 }),
          ],
          'PRACTICE',
          [
            st('Validate a Form Returning `Either<NonEmptyList<Err>, Form>`', 'Accumulate all invalid fields cleanly.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5 }),
          ]
        ),
        tp(
          '20. Kotlin Production Capstone',
          'Build an async Ktor microservice or KMP/Compose app using coroutines, Flow, sealed states, and `runTest` + MockK.',
          { difficulty: 'intermediate', hours: 4, badge: 'recommended' },
          'CAPSTONE',
          [
            st('Clean Domain Modeling & Coroutines', 'Sealed states, value classes, structured concurrency, and Flow.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1.5, badge: 'recommended' }),
            st('Testing & Static Quality', 'JUnit 5 + `runTest` + MockK + `ktlint`/`detekt` clean.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Ship an Async Repository + Ktor API Service', 'Include streaming/Flow endpoints, serialization, and full test suite.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1.5, badge: 'recommended' }),
          ]
        ),
      ]),
    ],
  }),
  tpl({
    id: 'lang-swift',
    category: 'Languages',
    title: 'Swift',
    shortTitle: 'Swift',
    description: 'Complete Swift roadmap divided into 3 priority tiers covering optionals, value types, protocols, generics, ARC, Swift Concurrency (async/await & actors), and SwiftUI.',
    difficulty: 'beginner',
    tags: ['language', 'swift', 'ios', 'apple', 'swiftui', 'concurrency', 'spm'],
    version: 4,
    modules: [
      mod('Tier 1 · Must Master', 'Highest priority Swift core: SwiftPM & Xcode, optionals & unwrapping, structs vs classes, enums & pattern matching, collections, closures, and error handling.', [
        tp('1. Swift Toolchain, let/var & Type Safety', 'Swift Package Manager, let immutability, type inference, control flow, and string interpolation.', { difficulty: 'beginner', hours: 2.5, badge: 'recommended' }, 'SETUP & BASICS', [
          st('let vs var & Type Inference', 'Preferring immutable let bindings and explicit type annotations when helpful.', 'left', 'SETUP & BASICS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Primitives, Strings & Interpolation', 'Int, Double, Bool, Character, UTF-8 String, and \(expr) interpolation.', 'left', 'SETUP & BASICS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Swift Package Manager (SPM)', 'Package.swift manifest, targets, dependencies, and swift build/test.', 'left', 'SETUP & BASICS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Control Flow, Ranges & guard', 'if/else, for-in over 0..<10 and 1...10, and early-exit guard statements.', 'left', 'SETUP & BASICS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Initialize an SPM Library + Test Target', 'Run swift build and swift test from CLI.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Refactor Nested if-else with guard', 'Flatten validation logic using early-return guard clauses.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('2. Optionals & Safe Unwrapping', 'Optional<T> (T?), if let, guard let, nil-coalescing (??), optional chaining (?.), and avoiding !.', { difficulty: 'beginner', hours: 2.5, badge: 'recommended' }, 'OPTIONALS', [
          st('Optional<T> Enum Under the Hood', '.some(Wrapped) vs .none and why nil is compile-time type-safe.', 'left', 'OPTIONALS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('if let & guard let Unwrapping', 'Scoped unwrapping and Swift 5.7+ shorthand shadowing (guard let user else).', 'left', 'OPTIONALS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Optional Chaining (?.) & Nil-Coalescing (??)', 'Safe deep property/method access with fallback default values.', 'left', 'OPTIONALS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Avoiding Force Unwrap (!) & IUOs', 'Why ! crashes in production and when precondition/guard is better.', 'left', 'OPTIONALS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Eliminate Force Unwraps (!) in a Parser', 'Replace ! with guard let and typed errors.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Chain Nested Optional Lookups Safely', 'Extract user.profile?.address?.city ?? "Unknown" cleanly.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('3. Structs vs Classes & Copy-on-Write', 'Value types (struct) vs reference types (class), mutating methods, init, and Copy-on-Write (CoW).', { difficulty: 'intermediate', hours: 3, badge: 'recommended' }, 'VALUE VS REFERENCE', [
          st('Why Swift Prefers struct Over class', 'No shared mutable aliasing, stack efficiency, and thread safety.', 'left', 'VALUE VS REFERENCE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('mutating Methods & Value Semantics', 'Explicit mutating keyword on struct methods that modify self.', 'left', 'VALUE VS REFERENCE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Computed Properties & Property Observers', 'get/set computed properties and willSet/didSet observers.', 'left', 'VALUE VS REFERENCE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Copy-on-Write (CoW) in Array & Dictionary', 'Deferred copying until mutation when buffer refcount > 1.', 'left', 'VALUE VS REFERENCE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Model Domain Entities as structs', 'Verify independent copies when mutating arrays of structs.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Add Validation in Property Observers & init', 'Clamp values and enforce invariants on construction.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('4. Enums, Associated Values & switch', 'Raw-value enums, associated values (algebraic data types), exhaustive switch, and CaseIterable.', { difficulty: 'beginner', hours: 2.5, badge: 'recommended' }, 'ENUMS', [
          st('Raw-Value Enums & CaseIterable', 'Backing Int/String raw values and iterating .allCases.', 'left', 'ENUMS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Enums with Associated Values', 'Modeling Result, LoadingState, and API errors with per-case payloads.', 'left', 'ENUMS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Exhaustive switch & where Clauses', 'Pattern matching tuples, enums, and value bindings without default.', 'left', 'ENUMS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Methods & Computed Properties on Enums', 'Attaching domain behavior directly onto enum cases.', 'left', 'ENUMS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Build an Endpoint Enum with Associated Params', 'Compute URL paths and HTTP methods via switch self.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Model NetworkState<T> Exhaustively', 'Handle idle, loading, loaded(T), and failed(Error) in switch.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('5. Collections & Higher-Order Functions', 'Array, Dictionary, Set, map, compactMap, flatMap, filter, reduce, and Sequence.', { difficulty: 'beginner', hours: 2.5, badge: 'recommended' }, 'COLLECTIONS', [
          st('Array, Set & Dictionary Basics', 'Value-semantic collections, O(1) Set membership, and Dictionary subscripts.', 'left', 'COLLECTIONS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Dictionary(grouping:by:) & Default Subscripts', 'Grouping records and counting frequencies with dict[key, default: 0].', 'left', 'COLLECTIONS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('map, compactMap & flatMap', 'Transforming elements, stripping nils with compactMap, and flattening.', 'left', 'COLLECTIONS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('filter, reduce & lazy Sequences', 'Aggregating values and avoiding intermediate array allocations with .lazy.', 'left', 'COLLECTIONS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Transform JSON Records with compactMap & grouping', 'Aggregate items without mutable for-loops.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Benchmark Eager vs .lazy Sequence Pipeline', 'Measure intermediate allocations on 100k items.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('6. Closures & Capture Lists', 'Trailing closure syntax, $0, @escaping vs non-escaping, and [weak self] capture lists.', { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' }, 'CLOSURES', [
          st('Trailing Closures & Shorthand Args ($0, $1)', 'Clean functional APIs, multiple trailing closures, and type inference.', 'left', 'CLOSURES', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Non-Escaping vs @escaping Closures', 'When closures outlive the function call (async callbacks, stored handlers).', 'left', 'CLOSURES', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Capture Lists ([weak self], [unowned self])', 'Preventing strong reference cycles when capturing self in escaping closures.', 'left', 'CLOSURES', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Autoclosures (@autoclosure)', 'Deferring expression evaluation in assertions and logging.', 'left', 'CLOSURES', { difficulty: 'intermediate', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Fix a Retain Cycle with [weak self]', 'Verify deinit runs when an async callback completes.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Write a Custom Retry Helper Accepting Closures', 'Support trailing closure syntax and clean error propagation.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('7. Error Handling (throws, do/catch, Result)', 'Typed & untyped throws, try / try? / try!, defer, and Result<Success, Failure>.', { difficulty: 'beginner', hours: 2.5, badge: 'recommended' }, 'ERROR HANDLING', [
          st('Error Protocol & do { try ... } catch', 'Defining domain Error enums and catching specific cases.', 'left', 'ERROR HANDLING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('try vs try? vs try!', 'Propagating, converting to Optional, and why try! is only for tests.', 'left', 'ERROR HANDLING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('defer Deterministic Cleanup', 'Guaranteeing file handles and locks release on all exit paths.', 'left', 'ERROR HANDLING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Typed Throws (Swift 6) & Result<T, E>', 'Specifying exact failure types on domain functions and async callbacks.', 'left', 'ERROR HANDLING', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Build a Codable JSON Loader with Typed Errors', 'Handle missing files and decoding failures cleanly.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Use defer to Close File Handles Safely', 'Verify cleanup runs even when early errors throw.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ]),
      ]),
      mod('Tier 2 · Should Master', 'Protocol-oriented Swift & modern concurrency: Protocols, Generics, Codable, ARC memory, async/await, Actors, and XCTest/Swift Testing.', [
        tp('8. Protocols & Protocol-Oriented Programming', 'Protocol requirements, default implementations via extension, Equatable/Hashable/Comparable, and some vs any.', { difficulty: 'intermediate', hours: 3, badge: 'recommended' }, 'PROTOCOLS', [
          st('Protocol Contracts & Extension Defaults', 'Composing capabilities instead of deep class inheritance.', 'left', 'PROTOCOLS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Synthesized Equatable, Hashable & Comparable', 'Automatic conformance on structs/enums and custom == implementations.', 'left', 'PROTOCOLS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Opaque (some Protocol) Types', 'Static dispatch performance while hiding concrete return types.', 'left', 'PROTOCOLS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Existential (any Protocol) Types', 'Heterogeneous collections and understanding existential boxing cost.', 'left', 'PROTOCOLS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Build a Cacheable Protocol with Default extension', 'Share serialization logic across multiple models.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Convert Existential any Params to Opaque some', 'Eliminate dynamic dispatch overhead in helper APIs.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('9. Generics & Associated Types', 'Generic functions/types, where clauses, associatedtype, and primary associated types (Collection<String>).', { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' }, 'GENERICS', [
          st('Generic Functions & Types', 'Writing type-safe containers and algorithms independent of concrete types.', 'left', 'GENERICS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Type Constraints & where Clauses', 'Requiring Equatable, Hashable, or matching associated types.', 'left', 'GENERICS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Protocols with associatedtype', 'Abstracting Element/Entity types in Collection and Repository protocols.', 'left', 'GENERICS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Primary Associated Types (Swift 5.7+)', 'Using some Collection<String> cleanly without verbose where clauses.', 'left', 'GENERICS', { difficulty: 'intermediate', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Implement a Generic Repository<Entity> Protocol', 'Back it with both in-memory and URLSession implementations.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Write a Generic PaginatedResult<Item: Codable>', 'Decode arbitrary API list responses cleanly.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('10. Codable & Networking (URLSession)', 'Encodable/Decodable, CodingKeys, date/key decoding strategies, and async URLSession.shared.data(from:).', { difficulty: 'beginner', hours: 2.5, badge: 'recommended' }, 'CODABLE & HTTP', [
          st('Codable & Custom CodingKeys', 'Mapping snake_case JSON to camelCase Swift properties cleanly.', 'left', 'CODABLE & HTTP', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('JSONDecoder Strategies (Dates & Keys)', 'convertFromSnakeCase, iso8601 date decoding, and custom Decodable init.', 'left', 'CODABLE & HTTP', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Async URLSession & HTTP Status Checks', 'Checking HTTPURLResponse.statusCode (200..299) before decoding.', 'left', 'CODABLE & HTTP', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('URLComponents & Request Builders', 'Safely encoding query parameters, headers, and timeouts.', 'left', 'CODABLE & HTTP', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Build a Typed Async API Client', 'Decode paginated JSON with ISO-8601 dates.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Handle Custom Nested Error Payloads', 'Decode server error JSON on 4xx/5xx responses.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('11. ARC Memory Management (weak & unowned)', 'Automatic Reference Counting, strong reference cycles between classes/closures, and weak vs unowned.', { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' }, 'ARC MEMORY', [
          st('How ARC Works (Compile-Time Retain/Release)', 'Deterministic deallocation without stop-the-world garbage collection.', 'left', 'ARC MEMORY', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Strong Reference Cycles Between Classes', 'Why two classes holding strong references to each other never deinit.', 'left', 'ARC MEMORY', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('weak (Optional) vs unowned (Guaranteed Lifetime)', 'Zeroing weak references vs non-optional unowned crash risks.', 'left', 'ARC MEMORY', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Debugging Leaks with Xcode Memory Graph', 'Finding retained objects and closure cycles visually.', 'left', 'ARC MEMORY', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Debug a Retain Cycle with Instruments / deinit', 'Verify refcounts drop to zero on navigation pop.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Fix Parent-Child Delegate Cycle with weak', 'Make delegate properties weak var on AnyObject protocols.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('12. Swift Concurrency (async/await, Task, Actors)', 'Structured concurrency, async let, withThrowingTaskGroup, cancellation, @MainActor, and Sendable.', { difficulty: 'intermediate', hours: 3.5, badge: 'recommended' }, 'CONCURRENCY', [
          st('async/await & Cooperative Thread Pool', 'Suspending without blocking OS threads; avoiding semaphore deadlocks.', 'left', 'CONCURRENCY', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('async let & withThrowingTaskGroup', 'Running parallel child tasks with automatic structured cancellation.', 'left', 'CONCURRENCY', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          st('Actor Isolation & @MainActor', 'Data-race freedom via actor mailboxes and main-thread UI safety.', 'left', 'CONCURRENCY', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Sendable & Swift 6 Strict Concurrency', 'Checking cross-actor data sharing at compile time.', 'left', 'CONCURRENCY', { difficulty: 'advanced', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Build an Actor-Backed Image/Data Cache', 'Deduplicate in-flight requests cleanly.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Fetch Dashboard Feeds in Parallel with TaskGroup', 'Cancel remaining tasks cleanly on error or view disappear.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('13. Testing (Swift Testing & XCTest)', '@Test, #expect, parameterized tests, async testing, and protocol-based mocking.', { difficulty: 'beginner', hours: 2.5, badge: 'recommended' }, 'TESTING', [
          st('Swift Testing (@Test, #expect, #require)', 'Modern expressive macro-based tests and test suites.', 'left', 'TESTING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Parameterized Tests (@Test(arguments:))', 'Running one test across multiple inputs without loop boilerplate.', 'left', 'TESTING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Async Testing & confirmation()', 'Awaiting async functions and verifying callback/stream events.', 'left', 'TESTING', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Mocking URLSession with URLProtocol', 'Testing networking layers offline and deterministically.', 'left', 'TESTING', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Write Parameterized @Test Suites for API Client', 'Test 200, 404, 500, and malformed JSON responses.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Test Actor Cache Under Concurrent Load', 'Verify single network fetch for 20 concurrent callers.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ]),
      ]),
      mod('Tier 3 · Good to Know / Advanced', 'Apple & server ecosystems: SwiftUI state, AsyncSequence, Macros, Server Swift, noncopyable types, C/C++ interop, and capstone.', [
        tp('14. SwiftUI State & Observation (@Observable)', '@State, @Binding, @Observable macro, @Environment, and unidirectional data flow.', { difficulty: 'intermediate', hours: 2.5, badge: 'optional' }, 'SWIFTUI', [
          st('@Observable vs ObservableObject', 'Fine-grained property tracking in modern SwiftUI without @Published.', 'left', 'SWIFTUI', { difficulty: 'intermediate', hours: 0.5 }),
          st('@State, @Binding & @Bindable', 'Owning state vs passing two-way bindings into child views.', 'left', 'SWIFTUI', { difficulty: 'beginner', hours: 0.5 }),
          st('@Environment Dependency Injection', 'Injecting services and theme values down the view hierarchy.', 'left', 'SWIFTUI', { difficulty: 'beginner', hours: 0.5 }),
          st('.task(id:) Modifier Lifecycle', 'Running async work tied to view appearance and auto-canceling.', 'left', 'SWIFTUI', { difficulty: 'intermediate', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Build a Searchable List View with .task(id:)', 'Cancel stale searches automatically when query changes.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          st('Migrate ObservableObject to @Observable', 'Verify reduced view body re-evaluations.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
        ]),
        tp('15. AsyncSequence & AsyncStream', 'Iterating async streams with for try await, bridging delegate/callback APIs with AsyncStream.', { difficulty: 'intermediate', hours: 2, badge: 'optional' }, 'ASYNC STREAMS', [
          st('AsyncSequence Protocol', 'Lazy async iteration over bytes, notifications, and WebSockets.', 'left', 'ASYNC STREAMS', { difficulty: 'intermediate', hours: 0.5 }),
          st('AsyncStream & Continuation', 'Wrapping legacy callback/delegate streams into structured concurrency.', 'left', 'ASYNC STREAMS', { difficulty: 'intermediate', hours: 0.5 }),
          st('Backpressure & Buffering Policies', 'bufferingNewest, bufferingOldest, and unbounded tradeoffs.', 'left', 'ASYNC STREAMS', { difficulty: 'intermediate', hours: 0.5 }),
          st('onTermination Cleanup', 'Canceling underlying timers/delegates when the consumer stops.', 'left', 'ASYNC STREAMS', { difficulty: 'intermediate', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Wrap a Timer/Location Callback in AsyncStream', 'Handle onTermination cleanup cleanly.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          st('Stream Line-by-Line File Reads with URL.lines', 'Process large files asynchronously.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
        ]),
        tp('16. Property Wrappers, Result Builders & Swift Macros', 'How @State, @AppStorage, SwiftUI @ViewBuilder, and @Observable macros work.', { difficulty: 'advanced', hours: 2.5, badge: 'optional' }, 'METAPROGRAMMING', [
          st('Property Wrappers (@propertyWrapper)', 'Encapsulating validation, UserDefaults, or clamping via wrappedValue.', 'left', 'METAPROGRAMMING', { difficulty: 'intermediate', hours: 0.5 }),
          st('Result Builders (@resultBuilder)', 'Powering declarative DSLs like SwiftUI @ViewBuilder and HTML builders.', 'left', 'METAPROGRAMMING', { difficulty: 'intermediate', hours: 0.5 }),
          st('Freestanding & Attached Macros', 'Generating boilerplate safely at compile time with SwiftSyntax.', 'left', 'METAPROGRAMMING', { difficulty: 'advanced', hours: 0.5 }),
          st('Testing Macros with SwiftSyntaxMacrosTestSupport', 'Asserting exact macro expansions and compiler diagnostics.', 'left', 'METAPROGRAMMING', { difficulty: 'advanced', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Build a Small @Clamped Property Wrapper', 'Enforce min/max bounds on struct properties.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          st('Build a Tiny HTML/Markdown @resultBuilder DSL', 'Compose nested elements declaratively.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
        ]),
        tp('17. Swift on Server (Vapor / Hummingbird) & Linux', 'Running Swift outside Apple platforms, routing, Fluent/Postgres, and Dockerized Swift.', { difficulty: 'intermediate', hours: 2.5, badge: 'optional' }, 'SERVER SWIFT', [
          st('SwiftNIO & Async HTTP Servers', 'Low-memory event-loop networking powering Vapor and Hummingbird.', 'left', 'SERVER SWIFT', { difficulty: 'intermediate', hours: 0.5 }),
          st('Routing, Middleware & Content Codable', 'Parsing JSON requests and returning typed responses cleanly.', 'left', 'SERVER SWIFT', { difficulty: 'beginner', hours: 0.5 }),
          st('Database Access (PostgresNIO / Fluent)', 'Async connection pooling and migrations on Linux.', 'left', 'SERVER SWIFT', { difficulty: 'intermediate', hours: 0.5 }),
          st('Static Linux Builds & Docker', 'Compiling small Linux containers with official Swift slim images.', 'left', 'SERVER SWIFT', { difficulty: 'intermediate', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Run a Minimal Vapor/Hummingbird JSON Endpoint', 'Test locally and build a Linux Swift container.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          st('Add Auth Middleware & Integration Tests', 'Test endpoints with XCTVapor / HummingbirdTesting.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
        ]),
        tp('18. Noncopyable Types (~Copyable) & Embedded Swift', 'Unique ownership (consuming, borrowing) in Swift 5.9+/6 for file handles and zero-overhead resources.', { difficulty: 'advanced', hours: 2, badge: 'optional' }, 'OWNERSHIP', [
          st('~Copyable Structs & Value deinit', 'Deterministic cleanup on value types without class heap allocation.', 'left', 'OWNERSHIP', { difficulty: 'advanced', hours: 0.5 }),
          st('borrowing vs consuming Parameters', 'Controlling ownership transfer explicitly in performance-critical code.', 'left', 'OWNERSHIP', { difficulty: 'advanced', hours: 0.5 }),
          st('inout Mutation & discard self', 'Consuming handles cleanly without running deinit twice.', 'left', 'OWNERSHIP', { difficulty: 'advanced', hours: 0.5 }),
          st('Embedded Swift Subset', 'Compiling tiny binaries without full runtime reflection/metadata.', 'left', 'OWNERSHIP', { difficulty: 'advanced', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Model a Single-Use FileDescriptor: ~Copyable', 'Ensure .close() consumes the handle.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5 }),
          st('Verify Compile Error on Double-Use', 'Confirm the compiler rejects using a consumed value.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
        ]),
        tp('19. C/C++ Interop & Unsafe Buffers', 'Bridging C headers via module.modulemap, UnsafeBufferPointer, and withUnsafeBytes.', { difficulty: 'advanced', hours: 2, badge: 'optional' }, 'INTEROP', [
          st('Importing C Headers via module.modulemap', 'Calling C libraries directly from SwiftPM targets.', 'left', 'INTEROP', { difficulty: 'intermediate', hours: 0.5 }),
          st('C++ Interoperability Mode', 'Calling C++ value types and std::vector directly in Swift 5.9+.', 'left', 'INTEROP', { difficulty: 'advanced', hours: 0.5 }),
          st('UnsafeBufferPointer & withUnsafeBytes', 'Scoped pointer lifetimes without leaking raw pointers.', 'left', 'INTEROP', { difficulty: 'advanced', hours: 0.5 }),
          st('Opaque C Pointers & Callbacks', 'Bridging @convention(c) function pointers safely.', 'left', 'INTEROP', { difficulty: 'advanced', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Wrap a C Library Function in a Safe Swift API', 'Use UnsafeBufferPointer safely inside a closure.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5 }),
          st('Benchmark Zero-Copy Byte Parsing', 'Parse binary headers with withUnsafeBytes.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5 }),
        ]),
        tp('20. Swift Production Capstone', 'Build a SwiftPM networking/caching library or SwiftUI app using Actors, Codable, Sendable, and Swift Testing.', { difficulty: 'intermediate', hours: 4, badge: 'recommended' }, 'CAPSTONE', [
          st('Protocol-Oriented API & Codable Models', 'Clean endpoint abstraction, typed errors, and CodingKeys.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          st('Actor Cache & Strict Concurrency', 'In-flight request deduplication with @Sendable safety.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          st('Offline URLProtocol Test Suite', 'Full Swift Testing coverage for success, retry, and error paths.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Ship an Actor-Cached API Client + SwiftUI Demo', 'Pass swift test with strict concurrency enabled.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          st('Write DocC Documentation & Usage Examples', 'Document public types and concurrency guarantees.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
        ]),
      ]),
    ],
  }),
  tpl({
    id: 'lang-php',
    category: 'Languages',
    title: 'PHP',
    shortTitle: 'PHP',
    description: 'Complete Modern PHP 8+ roadmap divided into 3 priority tiers covering strict types, OOP, Composer/PSR, PDO security, PHPUnit, and Laravel/Symfony readiness.',
    difficulty: 'beginner',
    tags: ['language', 'php', 'web', 'backend', 'composer', 'laravel', 'phpunit'],
    version: 4,
    modules: [
      mod('Tier 1 · Must Master', 'Highest priority Modern PHP 8+ core: setup & Composer, strict types, arrays, functions & closures, OOP, exceptions, HTTP superglobals, and PDO.', [
        tp('1. Modern PHP 8+ Setup, CLI & Composer', 'PHP 8.2/8.3 runtime, built-in dev server, composer.json, PSR-4 autoloading, and declare(strict_types=1);.', { difficulty: 'beginner', hours: 2.5, badge: 'recommended' }, 'SETUP', [
          st('PHP CLI & Built-In Dev Server', 'Running scripts via php -S localhost:8000 and configuring php.ini.', 'left', 'SETUP', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('declare(strict_types=1);', 'Preventing silent string-to-int type coercion in modern typed PHP.', 'left', 'SETUP', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Composer & composer.json / lock', 'Installing packages reproducibly with composer require and composer.lock.', 'left', 'SETUP', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('PSR-4 Autoloading', 'Eliminating manual require_once via namespace-to-directory mapping.', 'left', 'SETUP', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Init a Composer Project with PSR-4 src/', 'Run composer dump-autoload and execute a CLI script.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Verify strict_types TypeError Enforcement', 'Test passing string "5" to an int parameter with strict_types=1.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('2. Types, Unions, match & Nullsafe (?->)', 'Scalar/union/nullable types, === strict equality, match expressions, and ?-> nullsafe operator.', { difficulty: 'beginner', hours: 2.5, badge: 'recommended' }, 'TYPES & SYNTAX', [
          st('Strict Equality (===) vs Loose (==)', 'Avoiding classic PHP loose comparison coercion bugs.', 'left', 'TYPES & SYNTAX', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Union, Intersection & Nullable Types', 'int|string, ?User, Countable&Iterator, and mixed/never.', 'left', 'TYPES & SYNTAX', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('match Expressions', 'Strict === comparison, no fallthrough, and returning values directly.', 'left', 'TYPES & SYNTAX', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Nullsafe (?->) & Null Coalescing (??)', 'Chaining $user?->profile()?->city ?? "N/A" cleanly.', 'left', 'TYPES & SYNTAX', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Refactor switch & Nested isset Checks', 'Use match and ?-> + ?? cleanly.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Add Strict Return & Param Types to Legacy File', 'Eliminate untyped mixed functions.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('3. Arrays & Array Functions', 'Indexed vs associative arrays, array_map, array_filter, array_reduce, array_column, and unpacking (...).', { difficulty: 'beginner', hours: 2.5, badge: 'recommended' }, 'ARRAYS', [
          st('Indexed vs Associative Arrays', 'Ordered maps under the hood, array_is_list(), and [a, b] destructuring.', 'left', 'ARRAYS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('array_map, array_filter & array_reduce', 'Transforming and filtering lists declaratively without temp loops.', 'left', 'ARRAYS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('array_column, array_key_exists vs isset', 'Extracting fields and indexing records by ID safely.', 'left', 'ARRAYS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Spread Operator (...) & Key Merging', 'Combining arrays and unpacking string-keyed maps in PHP 8.1+.', 'left', 'ARRAYS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Transform & Index API Records with array_column', 'Filter, map, and key records by ID cleanly.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Aggregate Order Totals with array_reduce', 'Group and sum line items by category.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('4. Functions, Named Args, Closures & Arrow Functions', 'Named arguments, variadics (...$args), closures (use ($x)), fn($x) => ..., and first-class callables.', { difficulty: 'beginner', hours: 2.5, badge: 'recommended' }, 'FUNCTIONS', [
          st('Named Arguments & Default Values', 'Self-documenting calls like createUser(email: $e, isAdmin: false).', 'left', 'FUNCTIONS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Variadic Functions (...$args)', 'Accepting arbitrary typed arguments cleanly.', 'left', 'FUNCTIONS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Closures (use) vs Arrow Functions (fn)', 'Explicit value/ref capture vs automatic by-value capture in fn().', 'left', 'FUNCTIONS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('First-Class Callable Syntax (strlen(...))', 'Passing methods and functions as Closure instances.', 'left', 'FUNCTIONS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Write a Pipeline Helper with First-Class Callables', 'Compose strlen(...) and custom closures.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Refactor Boolean Flag Calls to Named Args', 'Improve readability of multi-argument helpers.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('5. Modern OOP (Constructor Promotion, readonly, Enums)', 'Constructor property promotion, readonly classes/properties, backed enums, interfaces, and traits.', { difficulty: 'intermediate', hours: 3, badge: 'recommended' }, 'OOP', [
          st('Constructor Property Promotion', 'Declaring and assigning properties directly in __construct().', 'left', 'OOP', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('readonly Properties & Classes', 'Concise immutable DTOs and value objects without boilerplate.', 'left', 'OOP', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Backed Enums (enum Status: string)', 'Type-safe domain states with methods instead of magic strings.', 'left', 'OOP', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Interfaces, Abstract Classes & Traits', 'Clean contracts and horizontal code reuse without trait abuse.', 'left', 'OOP', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Model an Order with readonly DTO & Backed enum', 'Implement state transition methods cleanly.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Implement a NotificationInterface with 2 Adapters', 'Swap Email and Slack senders via DI.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('6. Exceptions & Error Handling', 'Throwable, Exception vs Error, try/catch/finally, custom domain exceptions, and set_exception_handler.', { difficulty: 'beginner', hours: 2.5, badge: 'recommended' }, 'ERRORS', [
          st('Throwable Hierarchy (Exception vs Error)', 'Distinguishing recoverable domain exceptions from TypeError/ParseError.', 'left', 'ERRORS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Custom Domain Exceptions & Chaining', 'Wrapping low-level DB/HTTP errors with $previous exception.', 'left', 'ERRORS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Global Exception Handler & Error Reporting', 'E_ALL in dev vs logging full traces internally in prod.', 'left', 'ERRORS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Never Expose Stack Traces in Production', 'Setting display_errors=0 and returning clean JSON/HTML.', 'left', 'ERRORS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Build a Central JSON Exception Handler', 'Map domain exceptions to 400/404/500 HTTP responses.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Create Custom ValidationException with Field Errors', 'Return structured field messages cleanly.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('7. PDO & SQL Injection Prevention', 'Connecting with PDO, ERRMODE_EXCEPTION, prepared statements (prepare/execute), and transactions.', { difficulty: 'intermediate', hours: 3, badge: 'recommended' }, 'PDO & DATABASE', [
          st('PDO Connection & ERRMODE_EXCEPTION', 'Configuring charset=utf8mb4, emulate_prepares=false, and FETCH_ASSOC.', 'left', 'PDO & DATABASE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Prepared Statements (prepare / execute)', 'Binding parameters (? / :name) to eliminate SQL injection.', 'left', 'PDO & DATABASE', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
          st('Transactions (beginTransaction / commit / rollBack)', 'Atomic multi-statement writes with try/catch rollback.', 'left', 'PDO & DATABASE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Allowlisting Dynamic ORDER BY / Columns', 'Safely handling sort columns that cannot be bound as params.', 'left', 'PDO & DATABASE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Build a PDO Repository with Prepared Queries', 'Implement CRUD + transaction transfer safely.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Test SQLi Payloads Against Your Repository', 'Verify bound params neutralize OR 1=1 attacks.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ]),
      ]),
      mod('Tier 2 · Should Master', 'Professional PHP engineering: Web security (XSS/CSRF/passwords), PSR standards, PHPUnit, PHPStan static analysis, and REST APIs.', [
        tp('8. Web Security (XSS, CSRF, Sessions & Passwords)', 'htmlspecialchars, CSRF tokens, password_hash/password_verify (Argon2/bcrypt), and HttpOnly cookies.', { difficulty: 'intermediate', hours: 3, badge: 'recommended' }, 'SECURITY', [
          st('Output Escaping (htmlspecialchars ENT_QUOTES)', 'Preventing reflected and stored XSS in HTML templates.', 'left', 'SECURITY', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('CSRF Tokens & SameSite Cookies', 'Generating per-session tokens and verifying with hash_equals().', 'left', 'SECURITY', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('password_hash & password_verify', 'Using PASSWORD_DEFAULT / Argon2id and password_needs_rehash().', 'left', 'SECURITY', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Session Hardening', 'session_regenerate_id(true) on login, HttpOnly, Secure, SameSite=Lax.', 'left', 'SECURITY', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Build a Secure Login + CSRF-Protected Form', 'Verify password hashing and session regeneration.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Audit a Legacy PHP Form for XSS & CSRF', 'Fix unescaped echoes and add hash_equals CSRF check.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('9. PSR Standards (PSR-1, PSR-4, PSR-7, PSR-12, PSR-15)', 'Coding style, HTTP message interfaces, middleware pipelines, and framework-agnostic interoperability.', { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' }, 'PSR STANDARDS', [
          st('PSR-1 & PSR-12 Coding Style', 'Consistent formatting across PHP teams and tools.', 'left', 'PSR STANDARDS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('PSR-7 HTTP Messages', 'Immutable ServerRequestInterface and ResponseInterface abstractions.', 'left', 'PSR STANDARDS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('PSR-15 Middleware & RequestHandlers', 'Composable auth, logging, and CORS middleware pipelines.', 'left', 'PSR STANDARDS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('PSR-11 Container & PSR-3 Logger', 'Swapping DI containers and Monolog cleanly across libraries.', 'left', 'PSR STANDARDS', { difficulty: 'intermediate', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Write a PSR-15 Timing & Auth Middleware', 'Test with Slim or Nyholm PSR-7.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          st('Wire Monolog (PSR-3) to Rotating Log Files', 'Log structured JSON context per request.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
        ]),
        tp('10. Testing with PHPUnit / Pest', 'Assertions, data providers, mocking interfaces, and testing HTTP handlers.', { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' }, 'TESTING', [
          st('PHPUnit & Pest Test Structure', 'Arrange-Act-Assert, setUp() fixtures, and readable Pest expectations.', 'left', 'TESTING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('#[DataProvider] Parameterized Tests', 'Testing many input/output cases cleanly in one test method.', 'left', 'TESTING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('expectException & Edge-Case Coverage', 'Asserting exact exception classes and messages.', 'left', 'TESTING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Fakes & Mocks via Interfaces', 'Stubbing repositories and HTTP clients deterministically.', 'left', 'TESTING', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Write a Data-Driven PHPUnit Suite', 'Cover validation, exceptions, and repository fakes.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Test a PSR-7 Endpoint with In-Memory SQLite', 'Verify 201, 422, and 404 responses end-to-end.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('11. Static Analysis (PHPStan / Psalm) & Pint/CS-Fixer', 'Catching type bugs before runtime with PHPStan levels 0–9 and automated formatting.', { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' }, 'STATIC ANALYSIS', [
          st('PHPStan Levels (0 to 9/max)', 'Progressive strictness from basic undefined vars to strict mixed checks.', 'left', 'STATIC ANALYSIS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('PHPDoc Generics & Array Shapes', 'Annotating array<int, User> and array{id: int, name: string}.', 'left', 'STATIC ANALYSIS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Baseline Files for Legacy Projects', 'Introducing PHPStan cleanly without fixing 5,000 old errors on day 1.', 'left', 'STATIC ANALYSIS', { difficulty: 'intermediate', hours: 0.5 }),
          st('Laravel Pint / PHP-CS-Fixer', 'Auto-fixing PSR-12 style in pre-commit and CI.', 'left', 'STATIC ANALYSIS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Run PHPStan Level 8 on a Project', 'Fix nullable and array-shape warnings cleanly.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Add Pint + PHPStan to GitHub Actions CI', 'Enforce zero static errors on PRs.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
        ]),
        tp('12. Attributes (#[Route]) & Reflection', 'PHP 8 native attributes replacing docblock annotations, and reading attributes via ReflectionClass.', { difficulty: 'intermediate', hours: 2.5, badge: null }, 'ATTRIBUTES', [
          st('Defining Custom #[Attribute] Classes', 'Attribute::TARGET_METHOD, TARGET_CLASS, and IS_REPEATABLE flags.', 'left', 'ATTRIBUTES', { difficulty: 'intermediate', hours: 0.5 }),
          st('Reading Attributes via ReflectionClass', 'Inspecting class/method/property metadata at runtime.', 'left', 'ATTRIBUTES', { difficulty: 'intermediate', hours: 0.5 }),
          st('Caching Reflection Metadata', 'Avoiding repeated reflection overhead in production requests.', 'left', 'ATTRIBUTES', { difficulty: 'intermediate', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Build a Mini #[Route("/users")] Attribute Router', 'Scan controller methods and dispatch paths.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          st('Build a Simple #[Required] / #[MinLength] Validator', 'Validate DTO properties using attributes.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
        ]),
        tp('13. Generators, Streams & File Handling', 'yield memory-efficient iteration, SplFileObject, and fopen/fgetcsv streaming.', { difficulty: 'intermediate', hours: 2, badge: null }, 'GENERATORS', [
          st('yield Generators for Large Datasets', 'Streaming 1M CSV/DB rows in constant O(1) memory.', 'left', 'GENERATORS', { difficulty: 'intermediate', hours: 0.5 }),
          st('yield from & Key-Value Generators', 'Composing sub-generators cleanly.', 'left', 'GENERATORS', { difficulty: 'intermediate', hours: 0.5 }),
          st('SplFileObject & Safe File Uploads', 'Validating MIME types with finfo_file and storing outside webroot.', 'left', 'GENERATORS', { difficulty: 'intermediate', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Stream-Process a Large CSV with a Generator', 'Filter and export rows without hitting memory_limit.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          st('Build a Safe File Upload Handler', 'Check finfo MIME, random filename, and size limit.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
        ]),
      ]),
      mod('Tier 3 · Good to Know / Advanced', 'Frameworks & production PHP: Laravel/Symfony architecture, queues, OPcache/JIT, async PHP, and capstone.', [
        tp('14. Laravel / Symfony Ecosystem Architecture', 'Service container, Eloquent vs Doctrine ORM, migrations, queues, and validation requests.', { difficulty: 'intermediate', hours: 3, badge: 'recommended' }, 'FRAMEWORKS', [
          st('Service Container & Auto-Wiring', 'Resolving constructor dependencies automatically via reflection.', 'left', 'FRAMEWORKS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Routing, Middleware & Form Requests', 'Structured request lifecycle and validation in Laravel and Symfony.', 'left', 'FRAMEWORKS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Eloquent vs Doctrine ORM', 'Active Record convenience vs Data Mapper domain purity.', 'left', 'FRAMEWORKS', { difficulty: 'intermediate', hours: 0.5 }),
          st('N+1 Query Prevention (Eager Loading)', 'Using with() in Eloquent and JOIN FETCH in Doctrine.', 'left', 'FRAMEWORKS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Build a Resource API in Laravel or Slim', 'Include migrations, validation, and feature tests.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Fix an N+1 Query with Eager Loading', 'Verify query count drops from N+1 to 2.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('15. Background Jobs, Queues & Scheduling', 'Offloading emails/webhooks to Redis queues, retries, and cron schedulers.', { difficulty: 'intermediate', hours: 2.5, badge: 'optional' }, 'QUEUES', [
          st('Async Queue Workers', 'Separating fast HTTP responses from slow I/O jobs.', 'left', 'QUEUES', { difficulty: 'intermediate', hours: 0.5 }),
          st('Retries, Backoff & Failed-Job Tables', 'Idempotent job handlers and inspecting failed dead-letter jobs.', 'left', 'QUEUES', { difficulty: 'intermediate', hours: 0.5 }),
          st('Scheduled Tasks & Overlapping Locks', 'Running cron jobs safely across multiple app replicas.', 'left', 'QUEUES', { difficulty: 'intermediate', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Dispatch a Retriable Job to Redis Queue', 'Handle failed jobs with dead-letter inspection.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          st('Add Overlapping Lock to a Scheduled Command', 'Prevent two cron instances from running concurrently.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
        ]),
        tp('16. PHP-FPM, OPcache, Preloading & JIT', 'How PHP executes requests, OPcache bytecode caching, pm.max_children tuning, and FrankenPHP/Swoole.', { difficulty: 'advanced', hours: 2.5, badge: 'optional' }, 'PERFORMANCE', [
          st('PHP-FPM Process Manager & Pool Tuning', 'static vs dynamic vs ondemand and sizing pm.max_children to RAM.', 'left', 'PERFORMANCE', { difficulty: 'intermediate', hours: 0.5 }),
          st('OPcache Bytecode Caching & Preloading', 'Why OPcache eliminates re-parsing PHP files on every request.', 'left', 'PERFORMANCE', { difficulty: 'intermediate', hours: 0.5 }),
          st('PHP 8 JIT Tradeoffs', 'When JIT helps CPU-heavy math vs typical I/O web apps.', 'left', 'PERFORMANCE', { difficulty: 'advanced', hours: 0.5 }),
          st('Long-Running Workers (FrankenPHP / RoadRunner)', 'Keeping frameworks booted in memory for sub-10ms responses.', 'left', 'PERFORMANCE', { difficulty: 'advanced', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Verify OPcache Config & Benchmark FPM vs FrankenPHP', 'Compare requests/sec with wrk or hey.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          st('Calculate Optimal pm.max_children for 2GB RAM', 'Measure per-worker RSS under load.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
        ]),
        tp('17. Fibers & Async PHP (ReactPHP / Amp)', 'Cooperative multitasking with PHP 8.1 Fibers and non-blocking event loops.', { difficulty: 'advanced', hours: 2, badge: 'optional' }, 'ASYNC PHP', [
          st('PHP 8.1+ Fiber Primitives', 'Suspending and resuming execution stacks cleanly.', 'left', 'ASYNC PHP', { difficulty: 'advanced', hours: 0.5 }),
          st('Event Loops (Revolt / Amp / ReactPHP)', 'Running concurrent HTTP and DB I/O without blocking.', 'left', 'ASYNC PHP', { difficulty: 'advanced', hours: 0.5 }),
          st('Avoiding Global State in Long-Lived Loops', 'Preventing memory leaks and cross-request state pollution.', 'left', 'ASYNC PHP', { difficulty: 'advanced', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Run Concurrent HTTP Requests with Amp', 'Observe parallel I/O completion.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5 }),
          st('Build a Simple Fiber Scheduler Demo', 'Interleave two cooperative tasks cleanly.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5 }),
        ]),
        tp('18. REST API Design & OpenAPI in PHP', 'JSON error envelopes, pagination, rate limiting, and OpenAPI attribute generation.', { difficulty: 'intermediate', hours: 2.5, badge: 'optional' }, 'API DESIGN', [
          st('API Resources & Consistent Serialization', 'Transforming models into stable JSON contracts.', 'left', 'API DESIGN', { difficulty: 'beginner', hours: 0.5 }),
          st('Stateless Auth (JWT / Sanctum) & Rate Limits', 'Protecting APIs with scoped tokens and throttling.', 'left', 'API DESIGN', { difficulty: 'intermediate', hours: 0.5 }),
          st('OpenAPI Generation (zircote/swagger-php)', 'Generating OpenAPI 3 specs from PHP 8 attributes.', 'left', 'API DESIGN', { difficulty: 'intermediate', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Document & Test an OpenAPI PHP Endpoint', 'Validate responses against your schema.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          st('Add Per-User Rate Limiting Middleware', 'Return 429 with Retry-After header.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
        ]),
        tp('19. Deployment & Docker for PHP', 'Multi-stage Composer builds, php-fpm + Nginx / FrankenPHP, zero-downtime migrations, and healthchecks.', { difficulty: 'intermediate', hours: 2.5, badge: 'optional' }, 'DEPLOYMENT', [
          st('Production php.ini & Autoloader Optimization', 'Disabling display_errors, composer install --no-dev -o.', 'left', 'DEPLOYMENT', { difficulty: 'beginner', hours: 0.5 }),
          st('Multi-Stage PHP Dockerfiles', 'Installing only required extensions and leaving Composer out of runtime.', 'left', 'DEPLOYMENT', { difficulty: 'intermediate', hours: 0.5 }),
          st('Zero-Downtime Migrations & Healthchecks', 'Running migrations safely before shifting FPM/Nginx traffic.', 'left', 'DEPLOYMENT', { difficulty: 'intermediate', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Containerize a PHP 8.3 App with Compose', 'Wire app + Postgres + Redis cleanly.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          st('Add /healthz Checking DB & Redis Connectivity', 'Return 503 if dependencies are down.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
        ]),
        tp('20. Modern PHP Capstone', 'Ship a strict-typed PHP 8+ REST API (Slim or Laravel) with PDO/ORM, PHPStan Level 8, and PHPUnit tests.', { difficulty: 'intermediate', hours: 4, badge: 'recommended' }, 'CAPSTONE', [
          st('Strict Types, PSR-4 & Security', 'Prepared statements, password hashing, validation, and clean errors.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          st('Quality Gates (PHPStan + Pint + PHPUnit)', 'Zero static analysis errors and full endpoint test coverage.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          st('Dockerized Production Stack', 'PHP 8.3 + OPcache + Postgres + Redis healthchecks.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Build a Task / Bookmark API with Auth & Tests', 'Run composer test and composer analyse in CI.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          st('Publish OpenAPI Docs & Setup README', 'Verify fresh clone spins up cleanly via Docker Compose.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
        ]),
      ]),
    ],
  }),
  tpl({
    id: 'lang-sql',
    category: 'Languages',
    title: 'SQL',
    shortTitle: 'SQL',
    description: 'Complete SQL roadmap divided into 3 priority tiers covering SELECT, joins, aggregations, CTEs, window functions, DDL/DML, transactions, indexing, and query tuning.',
    difficulty: 'beginner',
    tags: ['language', 'sql', 'database', 'postgres', 'analytics', 'indexing', 'window-functions'],
    version: 4,
    modules: [
      mod('Tier 1 · Must Master', 'Highest priority SQL core: SELECT & filtering, sorting & pagination, NULL semantics, aggregations & HAVING, joins, subqueries, and DML/DDL.', [
        tp('1. SELECT, WHERE & Logical Execution Order', 'SQL clause order (FROM -> WHERE -> GROUP BY -> HAVING -> SELECT -> ORDER BY -> LIMIT) and predicates.', { difficulty: 'beginner', hours: 2.5, badge: 'recommended' }, 'QUERY BASICS', [
          st('SQL Logical Execution Order', 'Why you cannot reference a SELECT alias inside WHERE.', 'left', 'QUERY BASICS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Filtering (WHERE, AND/OR, IN, BETWEEN)', 'Operator precedence (use parentheses!) and range predicates.', 'left', 'QUERY BASICS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Pattern Matching (LIKE, ILIKE, Regex)', 'Wildcards % and _, case-insensitivity, and escaping.', 'left', 'QUERY BASICS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('ORDER BY, DISTINCT & LIMIT/OFFSET', 'Deterministic sorting with tie-breaker columns (ORDER BY ts DESC, id DESC).', 'left', 'QUERY BASICS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Write 10 Filtering & Sorting Queries', 'Practice IN, BETWEEN, DISTINCT, and multi-column ORDER BY.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Fix an Operator Precedence Bug in WHERE', 'Add parentheses around OR conditions combined with AND.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('2. Three-Valued Logic (NULL) & COALESCE', 'Why NULL = NULL is UNKNOWN (not TRUE), IS NULL, IS NOT DISTINCT FROM, COALESCE, and NULLIF.', { difficulty: 'beginner', hours: 2.5, badge: 'recommended' }, 'NULL SEMANTICS', [
          st('TRUE, FALSE & UNKNOWN (3-Valued Logic)', 'Why NULL = NULL and NULL <> 5 evaluate to UNKNOWN.', 'left', 'NULL SEMANTICS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('IS NULL & IS NOT DISTINCT FROM', 'Null-safe equality comparisons across nullable columns.', 'left', 'NULL SEMANTICS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('The NOT IN (NULL) Trap', 'Why x NOT IN (1, NULL) always returns 0 rows.', 'left', 'NULL SEMANTICS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('COALESCE & NULLIF', 'Providing fallback defaults and preventing divide-by-zero (x / NULLIF(y, 0)).', 'left', 'NULL SEMANTICS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Fix a NOT IN Bug with NOT EXISTS', 'Handle nullable subqueries safely.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Write Safe Division & Fallback Reports', 'Use COALESCE and NULLIF on sparse metrics.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('3. Aggregations, GROUP BY & HAVING', 'COUNT(*) vs COUNT(col), SUM, AVG, MIN/MAX, GROUP BY, HAVING, and conditional FILTER (WHERE ...).', { difficulty: 'beginner', hours: 2.5, badge: 'recommended' }, 'AGGREGATION', [
          st('COUNT(*) vs COUNT(col) vs COUNT(DISTINCT)', 'How NULLs are ignored by aggregates (except COUNT(*)).', 'left', 'AGGREGATION', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('GROUP BY Rules & Granularity', 'Every non-aggregated SELECT column must appear in GROUP BY.', 'left', 'AGGREGATION', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('WHERE vs HAVING', 'Filtering rows before grouping vs filtering groups after aggregation.', 'left', 'AGGREGATION', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Conditional Aggregation (CASE / FILTER)', 'Pivoting counts in a single table scan.', 'left', 'AGGREGATION', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Build a Monthly Revenue & Cohort Summary', 'Use GROUP BY, HAVING, and conditional SUM(CASE ...).', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Compare COUNT(*) vs COUNT(discount_code)', 'Verify NULL handling on optional columns.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('4. Joins (INNER, LEFT, FULL, CROSS, Self-Join)', 'Relational set matching, preserving unmatched rows with LEFT JOIN, ON vs WHERE filter trap, and self-joins.', { difficulty: 'beginner', hours: 3.5, badge: 'recommended' }, 'JOINS', [
          st('INNER vs LEFT vs FULL OUTER Join', 'Understanding which unmatched rows survive and turn NULL.', 'left', 'JOINS', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
          st('ON vs WHERE Filter Trap on LEFT JOIN', 'Why putting right-table WHERE filters silently turns LEFT into INNER.', 'left', 'JOINS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Self-Joins & CROSS JOIN', 'Querying employee-manager hierarchies and generating Cartesian combinations.', 'left', 'JOINS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Preventing Join Fan-Out (1:N Multiplication)', 'Aggregating child tables before joining to avoid inflated SUMs.', 'left', 'JOINS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Find Users Without Orders (Anti-Join)', 'Solve with both LEFT JOIN ... IS NULL and NOT EXISTS.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Query an Employee-Manager Hierarchy', 'Use a self-join to pair employees with managers.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('5. Set Operations (UNION, INTERSECT, EXCEPT)', 'UNION vs UNION ALL (dedup cost), INTERSECT, EXCEPT, and column-compatibility rules.', { difficulty: 'beginner', hours: 2, badge: 'recommended' }, 'SET OPS', [
          st('UNION ALL vs UNION', 'Preferring UNION ALL when duplicates are impossible (avoids sort/hash).', 'left', 'SET OPS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('INTERSECT & EXCEPT', 'Finding common rows or set differences between two queries.', 'left', 'SET OPS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Column Type & ORDER BY Rules', 'Matching column counts/types and placing ORDER BY at the end.', 'left', 'SET OPS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Diff Two Snapshot Tables with EXCEPT', 'Find added and removed rows between two imports.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Combine Archive + Live Tables with UNION ALL', 'Query partitioned historical data cleanly.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
        ]),
        tp('6. Subqueries (EXISTS, IN, Scalar, Lateral)', 'Non-correlated vs correlated subqueries, EXISTS short-circuiting, and LATERAL joins.', { difficulty: 'intermediate', hours: 3, badge: 'recommended' }, 'SUBQUERIES', [
          st('Scalar & Table Subqueries', 'Using subqueries in SELECT, FROM, and WHERE.', 'left', 'SUBQUERIES', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('EXISTS vs IN Short-Circuiting', 'Why EXISTS stops at first match and handles NULLs safely.', 'left', 'SUBQUERIES', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Correlated Subqueries', 'Subqueries referencing outer-row columns per candidate row.', 'left', 'SUBQUERIES', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('CROSS JOIN LATERAL / OUTER APPLY', 'Top-N-per-group queries with clean per-row subqueries.', 'left', 'SUBQUERIES', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Fetch Latest Order Per Customer', 'Solve using LATERAL or correlated subquery.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Rewrite Slow IN Subquery to EXISTS', 'Compare query plans on large tables.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('7. DDL, Constraints & Safe DML (INSERT, UPDATE, DELETE)', 'CREATE TABLE, PRIMARY KEY, FOREIGN KEY, UNIQUE, CHECK, ON CONFLICT (UPSERT), and RETURNING.', { difficulty: 'beginner', hours: 3, badge: 'recommended' }, 'DDL & DML', [
          st('Constraints (PK, FK, UNIQUE, CHECK, NOT NULL)', 'Enforcing data integrity inside the database engine.', 'left', 'DDL & DML', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Foreign Key Actions (CASCADE, RESTRICT, SET NULL)', 'Controlling child row behavior on parent delete/update.', 'left', 'DDL & DML', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('UPSERT (ON CONFLICT DO UPDATE) & RETURNING', 'Atomic insert-or-update and returning generated IDs.', 'left', 'DDL & DML', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          st('Safe UPDATE/DELETE Discipline', 'Testing with SELECT or inside a BEGIN; ... ROLLBACK; block first.', 'left', 'DDL & DML', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Design an Orders Schema with Foreign Keys & Checks', 'Enforce quantity > 0 and cascade/restrict rules.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Write an Idempotent UPSERT Inventory Script', 'Use ON CONFLICT ... DO UPDATE RETURNING *.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ]),
      ]),
      mod('Tier 2 · Should Master', 'Analytical & production SQL: CTEs, Window Functions, Transactions & Locks, Indexes, and EXPLAIN ANALYZE.', [
        tp('8. Common Table Expressions (CTEs) & Recursive CTEs', 'Readable WITH pipelines, chaining transformations, and WITH RECURSIVE for trees/graphs.', { difficulty: 'intermediate', hours: 3, badge: 'recommended' }, 'CTEs', [
          st('Structuring Multi-Step Queries with WITH', 'Breaking complex reports into named, readable stages.', 'left', 'CTEs', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('CTE Materialization (Inline vs MATERIALIZED)', 'How Postgres optimizes CTEs and when to force materialization.', 'left', 'CTEs', { difficulty: 'intermediate', hours: 0.5 }),
          st('WITH RECURSIVE Anatomy', 'Anchor member + UNION ALL + recursive member.', 'left', 'CTEs', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          st('Cycle & Depth Guards in Graphs', 'Preventing infinite loops with depth limits or CYCLE clauses.', 'left', 'CTEs', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Traverse a Category Tree with WITH RECURSIVE', 'Compute full breadcrumb paths and depth levels.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Generate Missing Calendar Dates Recursively', 'Build a 30-day date spine for zero-fill reports.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('9. Window Functions (OVER, PARTITION BY, RANK, LAG)', 'ROW_NUMBER, RANK, DENSE_RANK, LAG/LEAD, running totals, and frame clauses (ROWS BETWEEN).', { difficulty: 'intermediate', hours: 4, badge: 'recommended' }, 'WINDOW FUNCTIONS', [
          st('PARTITION BY & ORDER BY Inside OVER()', 'Computing row-level analytics without collapsing rows like GROUP BY.', 'left', 'WINDOW FUNCTIONS', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          st('ROW_NUMBER vs RANK vs DENSE_RANK', 'Top-N per group and tie-handling differences (1,2,2,4 vs 1,2,2,3).', 'left', 'WINDOW FUNCTIONS', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          st('LAG, LEAD, FIRST_VALUE & NTH_VALUE', 'Comparing current row to previous/next row for MoM deltas.', 'left', 'WINDOW FUNCTIONS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Frame Clauses (ROWS vs RANGE BETWEEN)', 'Running sums and 7-day moving averages accurately.', 'left', 'WINDOW FUNCTIONS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Top 3 Products Per Category', 'Rank with DENSE_RANK() inside a CTE and filter <= 3.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Compute 7-Day Moving Average & MoM Growth', 'Use LAG and AVG() OVER (ROWS BETWEEN 6 PRECEDING AND CURRENT ROW).', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('10. Dates, Times, Strings & JSONB', 'TIMESTAMPTZ vs TIMESTAMP, DATE_TRUNC, INTERVAL, string functions, and Postgres JSONB operators.', { difficulty: 'beginner', hours: 2.5, badge: 'recommended' }, 'TYPES & JSONB', [
          st('TIMESTAMPTZ vs TIMESTAMP', 'Always storing UTC instants and converting at display time.', 'left', 'TYPES & JSONB', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('DATE_TRUNC, EXTRACT & INTERVAL', 'Bucketing events by hour/day/week/month and date arithmetic.', 'left', 'TYPES & JSONB', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('String Functions & Regex (SPLIT_PART, STRING_AGG)', 'Aggregating strings and parsing delimited tokens in SQL.', 'left', 'TYPES & JSONB', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('JSONB Operators (->, ->>, @>, jsonb_array_elements)', 'Querying nested JSONB and accelerating with GIN indexes.', 'left', 'TYPES & JSONB', { difficulty: 'intermediate', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Bucket Events by Week with DATE_TRUNC + generate_series', 'Fill zero-count weeks cleanly.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Extract & Filter Nested JSONB Tags', 'Query JSON arrays with @> and unnest elements.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
        ]),
        tp('11. Transactions, Isolation Levels & Locking', 'ACID, READ COMMITTED vs REPEATABLE READ vs SERIALIZABLE, SELECT ... FOR UPDATE, and deadlocks.', { difficulty: 'intermediate', hours: 3, badge: 'recommended' }, 'TRANSACTIONS', [
          st('ACID & Concurrency Anomalies', 'Dirty reads, non-repeatable reads, phantom reads, and write skew.', 'left', 'TRANSACTIONS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Isolation Levels in Practice', 'READ COMMITTED default vs REPEATABLE READ snapshot vs SERIALIZABLE.', 'left', 'TRANSACTIONS', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          st('Row Locks (FOR UPDATE, SKIP LOCKED)', 'Preventing double-spending and building SQL job queues.', 'left', 'TRANSACTIONS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Deadlocks & Consistent Lock Ordering', 'How DBs detect lock cycles and why apps must retry serialization errors.', 'left', 'TRANSACTIONS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Implement Safe Inventory Decrement', 'Compare atomic UPDATE ... WHERE stock >= $1 vs FOR UPDATE.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Build a Job Queue Claim Query with SKIP LOCKED', 'Allow multiple workers to claim distinct jobs concurrently.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('12. Indexes & SARGable Queries', 'B-Tree indexes, composite leftmost-prefix rule, covering indexes (INCLUDE), partial indexes, and SARGability.', { difficulty: 'intermediate', hours: 3.5, badge: 'recommended' }, 'INDEXING', [
          st('B-Tree Index Mechanics', 'Sorted balanced tree lookups, equality vs range scans, and write overhead.', 'left', 'INDEXING', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Composite Indexes & Leftmost Prefix', 'Why (tenant_id, created_at) helps tenant_id = ? but not created_at = ? alone.', 'left', 'INDEXING', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          st('SARGable Predicates', 'Why WHERE YEAR(created_at) = 2026 kills index usage vs range >= & <.', 'left', 'INDEXING', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          st('Partial & Covering Indexes (INCLUDE)', 'Index-Only Scans and indexing only WHERE deleted_at IS NULL.', 'left', 'INDEXING', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Rewrite 5 Non-SARGable Queries', 'Fix function-wrapped columns and leading %like wildcards.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Design Optimal Composite + Partial Indexes', 'Verify Index-Only Scan in EXPLAIN.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('13. EXPLAIN ANALYZE & Query Plan Tuning', 'Reading Seq Scan vs Index Scan vs Bitmap Scan, Nested Loop vs Hash Join, and row-estimate mismatches.', { difficulty: 'advanced', hours: 3, badge: 'recommended' }, 'QUERY TUNING', [
          st('Reading EXPLAIN (ANALYZE, BUFFERS)', 'Actual time, rows, shared hit/read buffers, and loop counts.', 'left', 'QUERY TUNING', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          st('Seq Scan vs Index Scan vs Bitmap Heap Scan', 'When sequential scans are actually faster on small or low-selectivity tables.', 'left', 'QUERY TUNING', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Join Algorithms (Nested Loop, Hash, Merge)', 'When each join shines and diagnosing memory-spilling sorts/hashes.', 'left', 'QUERY TUNING', { difficulty: 'advanced', hours: 0.5, badge: 'recommended' }),
          st('Planner Statistics & ANALYZE', 'Diagnosing stale row estimates that pick bad join orders.', 'left', 'QUERY TUNING', { difficulty: 'intermediate', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Optimize a Slow 1M-Row Report Query', 'Inspect EXPLAIN ANALYZE, add a composite index, and verify 10x+ speedup.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Diagnose a Bad Row-Estimate Plan', 'Run ANALYZE and compare planner estimates vs actual rows.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ]),
      ]),
      mod('Tier 3 · Good to Know / Advanced', 'Scale & advanced SQL: Views/Materialized Views, Partitioning, Keyset Pagination, Full-Text Search, and capstone.', [
        tp('14. Views & Materialized Views', 'Virtual views for abstraction vs precomputed materialized views (REFRESH CONCURRENTLY).', { difficulty: 'intermediate', hours: 2, badge: 'optional' }, 'VIEWS', [
          st('Standard Views (Security & Abstraction)', 'Hiding joins and restricting columns without duplicating data.', 'left', 'VIEWS', { difficulty: 'beginner', hours: 0.5 }),
          st('Materialized Views for Heavy Dashboards', 'Caching expensive aggregations on disk for sub-10ms reads.', 'left', 'VIEWS', { difficulty: 'intermediate', hours: 0.5 }),
          st('REFRESH MATERIALIZED VIEW CONCURRENTLY', 'Refreshing without blocking concurrent dashboard readers.', 'left', 'VIEWS', { difficulty: 'intermediate', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Create & Refresh a Materialized Summary View', 'Add a unique index to enable REFRESH CONCURRENTLY.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          st('Compare Read Latency: Raw Query vs MatView', 'Measure buffer hits and execution ms.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
        ]),
        tp('15. Keyset (Cursor) Pagination vs OFFSET', 'Why OFFSET 100000 scans and discards rows, and using (created_at, id) < ($1, $2) keyset pagination.', { difficulty: 'intermediate', hours: 2, badge: 'recommended' }, 'PAGINATION', [
          st('Why OFFSET Degrades at Deep Pages', 'O(N) skip cost and duplicate/skipped items when rows insert.', 'left', 'PAGINATION', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Tuple Keyset Seek ((created_at, id) < ($1, $2))', 'O(log N) B-Tree seek using composite index (created_at DESC, id DESC).', 'left', 'PAGINATION', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Fetching limit + 1 for hasMore', 'Determining next-page availability without expensive COUNT(*).', 'left', 'PAGINATION', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Convert an OFFSET Query to Keyset Pagination', 'Use tuple comparison (created_at, id) < ($1, $2).', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Benchmark Page 1,000: OFFSET vs Keyset', 'Inspect buffers read in EXPLAIN ANALYZE.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('16. Table Partitioning & Archival', 'Declarative range/list partitioning by month/tenant, partition pruning, and dropping old partitions in O(1).', { difficulty: 'advanced', hours: 2.5, badge: 'optional' }, 'PARTITIONING', [
          st('Range, List & Hash Partitioning', 'Splitting multi-hundred-GB tables into manageable child partitions.', 'left', 'PARTITIONING', { difficulty: 'advanced', hours: 0.5 }),
          st('Partition Pruning in Queries', 'Ensuring queries include the partition key so old partitions are skipped.', 'left', 'PARTITIONING', { difficulty: 'advanced', hours: 0.5 }),
          st('Instant O(1) Retention (DROP/DETACH PARTITION)', 'Purging old logs without massive DELETE + VACUUM bloat.', 'left', 'PARTITIONING', { difficulty: 'advanced', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Partition an Events Table by Month', 'Verify partition pruning in EXPLAIN.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5 }),
          st('Detach & Archive an Old Monthly Partition', 'Observe instant metadata-only removal.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
        ]),
        tp('17. Full-Text Search & Trigram (pg_trgm)', 'tsvector, tsquery, GIN indexes, ranking (ts_rank), and fuzzy ILIKE acceleration with pg_trgm.', { difficulty: 'intermediate', hours: 2.5, badge: 'optional' }, 'SEARCH', [
          st('tsvector, tsquery & Language Stemming', 'Tokenizing and normalizing words for fast keyword search.', 'left', 'SEARCH', { difficulty: 'intermediate', hours: 0.5 }),
          st('GIN Indexes & ts_rank', 'Accelerating full-text queries and sorting by relevance.', 'left', 'SEARCH', { difficulty: 'intermediate', hours: 0.5 }),
          st('Fuzzy Substring Search with pg_trgm', 'Speeding up %substring% ILIKE queries and similarity() typos.', 'left', 'SEARCH', { difficulty: 'intermediate', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Add Full-Text Search to an Articles Table', 'Create a generated tsvector column + GIN index.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          st('Build a Typo-Tolerant Search with pg_trgm', 'Rank matches using similarity(title, $1).', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
        ]),
        tp('18. Zero-Downtime Schema Migrations', 'Expand-and-contract pattern, CREATE INDEX CONCURRENTLY, avoiding ACCESS EXCLUSIVE table locks.', { difficulty: 'advanced', hours: 2, badge: 'optional' }, 'MIGRATIONS', [
          st('Lock Levels & ACCESS EXCLUSIVE Hazards', 'Why ALTER TABLE or non-concurrent indexes block live traffic.', 'left', 'MIGRATIONS', { difficulty: 'advanced', hours: 0.5 }),
          st('CREATE INDEX CONCURRENTLY & lock_timeout', 'Building indexes online and failing fast instead of queuing behind queries.', 'left', 'MIGRATIONS', { difficulty: 'advanced', hours: 0.5 }),
          st('Expand-and-Contract Pattern', 'Renaming/splitting columns safely across two app deployments.', 'left', 'MIGRATIONS', { difficulty: 'intermediate', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Plan a Zero-Downtime Column Rename', 'Sequence add -> dual-write -> backfill -> switch -> drop.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          st('Add lock_timeout to Migration Scripts', 'Protect production traffic from blocked DDL queues.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
        ]),
        tp('19. Triggers, Stored Procedures & Constraints', 'When CHECK/generated columns beat triggers, updated_at triggers, and avoiding hidden business logic in DB.', { difficulty: 'intermediate', hours: 2, badge: 'optional' }, 'TRIGGERS', [
          st('Generated Columns vs Triggers', 'Using GENERATED ALWAYS AS (...) STORED before reaching for triggers.', 'left', 'TRIGGERS', { difficulty: 'intermediate', hours: 0.5 }),
          st('BEFORE/AFTER Row Triggers', 'Maintaining updated_at timestamps or immutable audit logs.', 'left', 'TRIGGERS', { difficulty: 'intermediate', hours: 0.5 }),
          st('Pitfalls of Business Logic in Stored Procedures', 'Testing, version control, and scaling tradeoffs.', 'left', 'TRIGGERS', { difficulty: 'beginner', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Add an updated_at Trigger & Generated Column', 'Verify automatic timestamp updates on UPDATE.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
          st('Build an Append-Only Audit Trigger', 'Record row diffs into an audit_log table.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
        ]),
        tp('20. SQL Analytics & Tuning Capstone', 'Design a normalized e-commerce/SaaS schema, write 10 analytical window/CTE queries, and tune indexes with EXPLAIN ANALYZE.', { difficulty: 'intermediate', hours: 4, badge: 'recommended' }, 'CAPSTONE', [
          st('Schema + Seed Data (100k+ Rows)', 'Realistic multi-table schema with constraints, FKs, and indexes.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          st('Analytical Queries (CTEs + Windows)', 'Cohort retention, rolling 7-day averages, top-N per group, and keyset paging.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          st('EXPLAIN ANALYZE Tuning Report', 'Before/after query plans and composite/partial index justifications.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Deliver 10 Tuned Analytical SQL Queries', 'Include cohort retention, running totals, and keyset pagination.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          st('Verify Index-Only Scans on Core Queries', 'Document buffer hits and ms improvements.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
        ]),
      ]),
    ],
  }),
];
