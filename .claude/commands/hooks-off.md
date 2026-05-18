---
description: Disable project hooks
---

Disable project hooks by removing the .claude/.hooks-active marker file:

```bash
python3 -c "import os; f='.claude/.hooks-active'; os.path.exists(f) and os.remove(f)" && echo "Hooks disabled"
```
