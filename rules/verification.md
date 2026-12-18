## When to Use

You must follow the rules in this document when you finish modifying your code.

Code isn't just the application source code. \
It also includes CI workflows, scripts, and configuration files.

## Unit Tests

Run unit tests and ensure no test cases are broken.

When you run the test command, minimize the output to avoid polluting the context window.

The test output must show the number of passed and failed tests.

For failed tests, include the file path and error message (e.g., stack trace) to help you resolve the issue.

## Documentation

Every change must leave its feature documents accurate and compliant with the current rules.

Do it without being asked. \
Updating the documents is part of the change, not a follow-up task.

### Find the Documents

Search the `features` folder for the documents related to your change. \
For example, search for the changed file paths, job names, and feature names.

Even a small change can affect a document, such as a new sentence in a prompt or a new log message.

If there is no documentation for a feature, you must create one.

### Match the Implementation

Update the documents so that they match the actual implementation. \
This includes the diagrams and the examples, such as request bodies.

### Follow the Current Rules

Read every rule in the `rules` folder again before you edit a document.

Rules may have been updated after the document was written. \
Therefore, a document can break the current rules even in the parts you didn't change.

Check the whole document against the rules, and fix every violation you find. \
For example, if [feature.md](feature.md) requires the `Algorithm` section and the document doesn't have one, add it.

### Report

When you report your work, list the documents you updated. \
If no document needed an update, explain why.
