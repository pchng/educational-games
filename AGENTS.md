# Browser save compatibility

- Every change must preserve existing players’ browser save data and progress. This includes achievements and their progress, stars, coins, owned collectibles, garden positions, treasure chests, gemstones, settings, and in-progress games.
- Keep persisted storage keys, item IDs, and the meanings of saved values stable. Prefer additive fields with defaults that work when older saves omit them.
- If a requested change would break compatibility or alter existing saved state incompatibly, explain the impact and ask the user for explicit confirmation before implementing it. Even after confirmation, implement a graceful migration that preserves each player’s earned progress and possessions.
- Validate migration results before replacing a save. Migrations must be safe to retry after interruption or reload, preserve unrelated data, and avoid duplicate rewards. Never clear storage or reset a player to a new profile as a migration fallback.
- Verify save-affecting changes with representative older saves in an isolated test profile. Check that loading, saving, and reloading preserve existing state and that new features work alongside it.

# Collectible artwork

Give each character a distinct, cheerful palette that reads clearly at shop-card size. Keep the soft storybook texture and recognizable features, and use clothing and props for playful color contrasts. Review each season together so the shelf has a variety of hues.
