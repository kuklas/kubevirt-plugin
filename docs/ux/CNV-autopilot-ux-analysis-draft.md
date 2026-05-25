# Virt Autopilot — UX analysis (draft)

**Status:** Work in progress — not final design or sign-off  
**Author:** Stefan (UX)  
**Last updated:** May 2026  
**Eng epics:** [CNV-85794](https://redhat.atlassian.net/browse/CNV-85794), [CNV-86421](https://redhat.atlassian.net/browse/CNV-86421)  
**HP-UX epic:** [HPUX-1626](https://redhat.atlassian.net/browse/HPUX-1626) (In Progress — Stefan Kukla)  
**Working doc:** [Google Doc](https://docs.google.com/document/d/1iUmyBfooCdqOgT4ED7sy9CIqqs7DrNeivRMq4pax81I/edit?tab=t.4k6o3c6k0qsr#heading=h.yqrq3hydarsn)  
**Related UX precedent:** [HPUX-1082](https://redhat.atlassian.net/browse/HPUX-1082)–[HPUX-1085](https://redhat.atlassian.net/browse/HPUX-1085) (Cluster Observability Operator install pattern)

---

## 1. Executive summary

OpenShift Virtualization is introducing a **virt platform autopilot** that installs and configures related operators automatically. Console work spans two engineering epics:

- **CNV-86421** — Simple, opinionated install of virt-related operators (aligned with OVE / Assisted Bundle Installer), replacing the current **Virtualization features** experience in Settings.
- **CNV-85794** — UI to **review** autopilot-managed **capabilities** with **opt-in / opt-out** only; detailed configuration remains in each component.

Primary UX focus for this effort is **Day 2: Settings → Configure features**. Cluster creation (**ABI / Assisted Installer**) is a related Day 0 surface that must stay aligned but may be owned partially outside the kubevirt plugin.

This document captures problem framing, research, colleague patterns, competitor and UXD Hub notes, open questions, and early design directions. **It does not represent finished design or engineering commitment.**

---

## 2. Problem statement

### Today

- Virt-related operators (observability, networking, HA, load balancing, etc.) are **hard to discover** and **painful to install and configure** piece by piece.
- The **Virtualization features** section under **Settings → Cluster** exposes multiple operators with a **Configure features** wizard (configuration + summary steps). Users face operator names, optional “alternative” setups, and install state without a clear picture of the **platform capabilities** they are enabling.
- Research on Cluster Observability Operator (COO) shows a similar pattern: only **~16%** of users discover operators via OperatorHub; most learn through Red Hat representatives. Fragmented post-provision setup leads to **incomplete stacks**.

### Desired future

- **Day 0 (cluster create / ABI):** Optional **opinionated bundle** of virt operators — start with **one recommended bundle**; avoid overwhelming customization early.
- **Day 2 (Settings):** Clear **inventory** of what is installed vs missing, health/degraded states where possible, and **simple toggles** for autopilot-managed capabilities — with links to advanced settings (e.g. load balancing) when needed.
- **Autopilot** handles configuration; the console is for **awareness, trust, and opt-in/out** — not editing every operator CR.

### Constraints (from product notes)

- Operators **cannot be removed** once installed — the UI must set expectations.
- **Cloud vs bare metal** may limit what can be detected or configured in the UI.
- **Install** and **configure** may be **separate flows** (not one wizard for everything).
- v1: **one bundle**; later possibly multiple bundles or “select your installation platform.”

---

## 3. User & use cases

### Primary persona

**Cluster / virtualization administrator** coming from a VMware-style background: GUI-first, expects guided setup, low tolerance for operator names and YAML unless they choose an advanced path.

### Secondary persona

**OpenShift automation admin** — needs visibility into what is enabled; YAML/GitOps path can remain available but is not the default experience.

### Use cases (draft)

| #   | Use case                                                                                                        | Phase           |
| --- | --------------------------------------------------------------------------------------------------------------- | --------------- |
| 1   | Install missing virt operators via a **single recommended bundle** (if not already installed at cluster create) | Day 0 / install |
| 2   | See **which platform capabilities** are active, degraded, or not installed                                      | Day 2           |
| 3   | **Opt in or opt out** of autopilot-managed capabilities without deep CR editing                                 | Day 2           |
| 4   | Jump to **component-specific settings** when more control is needed (e.g. load balancing, HA)                   | Day 2           |
| 5   | Confirm after install that the platform is in a good state (**time-to-first insight**)                          | Day 1 / 2       |

### Out of scope (per epics / notes — confirm with eng)

- Full replacement of OperatorHub.
- Deep per-operator configuration inside this surface (link out instead).
- Removing installed operators from the cluster.
- Defining autopilot backend behavior (console reflects it).

---

## 4. Engineering tickets (summary)

| Key                                                        | Summary                                                 | UX relevance                                    |
| ---------------------------------------------------------- | ------------------------------------------------------- | ----------------------------------------------- |
| [CNV-85794](https://redhat.atlassian.net/browse/CNV-85794) | UI: Autopilot OCP Console integration                   | Capability review; opt-in/out                   |
| [CNV-86421](https://redhat.atlassian.net/browse/CNV-86421) | Align operator install with OVE installer and autopilot | Bundle install; replace Virtualization features |
| CNV-85806                                                  | DEV story under 85794                                   | Implementation (description still template)     |

**Grooming gap:** Epics lack concrete capability list, API/CR shape, default opt-in vs opt-out, and ABI vs console ownership split.

**Eng assignee (epics):** Matan Schatzman.

---

## 5. Stefan notes (structured)

### Timeline framing

| Phase                     | Surface                             | Intent                                                                             |
| ------------------------- | ----------------------------------- | ---------------------------------------------------------------------------------- |
| Install at cluster create | **ABI** (Assisted Bundle Installer) | Virtualization + related operators may already be selected when creating a cluster |
| **Focus**                 | **Settings → Configure features**   | Post-install review and configuration                                              |

_Aligns with observability colleagues’ language: their “Day 0” ≈ ABI/install; “Day 1” ≈ post-install visibility._

### Design principles

- Bundle operators for **optimal, opinionated** installation — **do not scare** the user.
- Open question: **show operator list** vs **capabilities only**; how much **customize**?
- Admins should **view state**; prefer **configure once**, not repeated nagging.
- **Autodetect** installed / relevant components where possible.
- **CNV autopilot configures automatically** — UI is review and toggles, not full operator education.
- Sync with **Fabian or Simone** on which operators are in v1 scope.

---

## 6. Colleague work — Observability (reuse reference)

**Do not treat as final Virt design** — use as internal precedent. Colleagues: **Foday Karim Kargbo**, **Shiri Mordechay Sofer**.

| Ticket                                                     | Title                             | Pattern                                                                    |
| ---------------------------------------------------------- | --------------------------------- | -------------------------------------------------------------------------- |
| [HPUX-1083](https://redhat.atlassian.net/browse/HPUX-1083) | COO in OCM Assisted Installer     | Optional **bundle** at pre-provision (like Virt / OAI add-ons)             |
| [HPUX-1084](https://redhat.atlassian.net/browse/HPUX-1084) | Observability installation wizard | **Wizard**: core bundle + optional add-ons; avoid manual CR/ConfigMap      |
| [HPUX-1085](https://redhat.atlassian.net/browse/HPUX-1085) | Post-installation First Insight   | **Overview** + **observability inventory** (installed / running / missing) |
| [HPUX-1082](https://redhat.atlassian.net/browse/HPUX-1082) | COO installation flow epic        | Cross-product pattern for **COO + OpenShift Virtualization**               |

### Day 1 inventory pattern (1085 / deck)

- **Stack summary** (counts: dashboards, alerts, targets, etc.).
- **Card grid** per component with status: Healthy / Warning / Critical.
- **Enhancement opportunity** for recommended-but-not-installed items.
- CTAs: “Go to …” or “Install [component].”
- **Scenario A vs B:** UI changes based on whether the stack is installed/configured.

### Assets

- Prototype: [HPUX-Prototypes — Assisted](https://kuklas.github.io/HPUX-Prototypes/core/operators/cluster-list) (type “Assisted” in launcher).
- Figma: [COO installation flow](https://www.figma.com/proto/YRpHO4sDbzhjhgExYFxM6A/COO-installation-flow).

### Important distinction for Virt

Observability wizard may be **more open / customizable** than Virt needs for v1. Virt should likely be **simpler and more opinionated**, while reusing **inventory and state-based UI** patterns.

---

## 7. KubeResearch (local documents)

| Document                                            | Key findings                                                                                                                  |
| --------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| _Observability Survey UXDR-4184 — Research Summary_ | 16% OperatorHub discovery; RH reps primary; single-cluster dashboards should emphasize **immediate workload/platform health** |
| _UXDR-4184 Recommendations_                         | **R1:** in-product discoverability; **R2:** workload-first default dashboards                                                 |
| _Streamlining the adoption path for COO_            | Scenario A/B; inventory cards; integrated operator pattern for **COO + Virtualization**; faster TTFI                          |
| _Surface COO in the Assisted Installer Workflow_    | Reuse Assisted Installer add-on selection pattern                                                                             |

### KubeResearch vs this feature

|                     | Supports                                                                  | Contradicts                                     | Silent                            |
| ------------------- | ------------------------------------------------------------------------- | ----------------------------------------------- | --------------------------------- |
| Survey / COO docs   | Guided bundle, inventory, health confirmation, poor OperatorHub discovery | —                                               | Virt autopilot API, operator list |
| Colleague HPUX work | Wizard + inventory + ABI bundle                                           | COO may be more customizable than Virt v1 needs | Shared UI components              |
| CNV epics           | Replace features page; opt-in/out only                                    | —                                               | Defaults, ABI ownership           |

---

## 8. UXD Hub

| Entry                          | Link                                                                                                                    | Takeaway                                                                                                                       |
| ------------------------------ | ----------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| Increasing operator visibility | [uxd-hub.com/.../increasing-operator-visibility](https://www.uxd-hub.com/entries/design/increasing-operator-visibility) | Surface operators **after cluster create** on high-traffic pages; search for “virtualization” often dead-ends; Day 2 awareness |
| Getting started                | [uxd-hub.com/.../getting-started](https://www.uxd-hub.com/entries/design/getting-started)                               | Max 2 items per column, 4 columns; **hide** card; sections **disappear when complete** — supports “configure once”             |
| Toolbars                       | [uxd-hub.com/.../toolbars](https://www.uxd-hub.com/entries/design/toolbars)                                             | Standard filter toolbar if inventory is a list                                                                                 |
| OpenShift (category)           | [uxd-hub.com/.../openshift](https://www.uxd-hub.com/areas/category/openshift)                                           | Wizard patterns (e.g. ROSA HCP) — align with PatternFly Wizard                                                                 |

**Gap:** No Virt-autopilot-specific Hub entry yet.

---

## 9. Competitors (directional — not spec copy)

| Product            | Source                                                                                                                                                                 | Relevant pattern                                                                                            |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| **VMware vSphere** | [Create cluster — enable DRS/HA/vSAN](https://docs.vmware.com/en/VMware-vSphere/7.0/com.vmware.vsphere.vcenterhost.doc/GUID-6A30F824-3702-4580-94A2-C20CA8501547.html) | **Feature toggles at cluster create** with visible defaults — capability language, not operator sprawl      |
| **Nutanix Prism**  | Prism Central / optional services docs                                                                                                                                 | Platform **optional services** (Flow, Karbon, etc.) as bundled capabilities — weak public install UI detail |
| **Proxmox VE**     | [Cluster Manager](https://pve.proxmox.com/pve-docs-8/chapter-pvecm.html)                                                                                               | Cluster create/join **wizard** — mainly sequencing, not operator inventory                                  |
| **Azure Local**    | [Portal deploy wizard](https://learn.microsoft.com/en-us/azure/azure-local/deploy/deploy-via-portal?view=azloc-2604)                                                   | Multi-step **deploy**; optional features (e.g. SDN) **post-deploy** — parallel to ABI + Settings            |

---

## 10. Current console implementation (kubevirt plugin)

**Location:** Settings → Cluster → **Virtualization features** (`VirtualizationFeaturesSection`).

**Behavior today:**

- Expandable section listing featured operators (e.g. Cluster observability, Network observability, NMState) plus HA and load balance sections.
- **Configure features** opens a **PatternFly Wizard**: Configuration step → Summary.
- Install state icons, alternative installation checkboxes, help tooltips — high cognitive load relative to epic goals.

**Implication:** CNV-86421 targets **replacement/simplification** of this area, not a small tweak. CNV-85794 adds **autopilot capability** language on top of a clearer install/inventory model.

---

## 11. Design tensions

| Tension                         | Notes                                                                     |
| ------------------------------- | ------------------------------------------------------------------------- |
| Opinionated vs scary            | One recommended bundle + optional collapsed “Customize (advanced)”        |
| Operator names vs capabilities  | Research favors capability language; operator names in help/advanced/YAML |
| COO openness vs Virt simplicity | Reuse inventory; reduce wizard optionalities vs 1084                      |
| Install vs configure            | ABI/wizard for install; Settings for inventory + opt-in/out               |
| Irreversible install            | Explicit copy that installed operators remain on the cluster              |
| One bundle vs many              | v1 single bundle; UI structure should allow more bundles later            |
| Autodetect                      | Scenario A/B UI; cloud vs bare metal limitations TBD                      |

---

## 12. Early design directions (for discussion — not decided)

### Option A — Capability inventory (Settings-first)

- **Inspired by:** HPUX-1085 inventory, Hub Getting started (sections complete → go away).
- **Description:** Status summary + **cards** (installed/healthy, missing, autopilot on/off, link to advanced settings).
- **Pros:** Matches 85794; low step count; familiar to VMware admins.
- **Cons:** Weak if ABI did not install bundle and user needs first-time install in-console.

### Option B — Install wizard + inventory (split flows)

- **Inspired by:** HPUX-1084, current Virtualization features wizard (evolved), VMware cluster feature toggles.
- **Description:** **Install** flow (bundle + minimal options) → **inventory** steady state on return visits.
- **Pros:** Clear install ≠ configure; handles late install.
- **Cons:** More eng effort; risk of long wizard if not scoped tightly.

### Option C — Scenario-based hub (broader surfacing)

- **Inspired by:** COO deck Scenario A/B, Hub operator visibility on cluster overview.
- **Description:** Missing stack → hero + install; installed → full inventory; optional cluster overview banner.
- **Pros:** Strong discovery; aligned with cross-product COO+Virt pattern in deck.
- **Cons:** Multiple surfaces; coordination beyond Settings tab.

### Working hypothesis (draft only)

- **Steady-state Day 2:** Option A inventory (or A as the Settings view after any install flow).
- **If in-console install required:** Option B for install only; avoid duplicating full Option C unless PM requests overview surfacing.

---

## 13. Open questions (PM / eng / UX)

1. Which operators are in the **v1 bundle**? (Sync: Fabian, Simone.)
2. **Opt-in** or **opt-out** default for autopilot-managed capabilities?
3. Does **ABI** own all install paths, or must console support install when ABI was skipped?
4. What can be **autodetected** in cloud vs bare metal?
5. Is the COO **integrated operator installation pattern** the official cross-product standard for Virt?
6. After replace, does COO stay under Virtualization features or move to a shared “platform capabilities” hub?
7. Is there an **HP-UX** ticket to link to HPUX-1082–1085 as precedent?

---

## 14. Stakeholders

| Role              | Name / area                         | Topic                         |
| ----------------- | ----------------------------------- | ----------------------------- |
| Eng epic assignee | Matan Schatzman                     | Scope, API, delivery order    |
| Operator scope    | Fabian, Simone                      | v1 operator list              |
| Observability UX  | Foday Kargbo, Shiri Mordechay Sofer | Pattern alignment (1082–1085) |
| Virt UX           | Stefan                              | This document                 |

---

## 15. Next steps (workflow — not feature complete)

- [x] Create and link **HP-UX** ticket — [HPUX-1626](https://redhat.atlassian.net/browse/HPUX-1626)
- [ ] Confirm v1 operator bundle with Fabian / Simone
- [ ] Align with observability on shared pattern (inventory, wizard scope)
- [ ] Answer open questions with Matan / PM
- [ ] Stefan: pick preferred direction (A / B / hybrid) for first prototype
- [ ] Vibe code prototype on branch `cnv-85794-autopilot-console-integration`
- [ ] Critique with team; revise options
- [ ] Draft acceptance criteria when direction is stable

---

## 16. References

### Jira

- https://redhat.atlassian.net/browse/CNV-85794
- https://redhat.atlassian.net/browse/CNV-86421
- https://redhat.atlassian.net/browse/HPUX-1083
- https://redhat.atlassian.net/browse/HPUX-1084
- https://redhat.atlassian.net/browse/HPUX-1085
- https://redhat.atlassian.net/browse/HPUX-1082

### Local files (KubeResearch folder)

- `Streamlining the adoption path for the Cluster Observability Operator (COO).pdf`
- `Observability_ Surface COO in the Assisted Installer Workflow.pdf`
- `Observability Survey UXDR-4184 - Research Summary Doc.pdf`
- `UXDR-4184 Observability Survey Results - Recommendations .pdf`

### Repo

- `docs/ux/CNV-autopilot-feature-context.md` — short persistent context for agents
- `src/views/settings/tabs/ClusterTab/components/VirtualizationFeaturesSection/` — current UI

---

_End of draft — revise as tickets, syncs, and prototypes evolve._
