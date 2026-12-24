# Reading handwritten registers cheaply

Problem: the records that settle open questions are unindexed handwritten scans (Antenati, Matricula, SOA Litoměřice, NLI, Jordan Lutheran). Paging through them at full size is slow and invites misreadings.

## Method
1. **Gate.** Open a register only with a known parish or comune, a surname, and a date within two years. Otherwise the next job is finding the parish, not reading scans.
2. **Indexes first.** Typed index, then the register's own alphabetical or decennial index, then acts.
3. **Script the fetching.** No model tokens spent on browsing. Where the archive serves IIIF (Antenati does), request only the size and region needed.
4. **Bisect by date.** Acts are chronological: a 700 px thumbnail and a crop of the date line, then jump.
5. **Read one act.** One crop per half page at about 2000 px wide. A cheaper model locates and drafts.
6. **Read again.** A second read from fresh crops, then a stronger model or a person checks names and dates against the image. Expected names are leads, never used to fill gaps. Doubtful words are marked [?].
7. **Keep.** Save the page, act number, canvas number, image URL and transcription. Log failures too.
8. **Stop** at 40 images per question.

## Pilot, 24 December 2026 (Caccamo, Antenati)
| | Pietro Pagoria, 1873 | Margherita Bova, 1888 |
|---|---|---|
| Register | 166 images | 238 images |
| Images fetched | 10 | 9 |
| Result | Act 175 | Act 215 |

Total 19 images, 1.9 MB, under 4 minutes, one agent run of about 113,000 tokens including setup. Every name matched on the check; the birth hour in act 215 was misread and corrected.

## Order of work
| Priority | Target | Ready? |
|---|---|---|
| 1 | Caccamo: Pagoria–Bova marriage 1909; births of Ignazio Bova (~1863) and Filippa Stanfa (1865) | Yes. Same archive, dates known |
| 2 | Rohn: Gustav, b. 27 Mar 1853, Reichenberg; Theresa Ressel, Friedland | Date known; Reichenberg had several parishes, so start from the town parish index |
| 3 | Jonathan Kuhns, 1795, Jordan Lutheran / Jordan Reformed | Register known; image access needs FamilySearch |
| 4 | Guinnane, Carrigaholt | No. Parish is only a surname guess |
| 5 | Derhake, Kloppenburg, Korting, Roettger | No. German village unknown |
