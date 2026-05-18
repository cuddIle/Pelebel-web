---
name: coding-conventions
description: Enforces Bradwell client coding conventions. Use when writing, reviewing, or modifying React/TypeScript code in the client/ directory.
allowed-tools: Read, Grep, Glob, Write, Edit

# Component Architecture & Refactoring Rules

## Core Directives

### **NEVER:**
* **Deep Relative Imports:** Avoid climbing multiple levels (e.g., `../../../components/Button`).
* **File Bloat:** Never let a single file exceed **140 lines**. If it does, you must evaluate it for component or hook extraction.
* **Logic Pollution:** Do not mix global UI components (generic atoms) with feature-specific business logic.
* **Misc Placement:** Never place local, non-reusable components in the global `src/components` directory.
* **Multi-Component Files:** Never declare more than one component per file.

### **ALWAYS:**
* **One Component Per File:** Every `.tsx` file must contain exactly one component export. Do not declare helper components within the same file.
* **Split Complex Views:** If a page or component exceeds 140 lines or handles multiple distinct UI sections, divide it into smaller, focused components.
* **Single Responsibility Principle (SRP):** Each component must have one primary job. Extract logic (API calls, complex filtering, state management) into custom hooks (e.g., `use-feature-name.ts`).
* **File Pairing:** Structure each component with a `.tsx` file only. Style logic should be handled via utility classes or CSS-in-JS within that file.

## Directory & Import Strategy

### **Location Rules**
| Category | Directory | Description |
| :--- | :--- | :--- |
| **Global/Common** | `src/components/` | Reusable across the entire codebase (e.g., `Button`, `Input`, `LayoutShell`). |
| **Feature-Specific** | `src/features/[name]/components/` | Specific only to one feature (e.g., `StudentTableRow`, `GradeCalculator`). |

### **Import Rules**
* **Cross-Feature/Global:** Use path aliases (e.g., `@/components/` or `@/features/`).
* **Local:** Use **short relative imports** (`./` or `../`) for imports within the same feature directory or component folder.

## Compound Component Pattern (Directory-as-Component)

When a component is composed of multiple sub-components that are only relevant to that specific parent, follow the **Directory-as-Component** pattern:

1.  **Directory Name:** Name the directory after the main component (e.g., `UserCard`).
2.  **Sub-components:** Place every sub-component in its own file within that directory.
3.  **The Orchestrator:** Create a file with the same name as the directory (e.g., `UserCard.tsx`) to act as the primary component.
4.  **Index Entry:** Create an `index.ts` file that exports the primary component. This allows consumers to import the directory name directly.

## Implementation Example

Below is the standard file structure for a complex feature component called **`OrderSummary`**.

### **File Structure**
```text
src/
└── features/
    └── checkout/
        └── components/
            └── orderSummary/              <-- Component Directory
                ├── index.ts               <-- Exports the main component
                ├── orderSummary.tsx       <-- Primary Orchestrator
                ├── summaryHeader.tsx      <-- Sub-component A (One comp/file)
                ├── summaryItem.tsx        <-- Sub-component B (One comp/file)
                └── summaryFooter.tsx      <-- Sub-component C (One comp/file)

## Implementation Logic

1. **Detection:** When a file grows complex, look for logical "chunks" (e.g., Modals, Tables, Forms).
2. **Extraction:** Move those chunks into a `components/` sub-folder local to the page.
3. **Abstraction:** If that sub-component is needed elsewhere in the app, move it up to `src/components/` and update imports to use the `@/` alias.


# Documentation & Comments

**NEVER use:**
- **Inline comments** (`//`) within the code logic or function bodies. Code must be self-documenting through clear naming.
- Commented-out code blocks. Delete them instead.

**ALWAYS use:**
- **JSDoc documentation** for all functions and components to provide context and IntelliSense support.
- The following specific format for all documentation blocks:

```ts
/**
 * Detailed description of the function or component's purpose.
 *
 * @param {type} my_param - The parameter's use, meaning, and type.
 * @returns {type} The expected return value and its type.
 */
async function myFunction(my_param: string): Promise<string> {
    // Implementation logic here
}


### Component 


