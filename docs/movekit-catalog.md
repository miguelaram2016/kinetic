# MoveKit exercise catalog

Pinned source: https://github.com/movekit-dev/exercise-database/tree/59ea9ac34c0ded4602c4e28be0ef3f677f1faf0e

The bundled catalog is a metadata-only snapshot of all 697 records with English, Spanish and Brazilian Portuguese exercise names and aliases. **Exercise data by MoveKit (https://movekit.com), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).** Our modifications: selected metadata, joined locale names and aliases, normalized taxonomy in the Kinetic adapter, and reviewed mappings to existing Kinetic IDs. No MoveKit posters, videos or coaching instructions are bundled or requested.

`src/data/exercises.json` remains the curated/local exercise source. `src/data/movekit-catalog.json` is immutable until an explicit, reviewed refresh, and is also used by the El Mar Fitness library. `mergeExerciseCatalog` retains existing IDs, names, instructions and videos, links only reviewed matches using MoveKit IDs, and uses namespaced IDs for new records. Legacy exercises with broad or ambiguous matches remain separate. Alias lookup gives exact canonical/legacy names priority, and refuses ambiguous exact alias matches.

No existing workout or favorites migration is required. The Next.js app picker, reference page, exercise GET route and command integration consume the merged catalog. The separate Express/Prisma service has not been migrated; keep existing Mongo workout relations intact until a database-specific import is reviewed. Imported exercises may have no local coaching instructions; instructions and licensed media can be added separately. MET estimates are not individual calorie prescriptions. Refresh both projects from the same pinned commit and rerun the tests before release.
