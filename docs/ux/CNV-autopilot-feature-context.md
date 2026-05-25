# Virt Autopilot — feature context (persistent reference)

**Owner:** Stefan (UX)  
**Eng epics:** [CNV-85794](https://redhat.atlassian.net/browse/CNV-85794) (UI: Autopilot console), [CNV-86421](https://redhat.atlassian.net/browse/CNV-86421) (operator install bundle / replace Virtualization features)  
**Branch:** `cnv-85794-autopilot-console-integration`  
**HP-UX:** [HPUX-1626](https://redhat.atlassian.net/browse/HPUX-1626) — Virt Autopilot console UX (Settings)

Use this file so agent sessions can reload colleague work + Stefan notes without re-reading all PDFs.

---

## 1. Colleague work — Observability (COO) pattern (reuse, don’t lose)

### People

| Name                      | Tickets                                                                                                                     | Focus                                                  |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| **Foday Karim Kargbo**    | [HPUX-1083](https://redhat.atlassian.net/browse/HPUX-1083), [HPUX-1084](https://redhat.atlassian.net/browse/HPUX-1084)      | Day 0 install — Assisted Installer + in-console wizard |
| **Shiri Mordechay Sofer** | [HPUX-1085](https://redhat.atlassian.net/browse/HPUX-1085), epic [HPUX-1082](https://redhat.atlassian.net/browse/HPUX-1082) | Day 1 post-install visibility + strategy deck          |

### Day 0 — Install (discovery + bundle)

- **HPUX-1083:** COO as optional bundle in **OCM Assisted Installer** (same pattern as Virt / OpenShift AI add-ons).
- **HPUX-1084:** In-cluster **Observability Configuration Wizard** from Observe + OperatorHub — core bundle + optional add-ons; avoid manual CR/ConfigMap.
- **Problem (shared):** ~**16%** discover operators via OperatorHub (UXDR-4184); most via Red Hat reps → need in-product guided install.
- **Prototype:** [HPUX-Prototypes — Assisted](https://kuklas.github.io/HPUX-Prototypes/core/operators/cluster-list) (type “Assisted” in launcher).
- **Figma:** [COO installation flow](https://www.figma.com/proto/YRpHO4sDbzhjhgExYFxM6A/COO-installation-flow).

### Day 1 — Post-install visibility (“inventory”)

- **HPUX-1085:** After wizard → populated **Overview** (TTFI) + **observability inventory** (installed / running / missing add-ons).
- **Scenario A vs B:** UI changes based on whether COO (stack) is installed/configured.
- **Observe landing (installed):** Stack summary ribbon; **card grid** per component with badges (Healthy / Warning / Critical); CTAs “Go to dashboards”, “Install [missing]”; “Enhancement Opportunity” for recommended-not-installed.

### Cross-product pattern (deck)

- Deck _Streamlining the adoption path for COO_ proposes a **standard pattern for complex operators** — explicitly names **COO + OpenShift Virtualization**.
- Phases: **Day 0** (planning/install), **Day 1** (deploy/confirm), **Day 2** (maintain/optimize).
- **Shiri/Foday pattern may be more open/customizable** than Virt may need — align with them before diverging.

### KubeResearch PDFs (local)

| File                                                                              | Use                                              |
| --------------------------------------------------------------------------------- | ------------------------------------------------ |
| `Observability_ Surface COO in the Assisted Installer Workflow.pdf`               | HPUX-1083 detail                                 |
| `Streamlining the adoption path for the Cluster Observability Operator (COO).pdf` | Full journey A/B, inventory, pattern guidelines  |
| `Observability Survey UXDR-4184 - Research Summary Doc.pdf`                       | 16% OperatorHub, dashboard priorities            |
| `UXDR-4184 Observability Survey Results - Recommendations .pdf`                   | R1 discoverability, R2 workload-first dashboards |

### Plugin overlap today

- **Settings → Cluster → Virtualization features** (`VirtualizationFeaturesSection`) already lists COO, NetObs, NMState, HA, load balance + **Configure features** wizard.
- CNV-86421: **replace** this area with simpler install + autopilot; CNV-85794: **opt-in/out** for autopilot-managed capabilities.

---

## 2. Stefan notes (raw → structured)

### Timeline (Stefan’s framing)

| Phase                       | Where                               | What                                                                                                              |
| --------------------------- | ----------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| **Day 0 / “Day 1” install** | **ABI** (Assisted Bundle Installer) | Installing **Virtualization** (and operators) when **creating a cluster** — may already be part of cluster create |
| **Day 2 — focus**           | **Settings → Configure features**   | Primary UX work for Stefan                                                                                        |

_Note: Stefan’s “Day 1” (ABI/cluster create) ≈ colleagues’ Day 0; Stefan’s “Day 2” (Settings) ≈ post-install configure + inventory._

### Product principles (from notes)

- **Opinionated bundle** for optimal install — but **don’t scare** the user.
- Tension: **show operator list?** vs hide in bundle; **allow customize?**
- Admins need to **view** state; ideal “**configure once**” / don’t keep re-touching.
- **Cannot remove operators** once installed (constraint — communicate clearly).
- **Autodetect** which operators are present / relevant (?).
- **Cloud vs bare metal:** may not configure bare metal the same way in cloud.
- **Bundles:** start with **one** bundle; later “few bundles” or **platform selection** (“select your installation platform”).
- **Install vs configure** may be **two different flows** (not one wizard for everything).
- **CNV configures operators automatically** (autopilot) — UI is review/opt-in-out, not deep CR editing.
- Some operators need **extra configuration** (e.g. load balancing) → link out to component settings.
- **Sync with Fabian or Simone** on which operators in scope for now.

### Open design questions

1. Show full operator list or only bundle + “customize”?
2. How much customization without overwhelming (vs COO’s more open wizard)?
3. Autodetect — what’s feasible in cloud vs bare metal?
4. Single bundle now → multi-bundle / platform picker later?
5. Wizard for install only, separate surface for configure/capabilities?
6. Relationship to **ABI** vs in-console Settings (who owns which step)?

### Stakeholders to sync

- **Fabian / Simone** — operator list for v1
- **Matan Schatzman** — CNV epic assignee
- **Foday / Shiri** — pattern alignment (observability)

---

## 3. Map: colleagues → Stefan → CNV epics

| Colleague pattern               | Stefan focus                                         | CNV ticket                |
| ------------------------------- | ---------------------------------------------------- | ------------------------- |
| ABI optional bundle (1083)      | Virt in ABI at cluster create                        | 86421 (OVE/ABI alignment) |
| Install wizard + add-ons (1084) | Opinionated bundle; maybe less customizable than COO | 86421                     |
| Inventory + status cards (1085) | Day 2: what’s installed vs not; healthy/degraded     | 85794                     |
| Scenario A/B UI                 | Installed vs not configured states                   | 85794                     |
| Replace Virtualization features | Settings configure features                          | 86421 + 85794             |

---

## 4. Research anchors (quick)

- **Supports:** Guided bundle install; poor OperatorHub discovery (16%); state-based UI; inventory of components; install ≠ deep configure.
- **Silent:** Virt autopilot API; exact operator list; opt-in vs opt-out default; ABI vs OVE naming.

---

## 5. Pattern research (completed May 2026)

### UXD Hub

| Entry                                                                                                   | Takeaway for Virt Autopilot                                                                                                          |
| ------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| [Increasing operator visibility](https://www.uxd-hub.com/entries/design/increasing-operator-visibility) | Day-2 awareness after cluster create; alert/cards on cluster detail; low OperatorHub discovery — aligns with bundle + inventory      |
| [Getting started](https://www.uxd-hub.com/entries/design/getting-started)                               | Max 2 items per column, 4 columns max; columns disappear when complete; hideable card — use for “configure once” not endless prompts |
| [Toolbars](https://www.uxd-hub.com/entries/design/toolbars)                                             | If inventory is filterable list, follow PF toolbar order                                                                             |
| OpenShift category: [ROSA HCP Wizard Reorganization](https://www.uxd-hub.com/areas/category/openshift)  | Wizard patterns exist — align with PF Wizard like current Virt features wizard                                                       |

### Competitors (directional)

| Product                                                                                                                                                          | Pattern                                            | Relevance                                                  |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- | ---------------------------------------------------------- |
| [VMware vSphere cluster create](https://docs.vmware.com/en/VMware-vSphere/7.0/com.vmware.vsphere.vcenterhost.doc/GUID-6A30F824-3702-4580-94A2-C20CA8501547.html) | Toggle DRS/HA/vSAN at create; defaults visible     | **A persona fit** — capability toggles, not operator names |
| Nutanix Prism                                                                                                                                                    | Optional services (Flow, Karbon, etc.) via PC      | Bundled platform services — weak public install UI detail  |
| Proxmox VE                                                                                                                                                       | Cluster create/join wizard                         | Install **sequence** only — not operator inventory         |
| [Azure Local portal deploy](https://learn.microsoft.com/en-us/azure/azure-local/deploy/deploy-via-portal?view=azloc-2604)                                        | Multi-step deploy wizard; optional SDN post-deploy | **Hybrid** Day0 wizard + post-deploy optional features     |

### Analysis doc

Full synthesis in chat (May 2026): tickets + KubeResearch + Hub + competitors + Stefan notes.

---

## 6. Agent instruction

When Stefan works on CNV-85794 / CNV-86421, **read this file first** and cite colleague tickets/docs before proposing new patterns.

_Last updated: pattern research pass — UXD Hub + competitors added._
