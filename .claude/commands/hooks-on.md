---
description: Enable project hooks
---

Enable project hooks by creating the .claude/.hooks-active marker file:

```bash
python3 -c "open('.claude/.hooks-active', 'w').close()" && echo "Hooks enabled"
```
