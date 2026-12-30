---
name: unit-test-generator
description: Writes useful unit tests for existing functions, hooks, components or services using the project's own test tool (Vitest, Jest, JUnit or pytest), including edge cases and errors. Use when the user asks to add unit tests or improve test coverage.
---

# Unit Test Generator

Write tests that find bugs, not tests that only raise the coverage number.

## 1. Look first

- Find the test tool and the test command (`package.json`, `pom.xml`, `build.gradle`, `pyproject.toml`).
- Read 2 or 3 existing tests and copy their style, names and folder.
- No test tool yet? Suggest one and ask before installing: Vitest for Vite, JUnit 5 for Java, pytest for Python.
- Read the code to test **and** the code that calls it, to learn what it should do.

## 2. Choose the cases

| Case | Examples |
|------|----------|
| Normal | The usual input |
| Limits | 0, 1, the maximum, one more than the maximum |
| Empty | `""`, only spaces, `[]`, `null` |
| Errors | Invalid input, a failed request, a missing record |
| Special | Duplicates, accents and emoji, time zones, decimals in prices |

Start with code that has decisions in it: calculations, validation, permissions. Skip simple getters and library code.

## 3. Write

```ts
test("refuses a title over 200 characters", () => {
  // Arrange
  const title = "a".repeat(201);
  // Act
  const result = validateTitle(title);
  // Assert
  expect(result).toBe("Title must be 200 characters or less.");
});
```

- One behaviour per test, and a name that explains it.
- Write the expected value by hand. Never calculate it with the same code you are testing.
- Many inputs with one rule: use `test.each`, `@ParameterizedTest` or `@pytest.mark.parametrize`.
- Mock only slow or outside things: network, clock, random. Reset mocks after each test.
- Components: test what the user sees and does (Testing Library), not internal state.
- No big snapshots.

## 4. Verify

1. Run the new tests, then all tests.
2. For the most important test, break the code for a moment and see the test fail. Then **restore the code exactly**.

If a test shows a real bug, do not write the wrong result as the expected one. Report the bug and ask what to do.
Do not change the source code only to make testing easier without asking.

Finish with: the files added, the cases covered, the real test result, any bugs found, and what is not tested.
