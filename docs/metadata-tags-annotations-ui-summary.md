# VM metadata (Labels and Annotations): UI changes summary

This note describes what changed in the Virtual Machine **configuration → Labels and Annotations** experience compared to a more “classic” OpenShift-style layout, **why** those choices were made, and how **YAML** fits in.

## Original vs what we designed

| Area                             | Original / baseline                                                                                          | What we designed                                                                                                                                                                                                                                                                                                                                                                                                    |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Toolbar actions**              | Primary actions (e.g. Add) often sat beside secondary actions (Remove, “view in YAML”) as separate controls. | **Primary action stays visible** (e.g. Add label / Add annotation). **Remove** and **View … in YAML** move into a **kebab** immediately to the right of that primary action—same pattern for **labels** and **annotations**, so the toolbar stays calm and consistent.                                                                                                                                              |
| **Pagination**                   | Pagination could appear in the toolbar row (top), which competes with filters and actions.                   | **Pagination only below the table**, with a **default page size of 5** (and sensible per-page options). Easier to scan filters and actions first, then the grid, then paging.                                                                                                                                                                                                                                       |
| **Intro copy**                   | A short intro sentence sat above the sections.                                                               | That sentence was **removed** so the page goes straight to the toggle and the two sections—less noise for repeat users.                                                                                                                                                                                                                                                                                             |
| **Discoverability from a label** | In core OpenShift, users can jump from a label into **search** with that label applied.                      | Each label row has a visible **Search** link (not in the kebab). It navigates to the **VirtualMachine search** route with **`labels=<key>=<value>`** in the query string, and **project** (and **cluster** when relevant). **Annotation rows do not include Search** (no equivalent VM-list filter). Row delete is a **plain trash icon** (accessible name “Remove”), not the word “Remove” in the row action area. |

## Why we did it

1. **Consistency** — Labels and annotations behave the same way (kebab pattern, bottom pagination, similar mental model).
2. **Density** — VM details tabs are busy; grouping secondary actions in a kebab reduces horizontal clutter without hiding power features.
3. **Parity with familiar flows** — “Search for Labels” mirrors the idea that metadata is not only edited on the VM, but used to **find** other VMs sharing that label.
4. **YAML stays honest** — We did **not** invent extra structure inside `metadata.labels` / `metadata.annotations`. The live object remains a **single flat map** per Kubernetes; the UI explains and navigates, the API does not change shape for “user vs system.”

## YAML behavior

- **View labels in YAML** / **View annotations in YAML** (from the kebab) navigates to the VM **YAML** tab and sets a **one-shot session flag** so the editor can **highlight** the right region (`metadata.labels` or `metadata.annotations`). After use, the flag is cleared so it does not keep re-highlighting on every visit.
- **System vs user** in the UI is still based on **rules** (e.g. known prefixes / keys treated as system-managed), not on extra fields written into YAML. Advanced users see the **same** resource as `kubectl` or GitOps would—no duplicate “user created” subsection inside `metadata`, because the API does not support that as nested structure.

## Takeaway

We optimized for **clear hierarchy** (primary → kebab → table → pagination), **alignment with OpenShift search**, and **truthful YAML** (one flat map, highlights and docs instead of fake subsections).
