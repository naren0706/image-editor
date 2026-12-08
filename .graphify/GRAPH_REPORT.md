# Graph Report - .  (2026-07-03)

## Corpus Check
- 7 files · ~0 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 1087 nodes · 3536 edges · 13 communities detected
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## God Nodes (most connected - your core abstractions)
1. `e` - 239 edges
2. `get()` - 62 edges
3. `constructor()` - 57 edges
4. `v()` - 43 edges
5. `forEach()` - 42 edges
6. `G()` - 41 edges
7. `N()` - 35 edges
8. `set()` - 34 edges
9. `map()` - 33 edges
10. `uc()` - 32 edges

## Surprising Connections (you probably didn't know these)
- `Yn()` --calls--> `Bv()`  [EXTRACTED]
  frontend/dist/frontend/browser/main-FP33UOLC.js → frontend/dist/frontend/browser/main-FP33UOLC.js  _Bridges community 0 → community 8_
- `Yn()` --calls--> `Kn()`  [EXTRACTED]
  frontend/dist/frontend/browser/main-FP33UOLC.js → frontend/dist/frontend/browser/main-FP33UOLC.js  _Bridges community 0 → community 3_
- `ui()` --calls--> `Kn()`  [EXTRACTED]
  frontend/dist/frontend/browser/main-FP33UOLC.js → frontend/dist/frontend/browser/main-FP33UOLC.js  _Bridges community 5 → community 3_
- `di()` --calls--> `vv()`  [EXTRACTED]
  frontend/dist/frontend/browser/main-FP33UOLC.js → frontend/dist/frontend/browser/main-FP33UOLC.js  _Bridges community 5 → community 7_
- `fi()` --calls--> `is()`  [EXTRACTED]
  frontend/dist/frontend/browser/main-FP33UOLC.js → frontend/dist/frontend/browser/main-FP33UOLC.js  _Bridges community 2 → community 3_

## Communities

### Community 0 - "Community 0"
Cohesion: 0.02
Nodes (151): $0(), $a(), Aa(), add(), addAsyncValidators(), _addParent(), addValidators(), applyValueToInputSignal() (+143 more)

### Community 1 - "Community 1"
Cohesion: 0.02
Nodes (43): afterRun(), An(), ao(), cf(), decoratePreventDefault(), e, find(), flush() (+35 more)

### Community 2 - "Community 2"
Cohesion: 0.03
Nodes (103): aD(), Ae(), al(), applyStyles(), applyToHost(), Cc(), Cp(), create() (+95 more)

### Community 3 - "Community 3"
Cohesion: 0.04
Nodes (99): addMatch(), ag(), ap(), au(), Ba(), Bc(), bl(), Br() (+91 more)

### Community 4 - "Community 4"
Cohesion: 0.04
Nodes (62): Ab(), activate(), activateChildRoutes(), activateRoutes(), addClass(), _adjustIndex(), attachToAppRef(), attachToViewContainerRef() (+54 more)

### Community 5 - "Community 5"
Cohesion: 0.06
Nodes (88): ac(), af(), ah(), Ai(), At(), attach(), b(), bi() (+80 more)

### Community 6 - "Community 6"
Cohesion: 0.04
Nodes (77): a0(), Am(), ar(), Bb(), bo(), Cb(), cD(), children() (+69 more)

### Community 7 - "Community 7"
Cohesion: 0.05
Nodes (63): applyRedirectCommands(), applyRedirectCreateUrlTree(), _assignAsyncValidators(), _assignValidators(), C0(), capture(), consumeOptional(), createQueryParams() (+55 more)

### Community 8 - "Community 8"
Cohesion: 0.11
Nodes (34): _allControlsDisabled(), _anyControls(), _anyControlsDirty(), _anyControlsHaveStatus(), _anyControlsTouched(), _applyFormState(), Bv(), _calculateStatus() (+26 more)

### Community 9 - "Community 9"
Cohesion: 0.08
Nodes (29): asyncValidator(), aw(), bu(), bw(), cl(), cw(), em(), Eo() (+21 more)

### Community 10 - "Community 10"
Cohesion: 0.1
Nodes (27): appendChild(), bp(), by(), constructor(), createElement(), Cs(), downloadImage(), fD() (+19 more)

### Community 11 - "Community 11"
Cohesion: 0.1
Nodes (1): App

### Community 12 - "Community 12"
Cohesion: 0.67
Nodes (0): 

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `e` connect `Community 1` to `Community 0`, `Community 6`, `Community 8`, `Community 4`, `Community 2`, `Community 3`, `Community 9`, `Community 7`, `Community 10`, `Community 5`?**
  _High betweenness centrality (0.241) - this node is a cross-community bridge._
- **Why does `forEach()` connect `Community 4` to `Community 0`, `Community 3`, `Community 1`, `Community 5`, `Community 2`, `Community 10`, `Community 6`, `Community 7`, `Community 8`, `Community 9`?**
  _High betweenness centrality (0.007) - this node is a cross-community bridge._
- **Why does `get()` connect `Community 2` to `Community 0`, `Community 4`, `Community 5`, `Community 10`, `Community 1`, `Community 6`, `Community 3`, `Community 9`, `Community 7`?**
  _High betweenness centrality (0.007) - this node is a cross-community bridge._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.02 - nodes in this community are weakly interconnected._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.02 - nodes in this community are weakly interconnected._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.03 - nodes in this community are weakly interconnected._
- **Should `Community 3` be split into smaller, more focused modules?**
  _Cohesion score 0.04 - nodes in this community are weakly interconnected._